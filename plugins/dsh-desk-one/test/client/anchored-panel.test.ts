import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { computeAnchoredPanelPlacement } from '../../lib/client/tasks/anchoredPanel.js'


const viewport = { width: 1000, height: 900 }
const base = { viewport, width: 300, gap: 6, margin: 8, align: 'start' as const }

describe('锚定浮层定位', () => {
  it('下方空间足够时放在锚点下方', () => {
    const placement = computeAnchoredPanelPlacement({
      ...base,
      anchor: { top: 100, bottom: 124, left: 300, right: 450 },
      height: 200,
    })
    assert.deepEqual(placement, { side: 'below', top: 130, left: 300, width: 300, maxHeight: 762 })
  })

  it('下方放不下但上方放得下时翻到上方', () => {
    const placement = computeAnchoredPanelPlacement({
      ...base,
      anchor: { top: 600, bottom: 624, left: 300, right: 450 },
      height: 300,
    })
    assert.deepEqual(placement, { side: 'above', top: 294, left: 300, width: 300, maxHeight: 586 })
  })

  it('上下都放不下时选择空间更大的一侧，紧贴锚点并限制最大高度', () => {
    const above = computeAnchoredPanelPlacement({
      ...base,
      anchor: { top: 547, bottom: 571, left: 300, right: 450 },
      height: 747,
    })
    assert.deepEqual(above, { side: 'above', top: 8, left: 300, width: 300, maxHeight: 533 })

    const below = computeAnchoredPanelPlacement({
      ...base,
      anchor: { top: 300, bottom: 324, left: 300, right: 450 },
      height: 600,
    })
    assert.deepEqual(below, { side: 'below', top: 330, left: 300, width: 300, maxHeight: 562 })
  })

  it('水平方向按 start / end 对齐并夹在视口内', () => {
    const anchor = { top: 100, bottom: 124, left: 950, right: 990 }
    assert.equal(computeAnchoredPanelPlacement({ ...base, anchor, height: 200 }).left, 692)
    assert.equal(computeAnchoredPanelPlacement({ ...base, anchor, height: 200, align: 'end' }).left, 690)
    assert.equal(computeAnchoredPanelPlacement({ ...base, anchor, height: 200, width: 1200 }).width, 984)
  })
})
