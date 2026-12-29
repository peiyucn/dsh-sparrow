import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createReviewBridge } from '../../lib/client/notebook/review-bridge.js'
import { persistReviewSession } from '../../lib/client/notebook/review/sessions.js'
import { FILE_EDIT_TAB_KIND, fileEditAddress } from '../../lib/client/file-edit/address.js'

const input = { path: 'notes/a.md', fileId: 'file-open-test', workspaceId: 'w1' }

function fakeSidebar(initialMounted: string | null = 'current-session') {
  const opened: Array<{ address: string; kind: string | undefined; params: unknown }> = []
  let mounted: string | undefined = initialMounted ?? undefined
  return {
    opened,
    setMounted: (next: string | undefined) => { mounted = next },
    openTab: (kind: string, options?: { params?: unknown }) => {
      opened.push({ address: `tab:${kind}`, kind, params: options?.params })
    },
    openResource: (address: string, options?: { kind?: string; params?: unknown }) => {
      opened.push({ address, kind: options?.kind, params: options?.params })
    },
    mounted: { getSnapshot: () => mounted },
  }
}

function fakeSessions(ids: string[], mainViewId?: string) {
  return {
    scope: () => undefined,
    list: {
      getSnapshot: () => ({
        ids,
        byId: Object.fromEntries(ids.map(id => [id, {
          retainedBy: id === mainViewId ? { mainView: 1 } : {},
        }])),
        projectionsBySession: Object.fromEntries(ids.map(id => [id, { values: { sessionStats: { turns: 0 } } }])),
      }),
    },
    refreshProjections: async () => undefined,
  }
}

function fakeWorkspaces() {
  return { list: { getSnapshot: () => ({ archivedSessionIds: [], items: [{ workspaceId: 'w1', path: '/ws' }] }) } }
}

function fakeNavigation(omitOpenWorkspace = false) {
  const calls: string[] = []
  let workspaceCallback: ((sessionId: string) => void) | undefined
  let openWorkspaceOptions: unknown
  let startSessionWorkspaceId: unknown
  let startSessionOptions: unknown
  return {
    calls,
    openSession: (sessionId: string) => { calls.push('openSession:' + sessionId) },
    openWorkspace: omitOpenWorkspace
      ? undefined
      : async (_workspaceId: string, beforeOpen?: (sessionId: string) => void, options?: unknown) => {
          calls.push('openWorkspace')
          openWorkspaceOptions = options
          workspaceCallback = beforeOpen
          beforeOpen?.('created-session')
        },
    startSession: (workspaceId?: string, options?: unknown) => {
      calls.push('startSession')
      startSessionWorkspaceId = workspaceId
      startSessionOptions = options
    },
    get workspaceCallback() { return workspaceCallback },
    get openWorkspaceOptions() { return openWorkspaceOptions },
    get startSessionWorkspaceId() { return startSessionWorkspaceId },
    get startSessionOptions() { return startSessionOptions },
  }
}

const notebook = {
  listReviewSessions: async () => ({ sessionIds: [] }),
  markReviewSession: async () => undefined,
  unmarkReviewSession: async () => undefined,
}

