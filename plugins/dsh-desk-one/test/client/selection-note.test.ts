
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, it } from 'node:test'
import { MAX_BODY_CHARS } from '../../lib/constants.js'
import { SelectionNoteAction } from '../../lib/client/selection/SelectionNoteAction.js'
import {
  dismissSelectionNotice, selectionNoticeSnapshot, showSelectionNotice, subscribeSelectionNotice,
} from '../../lib/client/selection/notice.js'
import { selectionTextProblem } from '../../lib/client/selection/text.js'

describe('选区存到便签', () => {
  it('校验空白与长度上限，使用现有便签 20000 字符约束', () => {
    assert.equal(selectionTextProblem(''), 'empty')
    assert.equal(selectionTextProblem('  \n\t'), 'empty')
    assert.equal(selectionTextProblem('一段选区'), undefined)
    assert.equal(selectionTextProblem('x'.repeat(MAX_BODY_CHARS)), undefined)
    assert.equal(selectionTextProblem('x'.repeat(MAX_BODY_CHARS + 1)), 'too-long')
  })

  it('动作按钮在选区胶囊内渲染，标签来自字典且不抢占指针', () => {
    const t = (key: string) => key === 'selection.save' ? '存到便签' : key
    const html = renderToStaticMarkup(createElement(SelectionNoteAction, {
      createNote: async () => ({}),
      readText: () => '选中的文字',
      clearSelection: () => {},
      dismiss: () => {},
      t,
    } as never))
    assert.match(html, /^<button /u)
    assert.match(html, /class="dsh-desk-selection-action"/u)
    assert.match(html, /type="button"/u)
    assert.match(html, />存到便签<\/button>/u)
  })

  it('Toast 通知按序号更新并忽略旧的关闭回调', () => {
    let notifications = 0
    const off = subscribeSelectionNotice(() => { notifications += 1 })
    try {
      showSelectionNotice('已存到便签', true)
      const first = selectionNoticeSnapshot()
      assert.ok(first !== null)
      assert.equal(first.text, '已存到便签')
      showSelectionNotice('后一条', false)
      const second = selectionNoticeSnapshot()
      assert.ok(second !== null)
      assert.ok(second.serial > first.serial)
      dismissSelectionNotice(first.serial)
      assert.equal(selectionNoticeSnapshot(), second)
      dismissSelectionNotice(second.serial)
      assert.equal(selectionNoticeSnapshot(), null)
      assert.ok(notifications >= 3)
    } finally {
      off()
      const remaining = selectionNoticeSnapshot()
      if (remaining !== null) dismissSelectionNotice(remaining.serial)
    }
  })
})
