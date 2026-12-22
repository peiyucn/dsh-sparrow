import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  anchorMatchesQuote, findQuoteInStream, measureRangeAnchor, measureRangeStartAnchor, normalizeQuote,
} from '../../lib/client/notebook/review/inline-anchor.js'

type RawTextChar = { readonly char: string; readonly nodeIndex: number; readonly offset: number }

function stream(text: string, nodeIndex = 0): RawTextChar[] {
  return [...text].map((char, index) => ({ char, nodeIndex, offset: index }))
}

describe('预览批注的引用文字 -> DOM 文本流定位', () => {
  it('选中一段文字能定位到文本流中的起止字符', () => {
    const raw = stream('第一段 文字换行继续')
    const match = findQuoteInStream(raw, '文字换行继续')
    assert.deepEqual(match, { startNode: 0, startOffset: 4, endNode: 0, endOffset: 10 })
  })

  it('跨节点 / 换行与多个空白的引用按空白折叠匹配', () => {
    const raw: (RawTextChar | null)[] = [
      ...stream('前文 第一段', 0),
      null,
      ...stream('第二段后续', 1),
    ]
    const match = findQuoteInStream(raw, '第一段\n\n第二段后续')
    assert.deepEqual(match, { startNode: 0, startOffset: 3, endNode: 1, endOffset: 5 })
  })

  it('找不到或空白引用返回 null，normalizeQuote 折叠空白', () => {
    assert.equal(findQuoteInStream(stream('正文'), '不存在'), null)
    assert.equal(findQuoteInStream(stream('正文'), '   '), null)
    assert.equal(normalizeQuote(' a \n  b '), 'a b')
  })

  it('同一段文字多次出现时按出现序号返回对应匹配', () => {
    const raw = stream('重复 重复 重复')
    assert.deepEqual(findQuoteInStream(raw, '重复', 1), { startNode: 0, startOffset: 3, endNode: 0, endOffset: 5 })
    assert.deepEqual(findQuoteInStream(raw, '重复', 2), { startNode: 0, startOffset: 6, endNode: 0, endOffset: 8 })
    assert.equal(findQuoteInStream(raw, '重复', 3), null)
    assert.equal(findQuoteInStream(raw, '重复', -1), null)
  })

  it('逻辑锚点只在偏移仍对应同一引用文字时成立', () => {
    const hash = 'document-v1'
    assert.equal(anchorMatchesQuote('重复 重复 重复', { start: 3, end: 5, documentHash: hash }, '重复'), true)
    assert.equal(anchorMatchesQuote('重复 重复 重复', { start: 3, end: 5, documentHash: hash }, '重复 重复'), false)
    assert.equal(anchorMatchesQuote('重复 重复 重复', { start: 99, end: 101, documentHash: hash }, '重复'), false)
    assert.equal(anchorMatchesQuote('重复 重复 重复', { start: 4, end: 4, documentHash: hash }, '重复'), false)
    assert.equal(anchorMatchesQuote('重复 重复 重复', { start: 3.5, end: 5, documentHash: hash }, '重复'), false)
  })
})



type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

function box(left: number, top: number, width: number, height: number): Box {
  return { left, top, width, height }
}

function rangeWith(rects: readonly Box[], bounds: Box): Range {
  return {
    getClientRects: () => rects,
    getBoundingClientRect: () => bounds,
  } as unknown as Range
}

const container = {
  getBoundingClientRect: () => ({ left: 100, top: 50 }),
  clientLeft: 2,
  clientTop: 3,
  scrollLeft: 10,
  scrollTop: 20,
} as unknown as HTMLElement


describe('选区批注浮钮的位置', () => {
  it('多行选区按首个可见文本片段定位，不取整段包围盒的最左边界', () => {
    const range = rangeWith([
      box(260, 180, 120, 20),
      box(110, 204, 300, 20),
    ], box(110, 180, 480, 44))
    assert.deepEqual(measureRangeStartAnchor(range, container), {
      top: 147, left: 168, bottom: 167, right: 288,
    })
    assert.deepEqual(measureRangeAnchor(range, container), {
      top: 147, left: 18, bottom: 191, right: 498,
    })
  })

  it('跳过零宽矩形，对齐第一个可见字符', () => {
    const range = rangeWith([
      box(255, 180, 0, 20),
      box(260, 180, 120, 20),
      box(110, 204, 300, 20),
    ], box(110, 180, 480, 44))
    assert.deepEqual(measureRangeStartAnchor(range, container), {
      top: 147, left: 168, bottom: 167, right: 288,
    })
  })

  it('没有可见片段时回退包围盒，完全不可见返回 null', () => {
    assert.deepEqual(measureRangeStartAnchor(rangeWith([], box(120, 200, 80, 16)), container), {
      top: 167, left: 28, bottom: 183, right: 108,
    })
    assert.equal(measureRangeStartAnchor(rangeWith([], box(120, 200, 0, 16)), container), null)
  })
})
