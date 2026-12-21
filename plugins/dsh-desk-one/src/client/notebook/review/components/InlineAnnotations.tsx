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
  readonly composer: ComposeTarget | null
  readonly composerAnchor: InlineAnchor | null
  readonly composerCard: ReactElement | null
  readonly onEdit: (annotation: DraftAnnotation) => void
  readonly onDelete: (id: string) => void
}): ReactElement | null {
  const { t, container, annotations, hiddenAnnotationId, composer, composerAnchor, composerCard } = props
  const [placements, setPlacements] = useState<readonly InlinePlacement[]>([])
  const [layoutVersion, setLayoutVersion] = useState(0)
  const layerRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    if (container === null) {
      setPlacements([])
      return
    }
    const compute = (): void => {
      const next: InlinePlacement[] = []
      for (const annotation of annotations) {
        if (annotation.id === hiddenAnnotationId) continue
        const range = locateQuoteRange(container, annotation.quote)
        if (range === null) continue
        const anchor = anchorForRange(range, container)
        if (anchor === null) continue
        next.push({ annotation, anchor })
      }
      setPlacements(previous => samePlacements(previous, next) ? previous : next)
    }
    compute()
    const resize = new ResizeObserver(() => { compute(); setLayoutVersion(current => current + 1) })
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
    const layer = layerRef.current
    if (layer === null || container === null) return
    const follow = (): void => {
      layer.style.transform = `translate(${container.scrollLeft}px, ${container.scrollTop}px)`
    }
    follow()
    container.addEventListener('scroll', follow, { passive: true })
    return () => { container.removeEventListener('scroll', follow) }
  }, [container, layoutVersion])

  if (container === null) return null
  const layers: ReactElement[] = []
  for (const placement of placements) {
    for (const box of placement.anchor.boxes) {
      layers.push(
        <span
          key={`mark-${placement.annotation.id}-${box.top}-${box.left}`}
          data-review-overlay=""
          className="dsh-desk-review-inline-mark"
          style={{ top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px` }}
        />,
      )
    }
  }
  for (const placement of placements) {
    const { annotation, anchor } = placement
    layers.push(
      <div
        key={`card-${annotation.id}`}
        data-review-overlay=""
        className="dsh-desk-review-inline-card"
        style={{ top: `${anchor.bottom + 6}px`, left: `${Math.max(anchor.left, 0)}px` }}
      >
        <div className="dsh-desk-review-inline-card-head">
          <span className="dsh-desk-review-inline-quote">{quotePreview(annotation.quote)}</span>
          <button type="button" className="dsh-desk-review-inline-link" onClick={() => { props.onEdit(annotation) }}>{t('review.edit')}</button>
          <button type="button" className="dsh-desk-review-inline-link" onClick={() => { props.onDelete(annotation.id) }}>{t('review.delete')}</button>
        </div>
        <p className="dsh-desk-review-inline-text">{annotation.text}</p>
      </div>,
    )
  }
  if (composerCard !== null && composerAnchor !== null) {
    layers.push(
      <div
        key={`composer-${composer?.editingId ?? 'new'}`}
        data-review-overlay=""
        className="dsh-desk-review-inline-composer"
        style={{ top: `${composerAnchor.bottom + 6}px`, left: `${Math.max(composerAnchor.left, 0)}px` }}
      >
        {composerCard}
      </div>,
    )
  }
  return <div ref={layerRef} className="dsh-desk-review-inline-layer">{layers}</div>
}

function quotePreview(quote: string): string {
  const flat = quote.replace(/\s+/gu, ' ').trim()
  return flat.length > 48 ? `${flat.slice(0, 48)}…` : flat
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
