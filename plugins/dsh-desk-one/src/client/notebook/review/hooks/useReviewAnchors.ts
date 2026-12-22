import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { DraftAnnotation, DraftTextAnchor } from '../../../../notebook-contract.js'
import { createReviewTextIndex, type ResolvedAnnotation, type ReviewTextIndex } from '../inline-anchor.js'


export type { ResolvedAnnotation } from '../inline-anchor.js'


export interface AnchorTarget {
  readonly quote: string
  readonly quoteOccurrence?: number
  readonly textAnchor?: DraftTextAnchor
}


export interface ReviewAnchors {
  readonly resolved: readonly ResolvedAnnotation[]
  readonly anchorForRange: (range: Range, quote: string) => DraftTextAnchor | null
  readonly anchorForAnnotation: (annotation: DraftAnnotation) => DraftTextAnchor | null
  readonly lineForAnnotation: (annotation: DraftAnnotation) => { readonly startLine: number; readonly endLine: number } | undefined
  readonly lineForRange: (range: Range, quote: string) => { readonly startLine: number; readonly endLine: number } | undefined
  readonly rangeForTarget: (target: AnchorTarget, annotationId?: string) => Range | null
  readonly rangeForId: (id: string | null | undefined) => Range | null
  readonly groupForId: (id: string | null | undefined) => readonly DraftAnnotation[]
  readonly groupKeyForId: (id: string | null | undefined) => string | null
  readonly annotationAtPoint: (clientX: number, clientY: number) => DraftAnnotation | undefined
}


interface IndexState {
  readonly container: HTMLElement
  readonly contentKey: string
  readonly index: ReviewTextIndex
  readonly domVersion: number
}


