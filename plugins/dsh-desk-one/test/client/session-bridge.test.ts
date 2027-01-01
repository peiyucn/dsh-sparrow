
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createSessionLinkBridge } from '../../lib/client/sessions/bridge.js'
import { SessionArchiveActiveError } from '../../lib/client/sessions/archiveError.js'

type BridgeSession = { id: string; title: string; parentId?: string; availability: string }


function fakeServices(initial: { archived: string[] } = { archived: [] }) {
  const sessionListeners = new Set<() => void>()
  const workspaceListeners = new Set<() => void>()
  let archived = [...initial.archived]
  const archiveCalls: string[] = []
  const archiveOptions: Array<{ readonly stopActivity?: boolean } | undefined> = []
  let archiveError: unknown
  const rows = {
    titled: { id: 'titled', title: '标题会话', displayTitle: 'display 标题会话', blank: false, running: true, updatedAt: 3 },
    child: { id: 'child', title: '你是负责……', displayTitle: '你是负责……', origin: 'subagent', parentId: 'titled', updatedAt: 2, projectionValues: { subagent: { mode: 'continuable', label: '子代理标签', seq: 0 } } },
    cold: { id: 'cold', displayTitle: 'workspace-basename', updatedAt: 1 },
    blank: { id: 'blank', displayTitle: '新会话', blank: true, updatedAt: 4 },
  }
  return {
    services: {
      sessions: {
        list: {
          getSnapshot: () => ({ ids: Object.keys(rows), byId: rows, phase: 'ready' }),
          subscribe: (listener) => { sessionListeners.add(listener); return () => sessionListeners.delete(listener) },
        },
      },
      workspaces: {
        list: {
          getSnapshot: () => ({ phase: 'ready', state: 'idle', archivedSessionIds: archived, items: [{ workspaceId: 'w1', title: 'Repo A', path: 'C:\\\\work\\\\repo-a', sessionIds: ['titled'] }] }),
          subscribe: (listener) => { workspaceListeners.add(listener); return () => workspaceListeners.delete(listener) },
        },
      },
      uiWorkspace: {
        openSession: () => {},
        archiveSession: async (sessionId: string, options?: { readonly stopActivity?: boolean }) => {
          archiveCalls.push(sessionId)
          archiveOptions.push(options)
          if (archiveError !== undefined) throw archiveError
        },
      },
    },
    archiveCalls,
    archiveOptions,
    setArchiveError(error: unknown) { archiveError = error },
    setArchived(ids: string[]) {
      archived = [...ids]
      for (const listener of workspaceListeners) listener()
    },
    sessionListenerCount: () => sessionListeners.size,
    workspaceListenerCount: () => workspaceListeners.size,
  }
}

describe('desk-one 会话桥接', () => {
  it('标题优先级与输入框 @ 一致：title → 子代理 label → id', () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    bridge.attach(fake.services)
    const byId = new Map<string, BridgeSession>(bridge.api.list().sessions.map(session => [session.id, session]))
    assert.equal(byId.get('titled')?.title, '标题会话')
    assert.equal(byId.get('child')?.title, '子代理标签', '子代理优先取 subagent label（与 composer displayTitle 一致）')
    assert.equal(byId.get('child')?.parentId, 'titled', '父子关系透传给 Sessions 树')
    assert.deepEqual(bridge.api.list().workspaces.map(workspace => [workspace.id, workspace.title]), [['w1', 'Repo A']])
    assert.equal(byId.get('cold')?.title, 'cold', '冷会话没有 title 时不把 cwd 目录名当标题')
  })

  it('归档集变化会唤醒订阅者，状态立即更新', () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    let notifications = 0
    bridge.api.subscribe(() => { notifications += 1 })
    bridge.attach(fake.services)
    assert.equal(bridge.api.list().sessions.find(session => session.id === 'titled')?.availability, 'available')
    fake.setArchived(['titled'])
    assert.ok(notifications > 0)
    assert.equal(bridge.api.list().sessions.find(session => session.id === 'titled')?.availability, 'archived')
    fake.setArchived([])
    assert.equal(bridge.api.list().sessions.find(session => session.id === 'titled')?.availability, 'available')
  })

  it('官方空白新会话草稿不进入 Desk One 会话快照', () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    bridge.attach(fake.services)
    const ids = bridge.api.list().sessions.map(session => session.id)
    assert.equal(ids.includes('blank'), false, '未使用的新会话草稿不应出现在活跃列表或任务会话选择')
    assert.equal(ids.includes('titled'), true, '普通会话保留')
    assert.equal(ids.includes('cold'), true, '缺少 blank 字段的冷会话按非空白保留')
  })

  it('归档走官方 uiWorkspace.archiveSession，并把活动拒绝转成保留明细的结构化错误', async () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    bridge.attach(fake.services)
    await bridge.api.archive('titled')
    assert.deepEqual(fake.archiveCalls, ['titled'])
    assert.deepEqual(fake.archiveOptions, [undefined])

    const activity = [
      { kind: 'turn' },
      { kind: 'job', items: [{ id: 'job-1', label: '构建' }] },
      { kind: 'future-kind' },
    ]
    fake.setArchiveError({
      name: 'WorkspaceArchiveError',
      rpcError: {
        code: 'workspace/session-active',
        message: 'cannot archive session: the session is active (turn, job, future-kind)',
        details: { activity: [{ kind: 'turn' }, { kind: 'job', items: [{ id: 'job-1', label: '构建' }] }, { kind: 'future-kind', extra: 'ignored' }] },
      },
    })
    await assert.rejects(bridge.api.archive('titled'), (error: unknown) => {
      assert.ok(error instanceof SessionArchiveActiveError)
      assert.equal(error.sessionId, 'titled')
      assert.deepEqual(error.activity, activity)
      assert.equal(error.message, '会话有进行中的活动（turn、job、future-kind），请先停止后再归档')
      return true
    })
    assert.deepEqual(fake.archiveOptions, [undefined, undefined])

    fake.setArchiveError(undefined)
    await bridge.api.archive('titled', { stopActivity: true })
    assert.deepEqual(fake.archiveOptions, [undefined, undefined, { stopActivity: true }])
  })

  it('归档的其他官方失败仍保留消息，不冒充活动拒绝', async () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    bridge.attach(fake.services)
    fake.setArchiveError({ rpcError: { code: 'session/not-found', message: 'gone' } })
    await assert.rejects(bridge.api.archive('cold'), (error: unknown) =>
      error instanceof Error && !(error instanceof SessionArchiveActiveError) && error.message === '会话持久化中没有这个会话')
  })

  it('detach 后取消两个订阅并回到禁用态', () => {
    const fake = fakeServices()
    const bridge = createSessionLinkBridge()
    const detach = bridge.attach(fake.services)
    assert.equal(fake.sessionListenerCount(), 1)
    assert.equal(fake.workspaceListenerCount(), 1)
    detach()
    assert.equal(fake.sessionListenerCount(), 0)
    assert.equal(fake.workspaceListenerCount(), 0)
    assert.equal(bridge.api.list().enabled, false)
  })
})
