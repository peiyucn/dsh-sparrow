import type { DraftAnnotation } from '../../../notebook-contract.js'
import type { ResolvedAnnotation } from './inline-anchor.js'


export interface ReviewSidebarGroup {
  readonly key: string
  readonly annotations: readonly DraftAnnotation[]
  readonly resolved: boolean
}


export function isSidebarGroupActive(groupKey: string | null, activeGroupKey: string | null): boolean {
  return groupKey !== null && activeGroupKey !== null && groupKey === activeGroupKey
}


export function reviewSidebarGroups(
  annotations: readonly DraftAnnotation[],
  placements: readonly ResolvedAnnotation[],
): readonly ReviewSidebarGroup[] {
  const order: string[] = []
  const byKey = new Map<string, { readonly key: string; readonly annotations: DraftAnnotation[]; readonly resolved: boolean }>()
  for (const item of placements) {
    const existing = byKey.get(item.key)
    if (existing === undefined) {
      byKey.set(item.key, { key: item.key, annotations: [item.annotation], resolved: true })
      order.push(item.key)
    } else if (!existing.annotations.includes(item.annotation)) {
      existing.annotations.push(item.annotation)
    }
  }
  for (const annotation of annotations) {
    if (placements.some(item => item.annotation.id === annotation.id)) continue
    const key = `unresolved:${annotation.id}`
    byKey.set(key, { key, annotations: [annotation], resolved: false })
    order.push(key)
  }
  return order.flatMap((key) => {
    const group = byKey.get(key)
    return group === undefined ? [] : [group]
  })
}