export function useReviewAnchors(input: {
  readonly container: HTMLElement | null
  readonly contentKey: string
  readonly annotations: readonly DraftAnnotation[]
  readonly documentHash: string
  readonly sourceText?: string
  readonly activeAnnotationId: string | null
  readonly hidden: boolean
  readonly onRemap?: (updates: readonly { readonly id: string; readonly anchor: DraftTextAnchor }[]) => void
}): ReviewAnchors {
  const { container, contentKey, annotations, documentHash, sourceText, activeAnnotationId, hidden, onRemap } = input
  const [indexState, setIndexState] = useState<IndexState | null>(null)
  const [domVersion, setDomVersion] = useState(0)
  const highlightId = useId().replace(/[^a-zA-Z0-9_-]/gu, '')
  const markName = `dsh-review-${highlightId}-mark`
  const activeName = `dsh-review-${highlightId}-active`

  useLayoutEffect(() => {
    if (container === null) {
      setIndexState(null)
      return
    }
    setIndexState({ container, contentKey, index: createReviewTextIndex(container), domVersion })
  }, [container, contentKey, domVersion])

  useLayoutEffect(() => {
    if (container === null) return
    const root = container.querySelector<HTMLElement>('.dsh-desk-review-markdown')
    if (root === null) return
    let frame = 0
    const observer = new MutationObserver(() => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        setDomVersion(current => current + 1)
      })
    })
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [container])

  const index = indexState !== null && indexState.container === container && indexState.contentKey === contentKey
    && indexState.domVersion === domVersion
    ? indexState.index
    : null
  const onRemapRef = useRef(onRemap)
  onRemapRef.current = onRemap

  const computed = useMemo<{
    readonly resolved: readonly ResolvedAnnotation[]
    readonly updates: readonly { readonly id: string; readonly anchor: DraftTextAnchor }[]
  }>(() => {
    if (index === null) return { resolved: [], updates: [] }
    const next: ResolvedAnnotation[] = []
    const updates: { readonly id: string; readonly anchor: DraftTextAnchor }[] = []
    for (const annotation of annotations) {
      let range: Range | null = null
      let anchor: DraftTextAnchor | null = null
      if (annotation.textAnchor !== undefined) {
        if (sourceText !== undefined) {
          const located = index.locateAnchorInSource(annotation.textAnchor, annotation.quote, sourceText, documentHash)
          if (located !== null) {
            range = located.range
            anchor = located.anchor
          }
        } else if (annotation.textAnchor.documentHash === documentHash) {
          range = index.locateAnchor(annotation.textAnchor, annotation.quote)
        }
        if (range !== null && anchor !== null) {
          const previous = annotation.textAnchor
          const changed = previous.before !== anchor.before || previous.after !== anchor.after
            || previous.startLine !== anchor.startLine || previous.endLine !== anchor.endLine
            || previous.start !== anchor.start || previous.end !== anchor.end
            || previous.documentHash !== anchor.documentHash
          if (changed) updates.push({ id: annotation.id, anchor })
        } else if (anchor === null) {
          const target = annotation
          range = target.textAnchor === undefined ? null : index.locateAnchor(target.textAnchor, annotation.quote)
          if (range !== null) anchor = index.anchorForRange(range, annotation.quote, documentHash, sourceText)
        }
      } else {
        range = index.locateQuote(annotation.quote, annotation.quoteOccurrence ?? 0)
        if (range === null && (annotation.quoteOccurrence ?? 0) !== 0) {
          range = index.locateQuote(annotation.quote, 0)
        }
        if (range !== null) anchor = index.anchorForRange(range, annotation.quote, documentHash, sourceText)
      }
      if (range === null || anchor === null) continue
      next.push({ annotation, range, key: `${anchor.start}:${anchor.end}`, anchor })
    }
    return { resolved: next, updates }
  }, [annotations, documentHash, index, sourceText])

  useEffect(() => {
    if (computed.updates.length === 0) return
    onRemapRef.current?.(computed.updates)
  }, [computed.updates, onRemapRef])

  const resolved = computed.resolved

  const activeKey = activeAnnotationId === null
    ? null
    : resolved.find(item => item.annotation.id === activeAnnotationId)?.key ?? null

  useLayoutEffect(() => {
    const style = document.createElement('style')
    style.dataset.dshReviewHighlight = highlightId
    style.textContent = `
::highlight(${markName}) {
  background-color: color-mix(in srgb, var(--dsh-desk-annotation-accent, #f59e0b) 28%, transparent);
  text-decoration-line: underline;
  text-decoration-color: color-mix(in srgb, var(--dsh-desk-annotation-accent, #f59e0b) 78%, transparent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 2px;
}
::highlight(${activeName}) {
  background-color: color-mix(in srgb, var(--dsh-desk-annotation-accent, #f59e0b) 44%, transparent);
  text-decoration-line: underline;
  text-decoration-color: var(--dsh-desk-annotation-accent, #f59e0b);
  text-decoration-thickness: 2px;
  text-underline-offset: 2px;
}
`
    document.head.appendChild(style)
    return () => {
      style.remove()
      if (typeof CSS !== 'undefined' && CSS.highlights !== undefined) {
        CSS.highlights.delete(markName)
        CSS.highlights.delete(activeName)
      }
    }
  }, [activeName, highlightId, markName])

  useLayoutEffect(() => {
    if (typeof CSS === 'undefined' || CSS.highlights === undefined || typeof Highlight === 'undefined') return
    if (hidden) {
      CSS.highlights.delete(markName)
      CSS.highlights.delete(activeName)
      return
    }
    const normal = new Highlight()
    const active = new Highlight()
    const seen = new Set<string>()
    for (const item of resolved) {
      if (seen.has(item.key)) continue
      seen.add(item.key)
      if (item.key === activeKey) active.add(item.range)
      else normal.add(item.range)
    }
    if (normal.size === 0) CSS.highlights.delete(markName)
    else CSS.highlights.set(markName, normal)
    if (active.size === 0) CSS.highlights.delete(activeName)
    else {
      active.priority = 2
      CSS.highlights.set(activeName, active)
    }
    return () => {
      CSS.highlights.delete(markName)
      CSS.highlights.delete(activeName)
    }
  }, [activeKey, activeName, hidden, markName, resolved])

  const anchorForRange = (range: Range, quote: string): DraftTextAnchor | null => {
    if (index === null) return null
    return index.anchorForRange(range, quote, documentHash, sourceText)
  }

  const lineForAnnotation = (annotation: DraftAnnotation): { readonly startLine: number; readonly endLine: number } | undefined => {
    const item = resolved.find(entry => entry.annotation.id === annotation.id)
    if (item === undefined) return undefined
    if (item.anchor.startLine !== undefined) {
      return { startLine: item.anchor.startLine, endLine: item.anchor.endLine ?? item.anchor.startLine }
    }
    if (sourceText === undefined) return undefined
    return index?.lineOfRange(item.range, annotation.quote, sourceText)
  }

  const rangeForTarget = (target: AnchorTarget, annotationId?: string): Range | null => {
    if (annotationId !== undefined) {
      return resolved.find(item => item.annotation.id === annotationId)?.range ?? null
    }
    if (index === null) return null
    if (target.textAnchor !== undefined) {
      if (sourceText !== undefined) {
        return index.locateAnchorInSource(target.textAnchor, target.quote, sourceText, documentHash)?.range ?? null
      }
      if (target.textAnchor.documentHash !== documentHash) return null
      return index.locateAnchor(target.textAnchor, target.quote)
    }
    const range = index.locateQuote(target.quote, target.quoteOccurrence ?? 0)
    if (range !== null) return range
    return (target.quoteOccurrence ?? 0) === 0 ? null : index.locateQuote(target.quote, 0)
  }

  const rangeForId = (id: string | null | undefined): Range | null => {
    if (id === null || id === undefined) return null
    return resolved.find(item => item.annotation.id === id)?.range ?? null
  }

  const groupForId = (id: string | null | undefined): readonly DraftAnnotation[] => {
    if (id === null || id === undefined) return []
    const item = resolved.find(entry => entry.annotation.id === id)
    if (item === undefined) return []
    return resolved.filter(entry => entry.key === item.key).map(entry => entry.annotation)
  }

  const groupKeyForId = (id: string | null | undefined): string | null => {
    if (id === null || id === undefined) return null
    return resolved.find(item => item.annotation.id === id)?.key ?? null
  }

  const lineForRange = (range: Range, quote: string): { readonly startLine: number; readonly endLine: number } | undefined => {
    if (index === null || sourceText === undefined) return undefined
    return index.lineOfRange(range, quote, sourceText)
  }

  const anchorForAnnotation = (annotation: DraftAnnotation): DraftTextAnchor | null => {
    return resolved.find(item => item.annotation.id === annotation.id)?.anchor ?? null
  }

  const annotationAtPoint = (clientX: number, clientY: number): DraftAnnotation | undefined => {
    let position: { readonly node: Node; readonly offset: number } | null = null
    const caret = typeof document.caretPositionFromPoint === 'function'
      ? document.caretPositionFromPoint(clientX, clientY)
      : null
    if (caret !== null && caret.offsetNode.nodeType === Node.TEXT_NODE) {
      position = { node: caret.offsetNode, offset: caret.offset }
    }
    for (let index = resolved.length - 1; index >= 0; index -= 1) {
      const item = resolved[index]
      if (item === undefined) continue
      if (position !== null && !item.range.isPointInRange(position.node, position.offset)) continue
      for (const rect of Array.from(item.range.getClientRects())) {
        if (rect.width <= 0 || rect.height <= 0) continue
        if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
          return item.annotation
        }
      }
    }
    return undefined
  }

  return {
    resolved,
    anchorForRange,
    anchorForAnnotation,
    lineForAnnotation,
    lineForRange,
    rangeForTarget,
    rangeForId,
    groupForId,
    groupKeyForId,
    annotationAtPoint,
  }
}
