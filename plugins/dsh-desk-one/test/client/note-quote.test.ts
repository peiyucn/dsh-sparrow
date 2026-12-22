import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createNoteQuoteBridge } from '../../lib/client/note-quote.js'


interface Snapshot { readonly key?: string | undefined }

function createCurrent(key?: string) {
  let value: Snapshot = { key }
  const listeners = new Set<() => void>()
  return {
    current: {
      getSnapshot: () => value,
      subscribe(listener: () => void) {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      },
    },
    setKey(next: string | undefined) {
      value = { key: next }
      for (const listener of [...listeners]) listener()
    },
  }
}


function setup(options: {
  readonly key?: string | null
  readonly accept?: boolean
  readonly conversation?: boolean
  readonly open?: boolean
  readonly timeoutMs?: number
  readonly onCreate?: (current: ReturnType<typeof createCurrent>) => void
} = {}) {
  const calls: string[] = []
  const inserted: string[] = []
  const current = createCurrent(options.key === null ? undefined : options.key ?? 'session-1')
  const scope = {
    get(name: string): unknown {
      if (name !== 'conversation' || options.conversation === false) return undefined
      return {
        input: {
          for(target: unknown) {
            calls.push(target === scope ? 'scope' : 'wrong-scope')
            return {
              insertQuote(text: string) {
                calls.push('insertQuote')
                inserted.push(text)
                return options.accept ?? true
              },
              focus() { calls.push('focus') },
            }
          },
        },
      }
    },
  }
  const bridge = createNoteQuoteBridge({ sessionTimeoutMs: options.timeoutMs ?? 500 })
  const detach = bridge.attach({
    uiSession: { adapter: { current: current.current } },
    sessions: {
      scope(id: string) {
        calls.push(`scope:${id}`)
        return id === current.current.getSnapshot().key ? scope : undefined
      },
    },
    navigation: {
      startSession(...args: unknown[]) {
        calls.push(args.length === 0 ? 'startSession' : `startSession:${String(args[0])}`)
        if (options.onCreate !== undefined) options.onCreate(current)
        else if (current.current.getSnapshot().key === undefined) current.setKey('session-new')
      },
      ...options.open === false ? {} : { openSession(sessionId: string) { calls.push(`open:${sessionId}`) } },
    },
  })
  return { bridge, calls, inserted, detach, current }
}


describe('便签引用到对话', () => {
  it('当前有对话时直接用官方 composer 的 insertQuote 插入正文，然后回到该对话并聚焦输入框', async () => {
    const { bridge, calls, inserted } = setup()
    assert.deepEqual(await bridge.quote('  便签正文\n第二行  '), { ok: true })
    assert.deepEqual(inserted, ['便签正文\n第二行'])
    assert.ok(!calls.some(call => call.startsWith('startSession')))
    assert.deepEqual(calls.slice(calls.indexOf('insertQuote')), ['insertQuote', 'open:session-1', 'focus'])
  })

  it('当前没有对话时用官方 startSession 新建会话，再把引用放进新会话输入框', async () => {
    const { bridge, calls, inserted } = setup({ key: null })
    assert.deepEqual(await bridge.quote('新会话里的便签'), { ok: true })
    assert.deepEqual(inserted, ['新会话里的便签'])
    const start = calls.indexOf('startSession')
    assert.ok(start >= 0, '没有会话时必须走 startSession')
    assert.ok(start < calls.indexOf('insertQuote'), '新建会话发生在引用插入之前')
    assert.ok(calls.includes('scope:session-new'))
    assert.ok(calls.includes('open:session-new'))
    assert.ok(calls.includes('focus'))
  })

  it('空便签不调用官方输入框，也不新建会话', async () => {
    const { bridge, calls } = setup()
    assert.deepEqual(await bridge.quote(' \n '), { ok: false, reason: 'empty' })
    assert.ok(!calls.includes('insertQuote'))
    assert.ok(!calls.some(call => call.startsWith('startSession')))
  })

  it('composer 拒绝插入时返回 unavailable，不切换对话', async () => {
    const { bridge, calls } = setup({ accept: false })
    assert.deepEqual(await bridge.quote('正文'), { ok: false, reason: 'unavailable' })
    assert.ok(!calls.some(call => call.startsWith('open:')))
  })

  it('缺少 conversation 或 navigation.openSession 时返回 unavailable', async () => {
    assert.deepEqual(await setup({ conversation: false }).bridge.quote('正文'), { ok: false, reason: 'unavailable' })
    assert.deepEqual(await setup({ open: false }).bridge.quote('正文'), { ok: false, reason: 'unavailable' })
  })

  it('新建会话超时返回 create-failed，并清掉等待订阅', async () => {
    const { bridge, calls, inserted, current } = setup({ key: null, onCreate: () => {}, timeoutMs: 20 })
    assert.deepEqual(await bridge.quote('正文'), { ok: false, reason: 'create-failed' })
    assert.equal(inserted.length, 0)
    current.setKey('session-late')
    await Promise.resolve()
    assert.equal(inserted.length, 0)
    assert.ok(!calls.some(call => call.startsWith('open:')))
  })

  it('startSession 抛错时返回 create-failed，不插入引用', async () => {
    const { bridge, inserted } = setup({ key: null, onCreate: () => { throw new Error('boom') } })
    assert.deepEqual(await bridge.quote('正文'), { ok: false, reason: 'create-failed' })
    assert.equal(inserted.length, 0)
  })

  it('等待新会话时 detach，迟到的会话不会插入引用', async () => {
    const { bridge, inserted, detach, current } = setup({ key: null, onCreate: () => {}, timeoutMs: 500 })
    const pending = bridge.quote('正文')
    detach()
    current.setKey('session-late')
    assert.deepEqual(await pending, { ok: false, reason: 'unavailable' })
    assert.equal(inserted.length, 0)
  })

  it('detach 后服务消失，引用失败', async () => {
    const { bridge, detach } = setup()
    detach()
    assert.deepEqual(await bridge.quote('正文'), { ok: false, reason: 'unavailable' })
  })
})
