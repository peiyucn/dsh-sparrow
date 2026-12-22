import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { measureRangeAnchor, measureRangeStartAnchor } from '../inline-anchor.js'
import type { ComposeTarget } from '../types.js'


export function InlineAnnotations(props: {
  readonly t: DeskTranslator
  readonly container: HTMLElement | null
  readonly openGroup: readonly DraftAnnotation[]
  readonly openRange: Range | null
  readonly composer: ComposeTarget | null
  readonly composerRange: Range | null
  readonly composerCard: ReactElement | null
  readonly selectionRange: Range | null
  readonly showExisting: boolean
  readonly hidden: boolean
  readonly annotateLabel: string
  readonly onAnnotate: () => void
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
  readonly onCloseAnnotation: () => void
}): ReactElement | null {
  const {
    t, container, openGroup, openRange, composer, composerRange, composerCard, selectionRange, showExisting, hidden,
  } = props
  const [layoutVersion, setLayoutVersion] = useState(0)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const composerRef = useRef<HTMLDivElement | null>(null)
  const composerInline = composerCard !== null && (composer?.editingId === undefined || showExisting)
  const hasExistingCard = showExisting && !hidden && composer === null && openGroup.length > 0 && openRange !== null
  const fallback = composerInline && composerRange === null
  const hasSelectionAction = !hidden && composer === null && selectionRange !== null
  const hasPopover = composerInline || hasExistingCard || hasSelectionAction
  const openIds = openGroup.map(item => item.id).join(',')
  const composerIdentity = composer === null ? '' : composer.editingId ?? 'new'

  useLayoutEffect(() => {
    if (!hasPopover || container === null) return
    let frame = 0
    const bump = (): void => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        setLayoutVersion(current => current + 1)
      })
    }
    const resize = new ResizeObserver(bump)
    resize.observe(container)
    const content = container.querySelector<HTMLElement>('.dsh-desk-review-markdown')
    if (content !== null) resize.observe(content)
    if (cardRef.current !== null) resize.observe(cardRef.current)
    if (composerRef.current !== null) resize.observe(composerRef.current)
    window.addEventListener('resize', bump)
    if (fallback) container.addEventListener('scroll', bump, { passive: true })
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('resize', bump)
      if (fallback) container.removeEventListener('scroll', bump)
    }
  }, [composerIdentity, container, fallback, hasExistingCard, hasPopover, hasSelectionAction, hidden, openIds, showExisting])

  useLayoutEffect(() => {
    if (container === null) return
    if (!hidden && composer === null && cardRef.current !== null) {
      ensureVisibleInContainer(container, cardRef.current)
    }
    if (composerRef.current !== null) ensureVisibleInContainer(container, composerRef.current)
  }, [composer, composerRange, container, hidden, layoutVersion, openGroup, openRange])

  if (container === null) return null
  const layers: ReactElement[] = []
  const cardAnchor = hasExistingCard && openRange !== null
    ? measureRangeAnchor(openRange, container)
    : null
  const selectionAnchor = hasSelectionAction && selectionRange !== null
    ? measureRangeStartAnchor(selectionRange, container)
    : null
  if (cardAnchor !== null && openGroup.length > 0) {
    const quote = openGroup[0]?.quote ?? ''
    layers.push(
      <div
        key={`card-${openGroup.map(item => item.id).join('-')}`}
        ref={cardRef}
        data-review-overlay=""
        className="dsh-desk-review-inline-card"
        style={{
          top: `${cardAnchor.bottom + 6}px`,
          left: `${clampedLeft(cardAnchor.left, container, 340)}px`,
        }}
      >
        <div className="dsh-desk-review-inline-card-head">
          <span className="dsh-desk-review-inline-quote">{quotePreview(quote)}</span>
          {openGroup.length > 1
            ? <span className="dsh-desk-review-inline-count">{t('review.recordAnnotations', { count: openGroup.length })}</span>
            : null}
          <button
            type="button"
            className="dsh-desk-review-inline-link dsh-desk-review-inline-close"
            aria-label={t('review.closeAnnotation')}
            title={t('review.closeAnnotation')}
            onClick={props.onCloseAnnotation}
          >×</button>
        </div>
        {openGroup.map((annotation) => (
          <div className="dsh-desk-review-inline-entry" key={annotation.id}>
            <p className="dsh-desk-review-inline-text">{annotation.text}</p>
            <div className="dsh-desk-review-inline-entry-actions">
              <button type="button" className="dsh-desk-review-inline-link" onClick={() => { props.onEdit(annotation) }}>{t('review.edit')}</button>
              <button type="button" className="dsh-desk-review-inline-link" onClick={() => { props.onDelete(annotation.id) }}>{t('review.delete')}</button>
            </div>
          </div>
        ))}
      </div>,
    )
  }
  if (composerInline && composerCard !== null && composer !== null) {
    const composerAnchor = composerRange === null ? null : measureRangeAnchor(composerRange, container)
    const style = composerAnchor === null
      ? fallbackStyle(container)
      : {
          top: `${composerAnchor.bottom + 6}px`,
          left: `${clampedLeft(composerAnchor.left, container, 380)}px`,
        }
    layers.push(
      <div
        key={`composer-${composer.editingId ?? 'new'}`}
        ref={composerRef}
        data-review-overlay=""
        className={`dsh-desk-review-inline-composer${composerAnchor === null ? ' dsh-desk-review-inline-fallback' : ''}`}
        style={style}
      >
        {composerCard}
      </div>,
    )
  }
  if (selectionAnchor !== null) {
    layers.push(
      <button
        key="selection-action"
        type="button"
        data-review-overlay=""
        data-review-selection-action=""
        className="dsh-desk-action dsh-desk-action-primary dsh-desk-review-float"
        style={{
          top: `${Math.max(selectionAnchor.top - 32, 4)}px`,
          left: `${clampedLeft(selectionAnchor.left, container, 80)}px`,
        }}
        onClick={props.onAnnotate}
      >
        {props.annotateLabel}
      </button>,
    )
  }
  if (layers.length === 0) return null
  return <div data-review-overlay="" className="dsh-desk-review-inline-layer">{layers}</div>
}


