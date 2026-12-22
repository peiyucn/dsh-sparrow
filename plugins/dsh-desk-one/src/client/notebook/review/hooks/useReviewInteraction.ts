import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import type { DraftAnnotation, DraftTextAnchor } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { messageOf } from '../../../app/utils.js'
import type { NotebookApi } from '../../api.js'
import type { ReviewBridge } from '../../review-bridge.js'
import { annotationMessage, locateQuoteInSource } from '../format.js'
import { OVERLAY_SELECTOR, type ResolvedAnnotation } from '../inline-anchor.js'
import { persistReviewSession } from '../sessions.js'
import { isSubmittedAnnotation, textFingerprint } from '../submitted.js'
import type {
  ComposeTarget, OverlayKind, ReviewTarget, SelectionTarget,
} from '../types.js'
import { useReviewAnchors } from './useReviewAnchors.js'
import type { ReviewDocumentController } from './useReviewDocument.js'


export function cancelNeedsConfirmation(comment: string): boolean {
  return comment.trim() !== ''
}


export function nextOpenAnnotationId(
  current: string | null,
  hit: DraftAnnotation | undefined,
  groupKeyOf: (id: string | null | undefined) => string | null,
): string | null {
  if (hit === undefined) return null
  if (current !== null && groupKeyOf(current) === groupKeyOf(hit.id)) return null
  return hit.id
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
  readonly openAnnotationId: string | null
  readonly openGroup: readonly DraftAnnotation[]
  readonly openGroupKey: string | null
  readonly openRange: Range | null
  readonly composerRange: Range | null
  readonly resolvedAnnotations: readonly ResolvedAnnotation[]
  readonly lineForAnnotation: (annotation: DraftAnnotation) => { readonly startLine: number; readonly endLine: number } | undefined
  readonly setOverlay: (overlay: OverlayKind | null) => void
  readonly toggleOverlay: (kind: OverlayKind) => void
  readonly openOverlay: (kind: OverlayKind) => void
  readonly setDiffOpen: (open: boolean) => void
  readonly handleSelect: (event?: Pick<MouseEvent, 'clientX' | 'clientY' | 'target'>) => void
  readonly cancelSelection: () => void
  readonly startCompose: (target: ComposeTarget, initialComment?: string) => void
  readonly closeAnnotation: () => void
  readonly locateAnnotation: (annotation: DraftAnnotation) => boolean
  readonly deleteAnnotation: (id: string) => void
  readonly saveAnnotation: (comment: string) => void
  readonly submitAll: () => boolean
  readonly anchorForAnnotation: (annotation: DraftAnnotation) => DraftTextAnchor | null
}


