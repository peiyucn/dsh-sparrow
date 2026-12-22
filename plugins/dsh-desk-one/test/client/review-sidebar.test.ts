import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isWideAnnotationLayout, ANNOTATION_SIDEBAR_MIN_PX } from '../../lib/client/notebook/review/hooks/useWideLayout.js'
import { isSidebarGroupActive, reviewSidebarGroups } from '../../lib/client/notebook/review/sidebar-groups.js'
import { nextOpenAnnotationId } from '../../lib/client/notebook/review/hooks/useReviewInteraction.js'
import { normalizeSidebarMode } from '../../lib/client/notebook/review/sidebar-mode.js'
import { followLeaderPath, stackFollowItems } from '../../lib/client/notebook/review/hooks/useReviewSidebarLayout.js'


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

  it('展示模式只接受 list / follow，缺省为列表并用 localStorage 记住', () => {
    assert.equal(normalizeSidebarMode('follow'), 'follow')
    assert.equal(normalizeSidebarMode('list'), 'list')
    assert.equal(normalizeSidebarMode(undefined), 'list')
    assert.equal(normalizeSidebarMode('weird'), 'list')
  })
})

describe('跟随模式排列算法', () => {
  it('按正文位置排序并保留间距，不重叠', () => {
    const placed = stackFollowItems([
      { key: 'b', top: 200, height: 60 },
      { key: 'a', top: 100, height: 60 },
    ])
    assert.deepEqual(placed, [
      { key: 'a', top: 100, height: 60 },
      { key: 'b', top: 200, height: 60 },
    ])
  })

  it('两张卡片位置重叠时后者下移，保持 gap', () => {
    const placed = stackFollowItems([
      { key: 'a', top: 100, height: 60 },
      { key: 'b', top: 110, height: 40 },
    ])
    assert.deepEqual(placed, [
      { key: 'a', top: 100, height: 60 },
      { key: 'b', top: 168, height: 40 },
    ])
  })

  it('排序后逆序或乱序输入也保持稳定', () => {
    const placed = stackFollowItems([
      { key: 'c', top: 20, height: 30 },
      { key: 'a', top: 20, height: 30 },
      { key: 'b', top: 5, height: 20 },
    ])
    assert.deepEqual(placed, [
      { key: 'b', top: 6, height: 20 },
      { key: 'c', top: 34, height: 30 },
      { key: 'a', top: 72, height: 30 },
    ])
  })

  it('引导线只用横平竖直的直线，从锚点最后一行底部经侧栏左侧通道分叉到每个批注行', () => {
    const ends = [{ x: 300, y: 60 }, { x: 300, y: 90 }]
    const path = followLeaderPath(100, 20, 260, ends)
    assert.equal(path, 'M 100 20 L 100 23 L 260 23 M 260 23 L 260 90 M 260 60 L 300 60 M 260 90 L 300 90')
    assert.doesNotMatch(path, /[CQSTA]/u, '不画贝塞尔曲线或斜线')
    assert.equal(followLeaderPath(100, 20, 260, ends), path)
    assert.equal(followLeaderPath(100, 20, 260, []), '')
  })
})
