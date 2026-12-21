import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { dismissReviewStartHint, readReviewStartHintDismissed } from '../../lib/client/notebook/review/start-hint.js'

function withStorage(run: (values: Map<string, string>) => void): void {
  const values = new Map<string, string>()
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
    clear: () => { values.clear() },
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size },
  } satisfies Storage
  Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true })
  try {
    run(values)
  } finally {
    if (previous === undefined) Reflect.deleteProperty(globalThis, 'localStorage')
    else Object.defineProperty(globalThis, 'localStorage', previous)
  }
}

describe('批注启动提示', () => {
  it('默认显示；点「知道了」后持久化为已关闭', () => {
    withStorage((values) => {
      assert.equal(readReviewStartHintDismissed(), false)
      dismissReviewStartHint()
      assert.equal(readReviewStartHintDismissed(), true)
      assert.equal(values.get('dsh-desk-one.review-start-hint.v1'), '1')
    })
  })

  it('存储不可用时按未关闭处理且不抛错', () => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => { throw new Error('blocked') },
        setItem: () => { throw new Error('blocked') },
      },
    })
    try {
      assert.equal(readReviewStartHintDismissed(), false)
      assert.doesNotThrow(() => { dismissReviewStartHint() })
    } finally {
      if (previous === undefined) Reflect.deleteProperty(globalThis, 'localStorage')
      else Object.defineProperty(globalThis, 'localStorage', previous)
    }
  })
})
