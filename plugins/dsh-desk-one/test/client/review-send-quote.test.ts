import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createReviewBridge } from '../../lib/client/notebook/review-bridge.js'


function setup(options: { readonly fullscreen?: boolean; readonly accepted?: boolean; readonly exitThrows?: boolean } = {}) {
  const calls: string[] = []
  const inserted: string[] = []
  const fullscreen = options.fullscreen ?? true
  const bridge = createReviewBridge()
  bridge.attachSidebar({
    isFullscreen: () => fullscreen,
    exitFullscreen() {
      calls.push('exitFullscreen')
      if (options.exitThrows === true) throw new Error('exit failed')
    },
  } as never)
  const scope = {
    get(name: string): unknown {
      if (name !== 'conversation') return undefined
      return {
        input: {
          for() {
            return {
              insertQuote(text: string) {
                calls.push('insertQuote')
                inserted.push(text)
                return options.accepted ?? true
              },
              focus() { calls.push('focus') },
            }
          },
        },
      }
    },
  }
  bridge.attachSessions({
    scope: (id: string) => id === 'session-1' ? scope : undefined,
  } as never)
  return { bridge, calls, inserted }
}


describe('批注交给 AI 处理', () => {
  it('全屏时官方 insertQuote 成功后退出全屏并聚焦 composer', () => {
    const { bridge, calls, inserted } = setup({ fullscreen: true })
    assert.equal(bridge.sendQuote('session-1', '编号批注正文'), true)
    assert.deepEqual(inserted, ['编号批注正文'])
    assert.deepEqual(calls, ['insertQuote', 'exitFullscreen', 'focus'])
  })

  it('非全屏时只插入并聚焦，不碰全屏状态', () => {
    const { bridge, calls } = setup({ fullscreen: false })
    assert.equal(bridge.sendQuote('session-1', '正文'), true)
    assert.deepEqual(calls, ['insertQuote', 'focus'])
  })

  it('insertQuote 被拒绝时不退出全屏也不移动焦点', () => {
    const { bridge, calls } = setup({ fullscreen: true, accepted: false })
    assert.equal(bridge.sendQuote('session-1', '正文'), false)
    assert.deepEqual(calls, ['insertQuote'])
  })

  it('退出全屏抛错不影响已成功放进 composer 的引用', () => {
    const { bridge, calls } = setup({ fullscreen: true, exitThrows: true })
    assert.equal(bridge.sendQuote('session-1', '正文'), true)
    assert.deepEqual(calls, ['insertQuote', 'exitFullscreen', 'focus'])
  })
})
