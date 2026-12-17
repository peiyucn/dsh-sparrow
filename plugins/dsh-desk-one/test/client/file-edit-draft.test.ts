
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { FILE_EDIT_DRAFT_MAX_COUNT, FILE_EDIT_DRAFT_PREFIX } from '../../lib/constants.js'
import {
  clearEditDraft, editTabDirty, flushAllEditDrafts, flushEditDraft, readEditDraft,
  registerEditDraftFlusher, setEditTabDirty, subscribeEditTabDirty, writeEditDraft,
} from '../../lib/client/file-edit/draft.js'

function installStorage(): { store: Map<string, string>; restore: () => void } {
  const scope: { localStorage?: Storage } = globalThis
  const store = new Map<string, string>()
  scope.localStorage = {
    get length() { return store.size },
    key: (index: number) => [...store.keys()][index] ?? null,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value) },
    removeItem: (key: string) => { store.delete(key) },
    clear: () => { store.clear() },
  }
  return { store, restore: () => { delete scope.localStorage } }
}

function draft(path: string, savedAt: number, text = 'draft') {
  return { absolutePath: path, text, baseVersion: 'v1', newline: 'lf' as const, bom: false, savedAt }
}

describe('文件编辑浏览器草稿', () => {
  it('按绝对路径保存与清除，损坏数据按无草稿处理', () => {
    const fake = installStorage()
    try {
      assert.equal(writeEditDraft(draft('/notes/a.md', 1)), true)
      const stored = readEditDraft('/notes/a.md')
      assert.equal(stored?.text, 'draft')
      assert.equal(readEditDraft('/notes/other.md'), undefined)
      clearEditDraft('/notes/a.md')
      assert.equal(readEditDraft('/notes/a.md'), undefined)
      fake.store.set(`${FILE_EDIT_DRAFT_PREFIX}/notes/bad.md`, '{not json')
      assert.equal(readEditDraft('/notes/bad.md'), undefined)
      fake.store.set(`${FILE_EDIT_DRAFT_PREFIX}/notes/wrong.md`, JSON.stringify(draft('/other.md', 1)))
      assert.equal(readEditDraft('/notes/wrong.md'), undefined)
    } finally {
      fake.restore()
    }
  })

  it('超过条数上限时清理最旧草稿', () => {
    const fake = installStorage()
    try {
      for (let index = 0; index <= FILE_EDIT_DRAFT_MAX_COUNT; index += 1) {
        assert.equal(writeEditDraft(draft(`/notes/${index}.md`, index)), true)
      }
      assert.equal(readEditDraft('/notes/0.md'), undefined)
      assert.ok(readEditDraft('/notes/1.md') !== undefined)
      assert.ok(readEditDraft(`/notes/${FILE_EDIT_DRAFT_MAX_COUNT}.md`) !== undefined)
    } finally {
      fake.restore()
    }
  })

  it('关闭 tab 时同步 flush 当前草稿，并正确移除 flusher', () => {
    const fake = installStorage()
    try {
      let calls = 0
      const off = registerEditDraftFlusher('addr-a', () => { calls += 1; writeEditDraft(draft('/notes/a.md', 2)) })
      flushEditDraft('addr-a')
      assert.equal(calls, 1)
      flushAllEditDrafts()
      assert.equal(calls, 2)
      assert.equal(readEditDraft('/notes/a.md')?.savedAt, 2)
      off()
      flushEditDraft('addr-a')
      assert.equal(calls, 2)
    } finally {
      fake.restore()
    }
  })

  it('标题脏标记按地址通知订阅者', () => {
    const address = 'test://dirty-address'
    let notifications = 0
    const off = subscribeEditTabDirty(() => { notifications += 1 })
    try {
      setEditTabDirty(address, true)
      assert.equal(editTabDirty(address), true)
      const before = notifications
      setEditTabDirty(address, true)
      assert.equal(notifications, before)
      setEditTabDirty(address, false)
      assert.equal(editTabDirty(address), false)
      assert.ok(notifications > before)
    } finally {
      off()
      setEditTabDirty(address, false)
    }
  })
})
