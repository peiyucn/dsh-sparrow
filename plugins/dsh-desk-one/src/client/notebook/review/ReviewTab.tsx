

import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react'
import type { DraftAnnotation } from '../../../notebook-contract.js'
import { writeClipboard } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../../constants.js'
import { DeskTabGlyph } from '../../tabIcons.js'
import { InlineAnnotations } from './components/InlineAnnotations.js'
import { ReviewComposer } from './components/ReviewComposer.js'
import { ReviewDocumentView } from './components/ReviewDocumentView.js'
import { ReviewHeader } from './components/ReviewHeader.js'
import { ReviewLayers } from './components/ReviewLayers.js'
import { ReviewSubmitBar } from './components/ReviewSubmitBar.js'
import { ReviewSidebar, reviewSidebarGroups } from './components/ReviewSidebar.js'
import { useReviewDocument } from './hooks/useReviewDocument.js'
import { useReviewInteraction } from './hooks/useReviewInteraction.js'
import { useReviewSession } from './hooks/useReviewSession.js'
import { useWideLayout } from './hooks/useWideLayout.js'
import { isSubmittedAnnotation } from './submitted.js'
import { dismissReviewStartHint, readReviewStartHintDismissed } from './start-hint.js'
import type { NoteReviewParams } from '../review-bridge.js'
import type { NoteReviewInjected } from './types.js'

export interface ReviewEmbeddedHeaderProps {
  readonly loading: boolean
  readonly pendingCount: number
  readonly composerOpen: boolean
  readonly onRefresh: () => void
  readonly onClearPending: () => void
}

type ReviewProps =
  PropsRuntime<'sidebar.right.pane.tab'>
  & InjectFace<NoteReviewInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>
  & {
    readonly embeddedHeader?: (props: ReviewEmbeddedHeaderProps) => ReactNode
    readonly onNotice?: (notice: string) => void
    readonly navigationParams?: NoteReviewParams
  }


