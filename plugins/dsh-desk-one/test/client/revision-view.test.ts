import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  DEFAULT_REVISION_VIEW_MODE, normalizeRevisionViewMode, readRevisionViewMode, resolveRevisionViewMode,
  revisionNavigationParams, writeRevisionViewMode,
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
      values.set('dsh-desk-one.revision-view.v2:legacy-preview', 'preview')
      assert.equal(readRevisionViewMode('legacy-preview'), 'edit')
      values.set('dsh-desk-one.revision-view.v2:bad', 'dropdown')
      assert.equal(readRevisionViewMode('bad'), undefined)
      assert.equal(readRevisionViewMode('missing'), undefined)
      values.set('dsh-desk-one.revision-view.v1:old-edit', 'edit')
      assert.equal(readRevisionViewMode('old-edit'), undefined)
    })
  })

  it('没有导航参数与本地记录时默认进入批注模式', () => {
    withStorage(() => {
      assert.equal(DEFAULT_REVISION_VIEW_MODE, 'annotate')
      assert.equal(resolveRevisionViewMode(undefined, 'fresh'), 'annotate')
      assert.equal(resolveRevisionViewMode('not-a-mode', 'fresh'), 'annotate')
    })
  })

  it('导航参数优先于本地记录，本地记录优先于默认值', () => {
    withStorage(() => {
      writeRevisionViewMode('a.md', 'edit')
      assert.equal(resolveRevisionViewMode(undefined, 'a.md'), 'edit')
      assert.equal(resolveRevisionViewMode('annotate', 'a.md'), 'annotate')
      writeRevisionViewMode('a.md', 'annotate')
      assert.equal(resolveRevisionViewMode('edit', 'a.md'), 'edit')
      assert.equal(resolveRevisionViewMode(undefined, 'a.md'), 'annotate')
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

describe('修订导航参数合并', () => {
  const identity = { path: 'notes/a.md', fileId: 'file-a', workspaceId: 'ws-a' }

  it('切模式时保留已有身份，并补齐缺失的批注目标', () => {
    assert.deepEqual(revisionNavigationParams(undefined, identity, 'annotate'), {
      ...identity,
      mode: 'annotate',
    })
    assert.deepEqual(revisionNavigationParams({ mode: 'edit' }, identity, 'annotate'), {
      ...identity,
      mode: 'annotate',
    })
    assert.deepEqual(
      revisionNavigationParams({ ...identity, mode: 'annotate', markOnOpen: true }, identity, 'edit'),
      { ...identity, mode: 'edit', markOnOpen: true },
    )
  })

  it('没有文件身份时只改变模式，不伪造或缺省键', () => {
    assert.deepEqual(revisionNavigationParams({ ...identity, mode: 'annotate' }, null, 'edit'), {
      ...identity,
      mode: 'edit',
    })
    assert.deepEqual(revisionNavigationParams(undefined, null, 'annotate'), { mode: 'annotate' })
  })
})
