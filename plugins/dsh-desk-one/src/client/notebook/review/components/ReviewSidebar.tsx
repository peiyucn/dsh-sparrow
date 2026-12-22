import type { ReactElement } from 'react'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { quoteBlock } from '../format.js'
import type { ResolvedAnnotation } from '../inline-anchor.js'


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


export function ReviewSidebar(props: {
  readonly t: DeskTranslator
  readonly groups: readonly ReviewSidebarGroup[]
  readonly activeGroupKey: string | null
  readonly composerOpen: boolean
  readonly composer: ReactElement | null
  readonly onSelect: (annotation: DraftAnnotation) => void
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
}): ReactElement {
  const { t, groups, activeGroupKey, composerOpen, composer } = props
  return (
    <aside className="dsh-desk-review-aside" aria-label={t('review.asideLabel')}>
      <div className="dsh-desk-review-aside-head">
        <span className="dsh-desk-review-aside-title">{t('review.asideTitle')}</span>
        <span className="dsh-desk-review-aside-count">{groups.reduce((sum, group) => sum + group.annotations.length, 0)}</span>
      </div>
      <div className="dsh-desk-review-aside-body">
        {groups.length === 0
          ? <p className="dsh-desk-review-aside-empty">{t('review.asideEmpty')}</p>
          : groups.map((group) => {
              const active = group.resolved && isSidebarGroupActive(group.key, activeGroupKey)
              return (
                <div
                  key={group.key}
                  className="dsh-desk-review-aside-group"
                  data-active={active ? 'true' : undefined}
                  data-resolved={group.resolved ? 'true' : undefined}
                >
                  {group.annotations.map((annotation) => (
                    <div className="dsh-desk-review-aside-note" key={annotation.id}>
                      <button
                        type="button"
                        className="dsh-desk-review-aside-target"
                        disabled={!group.resolved || composerOpen}
                        title={group.resolved ? t('review.asideLocate') : t('review.locateFailed')}
                        onClick={() => { if (group.resolved) props.onSelect(annotation) }}
                      >
                        {annotation.startLine === undefined
                          ? null
                          : (
                              <span className="dsh-desk-review-aside-range">
                                {annotation.endLine !== undefined && annotation.endLine !== annotation.startLine
                                  ? t('review.lineHint', { start: annotation.startLine, end: annotation.endLine })
                                  : t('review.lineSingle', { line: annotation.startLine })}
                              </span>
                            )}
                        <span className="dsh-desk-review-aside-quote">{quoteBlock(annotation.quote)}</span>
                        <span className="dsh-desk-review-aside-text">{annotation.text}</span>
                      </button>
                      <div className="dsh-desk-review-aside-actions">
                        <button
                          type="button"
                          className="dsh-desk-review-inline-link"
                          onClick={() => { props.onEdit(annotation) }}
                        >{t('review.edit')}</button>
                        <button
                          type="button"
                          className="dsh-desk-review-inline-link"
                          onClick={() => { props.onDelete(annotation.id) }}
                        >{t('review.delete')}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
        {composer === null ? null : (
          <div className="dsh-desk-review-aside-composer" data-review-overlay="">{composer}</div>
        )}
      </div>
    </aside>
  )
}