export function useReviewInteraction(input: {
  readonly t: DeskTranslator
  readonly notebook: NotebookApi
  readonly bridge: ReviewBridge
  readonly sessionId: string
  readonly target: ReviewTarget | undefined
  readonly container: HTMLElement | null
  readonly data: ReviewDocumentController
}): ReviewInteractionController {
  const { t, notebook, bridge, sessionId, target, container, data } = input
  const { annotations, persist, loadRecords, setNotice } = data
  const [selection, setSelection] = useState<SelectionTarget | null>(null)
  const [composer, setComposer] = useState<ComposeTarget | null>(null)
  const [composerKey, setComposerKey] = useState(0)
  const [initialComment, setInitialComment] = useState('')
  const [openAnnotationId, setOpenAnnotationId] = useState<string | null>(null)
  const composerRefValue = useRef<ComposeTarget | null>(null)
  const [overlay, setOverlay] = useState<OverlayKind | null>(null)
  const [diffOpen, setDiffOpen] = useState(false)
  const renderRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const composerRef = useRef<HTMLDivElement | null>(null)
  const floatRef = useRef<HTMLButtonElement | null>(null)
  const documentHash = useMemo(() => textFingerprint(data.currentText), [data.currentText])
  const handleAnchorRemap = useCallback((updates: readonly { readonly id: string; readonly anchor: DraftTextAnchor }[]): void => {
    if (updates.length === 0) return
    const byId = new Map(updates.map(update => [update.id, update.anchor]))
    const next = annotations.filter(annotation => !isSubmittedAnnotation(annotation) || annotation.submittedHash === documentHash).map((annotation) => {
      const anchor = byId.get(annotation.id)
      if (anchor === undefined) return annotation
      const { startLine: _startLine, endLine: _endLine, ...base } = annotation
      return {
        ...base,
        textAnchor: anchor,
        ...anchor.startLine === undefined ? {} : { startLine: anchor.startLine, endLine: anchor.endLine ?? anchor.startLine },
      }
    })
    persist(next)
  }, [annotations, documentHash, persist])
  const anchors = useReviewAnchors({
    container,
    contentKey: data.currentText,
    annotations,
    documentHash,
    sourceText: data.currentText,
    activeAnnotationId: openAnnotationId,
    hidden: overlay !== null,
    onRemap: handleAnchorRemap,
  })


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
      const hit = anchors.annotationAtPoint(event.clientX, event.clientY)
      setOpenAnnotationId(current => nextOpenAnnotationId(current, hit, anchors.groupKeyForId))
      return
    }
    const anchor = sel.anchorNode
    const focus = sel.focusNode
    if (anchor === null || focus === null) return
    if (!rendered.contains(anchor) || !rendered.contains(focus)) return
    const quote = sel.toString().replace(/\n+$/u, '').trim()
    if (quote === '') return
    const liveRange = sel.getRangeAt(0)
    const textAnchor = anchors.anchorForRange(liveRange, quote)
    if (textAnchor === null) return
    const rect = liveRange.getBoundingClientRect()
    const range = anchors.lineForRange(liveRange, quote)
    setOpenAnnotationId(null)
    setSelection({
      quote,
      ...range === undefined ? {} : { startLine: range.startLine, endLine: range.endLine },
      textAnchor,
      rect: { top: rect.top, left: rect.left },
    })
  }, [anchors, composer, data.currentText])

  const startCompose = useCallback((next: ComposeTarget, initial = ''): void => {
    if (composer !== null || composerRefValue.current !== null) {
      setNotice(t('review.finishCurrentFirst'))
      return
    }
    if (overlay !== null) setOverlay(null)
    composerRefValue.current = next
    setInitialComment(initial)
    setComposerKey(current => current + 1)
    setComposer(next)
    setOpenAnnotationId(next.editingId ?? null)
  }, [composer, overlay, setNotice, t])

  const closeAnnotation = useCallback((): void => {
    setOpenAnnotationId(null)
  }, [])

  const locateAnnotation = useCallback((annotation: DraftAnnotation): boolean => {
    const rendered = renderRef.current
    const range = anchors.rangeForTarget(annotation, annotation.id)
    if (rendered === null || range === null) {
      setNotice(t('review.locateFailed'))
      return false
    }
    const rangeRect = range.getBoundingClientRect()
    const bounds = rendered.getBoundingClientRect()
    const preferredTop = bounds.top + Math.min(Math.max(rendered.clientHeight * 0.18, 48), 120)
    const maxScroll = Math.max(0, rendered.scrollHeight - rendered.clientHeight)
    rendered.scrollTop = Math.min(Math.max(rendered.scrollTop + rangeRect.top - preferredTop, 0), maxScroll)
    setOpenAnnotationId(annotation.id)
    return true
  }, [anchors, setNotice, t])

  const deleteAnnotation = useCallback((id: string): void => {
    const siblings = anchors.groupForId(id).filter(annotation => annotation.id !== id)
    persist(annotations.filter(annotation => annotation.id !== id))
    setOpenAnnotationId(current => {
      if (current !== id) return current
      return siblings.at(-1)?.id ?? null
    })
  }, [anchors, annotations, persist])

  const saveAnnotation = useCallback((comment: string): void => {
    const activeComposer = composerRefValue.current
    if (activeComposer === null) return
    const text = comment.trim()
    if (text === '') return
    const previous = activeComposer.editingId === undefined
      ? undefined
      : annotations.find(item => item.id === activeComposer.editingId)
    const currentRange = activeComposer.editingId !== undefined
      ? anchors.rangeForId(activeComposer.editingId)
      : anchors.rangeForTarget({
          quote: activeComposer.quote,
          ...activeComposer.quoteOccurrence === undefined ? {} : { quoteOccurrence: activeComposer.quoteOccurrence },
          ...activeComposer.textAnchor === undefined ? {} : { textAnchor: activeComposer.textAnchor },
        })
    const currentAnchor = currentRange === null ? null : anchors.anchorForRange(currentRange, activeComposer.quote)
    const currentLines = currentRange === null ? undefined : anchors.lineForRange(currentRange, activeComposer.quote)
    const located = activeComposer.startLine === undefined && currentLines === undefined
      ? locateQuoteInSource(data.currentText, activeComposer.quote)
      : undefined
    const startLine = currentLines?.startLine ?? activeComposer.startLine ?? located?.start ?? activeComposer.textAnchor?.startLine
    const endLine = currentLines?.endLine ?? activeComposer.endLine ?? located?.end ?? activeComposer.textAnchor?.endLine
    const textAnchor = currentAnchor ?? activeComposer.textAnchor ?? previous?.textAnchor
    const quoteOccurrence = textAnchor === undefined
      ? activeComposer.quoteOccurrence ?? previous?.quoteOccurrence
      : undefined
    const next: DraftAnnotation = {
      id: activeComposer.editingId ?? `${Date.now()}-${annotations.length}`,
      quote: activeComposer.quote,
      text,
      ...startLine === undefined ? {} : { startLine },
      ...endLine === undefined ? {} : { endLine },
      ...textAnchor === undefined ? {} : { textAnchor },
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
    setComposer(null)
    setOpenAnnotationId(null)
    setSelection(null)
    window.getSelection()?.removeAllRanges()
  }, [anchors, annotations, data.currentText, notebook, persist, sessionId, target])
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
    if (openAnnotationId === null) return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && composer === null) setOpenAnnotationId(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('keydown', onKeyDown) }
  }, [composer, openAnnotationId])

  const openGroup = anchors.groupForId(openAnnotationId)
  const openGroupKey = anchors.groupKeyForId(openAnnotationId)
  const openRange = anchors.rangeForId(openAnnotationId)
  const composerRange = composer === null ? null : anchors.rangeForTarget(composer, composer.editingId)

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
    openAnnotationId,
    openGroup,
    openGroupKey,
    openRange,
    composerRange,
    resolvedAnnotations: anchors.resolved,
    lineForAnnotation: anchors.lineForAnnotation,
    setOverlay,
    toggleOverlay: (kind) => setOverlay(current => current === kind ? null : kind),
    openOverlay: (kind) => setOverlay(kind),
    setDiffOpen,
    handleSelect,
    cancelSelection,
    startCompose,
    closeAnnotation,
    locateAnnotation,
    deleteAnnotation,
    saveAnnotation,
    submitAll,
    anchorForAnnotation: anchors.anchorForAnnotation,
  }
}
