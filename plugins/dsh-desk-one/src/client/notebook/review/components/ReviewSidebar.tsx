import type { ReactElement, ReactNode } from 'react'
import {
  IconFlatListOutlineRegular, IconQuoteOutlineRegular,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { quoteBlock } from '../format.js'
import type { FollowLayout } from '../hooks/useReviewSidebarLayout.js'
import type { ReviewSidebarMode } from '../sidebar-mode.js'
import { isSidebarGroupActive, type ReviewSidebarGroup } from '../sidebar-groups.js'


export type { FollowLayout } from '../hooks/useReviewSidebarLayout.js'
export { isSidebarGroupActive, reviewSidebarGroups, type ReviewSidebarGroup } from '../sidebar-groups.js'
export type { ReviewSidebarMode } from '../sidebar-mode.js'


export function ReviewSidebar(props: {
  readonly t: DeskTranslator
  readonly mode: ReviewSidebarMode
  readonly onModeChange: (mode: ReviewSidebarMode) => void
  readonly groups: readonly ReviewSidebarGroup[]
  readonly activeGroupKey: string | null
  readonly composerOpen: boolean
  readonly composer: ReactNode
  readonly follow: FollowLayout | null
  readonly followComposerKey: string | null
  readonly asideRef: { readonly current: HTMLElement | null }
  readonly lineOf: (annotation: DraftAnnotation) => string | undefined
  readonly onSelect: (annotation: DraftAnnotation) => void
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
}): ReactElement {
  const { t, mode, groups, activeGroupKey, composerOpen, composer, follow } = props
  const count = groups.reduce((sum, group) => sum + group.annotations.length, 0)
  const followMode = mode === 'follow'
  const resolvedGroups = groups.filter(group => group.resolved)
  const orderedGroups = follow === null ? resolvedGroups : [...resolvedGroups].sort((left, right) => (follow.positions.get(left.key)?.top ?? 0) - (follow.positions.get(right.key)?.top ?? 0))
  const unplaced = groups.filter(group => !group.resolved)
  return (
    <aside ref={props.asideRef} className="dsh-desk-review-aside" data-mode={mode} aria-label={t('review.asideLabel')}>
      <div className="dsh-desk-review-aside-head">
        <span className="dsh-desk-review-aside-title">{t('review.asideTitle')}</span>
        <span className="dsh-desk-review-aside-count">{count}</span>
        <div className="dsh-desk-review-aside-modes" role="tablist" aria-label={t('review.asideModeLabel')}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'list'}
            className="dsh-desk-review-aside-mode"
            title={t('review.asideModeList')}
            onClick={() => { props.onModeChange('list') }}
          >
            <IconFlatListOutlineRegular size={12} />
            <span>{t('review.asideModeList')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'follow'}
            className="dsh-desk-review-aside-mode"
            title={t('review.asideModeFollow')}
            onClick={() => { props.onModeChange('follow') }}
          >
            <IconQuoteOutlineRegular size={12} />
            <span>{t('review.asideModeFollow')}</span>
          </button>
        </div>
      </div>
      {followMode && unplaced.length > 0
        ? (
            <div className="dsh-desk-review-follow-hint" role="status">
              <span>{t('review.asideFollowUnplaced', { count: unplaced.length })}</span>
              <button type="button" className="dsh-desk-review-inline-link" onClick={() => { props.onModeChange('list') }}>{t('review.asideModeList')}</button>
            </div>
          )
        : null}
      <div className="dsh-desk-review-aside-body" data-follow-scroll={followMode ? '' : undefined}>
        {followMode
          ? follow === null
            ? null
            : (
                <div
                  className="dsh-desk-review-follow-canvas"
                  style={{ height: `${follow.canvasHeight}px` }}
                >
                  {orderedGroups.map((group) => {
                    const position = follow.positions.get(group.key)
                    if (position === undefined) return null
                    const editing = group.key === props.followComposerKey && composer !== null
                    return (
                      <div
                        key={group.key}
                        className="dsh-desk-review-follow-note"
                        data-follow-key={group.key}
                        data-follow-editing={editing ? 'true' : undefined}
                        style={{ top: `${position.top}px` }}
                      >
                        {editing ? (
                          <div className="dsh-desk-review-aside-composer" data-follow-card="" data-review-overlay="">{composer}</div>
                        ) : (
                          <div data-follow-card="">
                            <ReviewSidebarGroupView
                              t={t}
                              group={group}
                              active={isSidebarGroupActive(group.key, activeGroupKey)}
                              composerOpen={composerOpen}
                              lineOf={props.lineOf}
                              onSelect={props.onSelect}
                              onEdit={props.onEdit}
                              onDelete={props.onDelete}
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                  {composer !== null && props.followComposerKey !== null && !groups.some(group => group.key === props.followComposerKey)
                    ? (
                        <div
                          className="dsh-desk-review-follow-note dsh-desk-review-follow-composer"
                          data-follow-key={props.followComposerKey}
                          style={follow.positions.get(props.followComposerKey) === undefined
                            ? { visibility: 'hidden' }
                            : { top: `${follow.positions.get(props.followComposerKey)?.top ?? 0}px` }}
                        >
                          <div className="dsh-desk-review-aside-composer" data-follow-card="" data-review-overlay="">{composer}</div>
                        </div>
                      )
                    : null}
                  {resolvedGroups.length === 0 && composer === null
                    ? <p className="dsh-desk-review-aside-empty">{t('review.asideFollowEmpty')}</p>
                    : null}
                </div>
              )
          : (
              <>
                {groups.length === 0
                  ? <p className="dsh-desk-review-aside-empty">{t('review.asideEmpty')}</p>
                  : groups.map(group => (
                      <ReviewSidebarGroupView
                        key={group.key}
                        t={t}
                        group={group}
                        active={group.resolved && isSidebarGroupActive(group.key, activeGroupKey)}
                        composerOpen={composerOpen}
                        lineOf={props.lineOf}
                        onSelect={props.onSelect}
                        onEdit={props.onEdit}
                        onDelete={props.onDelete}
                      />
                    ))}
                {composer === null ? null : <div className="dsh-desk-review-aside-composer" data-review-overlay="">{composer}</div>}
              </>
            )}
      </div>
    </aside>
  )
}


function ReviewSidebarGroupView(props: {
  readonly t: DeskTranslator
  readonly group: ReviewSidebarGroup
  readonly active: boolean
  readonly composerOpen: boolean
  readonly lineOf: (annotation: DraftAnnotation) => string | undefined
  readonly onSelect: (annotation: DraftAnnotation) => void
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
}): ReactElement {
  const { t, group, active, composerOpen } = props
  return (
    <div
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
            {props.lineOf(annotation) === undefined ? null : <span className="dsh-desk-review-aside-range">{props.lineOf(annotation)}</span>}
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
}
