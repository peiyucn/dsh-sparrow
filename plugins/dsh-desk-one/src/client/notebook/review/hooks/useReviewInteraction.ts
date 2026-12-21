

import { useCallback, useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { messageOf } from '../../../app/utils.js'
import type { NotebookApi } from '../../api.js'
import type { ReviewBridge } from '../../review-bridge.js'
import { annotationMessage, locateQuoteInSource } from '../format.js'
import {
  anchorForRange, locateQuoteRange, normalizeQuote, OVERLAY_SELECTOR, quoteOccurrenceForRange, type InlineAnchor,
} from '../inline-anchor.js'
import { persistReviewSession } from '../sessions.js'
import { isSubmittedAnnotation, textFingerprint } from '../submitted.js'
import type {
  ComposeTarget, OverlayKind, ReviewTarget, SelectionTarget,
} from '../types.js'
import type { ReviewDocumentController } from './useReviewDocument.js'


export function cancelNeedsConfirmation(comment: string): boolean {
  return comment.trim() !== ''
}


function locateAnnotationRange(container: HTMLElement, annotation: Pick<DraftAnnotation, 'quote' | 'quoteOccurrence'>): Range | null {
  return locateQuoteRange(container, annotation.quote, annotation.quoteOccurrence ?? 0)
    ?? locateQuoteRange(container, annotation.quote)
}


function annotationAtPoint(
  container: HTMLElement,
  annotations: readonly DraftAnnotation[],
  clientX: number,
  clientY: number,
): DraftAnnotation | undefined {
  for (let index = annotations.length - 1; index >= 0; index -= 1) {
    const annotation = annotations[index]
    if (annotation === undefined) continue
    const range = locateAnnotationRange(container, annotation)
    if (range === null) continue
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width <= 0 || rect.height <= 0) continue
      if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
        return annotation
      }
    }
  }
  return undefined
}


function sameAnnotationAnchor(
  left: Pick<DraftAnnotation, 'quote' | 'quoteOccurrence'>,
  right: Pick<DraftAnnotation, 'quote' | 'quoteOccurrence'>,
): boolean {
  return (left.quoteOccurrence ?? 0) === (right.quoteOccurrence ?? 0)
    && normalizeQuote(left.quote) === normalizeQuote(right.quote)
}


function findMatchingAnnotation(
  annotations: readonly DraftAnnotation[],
  target: Pick<DraftAnnotation, 'quote' | 'quoteOccurrence'>,
): DraftAnnotation | undefined {
  for (let index = annotations.length - 1; index >= 0; index -= 1) {
    const annotation = annotations[index]
    if (annotation === undefined) continue
    if (sameAnnotationAnchor(annotation, target)) return annotation
  }
  return undefined
}


export interface ReviewInteractionController {
  readonly selection: SelectionTarget | null
  readonly composer: ComposeTarget | null
  readonly composerKey: number
  readonly initialComment: string
  readonly overlay: OverlayKind | null
  readonly diffOpen: boolean
  readonly renderRef: MutableRefObject<HTMLDivElement | null>
  readonly rootRef: MutableRefObject<HTMLDivElement | null>
  readonly composerRef: MutableRefObject<HTMLDivElement | null>
  readonly floatRef: MutableRefObject<HTMLButtonElement | null>
  readonly floatPos: { readonly top: number; readonly left: number } | undefined
  readonly composerAnchor: InlineAnchor | null
  readonly openAnnotationId: string | null
  readonly setOverlay: (overlay: OverlayKind | null) => void
  readonly toggleOverlay: (kind: OverlayKind) => void
  readonly openOverlay: (kind: OverlayKind) => void
  readonly setDiffOpen: (open: boolean) => void
  readonly handleSelect: (event?: Pick<MouseEvent, 'clientX' | 'clientY' | 'target'>) => void
  readonly updateComposerAnchor: () => void
  readonly cancelSelection: () => void
  readonly startCompose: (target: ComposeTarget, initialComment?: string) => void
  readonly closeAnnotation: () => void
  readonly locateAnnotation: (annotation: DraftAnnotation) => boolean
  readonly deleteAnnotation: (id: string) => void
  readonly saveAnnotation: (comment: string) => void
  readonly submitAll: () => boolean
}


