import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  installTaskReferenceLink, linkTasksFromReferences, referencedSessionIds, taskToAutoLink,
} from '../../lib/host/task-reference-link.js'

const oldSession = 'session-old-work'
const currentSession = 'session-current'

function mention(id: string): string {
  return `@[旧会话](dsh-session:${Buffer.from(JSON.stringify(id)).toString('base64url')})`
}

function task(overrides: Record<string, unknown> = {}) {
  return {
    id: 'task_one',
    title: 'DSH 适配',
    revision: 3,
    sessionIds: [oldSession],
    archived: false,
    ...overrides,
  } as never
}

function fakeStore(tasks: readonly unknown[]) {
  const updates: Array<{ id: string; expectedRevision: number; patch: unknown }> = []
  return {
    updates,
    listTasks: () => tasks as never,
    updateTask: async (id: string, expectedRevision: number, patch: unknown) => {
      updates.push({ id, expectedRevision, patch })
      return undefined
    },
  }
}

function fakeContext() {
  let registered: {
    name: string
    callback: (payload: unknown, next: () => Promise<unknown>) => Promise<unknown>
    options: unknown
  } | undefined
  let effects = 0
  const ctx = {
    on(name: string, callback: (payload: unknown, next: () => Promise<unknown>) => Promise<unknown>, options: unknown) {
      registered = { name, callback, options }
      return () => true
    },
    effect(callback: () => () => void) {
      effects += 1
      callback()
    },
    logger: { warn() {} },
  }
  return { ctx, registered: () => registered, effects: () => effects }
}

describe('引用会话自动补挂任务', () => {
  it('从 session-reference source 与 canonical mention 文本提取被引用会话并去重', () => {
    const messages = [
      { role: 'user', content: [{ type: 'text', text: `继续 ${mention(oldSession)}` }] },
      { role: 'user', content: [{ type: 'text', text: mention(oldSession) }] },
      {
        role: 'user',
        source: { kind: 'session-reference', references: [{ sessionId: 'session-from-source' }] },
        content: [{ type: 'text', text: '## Referenced sessions' }],
      },
      { role: 'assistant', content: [{ type: 'text', text: mention('session-assistant-text') }] },
    ]
    assert.deepEqual(referencedSessionIds(messages), [oldSession, 'session-from-source'])
  })

  it('只有唯一一个任务引用旧会话时自动补挂，并跳过已归档 / 已挂本会话 / 多候选', () => {
    assert.equal(taskToAutoLink([task()] as never, [oldSession], currentSession)?.id, 'task_one')
    assert.equal(taskToAutoLink([task({ archived: true })] as never, [oldSession], currentSession), undefined)
    assert.equal(taskToAutoLink([task({ sessionIds: [oldSession, currentSession] })] as never, [oldSession], currentSession), undefined)
    assert.equal(
      taskToAutoLink([task({ id: 'task_a' }), task({ id: 'task_b' })] as never, [oldSession], currentSession),
      undefined,
    )
    assert.equal(taskToAutoLink([task({ sessionIds: ['session-unrelated'] })] as never, [oldSession], currentSession), undefined)
  })

  it('补挂当前会话时带上 task revision 并保留原 sessionIds 顺序', async () => {
    const store = fakeStore([task()])
    const linked = await linkTasksFromReferences(store, currentSession, [
      { role: 'user', content: [{ type: 'text', text: `接着做 ${mention(oldSession)}` }] },
    ])
    assert.equal(linked, 'task_one')
    assert.deepEqual(store.updates, [{
      id: 'task_one',
      expectedRevision: 3,
      patch: { sessionIds: [oldSession, currentSession] },
    }])
  })

  it('已经挂在本会话任务上时不改别的任务', async () => {
    const store = fakeStore([task({ sessionIds: [oldSession, currentSession] }), task({ id: 'task_two' })])
    const linked = await linkTasksFromReferences(store, currentSession, [
      { role: 'user', source: { kind: 'session-reference', references: [{ sessionId: oldSession }] } },
    ])
    assert.equal(linked, undefined)
    assert.equal(store.updates.length, 0)
  })

  it('pre-step 钩子 prepend 注册，读取 next() 之后的引用上下文并自动补挂', async () => {
    const store = fakeStore([task()])
    const fake = fakeContext()
    installTaskReferenceLink(fake.ctx as never, store as never)
    assert.equal(fake.effects(), 1)
    const entry = fake.registered()
    assert.equal(entry?.name, 'agent/pre-step')
    assert.deepEqual(entry?.options, { prepend: true })
    const decision = {
      kind: 'enter',
      messages: [{
        role: 'user',
        source: { kind: 'session-reference', references: [{ sessionId: oldSession }] },
        content: [{ type: 'text', text: '## Referenced sessions' }],
      }],
    }
    const returned = await entry?.callback({
      agent: { id: currentSession, session: { header: { origin: undefined } } },
      messages: [],
    }, async () => decision)
    assert.equal(returned, decision)
    assert.equal(store.updates.length, 1)
    assert.equal(store.updates[0]?.id, 'task_one')
  })

  it('subagent 会话不自动补挂', async () => {
    const store = fakeStore([task()])
    const fake = fakeContext()
    installTaskReferenceLink(fake.ctx as never, store as never)
    const decision = { kind: 'enter', messages: [] }
    await fake.registered()?.callback({
      agent: { id: 'session-sub', session: { header: { origin: 'subagent' } } },
      messages: [{ role: 'user', source: { kind: 'session-reference', references: [{ sessionId: oldSession }] } }],
    }, async () => decision)
    assert.equal(store.updates.length, 0)
  })
})
