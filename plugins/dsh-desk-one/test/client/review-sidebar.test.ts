import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isWideAnnotationLayout, ANNOTATION_SIDEBAR_MIN_PX } from '../../lib/client/notebook/review/hooks/useWideLayout.js'
import { isSidebarGroupActive, reviewSidebarGroups } from '../../lib/client/notebook/review/components/ReviewSidebar.js'
import { nextOpenAnnotationId } from '../../lib/client/notebook/review/hooks/useReviewInteraction.js'


const annotation = (id: string, start: number, end: number, quote = '重复') => ({
  id,
  quote,
  text: `意见-${id}`,
  createdAt: '2026-12-22T00:00:00.000Z',
  textAnchor: { start, end, documentHash: 'doc-v1' },
})

const resolved = (id: string, start: number, end: number) => ({
  annotation: annotation(id, start, end),
  range: { startContainer: null } as unknown as Range,
  key: `${start}:${end}`,
  anchor: { start, end, documentHash: 'doc-v1' },
})

describe('宽屏批注侧栏纯逻辑', () => {
  it('只有容器宽度达到阈值才启用侧栏', () => {
    assert.equal(ANNOTATION_SIDEBAR_MIN_PX, 920)
    assert.equal(isWideAnnotationLayout(919), false)
    assert.equal(isWideAnnotationLayout(920), true)
    assert.equal(isWideAnnotationLayout(1100), true)
  })

  it('同一处重复批注归为一个侧栏分组，无法定位的批注单独保留', () => {
    const groups = reviewSidebarGroups(
      [annotation('a1', 10, 12), annotation('a2', 10, 12), annotation('a3', 30, 32), annotation('lost', 0, 0)],
      [resolved('a1', 10, 12), resolved('a2', 10, 12), resolved('a3', 30, 32)],
    )
    assert.deepEqual(
      groups.map(group => ({ key: group.key, ids: group.annotations.map(item => item.id), resolved: group.resolved })),
      [
        { key: '10:12', ids: ['a1', 'a2'], resolved: true },
        { key: '30:32', ids: ['a3'], resolved: true },
        { key: 'unresolved:lost', ids: ['lost'], resolved: false },
      ],
    )
  })

  it('同组多条批注合并显示，点击任一条都指向同一个锚点', () => {
    const groups = reviewSidebarGroups(
      [annotation('a1', 10, 12), annotation('a2', 10, 12)],
      [resolved('a1', 10, 12), resolved('a2', 10, 12)],
    )
    assert.equal(groups.length, 1)
    assert.deepEqual(groups[0]?.annotations.map(item => item.id), ['a1', 'a2'])
    assert.equal(isSidebarGroupActive('10:12', '10:12'), true)
    assert.equal(isSidebarGroupActive('10:12', '20:22'), false)
    assert.equal(isSidebarGroupActive('10:12', null), false)
  })

  it('点击同一处高亮切换收起，点击其他处切换到另一处', () => {
    const keys: Record<string, string> = { a1: '10:12', a2: '10:12', b1: '20:22' }
    const groupKeyOf = (id: string | null | undefined) => (id === null || id === undefined ? null : keys[id] ?? null)
    const a1 = annotation('a1', 10, 12)
    const b1 = annotation('b1', 20, 22)
    assert.equal(nextOpenAnnotationId(null, a1, groupKeyOf), 'a1')
    assert.equal(nextOpenAnnotationId('a1', a1, groupKeyOf), null)
    assert.equal(nextOpenAnnotationId('a1', b1, groupKeyOf), 'b1')
    assert.equal(nextOpenAnnotationId('b1', undefined, groupKeyOf), null)
  })
})