function ensureVisibleInContainer(container: HTMLElement, element: HTMLElement): void {
  const box = element.getBoundingClientRect()
  const bounds = container.getBoundingClientRect()
  const overflowBottom = box.bottom - (bounds.bottom - 10)
  const overflowTop = bounds.top + 10 - box.top
  const delta = overflowBottom > 0 ? overflowBottom : overflowTop > 0 ? -overflowTop : 0
  if (delta === 0) return
  const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
  container.scrollTop = Math.min(Math.max(container.scrollTop + delta, 0), maxScroll)
}


function fallbackStyle(container: HTMLElement): { readonly top: string; readonly left: string } {
  const width = container.clientWidth >= 428 ? 380 : Math.max(120, container.clientWidth - 44)
  const left = container.scrollLeft + Math.max(8, (container.clientWidth - width) / 2)
  return {
    top: `${container.scrollTop + 12}px`,
    left: `${left}px`,
  }
}


function clampedLeft(anchorLeft: number, container: HTMLElement, maxWidth: number): number {
  const visibleWidth = container.clientWidth
  const width = visibleWidth >= maxWidth + 48 ? maxWidth : Math.max(120, visibleWidth - 44)
  const minimum = container.scrollLeft + 8
  const maximum = Math.max(minimum, container.scrollLeft + visibleWidth - width - 12)
  return Math.min(Math.max(anchorLeft, minimum), maximum)
}


function quotePreview(quote: string): string {
  const flat = quote.replace(/\s+/gu, ' ').trim()
  return flat.length > 48 ? `${flat.slice(0, 48)}…` : flat
}