describe('审阅打开模式', () => {
  it('默认在当前会话打开，不要求导航服务，也不建新会话', async () => {
    const sidebar = fakeSidebar()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    const result = await bridge.open(input)
    assert.equal(result.ok, true)
    assert.equal(sidebar.opened.length, 1)
    assert.equal(sidebar.opened[0].kind, FILE_EDIT_TAB_KIND)
    assert.equal(sidebar.opened[0].address, fileEditAddress('current-session', 'notes/a.md'))
    assert.deepEqual(sidebar.opened[0].params, { mode: 'annotate', ...input })
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).markOnOpen, undefined)
  })

  it('current 可由调用方指定所属会话，不跟随已挂载的别的会话', async () => {
    const sidebar = fakeSidebar('another-session')
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    const result = await bridge.open(input, { mode: 'current', sessionId: 'specified-session' })
    assert.equal(result.ok, true)
    assert.equal(sidebar.opened[0].address, fileEditAddress('specified-session', 'notes/a.md'))
  })

  it('笔记批注从主面板打不开时：sidebar 未挂载时取 mainView 当前会话并先回到它', async () => {
    const sidebar = fakeSidebar(null)
    const nav = fakeNavigation()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions(['other-session', 'main-session'], 'main-session') as never)
    bridge.attachWorkspaces(fakeWorkspaces() as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.open(input)
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['openSession:main-session'])
    assert.equal(sidebar.opened[0].address, fileEditAddress('main-session', '/ws/notes/a.md'))
  })

  it('current 既无挂载会话也无 mainView 会话时明确失败', async () => {
    const sidebar = fakeSidebar(null)
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions(['other-session']) as never)
    const result = await bridge.open(input)
    assert.equal(result.ok, false)
    assert.equal(result.message, '当前会话不可用（无法打开修订视图）')
    assert.equal(sidebar.opened.length, 0)
  })

  it('new 总是新建会话，并让审阅 tab 在打开时标记', async () => {
    const sidebar = fakeSidebar()
    const nav = fakeNavigation()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions([]) as never)
    bridge.attachWorkspaces(fakeWorkspaces() as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.open(input, { mode: 'new' })
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['openWorkspace'])
    assert.deepEqual(nav.openWorkspaceOptions, { agentPreset: 'ptc' })
    assert.equal(sidebar.opened.length, 1)
    assert.equal(sidebar.opened[0].kind, FILE_EDIT_TAB_KIND)
    assert.equal(sidebar.opened[0].address, fileEditAddress('created-session', '/ws/notes/a.md'))
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).mode, 'annotate')
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).markOnOpen, true)
  })

  it('reuse 有可复用审阅会话时切过去，不新建、不标记', async () => {
    const fileId = 'file-reuse-test'
    persistReviewSession(notebook as never, { sessionId: 'reuse-session', workspaceId: 'w1', fileId })
    const sidebar = fakeSidebar('reuse-session')
    const nav = fakeNavigation()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions(['reuse-session']) as never)
    bridge.attachWorkspaces(fakeWorkspaces() as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.open({ ...input, fileId }, { mode: 'reuse' })
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['openSession:reuse-session'])
    assert.equal(sidebar.opened[0].address, fileEditAddress('reuse-session', '/ws/notes/a.md'))
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).mode, 'annotate')
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).markOnOpen, undefined)
  })

  it('reuse 没有可复用会话时新建并标记', async () => {
    const sidebar = fakeSidebar()
    const nav = fakeNavigation()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions([]) as never)
    bridge.attachWorkspaces(fakeWorkspaces() as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.open({ ...input, fileId: 'file-no-reuse' }, { mode: 'reuse' })
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['openWorkspace'])
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).mode, 'annotate')
    assert.equal((sidebar.opened[0].params as Record<string, unknown>).markOnOpen, true)
  })

  it('没有 openWorkspace 时用 startSession 新建批注会话，并显式带智能体预设', async () => {
    const sidebar = fakeSidebar()
    const nav = fakeNavigation(true)
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachSessions(fakeSessions([]) as never)
    bridge.attachWorkspaces(fakeWorkspaces() as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.open(input, { mode: 'new' })
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['startSession'])
    assert.equal(nav.startSessionWorkspaceId, 'w1')
    assert.deepEqual(nav.startSessionOptions, { agentPreset: 'ptc' })
  })

  it('打开工作区文件浏览器时用带智能体预设的新会话', async () => {
    const sidebar = fakeSidebar()
    const nav = fakeNavigation()
    const bridge = createReviewBridge()
    bridge.attachSidebar(sidebar as never)
    bridge.attachNavigation(nav as never)
    const result = await bridge.openFilesBrowser('w1')
    assert.equal(result.ok, true)
    assert.deepEqual(nav.calls, ['startSession'])
    assert.equal(nav.startSessionWorkspaceId, 'w1')
    assert.deepEqual(nav.startSessionOptions, { agentPreset: 'ptc' })
    assert.equal(sidebar.opened[0]?.kind, 'files')
  })
})
