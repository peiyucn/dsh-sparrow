import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  normalizeRevisionViewMode, readRevisionViewMode, writeRevisionViewMode,
} from '../../lib/client/file-edit/revision-types.js'

function withStorage(run: (values: Map<string, string>, store: Storage) => void): void {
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
    run(values, store)
  } finally {
    if (previous === undefined) Reflect.deleteProperty(globalThis, 'localStorage')
    else Object.defineProperty(globalThis, 'localStorage', previous)
  }
}

describe('修订视图模式记忆', () => {
  it('按地址保存并读取合法模式，未知值回退 undefined', () => {
    withStorage((values) => {
      writeRevisionViewMode('dsh-resource://desk-one-edit/session/s/a.md', 'edit')
      assert.equal(readRevisionViewMode('dsh-resource://desk-one-edit/session/s/a.md'), 'edit')
      assert.equal(values.size, 1)
      values.set('dsh-desk-one.revision-view.v1:legacy-preview', 'preview')
      assert.equal(readRevisionViewMode('legacy-preview'), 'edit')
      values.set('dsh-desk-one.revision-view.v1:bad', 'dropdown')
      assert.equal(readRevisionViewMode('bad'), undefined)
      assert.equal(readRevisionViewMode('missing'), undefined)
    })
  })

  it('归一化只保留批注 / 编辑，旧预览与分栏视为编辑', () => {
    assert.equal(normalizeRevisionViewMode('annotate'), 'annotate')
    assert.equal(normalizeRevisionViewMode('edit'), 'edit')
    assert.equal(normalizeRevisionViewMode('preview'), 'edit')
    assert.equal(normalizeRevisionViewMode('split'), 'edit')
    assert.equal(normalizeRevisionViewMode('other'), undefined)
    assert.equal(normalizeRevisionViewMode(null), undefined)
  })

  it('浏览器存储不可用时读写都静默回退', () => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => { throw new Error('blocked') },
        setItem: () => { throw new Error('blocked') },
      },
    })
    try {
      assert.doesNotThrow(() => { writeRevisionViewMode('address', 'edit') })
      assert.equal(readRevisionViewMode('address'), undefined)
    } finally {
      if (previous === undefined) Reflect.deleteProperty(globalThis, 'localStorage')
      else Object.defineProperty(globalThis, 'localStorage', previous)
    }
  })
})
