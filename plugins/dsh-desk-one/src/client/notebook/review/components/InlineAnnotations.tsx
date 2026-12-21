import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { anchorForRange, locateQuoteRange, type InlineAnchor } from '../inline-anchor.js'
import type { ComposeTarget } from '../types.js'


export interface InlinePlacement {
  readonly annotation: DraftAnnotation
  readonly anchor: InlineAnchor
}


export function InlineAnnotations(props: {
  readonly t: DeskTranslator
  readonly container: HTMLElement | null
  readonly annotations: readonly DraftAnnotation[]
  readonly hiddenAnnotationId?: string
  readonly openAnnotationId: string | null
  readonly composer: ComposeTarget | null
  readonly composerAnchor: InlineAnchor | null
  readonly composerCard: ReactElement | null
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
  readonly onCloseAnnotation: () => void
}): ReactElement | null {
  const {
    t, container, annotations, hiddenAnnotationId, openAnnotationId, composer, composerAnchor, composerCard,
  } = props
  const [placements, setPlacements] = useState<readonly InlinePlacement[]>([])
  const [layoutVersion, setLayoutVersion] = useState(0)
  const composerRef = useRef<HTMLDivElement | null>(null)
  const openCardRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    if (container === null) {
      setPlacements([])
      return
    }
    const compute = (): void => {
      const next: InlinePlacement[] = []
      for (const annotation of annotations) {
        if (annotation.id === hiddenAnnotationId) continue
        const range = locateQuoteRange(container, annotation.quote, annotation.quoteOccurrence ?? 0)
          ?? locateQuoteRange(container, annotation.quote)
        if (range === null) continue
        const anchor = anchorForRange(range, container)
        if (anchor === null) continue
        next.push({ annotation, anchor })
      }
      setPlacements(previous => samePlacements(previous, next) ? previous : next)
    }
    compute()
    const resize = new ResizeObserver(() => {
      compute()
      setLayoutVersion(current => current + 1)
    })
    resize.observe(container)
    let frame = 0
    const onResize = (): void => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        compute()
      })
    }
    window.addEventListener('resize', onResize)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [annotations, container, hiddenAnnotationId])

  useLayoutEffect(() => {
    const composerEl = composerRef.current
    if (composerEl === null || container === null) return
    const ensureVisible = (): void => {
      ensureVisibleInContainer(container, composerEl)
    }
    ensureVisible()
    const resize = new ResizeObserver(ensureVisible)
    resize.observe(composerEl)
    return () => { resize.disconnect() }
  }, [composerAnchor, composerCard, container, layoutVersion])

  useLayoutEffect(() => {
    const card = openCardRef.current
    if (card === null || container === null) return
    ensureVisibleInContainer(container, card)
  }, [container, layoutVersion, openAnnotationId, placements])

  if (container === null) return null
  const layers: ReactElement[] = []
  const shownAnchors: InlineAnchor[] = []
  for (const placement of placements) {
    if (shownAnchors.some(anchor => sameAnchor(anchor, placement.anchor))) continue
    shownAnchors.push(placement.anchor)
    const active = placements.some(item => item.annotation.id === openAnnotationId && sameAnchor(item.anchor, placement.anchor))
    for (let boxIndex = 0; boxIndex < placement.anchor.boxes.length; boxIndex += 1) {
      const box = placement.anchor.boxes[boxIndex]
      if (box === undefined) continue
      layers.push(
        <span
          key={`mark-${placement.annotation.id}-${boxIndex}-${box.top}-${box.left}`}
          data-review-overlay=""
          data-active={active ? 'true' : undefined}
          className="dsh-desk-review-inline-mark"
          style={{ top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px` }}
        />,
      )
    }
  }
  const openPlacement = openAnnotationId === null ? undefined : placements.find(item => item.annotation.id === openAnnotationId)
  const openGroup = openPlacement === undefined
    ? []
    : placements.filter(item => sameAnchor(item.anchor, openPlacement.anchor))
  if (composer === null && openPlacement !== undefined && openGroup.length > 0) {
    const anchor = openPlacement.anchor
    const quote = openGroup[0]?.annotation.quote ?? ''
    layers.push(
      <div
        key={`card-${openGroup.map(item => item.annotation.id).join('-')}`}
        ref={openCardRef}
        data-review-overlay=""
        className="dsh-desk-review-inline-card"
        style={{
          top: `${anchor.bottom + 6}px`,
          left: `${clampedLeft(anchor.left, container, 340)}px`,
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
        {openGroup.map(({ annotation }) => (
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
  if (composerCard !== null && composerAnchor !== null) {
    layers.push(
      <div
        key={`composer-${composer?.editingId ?? 'new'}`}
        ref={composerRef}
        data-review-overlay=""
        className="dsh-desk-review-inline-composer"
        style={{
          top: `${composerAnchor.bottom + 6}px`,
          left: `${clampedLeft(composerAnchor.left, container, 380)}px`,
        }}
      >
        {composerCard}
      </div>,
    )
  }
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

function sameAnchor(left: InlineAnchor, right: InlineAnchor): boolean {
  if (left.top !== right.top || left.bottom !== right.bottom || left.left !== right.left || left.right !== right.right) return false
  if (left.boxes.length !== right.boxes.length) return false
  for (let index = 0; index < left.boxes.length; index += 1) {
    const a = left.boxes[index]
    const b = right.boxes[index]
    if (a === undefined || b === undefined) return false
    if (a.top !== b.top || a.left !== b.left || a.width !== b.width || a.height !== b.height) return false
  }
  return true
}

function samePlacements(left: readonly InlinePlacement[], right: readonly InlinePlacement[]): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index]
    const b = right[index]
    if (a === undefined || b === undefined) return false
    if (a.annotation !== b.annotation) return false
    if (a.anchor.top !== b.anchor.top || a.anchor.bottom !== b.anchor.bottom || a.anchor.left !== b.anchor.left || a.anchor.right !== b.anchor.right) return false
    if (a.anchor.boxes.length !== b.anchor.boxes.length) return false
    for (let box = 0; box < a.anchor.boxes.length; box += 1) {
      const x = a.anchor.boxes[box]
      const y = b.anchor.boxes[box]
      if (x === undefined || y === undefined) return false
      if (x.top !== y.top || x.left !== y.left || x.width !== y.width || x.height !== y.height) return false
    }
  }
  return true
}
