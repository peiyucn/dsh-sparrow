import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { anchorMatchesQuote, findQuoteInStream, normalizeQuote } from '../../lib/client/notebook/review/inline-anchor.js'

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
