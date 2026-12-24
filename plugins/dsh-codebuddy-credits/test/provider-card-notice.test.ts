import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { buildCardCss } from '../lib/client/styles.js'
import * as settingsRow from '../lib/client/settings-row.js'

const CARD_SOURCE = await readFile(new URL('../src/client/CodeBuddyProviderCard.tsx', import.meta.url), 'utf8')
const ROW_SOURCE = await readFile(new URL('../src/client/settings-row.ts', import.meta.url), 'utf8')

describe('settings provider card：保存成功提示改在自有 React 内容中', () => {
  it('提示由卡片 JSX 渲染，保留 role=status / aria-live=polite / 样式类', () => {
    const start = CARD_SOURCE.indexOf('if (pending || !showEditor)')
    const end = CARD_SOURCE.indexOf('className={`${CCB_CLASS.cardRoot} ${CCB_CLASS.cardEditor}`}', start)
    assert.ok(start !== -1 && end > start, '找不到折叠分支')
    const collapsed = CARD_SOURCE.slice(start, end)
    assert.match(collapsed, /savedNotice \? CCB_CLASS\.cardRoot : `\$\{CCB_CLASS\.cardRoot\} \$\{CCB_CLASS\.cardRootHidden\}`/u,
      '有提示时折叠根仍可见，无提示时保持隐藏')
    assert.match(collapsed,
      /<p role="status" aria-live="polite" className=\{CCB_CLASS\.cardNotice\}>\{t\('saved\.provider'\)\}<\/p>/u)
    assert.match(buildCardCss(), /\.ccb-card-notice\s*\{/u)
  })

  it('保存成功自动收起编辑器并显示提示；下次编辑 / 取消 / 清空清掉提示', () => {
    const saveBlock = CARD_SOURCE.slice(CARD_SOURCE.indexOf('const save = async'), CARD_SOURCE.indexOf('const cancel ='))
    assert.match(saveBlock, /setSavedNotice\(true\)/u)
    assert.match(saveBlock, /setEditing\(false\)/u)
    const cancelBlock = CARD_SOURCE.slice(CARD_SOURCE.indexOf('const cancel ='), CARD_SOURCE.indexOf('const clearKey ='))
    assert.match(cancelBlock, /setSavedNotice\(false\)/u)
    const clearBlock = CARD_SOURCE.slice(CARD_SOURCE.indexOf('const clearKey ='), CARD_SOURCE.indexOf('const account = status?.account'))
    assert.match(clearBlock, /setSavedNotice\(false\)/u)
    assert.match(CARD_SOURCE, /if \(editing\) setSavedNotice\(false\)/u)
  })
})

describe('settings-row：只保留 Edit 捕获 / setup 判定，不再手插官方 DOM', () => {
  it('删除 notice mutation 与清理逻辑', () => {
    assert.equal('insertSavedNotice' in settingsRow, false)
    assert.ok(!/insertSavedNotice|insertBefore|createElement\(['"]p['"]\)|CCB_CLASS/u.test(ROW_SOURCE))
    assert.ok(!/document\./u.test(ROW_SOURCE), 'settings-row 不再直接操作 document')
    assert.ok(!/insertSavedNotice|insertBefore/u.test(CARD_SOURCE), '卡片不再调用手插 DOM 提示')
  })

  it('仍保留官方行头 Edit 捕获与 setup 自动展开', () => {
    assert.equal(typeof settingsRow.isRowEditTrigger, 'function')
    assert.equal(typeof settingsRow.shouldAutoExpandSetup, 'function')
    assert.match(CARD_SOURCE, /isRowEditTrigger\(rootRef\.current, event\.target\)/u)
    assert.match(CARD_SOURCE, /document\.addEventListener\('click', onClickCapture, true\)/u)
    assert.match(CARD_SOURCE, /document\.removeEventListener\('click', onClickCapture, true\)/u)
    assert.match(CARD_SOURCE, /event\.preventDefault\(\)/u)
    assert.match(CARD_SOURCE, /event\.stopPropagation\(\)/u)
    assert.match(CARD_SOURCE, /setEditing\(value => !value\)/u)
    assert.match(CARD_SOURCE, /shouldAutoExpandSetup\(rootRef\.current\)/u)
  })

  it('Edit 命中与 setup 判定的纯逻辑保持可用', () => {
    const globalNode = globalThis as { Node?: unknown }
    const originalNode = globalNode.Node
    class FakeNode {}
    globalNode.Node = FakeNode
    try {
      const editButton = Object.assign(new FakeNode(), { contains: () => false })
      const otherTarget = new FakeNode()
      const actions = { querySelector: (selector: string) => (selector === 'button:first-of-type' ? editButton : null) }
      const head = { querySelector: (selector: string) => (selector === ':scope > span:last-child' ? actions : null) }
      const li = { querySelector: (selector: string) => (selector === ':scope > div:first-child' ? head : null) }
      const root = { closest: () => li } as unknown as HTMLElement
      assert.equal(settingsRow.isRowEditTrigger(root, editButton as unknown as EventTarget), true)
      assert.equal(settingsRow.isRowEditTrigger(root, otherTarget as unknown as EventTarget), false)
      assert.equal(settingsRow.isRowEditTrigger(root, null), false)
      assert.equal(settingsRow.shouldAutoExpandSetup(root), false)
      const setupHead = { querySelector: () => null }
      const setupRoot = { closest: () => ({ querySelector: () => setupHead }) } as unknown as HTMLElement
      assert.equal(settingsRow.shouldAutoExpandSetup(setupRoot), true)
      assert.equal(settingsRow.shouldAutoExpandSetup(null), false)
    } finally {
      if (originalNode === undefined) delete globalNode.Node
      else globalNode.Node = originalNode
    }
  })
})
