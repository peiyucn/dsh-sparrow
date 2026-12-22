import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { outlineActiveIndex, outlineDepth, outlineHeadingLevel } from '../../lib/client/notebook/review/outline.js'
import {
  ANNOTATION_SIDEBAR_MIN_PX, OUTLINE_SIDEBAR_MIN_PX, OUTLINE_SIDEBAR_WIDTH_PX,
  isWideAnnotationLayout, isWideOutlineLayout,
} from '../../lib/client/notebook/review/hooks/useWideLayout.js'


describe('Markdown 目录栏纯逻辑', () => {
  it('标题级别只接受 h1 到 h6', () => {
    assert.equal(outlineHeadingLevel('H1'), 1)
    assert.equal(outlineHeadingLevel('h3'), 3)
    assert.equal(outlineHeadingLevel('h6'), 6)
    assert.equal(outlineHeadingLevel('h7'), null)
    assert.equal(outlineHeadingLevel('p'), null)
  })

  it('按视口上方阅读线选出最后一个经过的标题', () => {
    assert.equal(outlineActiveIndex([], 100, false), -1)
    assert.equal(outlineActiveIndex([120, 300, 500], 100, false), 0)
    assert.equal(outlineActiveIndex([-900, -200, 60, 200], 100, false), 2)
    assert.equal(outlineActiveIndex([-900, -200, 60, 200], 100, true), 3)
  })

  it('按相对最小标题级别缩进，最多缩进四级', () => {
    assert.equal(outlineDepth(1, 1), 0)
    assert.equal(outlineDepth(3, 1), 2)
    assert.equal(outlineDepth(6, 2), 4)
    assert.equal(outlineDepth(1, 3), 0)
  })

  it('目录栏比批注栏需要更宽的舞台，并一起出现在足够宽时', () => {
    assert.equal(ANNOTATION_SIDEBAR_MIN_PX, 920)
    assert.equal(OUTLINE_SIDEBAR_MIN_PX, 1180)
    assert.equal(OUTLINE_SIDEBAR_WIDTH_PX, 200)
    assert.equal(isWideAnnotationLayout(919), false)
    assert.equal(isWideAnnotationLayout(920), true)
    assert.equal(isWideOutlineLayout(1179), false)
    assert.equal(isWideOutlineLayout(1180), true)
    assert.equal(isWideAnnotationLayout(1180), true)
  })
})
