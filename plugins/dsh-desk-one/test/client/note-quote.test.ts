import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createNoteQuoteBridge } from '../../lib/client/note-quote.js'


function setup(options: { readonly key?: string | null; readonly accept?: boolean; readonly conversation?: boolean; readonly open?: boolean } = {}) {
  const key = options.key === null ? undefined : options.key ?? 'session-1'
  const calls: string[] = []
  const inserted: string[] = []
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
  const bridge = createNoteQuoteBridge()
  const detach = bridge.attach({
    uiSession: {
      adapter: {
        current: { getSnapshot: () => ({ key }) },
      },
    },
    sessions: {
      scope(id: string) {
        calls.push(`scope:${id}`)
        return id === key ? scope : undefined
      },
    },
    navigation: {
      startSession() {},
      ...options.open === false ? {} : { openSession(sessionId: string) { calls.push(`open:${sessionId}`) } },
    },
  })
  return { bridge, calls, inserted, detach }
}


describe('便签引用到对话', () => {
  it('用官方 composer 的 insertQuote 插入正文，然后回到当前对话并聚焦输入框', () => {
    const { bridge, calls, inserted } = setup()
    assert.deepEqual(bridge.quote('  便签正文\n第二行  '), { ok: true })
    assert.deepEqual(inserted, ['便签正文\n第二行'])
    assert.deepEqual(calls.slice(calls.indexOf('insertQuote')), ['insertQuote', 'open:session-1', 'focus'])
  })

  it('当前没有对话时不插入', () => {
    const { bridge, calls, inserted } = setup({ key: null })
    assert.equal(bridge.quote('正文').ok, false)
    assert.equal(inserted.length, 0)
    assert.ok(!calls.includes('insertQuote'))
  })

  it('空便签不调用官方输入框', () => {
    const { bridge, calls } = setup()
    assert.deepEqual(bridge.quote(' \n '), { ok: false, reason: 'empty' })
    assert.ok(!calls.includes('insertQuote'))
  })

  it('composer 拒绝插入时返回 unavailable，不切换对话', () => {
    const { bridge, calls } = setup({ accept: false })
    assert.deepEqual(bridge.quote('正文'), { ok: false, reason: 'unavailable' })
    assert.ok(!calls.some(call => call.startsWith('open:')))
  })

  it('缺少 conversation 或 navigation.openSession 时返回 unavailable', () => {
    assert.deepEqual(setup({ conversation: false }).bridge.quote('正文'), { ok: false, reason: 'unavailable' })
    assert.deepEqual(setup({ open: false }).bridge.quote('正文'), { ok: false, reason: 'unavailable' })
  })

  it('detach 后服务消失，引用失败', () => {
    const { bridge, detach } = setup()
    detach()
    assert.deepEqual(bridge.quote('正文'), { ok: false, reason: 'unavailable' })
  })
})
