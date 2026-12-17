import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { reanchorAnnotations } from '../../lib/client/notebook/review/anchor.js'

const annotation = (overrides = {}) => ({
  id: 'a1',
  quote: 'beta',
  text: '检查这一行',
  startLine: 2,
  endLine: 2,
  createdAt: '2026-12-17T00:00:00.000Z',
  ...overrides,
})

describe('编辑后批注按引用文字重新定位', () => {
  it('在前方插入内容后，单行批注跟随原文移动到新行', () => {
    const result = reanchorAnnotations(
      [annotation()],
      ['inserted 1', 'inserted 2', 'alpha', 'beta', 'gamma'],
    )
    assert.equal(result.moved, 1)
    assert.equal(result.missing, 0)
    assert.deepEqual({ start: result.annotations[0]?.startLine, end: result.annotations[0]?.endLine }, { start: 4, end: 4 })
    assert.equal(result.annotations[0]?.id, 'a1')
  })

  it('多行引用跟随内容整体移动，并重新计算起止行', () => {
    const result = reanchorAnnotations(
      [annotation({ quote: 'alpha\nbeta', startLine: 1, endLine: 2 })],
      ['new 1', 'new 2', 'alpha', 'beta', 'gamma'],
    )
    assert.equal(result.moved, 1)
    assert.deepEqual({ start: result.annotations[0]?.startLine, end: result.annotations[0]?.endLine }, { start: 3, end: 4 })
  })

  it('位置没有变化的批注保持原样，不虚报 moved', () => {
    const original = annotation()
    const result = reanchorAnnotations([original], ['alpha', 'beta', 'gamma'])
    assert.equal(result.moved, 0)
    assert.equal(result.missing, 0)
    assert.equal(result.annotations[0], original)
  })

  it('重复引用优先选择离原行号最近的匹配', () => {
    const result = reanchorAnnotations(
      [annotation({ quote: 'dup', startLine: 6, endLine: 6 })],
      ['dup', 'one', 'two', 'three', 'dup', 'tail'],
    )
    assert.equal(result.moved, 1)
    assert.equal(result.annotations[0]?.startLine, 5)
    assert.equal(result.annotations[0]?.endLine, 5)
  })

  it('引用被删除或改写的批注不丢弃，也不假装定位；整篇批注不参与', () => {
    const missing = annotation({ id: 'missing', quote: 'not there' })
    const doc = annotation({ id: 'doc', scope: 'document', quote: 'anything', startLine: undefined, endLine: undefined })
    const result = reanchorAnnotations([missing, doc], ['alpha', 'beta'])
    assert.equal(result.missing, 1)
    assert.equal(result.moved, 0)
    assert.equal(result.annotations[0], missing)
    assert.equal(result.annotations[1], doc)
  })
})