export function NoteReviewTab(props: ReviewProps): ReactElement {
  const { t, notebook, bridge, sessionId, useTabInfo } = props
  const info = useTabInfo()
  const navigationParams = props.navigationParams !== undefined
    ? props.navigationParams
    : info.tab.navigation.params as NoteReviewParams | undefined



  const { target, recovering } = useReviewSession({ notebook, sessionId, navigationParams })
  const [renderEl, setRenderEl] = useState<HTMLDivElement | null>(null)
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null)
  const wide = useWideLayout(stageEl)
  const data = useReviewDocument({ notebook, sessionId, target, tabVisible: info.tab.visible, t })
  const review = useReviewInteraction({ t, notebook, bridge, sessionId, target, container: renderEl, data })
  const [startHintDismissed, setStartHintDismissed] = useState(() => readReviewStartHintDismissed())
  const startEdit = (annotation: DraftAnnotation): void => {
    const textAnchor = review.anchorForAnnotation(annotation)
    review.startCompose({
      quote: annotation.quote,
      ...annotation.startLine === undefined ? {} : { startLine: annotation.startLine },
      ...annotation.endLine === undefined ? {} : { endLine: annotation.endLine },
      ...textAnchor === null
        ? { ...annotation.quoteOccurrence === undefined ? {} : { quoteOccurrence: annotation.quoteOccurrence } }
        : { textAnchor },
      editingId: annotation.id,
    }, annotation.text)
  }
  useEffect(() => {
    if (data.notice !== null) props.onNotice?.(data.notice)
  }, [data.notice, props.onNotice])

  const composerCard = review.composer === null
    ? null
    : (
        <ReviewComposer
          key={review.composerKey}
          t={t}
          composer={review.composer}
          initialComment={review.initialComment}
          composerRef={review.composerRef}
          onSave={review.saveAnnotation}
          onCancel={review.cancelSelection}
        />
  )
  const sidebarGroups = useMemo(
    () => reviewSidebarGroups(data.annotations, review.resolvedAnnotations),
    [data.annotations, review.resolvedAnnotations],
  )

  if (target === undefined) {
    return (
      <div className="dsh-desk-review">
        <p className="dsh-desk-notebook-hint">{recovering ? t('state.loading') : t('review.noPath')}</p>
      </div>
    )
  }


  const copyPath = (): void => {


    void writeClipboard(target.path).then(ok => data.setNotice(ok ? t('review.copied') : target.path))
  }

  const recordRounds = data.records?.length ?? 0
  const recordAnnotations = data.records?.reduce((sum, entry) => sum + entry.record.annotations.length, 0) ?? 0
  const submitted = data.annotations.length > 0 && data.annotations.every(isSubmittedAnnotation)
  const pendingLabel = submitted
    ? t('review.submittedBar', { count: data.annotations.length })
    : t('review.pendingBar', { count: data.annotations.length })
  const recordsLabel = t('review.recordsBar', { rounds: recordRounds, notes: recordAnnotations })
  const recordsTitle = t('review.recordsTitle', { rounds: recordRounds, notes: recordAnnotations })
  const changesLabel = data.totals === null
    ? t('review.changes')
    : `${t('review.changes')} +${data.totals.added} −${data.totals.removed}`

  const header = props.embeddedHeader === undefined
    ? (
        <ReviewHeader
          t={t}
          path={target.path}
          title={data.page?.title}
          loading={data.loading}
          onCopyPath={copyPath}
          onRefresh={() => { void data.load() }}
        />
      )
      : props.embeddedHeader({
        loading: data.loading,
        pendingCount: data.annotations.length,
        composerOpen: review.composer !== null,
        onRefresh: () => { void data.load() },
        onClearPending: () => {
          data.persist([])
          review.cancelSelection()
          data.setNotice(null)
        },
      })

  return (
    <div className="dsh-desk-review" ref={review.rootRef}>
      {header}
      {data.error === null ? null : <p className="dsh-desk-notebook-error">{t('state.loadFailed', { message: data.error })}</p>}
      {data.notice === null || props.onNotice !== undefined ? null : <p className="dsh-desk-review-notice">{data.notice}</p>}
      {startHintDismissed || data.page === null
        ? null
        : (
            <div className="dsh-desk-review-start-hint" role="note">
              <span className="dsh-desk-review-start-hint-text">{t('review.startHint')}</span>
              <button
                type="button"
                className="dsh-desk-review-start-hint-dismiss"
                onClick={() => {
                  dismissReviewStartHint()
                  setStartHintDismissed(true)
                }}
              >{t('review.startHintDismiss')}</button>
            </div>
          )}
      {data.loading && data.page === null
        ? <p className="dsh-desk-notebook-hint">{t('state.loading')}</p>
        : data.page === null
          ? (
              <div className="dsh-desk-review-card">
                <p className="dsh-desk-notebook-hint">{t('review.pageUnavailable')}</p>
                <div className="dsh-desk-review-actions">
                  <button type="button" className="dsh-desk-btn" onClick={() => { void data.load() }}>{t('review.refresh')}</button>
                </div>
              </div>
            )
          : (
              <div className="dsh-desk-review-stage" ref={setStageEl}>
                <ReviewDocumentView
                  t={t}
                  page={data.page}
                  markdownLabels={data.markdownLabels}
                  containerRef={review.renderRef}
                  onMouseUp={review.handleSelect}
                  onRootChange={setRenderEl}
                >
                  {wide
                    ? null
                    : (
                        <InlineAnnotations
                          t={t}
                          container={renderEl}
                          openGroup={review.openGroup}
                          openRange={review.openRange}
                          composer={review.composer}
                          composerRange={review.composerRange}
                          composerCard={composerCard}
                          hidden={review.overlay !== null}
                          onEdit={startEdit}
                          onDelete={review.deleteAnnotation}
                          onCloseAnnotation={review.closeAnnotation}
                        />
                      )}
                </ReviewDocumentView>
                {wide
                  ? (
                      <ReviewSidebar
                        t={t}
                        groups={sidebarGroups}
                        activeGroupKey={review.openGroupKey}
                        composerOpen={review.composer !== null}
                        composer={review.composer === null ? null : composerCard}
                        onSelect={(annotation) => {
                          if (review.composer !== null) return
                          review.locateAnnotation(annotation)
                        }}
                        onEdit={startEdit}
                        onDelete={review.deleteAnnotation}
                      />
                    )
                  : null}
              </div>
            )}
      {review.selection === null || review.composer !== null || data.page === null
        ? null
        : (
            <button
              ref={review.floatRef}
              type="button"
              className="dsh-desk-action dsh-desk-action-primary dsh-desk-review-float"
              style={review.floatPos}
              onClick={() => review.startCompose({
                quote: review.selection?.quote ?? '',
                startLine: review.selection?.startLine,
                endLine: review.selection?.endLine,
                ...review.selection?.textAnchor === undefined
                  ? {}
                  : { textAnchor: review.selection.textAnchor },
              })}
            >
              {t('review.annotate')}
            </button>
          )}
      <ReviewLayers
        t={t}
        overlay={review.overlay}
        annotations={data.annotations}
        records={data.records}
        baselineAt={data.baselineAt}
        diff={data.diff}
        totals={data.totals}
        pagePath={data.page?.path ?? target.path}
        diffOpen={review.diffOpen}
        diffLabels={data.diffLabels}
        onToggleDiff={() => review.setDiffOpen(!review.diffOpen)}
        onSubmitAll={review.submitAll}
        onClose={() => review.setOverlay(null)}
        onEditAnnotation={startEdit}
        onDeleteAnnotation={review.deleteAnnotation}
        onLocateAnnotation={(annotation) => {
          if (review.locateAnnotation(annotation)) review.setOverlay(null)
        }}
      />
      <ReviewSubmitBar
        t={t}
        annotationCount={data.annotations.length}
        overlay={review.overlay}
        pendingLabel={pendingLabel}
        recordsLabel={recordsLabel}
        recordsTitle={recordsTitle}
        changesLabel={changesLabel}
        totals={data.totals}
        onSubmitAll={review.submitAll}
        onToggleOverlay={review.toggleOverlay}
        onOpenOverlay={review.openOverlay}
      />
    </div>
  )
}


export function NoteReviewTabTitle(props: PropsLocale<typeof LOCALE_NAMESPACE>): ReactElement {
  return (
    <>
      <span className="dsh-desk-review-tabicon"><DeskTabGlyph tab="notebook" size={16} /></span>
      {props.t('review.tabTitle')}
    </>
  )
}
