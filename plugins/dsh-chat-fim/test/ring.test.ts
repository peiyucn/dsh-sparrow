

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { composerCardRect } from '../lib/client/ring.js'

interface FakeCard {
  getBoundingClientRect: () => { left: number, top: number, width: number, height: number }
}

interface FakeRoot {
  querySelector: (selector: string) => FakeCard | null
  queried?: string[]
}

function cardAt(left: number, top: number, width: number, height: number): FakeCard {
  return { getBoundingClientRect: () => ({ left, top, width, height }) }
}

function rootWith(card: FakeCard | null): FakeRoot {
  const queried: string[] = []
  return {
    queried,
    querySelector(selector: string) {
      queried.push(selector)
      return card
    },
  }
}

function anchorFor(scope: { content?: FakeRoot, phase?: FakeRoot }): HTMLElement {
  return {
    closest(selector: string) {
      if (selector === '[data-conversation-content]') return scope.content ?? null
      if (selector === '[data-phase]') return scope.phase ?? null
      return null
    },
  } as unknown as HTMLElement
}

describe('ring: composer 卡片矩形只在本会话的对话根内测量', () => {
  it('主会话：优先用 [data-conversation-content] 的卡片，忽略更外层的卡片', () => {
    const content = rootWith(cardAt(10, 20, 300, 40))
    const phase = rootWith(cardAt(999, 999, 999, 999))
    const rect = composerCardRect(anchorFor({ content, phase }))
    assert.deepEqual(rect, { x: 10, y: 20, width: 300, height: 40 })
    assert.deepEqual(content.queried, ['[data-composer-card]'], '只在对话根内查找一次')
    assert.deepEqual(phase.queried, [], '更外层的 [data-phase] 不参与')
  })

  it('嵌入式 occurrence（没有 [data-phase] 会话根）仍取自己对话根内的卡片', () => {
    const content = rootWith(cardAt(1, 2, 3, 4))
    const rect = composerCardRect(anchorFor({ content }))
    assert.deepEqual(rect, { x: 1, y: 2, width: 3, height: 4 })
  })

  it('没有对话根时退回 [data-phase]', () => {
    const phase = rootWith(cardAt(5, 6, 7, 8))
    const rect = composerCardRect(anchorFor({ phase }))
    assert.deepEqual(rect, { x: 5, y: 6, width: 7, height: 8 })
  })

  it('两者都没有时退回 document（兼容旧组合）', () => {
    const doc = rootWith(cardAt(11, 12, 13, 14))
    Object.defineProperty(globalThis, 'document', { value: doc, configurable: true })
    try {
      const rect = composerCardRect(anchorFor({}))
      assert.deepEqual(rect, { x: 11, y: 12, width: 13, height: 14 })
    } finally {
      delete (globalThis as { document?: unknown }).document
    }
  })

  it('锚点为空、卡片缺失、卡片零尺寸都不返回矩形', () => {
    Object.defineProperty(globalThis, 'document', { value: rootWith(null), configurable: true })
    try {
      assert.equal(composerCardRect(null), undefined)
    } finally {
      delete (globalThis as { document?: unknown }).document
    }
    assert.equal(composerCardRect(anchorFor({ content: rootWith(null) })), undefined)
    assert.equal(composerCardRect(anchorFor({ content: rootWith(cardAt(0, 0, 0, 0)) })), undefined)
  })
})