export function useReviewInteraction(input: {
  readonly t: DeskTranslator
  readonly notebook: NotebookApi
  readonly bridge: ReviewBridge
  readonly sessionId: string
  readonly target: ReviewTarget | undefined
  readonly data: ReviewDocumentController
}): ReviewInteractionController {
  const { t, notebook, bridge, sessionId, target, data } = input
  const { annotations, persist, loadRecords, setNotice } = data
  const [selection, setSelection] = useState<SelectionTarget | null>(null)
  const [composer, setComposer] = useState<ComposeTarget | null>(null)
  const [composerKey, setComposerKey] = useState(0)
  const [initialComment, setInitialComment] = useState('')
  const [composerAnchor, setComposerAnchor] = useState<InlineAnchor | null>(null)
  const [openAnnotationId, setOpenAnnotationId] = useState<string | null>(null)
  const composerRefValue = useRef<ComposeTarget | null>(null)
  const [overlay, setOverlay] = useState<OverlayKind | null>(null)
  const [diffOpen, setDiffOpen] = useState(false)
  const renderRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const composerRef = useRef<HTMLDivElement | null>(null)
  const floatRef = useRef<HTMLButtonElement | null>(null)


  useEffect(() => {
    if (overlay === null) return
    const onPointerDown = (event: PointerEvent): void => {
      const eventTarget = event.target
      if (!(eventTarget instanceof Element)) return
      if (eventTarget.closest('.dsh-desk-review-layer') !== null) return
      if (eventTarget.closest('.dsh-desk-review-bar') !== null) return
      if (composerRef.current?.contains(eventTarget) === true) return
      if (eventTarget.closest(OVERLAY_SELECTOR) !== null) return
      setOverlay(null)
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOverlay(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [overlay])


  const cancelSelection = useCallback((): void => {
    composerRefValue.current = null
    setComposerAnchor(null)
    setComposer(null)
    setSelection(null)
    window.getSelection()?.removeAllRanges()
  }, [])



  useEffect(() => {
    if (selection === null || composer !== null) return
    const onPointerDown = (event: PointerEvent): void => {
      const eventTarget = event.target as Node | null
      if (eventTarget === null) return
      if (floatRef.current?.contains(eventTarget) === true) return
      setSelection(null)
      window.getSelection()?.removeAllRanges()
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [composer, selection])


  const handleSelect = useCallback((event?: Pick<MouseEvent, 'clientX' | 'clientY' | 'target'>): void => {
    const rendered = renderRef.current
    const sel = window.getSelection()
    if (rendered === null || sel === null) return
    if (sel.isCollapsed) {
      if (composer !== null || event === undefined) return
      if (event.target instanceof Element && event.target.closest('a, button') !== null) return
      const hit = annotationAtPoint(rendered, annotations, event.clientX, event.clientY)
      setOpenAnnotationId(current => {
        if (hit === undefined) return null
        const currentAnnotation = current === null ? undefined : annotations.find(annotation => annotation.id === current)
        return currentAnnotation !== undefined && sameAnnotationAnchor(currentAnnotation, hit) ? null : hit.id
      })
      return
    }
    const anchor = sel.anchorNode
    const focus = sel.focusNode
    if (anchor === null || focus === null) return
    if (!rendered.contains(anchor) || !rendered.contains(focus)) return
    const quote = sel.toString().replace(/\n+$/u, '').trim()
    if (quote === '') return
    const liveRange = sel.getRangeAt(0)
    const rect = liveRange.getBoundingClientRect()
    const range = locateQuoteInSource(data.currentText, quote)
    const quoteOccurrence = quoteOccurrenceForRange(rendered, liveRange, quote)
    setOpenAnnotationId(null)
    setSelection({
      quote,
      ...range === undefined ? {} : { startLine: range.start, endLine: range.end },
      quoteOccurrence,
      rect: { top: rect.top, left: rect.left },
    })
  }, [annotations, composer, data.currentText])

  const updateComposerAnchor = useCallback((): void => {
    const next = composerRefValue.current
    if (next === null || renderRef.current === null) return
    const range = locateAnnotationRange(renderRef.current, next)
    if (range === null) return
    const anchor = anchorForRange(range, renderRef.current)
    if (anchor === null) return
    setComposerAnchor(anchor)
  }, [])

  const startCompose = useCallback((next: ComposeTarget, initial = ''): void => {
    if (composer !== null || composerRefValue.current !== null) {
      setNotice(t('review.finishCurrentFirst'))
      return
    }
    composerRefValue.current = next
    setInitialComment(initial)
    setComposerKey(current => current + 1)
    setComposer(next)
    setOpenAnnotationId(next.editingId ?? null)
    const container = renderRef.current
    if (container !== null) {
      const range = locateAnnotationRange(container, next)
      const anchor = range === null ? null : anchorForRange(range, container)
      setComposerAnchor(anchor)
    }
  }, [composer, setNotice, t])

  const closeAnnotation = useCallback((): void => {
    setOpenAnnotationId(null)
  }, [])

  const locateAnnotation = useCallback((annotation: DraftAnnotation): boolean => {
    const container = renderRef.current
    const range = container === null ? null : locateAnnotationRange(container, annotation)
    if (container === null || range === null) {
      setNotice(t('review.locateFailed'))
      return false
    }
    const rangeRect = range.getBoundingClientRect()
    const bounds = container.getBoundingClientRect()
    const preferredTop = bounds.top + Math.min(Math.max(container.clientHeight * 0.18, 48), 120)
    const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
    container.scrollTop = Math.min(Math.max(container.scrollTop + rangeRect.top - preferredTop, 0), maxScroll)
    setOpenAnnotationId(annotation.id)
    return true
  }, [setNotice, t])

  const deleteAnnotation = useCallback((id: string): void => {
    const target = annotations.find(annotation => annotation.id === id)
    const remaining = annotations.filter(annotation => annotation.id !== id)
    persist(remaining)
    setOpenAnnotationId(current => {
      if (current !== id) return current
      return target === undefined ? null : findMatchingAnnotation(remaining, target)?.id ?? null
    })
  }, [annotations, persist])

  const saveAnnotation = useCallback((comment: string): void => {
    const activeComposer = composerRefValue.current
    if (activeComposer === null) return
    const text = comment.trim()
    if (text === '') return
    const previous = activeComposer.editingId === undefined
      ? undefined
      : annotations.find(item => item.id === activeComposer.editingId)
    const located = activeComposer.startLine === undefined
      ? locateQuoteInSource(data.currentText, activeComposer.quote)
      : undefined
    const startLine = activeComposer.startLine ?? located?.start
    const endLine = activeComposer.endLine ?? located?.end
    const quoteOccurrence = activeComposer.quoteOccurrence ?? previous?.quoteOccurrence
    const next: DraftAnnotation = {
      id: activeComposer.editingId ?? `${Date.now()}-${annotations.length}`,
      quote: activeComposer.quote,
      text,
      ...startLine === undefined ? {} : { startLine },
      ...endLine === undefined ? {} : { endLine },
      ...quoteOccurrence === undefined ? {} : { quoteOccurrence },
      createdAt: previous?.createdAt ?? new Date().toISOString(),
    }
    persist(activeComposer.editingId === undefined
      ? [...annotations, next]
      : annotations.map(item => item.id === activeComposer.editingId ? next : item))
    if (target !== undefined) {
      persistReviewSession(notebook, { sessionId, workspaceId: target.workspaceId, fileId: target.fileId, annotated: true })
    }
    composerRefValue.current = null
    setComposerAnchor(null)
    setComposer(null)
    setOpenAnnotationId(null)
    setSelection(null)
    window.getSelection()?.removeAllRanges()
  }, [annotations, data.currentText, notebook, persist, sessionId, target])
  const submitAll = useCallback((): boolean => {
    if (target === undefined || annotations.length === 0) return false
    const text = annotationMessage(target.path, annotations)
    if (!bridge.sendQuote(sessionId, text)) {
      setNotice(t('review.submitFailed'))
      return false
    }
    persistReviewSession(notebook, { sessionId, workspaceId: target.workspaceId, fileId: target.fileId, annotated: true })
    if (!annotations.every(isSubmittedAnnotation)) {
      void notebook.recordReview({
        sessionId,
        workspaceId: target.workspaceId,
        fileId: target.fileId,
        annotations,
      })
        .then(() => { void loadRecords() })
        .catch((cause: unknown) => setNotice(t('review.historySaveFailed', { message: messageOf(cause) })))
      const submittedAt = new Date().toISOString()
      const submittedHash = textFingerprint(data.currentText)
      persist(annotations.map(annotation => ({ ...annotation, submittedAt, submittedHash })))
      setOverlay(null)
    }
    setNotice(t('review.submitted'))
    return true
  }, [annotations, bridge, data.currentText, loadRecords, notebook, persist, sessionId, setNotice, t, target])

  const rootRect = rootRef.current?.getBoundingClientRect()
  const floatPos = selection === null || rootRect === undefined
    ? undefined
    : { top: Math.max(selection.rect.top - rootRect.top - 34, 8), left: Math.max(selection.rect.left - rootRect.left, 8) }

  useEffect(() => {
    if (composer === null) return
    const onResize = (): void => { updateComposerAnchor() }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize) }
  }, [composer, updateComposerAnchor])

  useEffect(() => {
    if (openAnnotationId === null) return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && composer === null) setOpenAnnotationId(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('keydown', onKeyDown) }
  }, [composer, openAnnotationId])

  return {
    selection,
    composer,
    composerKey,
    initialComment,
    overlay,
    diffOpen,
    renderRef,
    rootRef,
    composerRef,
    floatRef,
    floatPos,
    composerAnchor,
    openAnnotationId,
    setOverlay,
    toggleOverlay: (kind) => setOverlay(current => current === kind ? null : kind),
    openOverlay: (kind) => setOverlay(kind),
    setDiffOpen,
    handleSelect,
    updateComposerAnchor,
    cancelSelection,
    startCompose,
    closeAnnotation,
    locateAnnotation,
    deleteAnnotation,
    saveAnnotation,
    submitAll,
  }
}
