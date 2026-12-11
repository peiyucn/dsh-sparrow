

import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, it } from 'node:test'
import type { Context } from '@deepseek-ai/cordis'
import { SESSION_FORMAT_VERSION, SessionId, type SessionHeader } from '@deepseek-ai/dsh-session'
import { PACKAGE_NAME } from '../../../lib/constants.js'
import { deleteSessionTree, moveSessionToTrash } from '../../../lib/host/sessions/session-files.js'

type RemovedListener = (sessionId: string) => void

type Harness = {
  ctx: Context
  warnings: string[]
  notified: string[]
}

type Layout = { sessions: string, trash: string, rootDir: string, childDirs: string[] }

const ROOT_ID = 'p-root'
const CHILD_IDS = ['c-1', 'c-2'] as const
const ALL_IDS: readonly string[] = [ROOT_ID, ...CHILD_IDS]

const tempRoots: string[] = []

after(async () => {
  for (const root of tempRoots) await rm(root, { recursive: true, force: true })
})


const headerOf = (id: string, parentId?: string): SessionHeader => ({
  id: SessionId(id),
  createdAt: 1,
  version: SESSION_FORMAT_VERSION,
  isSeeded: false,
  ...parentId === undefined ? {} : { parentSession: SessionId(parentId) },
})


async function makeLayout(): Promise<Layout> {
  const base = await mkdtemp(join(tmpdir(), 'dsh-desk-one-session-files-'))
  tempRoots.push(base)
  const sessions = join(base, 'sessions')
  const trash = join(base, 'trash')
  const sessionDirOf = async (id: string) => {
    const dir = join(sessions, id)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'session.jsonl'), '{"type":"header"}\n', 'utf8')
    return dir
  }
  const rootDir = await sessionDirOf(ROOT_ID)
  const childDirs: string[] = []
  for (const id of CHILD_IDS) childDirs.push(await sessionDirOf(id))
  return { sessions, trash, rootDir, childDirs }
}


function makeHarness(throwFor: ReadonlySet<string>): Harness {
  const warnings: string[] = []
  const notified: string[] = []
  const listeners = new Map<string, RemovedListener[]>()
  const ctx = {
    logger: {
      warn: (message: string) => { warnings.push(message) },
      info: () => {},
      error: () => {},
    },
    sessions: { get: () => undefined },
    agents: { get: () => undefined },
    workspaceRegistry: { list: () => [] },
    storageDomain: { get: () => undefined },
    sessionQuery: {
      readTitleSnapshots: async (ids: readonly string[]) =>
        ids.map(id => ({ status: 'fulfilled' as const, value: { title: { title: id } } })),
    },
    get: () => undefined,
    on: (event: string, listener: RemovedListener) => {
      listeners.set(event, [...listeners.get(event) ?? [], listener])
    },
    emit: (event: string, sessionId: SessionId) => {
      const errors: unknown[] = []
      for (const listener of listeners.get(event) ?? []) {
        try {
          listener(String(sessionId))
        } catch (error) {
          errors.push(error)
        }
      }
      if (errors.length > 0) throw new AggregateError(errors, `one or more listeners of event "${event}" failed`)
    },
  }
  ctx.on('api-session/removed', sessionId => {
    notified.push(sessionId)
    if (throwFor.has(sessionId)) throw new Error(`listener boom: ${sessionId}`)
  })
  return { ctx: ctx as unknown as Context, warnings, notified }
}


const surface = {
  enqueueOperation: <T>(operation: () => Promise<T>) => operation(),
  requireState: () => ({ archivedSessionIds: [...ALL_IDS.map(SessionId)], pinnedSessionIds: [] }),
  setState: async () => {},
}


const subagentsOf = (layout: Layout) => CHILD_IDS.map((id, index) => ({
  sessionId: SessionId(id),
  header: headerOf(id, ROOT_ID),
  dir: layout.childDirs[index],
}))


describe('移入回收站：api-session/removed 通知兜底', () => {
  it('父会话的监听器抛错时仍返回成功，并照常通知全部子会话', async () => {
    const layout = await makeLayout()
    const h = makeHarness(new Set([ROOT_ID]))

    const result = await moveSessionToTrash(h.ctx, surface, layout.trash, {
      sessionId: SessionId(ROOT_ID),
      sessionDir: layout.rootDir,
      title: '父会话',
      subagents: subagentsOf(layout),
      workspaceIds: [],
    })

    assert.equal(result.ok, true)
    assert.ok(result.trashId.startsWith(`${ROOT_ID}-`), 'trashId 应为「会话 id-时间戳」')
    assert.deepEqual(result.workspaceIds, [])
    assert.deepEqual(result.subagentIds, [...CHILD_IDS])
    assert.deepEqual(h.notified, ALL_IDS, '父会话抛错不得阻断子会话的通知')
    assert.equal(h.warnings.length, 1)
    assert.ok(
      h.warnings[0].startsWith(`${PACKAGE_NAME}: api-session/removed 通知失败（${ROOT_ID}）：`),
      `警告应带包名前缀并点名会话，实际：${h.warnings[0]}`,
    )
  })

  it('某个子会话的监听器抛错时，父会话与其余子会话的通知不受影响', async () => {
    const layout = await makeLayout()
    const h = makeHarness(new Set([CHILD_IDS[0]]))

    const result = await moveSessionToTrash(h.ctx, surface, layout.trash, {
      sessionId: SessionId(ROOT_ID),
      sessionDir: layout.rootDir,
      title: '父会话',
      subagents: subagentsOf(layout),
      workspaceIds: [],
    })

    assert.equal(result.ok, true)
    assert.deepEqual(result.subagentIds, [...CHILD_IDS])
    assert.deepEqual(h.notified, ALL_IDS)
    assert.equal(h.warnings.length, 1)
    assert.ok(h.warnings[0].includes(`（${CHILD_IDS[0]}）：`), `警告应点名的子会话，实际：${h.warnings[0]}`)
  })
})

describe('永久删除：api-session/removed 通知兜底', () => {
  it('父会话的监听器抛错时仍返回成功，并照常通知全部子会话', async () => {
    const layout = await makeLayout()
    const h = makeHarness(new Set([ROOT_ID]))

    const result = await deleteSessionTree(h.ctx, surface, {
      sessionId: SessionId(ROOT_ID),
      sessionDir: layout.rootDir,
      subagents: subagentsOf(layout),
      workspaceIds: [],
    })

    assert.deepEqual(result, { ok: true, deleted: true, workspaceIds: [], subagentIds: [...CHILD_IDS] })
    assert.deepEqual(h.notified, ALL_IDS, '父会话抛错不得阻断子会话的通知')
    assert.equal(h.warnings.length, 1)
    assert.ok(
      h.warnings[0].startsWith(`${PACKAGE_NAME}: api-session/removed 通知失败（${ROOT_ID}）：`),
      `警告应带包名前缀并点名会话，实际：${h.warnings[0]}`,
    )
  })
})
