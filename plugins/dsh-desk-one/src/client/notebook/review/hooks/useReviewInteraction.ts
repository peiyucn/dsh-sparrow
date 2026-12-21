

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import type { DraftAnnotation } from '../../../../notebook-contract.js'
import type { DeskTranslator } from '../../../app/types.js'
import { messageOf } from '../../../app/utils.js'
import type { NotebookApi } from '../../api.js'
import type { ReviewBridge } from '../../review-bridge.js'
import { annotationsByLine, annotationMessage, locateQuoteInSource, selectedRangeOf } from '../format.js'
import { persistReviewSession } from '../sessions.js'
import { isSubmittedAnnotation, textFingerprint } from '../submitted.js'
import type {
  ComposeTarget, OverlayKind, ReviewTarget, ReviewView, SelectionTarget,
} from '../types.js'
import type { ReviewDocumentController } from './useReviewDocument.js'


export function cancelNeedsConfirmation(comment: string): boolean {
  return comment.trim() !== ''
}


export interface ReviewInteractionController {
  readonly selection: SelectionTarget | null
  readonly composer: ComposeTarget | null
  readonly composerKey: number
  readonly initialComment: string
  readonly overlay: OverlayKind | null
  readonly view: ReviewView
  readonly menuOpen: boolean
  readonly diffOpen: boolean
  readonly codeRef: MutableRefObject<HTMLDivElement | null>
  readonly renderRef: MutableRefObject<HTMLDivElement | null>
  readonly rootRef: MutableRefObject<HTMLDivElement | null>
  readonly composerRef: MutableRefObject<HTMLDivElement | null>
  readonly floatRef: MutableRefObject<HTMLButtonElement | null>
  readonly floatPos: { readonly top: number; readonly left: number } | undefined
  readonly selectedRange: { readonly start: number; readonly end: number } | undefined
  readonly annotationsByLine: ReadonlyMap<number, readonly DraftAnnotation[]>
  readonly setOverlay: (overlay: OverlayKind | null) => void
  readonly toggleOverlay: (kind: OverlayKind) => void
  readonly openOverlay: (kind: OverlayKind) => void
  readonly setView: (view: ReviewView) => void
  readonly setMenuOpen: (open: boolean) => void
  readonly setDiffOpen: (open: boolean) => void
  readonly handleSelect: () => void
  readonly cancelSelection: () => void
  readonly startCompose: (target: ComposeTarget, initialComment?: string) => void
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
  const composerRefValue = useRef<ComposeTarget | null>(null)
  const [overlay, setOverlay] = useState<OverlayKind | null>(null)
  const [view, setView] = useState<ReviewView>('source')
  const [menuOpen, setMenuOpen] = useState(false)
  const [diffOpen, setDiffOpen] = useState(false)
  const codeRef = useRef<HTMLDivElement | null>(null)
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


  const handleSelect = useCallback((): void => {
    const code = codeRef.current
    const rendered = renderRef.current
    const sel = window.getSelection()
    if (sel === null || sel.isCollapsed) return
    const anchor = sel.anchorNode
    const focus = sel.focusNode
    if (anchor === null || focus === null) return
    const inCode = code !== null && code.contains(anchor) && code.contains(focus)
    const inRender = rendered !== null && rendered.contains(anchor) && rendered.contains(focus)
    if (!inCode && !inRender) return
    const quote = sel.toString().replace(/\n+$/u, '').trim()
    if (quote === '') return
    const rect = sel.getRangeAt(0).getBoundingClientRect()
    let startLine: number | undefined
    let endLine: number | undefined
    if (inCode && code !== null) {
      const lineOf = (node: Node | null): number | undefined => {
        let element = node instanceof Element ? node : node?.parentElement ?? null
        while (element !== null && !code.contains(element)) element = element.parentElement
        const holder = element?.closest('[data-line]')
        if (holder === null || holder === undefined) return undefined
        return Number(holder.getAttribute('data-line'))
      }
      const anchorLine = lineOf(anchor)
      const focusLine = lineOf(focus)
      if (anchorLine === undefined || focusLine === undefined) return
      startLine = Math.min(anchorLine, focusLine)
      endLine = Math.max(anchorLine, focusLine)
    } else if (inRender) {
      const range = locateQuoteInSource(data.currentText, quote)
      startLine = range?.start
      endLine = range?.end
    }
    setSelection({
      quote,
      ...startLine === undefined ? {} : { startLine },
      ...endLine === undefined ? {} : { endLine },
      rect: { top: rect.top, left: rect.left },
    })
  }, [data.currentText])

  const startCompose = useCallback((next: ComposeTarget, initial = ''): void => {
    if (composer !== null || composerRefValue.current !== null) {
      setNotice(t('review.finishCurrentFirst'))
      return
    }
    composerRefValue.current = next
    setInitialComment(initial)
    setComposerKey(current => current + 1)
    setComposer(next)
  }, [composer, setNotice, t])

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
    const next: DraftAnnotation = {
      id: activeComposer.editingId ?? `${Date.now()}-${annotations.length}`,
      quote: activeComposer.quote,
      text,
      ...startLine === undefined ? {} : { startLine },
      ...endLine === undefined ? {} : { endLine },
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

  const lineAnnotations = useMemo(() => annotationsByLine(annotations), [annotations])
  const selectedRange = selectedRangeOf(composer, selection)
  const rootRect = rootRef.current?.getBoundingClientRect()
  const floatPos = selection === null || rootRect === undefined
    ? undefined
    : { top: Math.max(selection.rect.top - rootRect.top - 34, 8), left: Math.max(selection.rect.left - rootRect.left, 8) }

  return {
    selection,
    composer,
    composerKey,
    initialComment,
    overlay,
    view,
    menuOpen,
    diffOpen,
    codeRef,
    renderRef,
    rootRef,
    composerRef,
    floatRef,
    floatPos,
    selectedRange,
    annotationsByLine: lineAnnotations,
    setOverlay,
    toggleOverlay: (kind) => setOverlay(current => current === kind ? null : kind),
    openOverlay: (kind) => setOverlay(kind),
    setView,
    setMenuOpen,
    setDiffOpen,
    handleSelect,
    cancelSelection,
    startCompose,
    saveAnnotation,
    submitAll,
  }
}
