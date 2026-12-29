import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { readEditCompare, writeEditCompare } from '../../lib/client/file-edit/revision-types.js'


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


describe('编辑对照预览偏好记忆', () => {
  it('默认关闭，写入后按上次选择读取', () => {
    withStorage((values) => {
      assert.equal(readEditCompare(), false)
      writeEditCompare(true)
      assert.equal(readEditCompare(), true)
      assert.equal(values.get('dsh-desk-one.edit-compare.v1'), '1')
      writeEditCompare(false)
      assert.equal(readEditCompare(), false)
      assert.equal(values.get('dsh-desk-one.edit-compare.v1'), '0')
    })
  })

  it('存储里是未知值时按关闭处理', () => {
    withStorage((values) => {
      values.set('dsh-desk-one.edit-compare.v1', 'yes')
      assert.equal(readEditCompare(), false)
    })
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
      assert.doesNotThrow(() => { writeEditCompare(true) })
      assert.equal(readEditCompare(), false)
    } finally {
      if (previous === undefined) Reflect.deleteProperty(globalThis, 'localStorage')
      else Object.defineProperty(globalThis, 'localStorage', previous)
    }
  })
})
