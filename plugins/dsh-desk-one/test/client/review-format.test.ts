
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  annotationsByLine, annotationMessage, isSaveShortcut, lineRangeText, locateQuoteInSource, quoteBlock, selectedRangeOf,
} from '../../lib/client/notebook/review/format.js'


const annotation = (overrides = {}) => ({
  id: 'a1',
  quote: 'line one\nline two',
  text: 'please tighten this',
  startLine: 2,
  endLine: 3,
  createdAt: '2026-11-14T00:00:00.000Z',
  ...overrides,
})

describe('审阅批注格式化（纯函数）', () => {
  it('quoteBlock 每行加引用前缀', () => {
    assert.equal(quoteBlock('a\nb'), '> a\n> b')
    assert.equal(quoteBlock(''), '> ')
  })

  it('选区范围：composer 优先，否则用 live selection', () => {
    assert.deepEqual(selectedRangeOf({ startLine: 4, endLine: 6 }, { startLine: 1, endLine: 2 }), { start: 4, end: 6 })
    assert.deepEqual(selectedRangeOf({ startLine: 4 }, null), { start: 4, end: 4 })
    assert.deepEqual(selectedRangeOf(null, { startLine: 1, endLine: 2 }), { start: 1, end: 2 })
    assert.equal(selectedRangeOf(null, null), undefined)
    assert.equal(selectedRangeOf({ startLine: undefined }, null), undefined)
  })

  it('选中的渲染文字可回查源码行号：精确匹配与空白折叠匹配，找不到返回 undefined', () => {
    const source = '# 标题\n\n第一段 文字\n换行继续\n\n| 列A | 列B |\n|---|---|\n| 值一 | 值二 |\n'
    assert.deepEqual(locateQuoteInSource(source, '第一段 文字'), { start: 3, end: 3 })
    assert.deepEqual(locateQuoteInSource(source, '第一段 文字 换行继续'), { start: 3, end: 4 })
    assert.deepEqual(locateQuoteInSource(source, '值一'), { start: 8, end: 8 })
    assert.equal(locateQuoteInSource(source, '不存在的文字'), undefined)
    assert.equal(locateQuoteInSource(source, '   '), undefined)
  })

  it('单行选区显示“第 11 行”，多行才显示起止范围', () => {
    const t = (key: string, vars?: Record<string, string | number>) => (
      key === 'review.lineSingle' ? `第 ${vars?.line} 行` : `第 ${vars?.start}–${vars?.end} 行`
    )
    assert.equal(lineRangeText(t as never, 11, 11), '第 11 行')
    assert.equal(lineRangeText(t as never, 11, undefined), '第 11 行')
    assert.equal(lineRangeText(t as never, 11, 14), '第 11–14 行')
  })

  it('annotationsByLine 展开覆盖的每一行，没有 endLine 的批注不参与', () => {
    const byLine = annotationsByLine([
      annotation(),
      annotation({ id: 'noend', startLine: 2, endLine: undefined }),
    ])
    assert.deepEqual([...byLine.keys()], [2, 3])
    assert.deepEqual(byLine.get(2)?.map(item => item.id), ['a1'])
    assert.deepEqual(byLine.get(3)?.map(item => item.id), ['a1'])
  })

  it('提交批次格式与 spec 07 一致：编号 / 文件 / 精确行号 / 引用 / 意见', () => {
    const text = annotationMessage('Diary/x.md', [annotation(), annotation({ id: 'a2', startLine: 9, endLine: 9 })])
    assert.equal(text, [
      '【批注 1】文件：Diary/x.md',
      '行号：2-3',
      '> line one',
      '> line two',
      '意见：please tighten this',
      '',
      '【批注 2】文件：Diary/x.md',
      '行号：9',
      '> line one',
      '> line two',
      '意见：please tighten this',
    ].join('\n'))
  })

  it('没有行号的旧批注不输出行号行，也不再有整篇范围特例', () => {
    const text = annotationMessage('Diary/x.md', [annotation({ startLine: undefined, endLine: undefined })])
    assert.equal(text, '【批注 1】文件：Diary/x.md\n> line one\n> line two\n意见：please tighten this')
  })

  it('空批次返回空串', () => {
    assert.equal(annotationMessage('Diary/x.md', []), '')
  })

  it('批注保存快捷键识别 Ctrl+S / Cmd+S，忽略 Alt 与普通 s', () => {
    const key = (overrides: { key?: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean } = {}) => ({
      key: 's', metaKey: false, ctrlKey: false, altKey: false, ...overrides,
    })
    assert.equal(isSaveShortcut(key({ ctrlKey: true })), true)
    assert.equal(isSaveShortcut(key({ metaKey: true, key: 'S' })), true)
    assert.equal(isSaveShortcut(key()), false)
    assert.equal(isSaveShortcut(key({ ctrlKey: true, altKey: true })), false)
    assert.equal(isSaveShortcut(key({ ctrlKey: true, key: 'a' })), false)
  })
})
