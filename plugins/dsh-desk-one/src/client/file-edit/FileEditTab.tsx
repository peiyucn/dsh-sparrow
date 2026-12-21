import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from 'react'
import {
  Button, DiffBlock, IconCloseOutlineRegular, IconCodeOutlineRegular, IconEditOutlineRegular, IconEyeOutlineRegular,
  IconQuoteOutlineRegular, IconRefreshOutlineRegular, IconSaveOutlineRegular,
  Modal, SegmentedControl, Toast, Tooltip,
  type DiffBlockLabels,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-api-workspace-files/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { fileEditBaseName, type FileEditNewline } from '../../file-edit-contract.js'
import { normalizeFileEditNewlines } from '../../file-edit-text.js'
import { HttpError } from '../http.js'
import { messageOf } from '../app/utils.js'
import { fileEditApi } from './api.js'
import { parseFileEditAddress } from './address.js'
import { NoteReviewTab, type ReviewEmbeddedHeaderProps } from '../notebook/review/ReviewTab.js'
import type { NotebookApi } from '../notebook/api.js'
import type { NoteReviewParams, ReviewBridge } from '../notebook/review-bridge.js'
import { findWorkspaceForPath, relativeToWorkspace, type WorkspaceAccess } from '../notebook/workspaces.js'
import { DeskGlyph } from '../brand.js'
import {
  clearEditDraft, readEditDraft, registerEditDraftFlusher, setEditTabDirty, writeEditDraft,
} from './draft.js'
import {
  normalizeRevisionViewMode, resolveRevisionViewMode, revisionNavigationParams, writeRevisionViewMode,
  type RevisionNavigationParams, type RevisionViewMode,
} from './revision-types.js'

const DRAFT_SAVE_DELAY_MS = 350

const MODE_ICONS: Record<RevisionViewMode, ReactElement> = {
  annotate: <IconQuoteOutlineRegular size={13} />,
  edit: <IconEditOutlineRegular size={13} />,
}

function ModeSegment({ value, label }: { readonly value: RevisionViewMode; readonly label: string }): ReactElement {
  return (
    <span className="dsh-desk-edit-seg">
      <span className="dsh-desk-edit-seg-icon" aria-hidden="true">{MODE_ICONS[value]}</span>
      <span className="dsh-desk-edit-seg-label">{label}</span>
    </span>
  )
}

function RestoreIcon(): ReactElement {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  )
}

type EditorPhase = 'loading' | 'ready' | 'error'

interface ConflictState {
  readonly diskText: string
  readonly diskVersion: string
  readonly bom: boolean
  readonly newline: FileEditNewline
  readonly readOnly: boolean
}

interface EditorState {
  readonly phase: EditorPhase
  readonly absolutePath: string
  readonly text: string
  readonly savedText: string
  readonly baseVersion: string
  readonly bom: boolean
  readonly newline: FileEditNewline
  readonly readOnly: boolean
  readonly saving: boolean
  readonly conflict: ConflictState | null
  readonly notice: string | null
  readonly error: string | null
}

interface RevisionToastState {
  readonly serial: number
  readonly text: string
  readonly success: boolean
}

const INITIAL_EDITOR_STATE: EditorState = {
  phase: 'loading',
  absolutePath: '',
  text: '',
  savedText: '',
  baseVersion: '',
  bom: false,
  newline: 'lf',
  readOnly: false,
  saving: false,
  conflict: null,
  notice: null,
  error: null,
}

export interface FileEditInjected {
  readonly notebook: NotebookApi
  readonly workspaceAccess: WorkspaceAccess
  readonly review: ReviewBridge
}

type FileEditTabProps =
  PropsRuntime<'sidebar.right.pane.tab'>
  & InjectFace<FileEditInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>

export function FileEditTab(props: FileEditTabProps): ReactElement {
  const { t, useTabInfo, notebook, workspaceAccess, review, sessionId } = props
  const info = useTabInfo()
  const address = info.tab.contentId
  const navParams = info.tab.navigation.params as RevisionNavigationParams | undefined
  const navRevision = info.tab.navigation.revision
  const target = parseFileEditAddress(address)
  const targetSessionId = target?.sessionId
  const targetPath = target?.path

  const [state, setState] = useState<EditorState>(INITIAL_EDITOR_STATE)
  const [reloadKey, setReloadKey] = useState(0)
  const [view, setView] = useState<RevisionViewMode>(() => (
    resolveRevisionViewMode(navParams?.mode, address)
  ))
  const [annotateView, setAnnotateView] = useState<'render' | 'source'>('render')
  const [workspaceTick, setWorkspaceTick] = useState(0)
  const [discardArmed, setDiscardArmed] = useState(false)
  const [toasts, setToasts] = useState<readonly RevisionToastState[]>([])
  const [pendingEdit, setPendingEdit] = useState<ReviewEmbeddedHeaderProps | null>(null)
  const [clearPendingArmed, setClearPendingArmed] = useState(false)
  const [reviewTarget, setReviewTarget] = useState<NoteReviewParams | null>(null)
  const modeId = useId().replace(/:/gu, '')

  const stateRef = useRef(state)
  stateRef.current = state
  const tRef = useRef(t)
  tRef.current = t
  const sessionIdRef = useRef<string | undefined>(targetSessionId)
  sessionIdRef.current = targetSessionId
  const annotatingRef = useRef(false)
  const toastSerialRef = useRef(0)
  const notifiedFlagsRef = useRef('')
  const annotateApiRef = useRef<ReviewEmbeddedHeaderProps | null>(null)
  const pendingDraftCheckedRef = useRef('')
  const editorInputRef = useRef<HTMLTextAreaElement | null>(null)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  const mirrorRef = useRef<HTMLDivElement | null>(null)
  const gutterRowsRef = useRef<HTMLElement[]>([])
  const mirrorRowsRef = useRef<HTMLDivElement[]>([])
  const gutterHostRef = useRef<HTMLDivElement | null>(null)
  const syncedTextRef = useRef<string | null>(null)
  const pendingSyncRef = useRef(false)
  const gutterScrollHandler = useCallback((): void => {
    const gutter = gutterRef.current
    const input = editorInputRef.current
    if (gutter === null || input === null) return
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
  }, [])
  const measureRows = useCallback((indices: readonly number[] | null): void => {
    const rows = gutterRowsRef.current
    const measured = mirrorRowsRef.current
    const count = Math.min(rows.length, measured.length)
    if (indices === null) {
      const heights: number[] = []
      for (let index = 0; index < count; index += 1) heights.push(measured[index]?.getBoundingClientRect().height ?? 0)
      for (let index = 0; index < count; index += 1) {
        const height = heights[index] ?? 0
        const row = rows[index]
        if (height <= 0 || row === undefined) continue
        const next = `${height}px`
        if (row.style.height !== next) row.style.height = next
      }
      return
    }
    const heights = new Map<number, number>()
    for (const index of indices) heights.set(index, measured[index]?.getBoundingClientRect().height ?? 0)
    for (const [index, height] of heights) {
      const row = rows[index]
      if (height <= 0 || row === undefined) continue
      const next = `${height}px`
      if (row.style.height !== next) row.style.height = next
    }
  }, [])
  const syncGutter = useCallback((incremental = false): void => {
    const gutter = gutterRef.current
    const input = editorInputRef.current
    const mirror = mirrorRef.current
    if (gutter === null || input === null || mirror === null) return
    const text = syncedTextRef.current ?? ''
    const lines = text.split('\n')
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
    const width = `${input.clientWidth}px`
    if (mirror.style.width !== width) mirror.style.width = width
    const rows = gutterRowsRef.current
    const measured = mirrorRowsRef.current
    const reuse = incremental && rows.length === lines.length && measured.length === lines.length && gutterHostRef.current === gutter
    if (!reuse) {
      const minWidth = `max(3.2em, calc(${String(lines.length).length}ch + 18px))`
      if (gutter.style.minWidth !== minWidth) gutter.style.minWidth = minWidth
      const numberFragment = document.createDocumentFragment()
      const nextRows: HTMLElement[] = []
      for (let index = 0; index < lines.length; index += 1) {
        const row = document.createElement('span')
        row.className = 'dsh-desk-edit-lineno'
        row.textContent = String(index + 1)
        numberFragment.appendChild(row)
        nextRows.push(row)
      }
      gutter.replaceChildren(numberFragment)
      const mirrorFragment = document.createDocumentFragment()
      const nextMeasured: HTMLDivElement[] = []
      for (const line of lines) {
        const cell = document.createElement('div')
        cell.textContent = line === '' ? '\u200b' : line
        mirrorFragment.appendChild(cell)
        nextMeasured.push(cell)
      }
      mirror.replaceChildren(mirrorFragment)
      gutterRowsRef.current = nextRows
      mirrorRowsRef.current = nextMeasured
      gutterHostRef.current = gutter
      measureRows(null)
    } else {
      const changed: number[] = []
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index]
        const nextText = line === '' ? '\u200b' : line
        const cell = measured[index]
        if (cell === undefined) continue
        const current = cell.firstChild
        if (current !== null && current.nodeType === Node.TEXT_NODE) {
          if (current.nodeValue !== nextText) {
            current.nodeValue = nextText
            changed.push(index)
          }
        } else if (cell.textContent !== nextText) {
          const textNode = document.createTextNode(nextText)
          cell.replaceChildren(textNode)
          changed.push(index)
        }
      }
      if (changed.length > 0) measureRows(changed)
    }
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
  }, [measureRows])
  const scheduleGutterSync = useCallback((): void => {
    if (pendingSyncRef.current) return
    pendingSyncRef.current = true
    window.requestAnimationFrame(() => {
      pendingSyncRef.current = false
      syncGutter(true)
    })
  }, [syncGutter])
  const updateEditorText = useCallback((next: string): void => {
    syncedTextRef.current = next
    stateRef.current = { ...stateRef.current, text: next, notice: null }
    setState(previous => previous.text === next ? previous : { ...previous, text: next, notice: null })
  }, [])

  const notify = useCallback((text: string, tone?: 'success'): void => {
    toastSerialRef.current += 1
    setToasts(current => current.some(item => item.text === text)
      ? current
      : [...current, { serial: toastSerialRef.current, text, success: tone === 'success' }])
  }, [])

  useEffect(() => {
    if (state.notice === null) return
    const success = state.notice === t('edit.savedNotice')
      || state.notice === t('edit.discarded')
      || state.notice === t('edit.draftRestored')
    notify(state.notice, success ? 'success' : undefined)
    setState(previous => previous.notice === state.notice ? { ...previous, notice: null } : previous)
  }, [notify, state.notice, t])

  useEffect(() => {
    if (state.phase !== 'ready' || state.notice !== null) return
    const signature = `${state.readOnly ? 'readonly' : ''}|${state.newline}`
    if (notifiedFlagsRef.current === signature) return
    notifiedFlagsRef.current = signature
    if (state.readOnly) notify(t('edit.readOnlyNotice'))
    else if (state.newline === 'mixed') notify(t('edit.mixedNewline'))
  }, [notify, state.newline, state.notice, state.phase, state.readOnly, t])

  useEffect(() => {
    writeRevisionViewMode(address, view)
  }, [address, view])

  useEffect(() => {
    if (view === 'edit') setAnnotateView('render')
  }, [view])

  useEffect(() => workspaceAccess.subscribe(() => {
    setWorkspaceTick(value => value + 1)
  }), [workspaceAccess])

  useEffect(() => {
    let cancelled = false
    if (targetSessionId === undefined || targetPath === undefined) {
      setState({ ...INITIAL_EDITOR_STATE, phase: 'error', error: tRef.current('edit.noTarget') })
      return
    }
    setState({ ...INITIAL_EDITOR_STATE, phase: 'loading' })
    void (async () => {
      try {
        const disk = await fileEditApi.read({ sessionId: targetSessionId, path: targetPath })
        if (cancelled) return
        const draft = readEditDraft(disk.absolutePath)
        let text = disk.text
        let baseVersion = disk.version
        let newline = disk.newline
        let bom = disk.bom
        let notice: string | null = null
        if (draft !== undefined && draft.text !== disk.text) {
          text = draft.text
          baseVersion = draft.baseVersion
          newline = draft.newline
          bom = draft.bom
          notice = draft.baseVersion === disk.version
            ? tRef.current('edit.draftRestored')
            : tRef.current('edit.draftStale')
        } else if (draft !== undefined) {
          clearEditDraft(disk.absolutePath)
        }
        setState({
          phase: 'ready',
          absolutePath: disk.absolutePath,
          text,
          savedText: disk.text,
          baseVersion,
          bom,
          newline,
          readOnly: disk.readOnly,
          saving: false,
          conflict: null,
          notice,
          error: null,
        })
      } catch (error) {
        if (cancelled) return
        setState({ ...INITIAL_EDITOR_STATE, phase: 'error', error: messageOf(error) })
      }
    })()
    return () => { cancelled = true }
  }, [targetSessionId, targetPath, reloadKey])

  const dirty = state.phase === 'ready' && state.text !== state.savedText

  useEffect(() => {
    setEditTabDirty(address, dirty)
  }, [address, dirty])

  useEffect(() => {
    setDiscardArmed(false)
  }, [state.text, state.absolutePath])

  const flushDraft = useCallback((): void => {
    const current = stateRef.current
    if (current.phase !== 'ready' || current.text === current.savedText || current.absolutePath === '') return
    writeEditDraft({
      absolutePath: current.absolutePath,
      text: current.text,
      baseVersion: current.baseVersion,
      newline: current.newline,
      bom: current.bom,
      savedAt: Date.now(),
    })
  }, [])

  useEffect(() => registerEditDraftFlusher(address, flushDraft), [address, flushDraft])

  useLayoutEffect(() => {
    if (view !== 'edit' || state.phase !== 'ready') return
    const input = editorInputRef.current
    if (input === null) return
    if (state.text === syncedTextRef.current && input.value === state.text && gutterHostRef.current === gutterRef.current) return
    if (input.value !== state.text) input.value = state.text
    syncedTextRef.current = state.text
    gutterRowsRef.current = []
    mirrorRowsRef.current = []
    gutterHostRef.current = null
    syncGutter()
  }, [state.text, state.phase, view, syncGutter])

  useEffect(() => {
    if (view !== 'edit' || state.phase !== 'ready') return
    const input = editorInputRef.current
    if (input === null || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => { syncGutter() })
    observer.observe(input)
    return () => { observer.disconnect() }
  }, [view, state.phase, syncGutter])


  useEffect(() => {
    window.addEventListener('pagehide', flushDraft)
    return () => { window.removeEventListener('pagehide', flushDraft) }
  }, [flushDraft])

  useEffect(() => {
    if (state.phase !== 'ready' || state.text === state.savedText) return
    const timer = window.setTimeout(() => {
      const current = stateRef.current
      if (current.phase !== 'ready' || current.text === current.savedText || current.absolutePath === '') return
      const stored = writeEditDraft({
        absolutePath: current.absolutePath,
        text: current.text,
        baseVersion: current.baseVersion,
        newline: current.newline,
        bom: current.bom,
        savedAt: Date.now(),
      })
      if (!stored) {
        setState(previous => previous.phase === 'ready' && previous.notice !== tRef.current('edit.draftSaveFailed')
          ? { ...previous, notice: tRef.current('edit.draftSaveFailed') }
          : previous)
      }
    }, DRAFT_SAVE_DELAY_MS)
    return () => { window.clearTimeout(timer) }
  }, [state.phase, state.text, state.savedText, state.baseVersion, state.newline, state.bom, state.absolutePath])

  const save = useCallback(async (expectedVersionOverride?: string): Promise<void> => {
    const current = stateRef.current
    const sessionId = sessionIdRef.current
    if (current.phase !== 'ready' || current.saving || current.readOnly || current.text === current.savedText || sessionId === undefined) return
    const textToSave = current.text
    setState(previous => ({ ...previous, saving: true, notice: null }))
    try {
      const result = await fileEditApi.write({
        sessionId,
        path: current.absolutePath,
        text: normalizeFileEditNewlines(textToSave),
        expectedVersion: expectedVersionOverride ?? current.baseVersion,
        newline: current.newline === 'crlf' ? 'crlf' : 'lf',
        bom: current.bom,
      })
      clearEditDraft(current.absolutePath)
      setState(previous => ({
        ...previous,
        saving: false,
        conflict: null,
        savedText: textToSave,
        baseVersion: result.version,
        newline: current.newline === 'crlf' ? 'crlf' : 'lf',
        notice: tRef.current('edit.savedNotice'),
      }))
    } catch (error) {
      if (error instanceof HttpError && (error.status === 409 || error.code === 'FILE_EDIT_CONFLICT')) {
        flushDraft()
        try {
          const disk = await fileEditApi.read({ sessionId, path: current.absolutePath })
          setState(previous => ({
            ...previous,
            saving: false,
            notice: null,
            conflict: {
              diskText: disk.text,
              diskVersion: disk.version,
              bom: disk.bom,
              newline: disk.newline,
              readOnly: disk.readOnly,
            },
          }))
        } catch (readError) {
          setState(previous => ({
            ...previous,
            saving: false,
            notice: tRef.current('edit.saveFailed', { message: messageOf(readError) }),
          }))
        }
        return
      }
      setState(previous => ({
        ...previous,
        saving: false,
        notice: tRef.current('edit.saveFailed', { message: messageOf(error) }),
      }))
    }
  }, [flushDraft])

  const discard = useCallback(async (): Promise<void> => {
    const current = stateRef.current
    const sessionId = sessionIdRef.current
    if (current.phase !== 'ready' || current.saving || sessionId === undefined) return
    if (!discardArmed) {
      setDiscardArmed(true)
      return
    }
    setDiscardArmed(false)
    setState(previous => ({ ...previous, saving: true }))
    try {
      const disk = await fileEditApi.read({ sessionId, path: current.absolutePath })
      clearEditDraft(current.absolutePath)
      setState({
        phase: 'ready',
        absolutePath: disk.absolutePath,
        text: disk.text,
        savedText: disk.text,
        baseVersion: disk.version,
        bom: disk.bom,
        newline: disk.newline,
        readOnly: disk.readOnly,
        saving: false,
        conflict: null,
        notice: tRef.current('edit.discarded'),
        error: null,
      })
    } catch (error) {
      setState(previous => ({
        ...previous,
        saving: false,
        notice: tRef.current('edit.discardFailed', { message: messageOf(error) }),
      }))
    }
  }, [discardArmed])

  const loadConflictDisk = useCallback((): void => {
    const current = stateRef.current
    if (current.conflict === null) return
    const conflict = current.conflict
    clearEditDraft(current.absolutePath)
    setState(previous => ({
      ...previous,
      text: conflict.diskText,
      savedText: conflict.diskText,
      baseVersion: conflict.diskVersion,
      bom: conflict.bom,
      newline: conflict.newline,
      readOnly: conflict.readOnly,
      conflict: null,
      notice: tRef.current('edit.discarded'),
      saving: false,
    }))
  }, [])

  const cancelConflict = useCallback((): void => {
    setState(previous => previous.conflict === null
      ? previous
      : { ...previous, conflict: null, notice: tRef.current('edit.conflictKept') })
  }, [])

  const overwriteConflict = useCallback((): void => {
    const conflict = stateRef.current.conflict
    if (conflict === null) return
    void save(conflict.diskVersion)
  }, [save])

  const enterAnnotate = useCallback((): void => {
    const current = stateRef.current
    if (annotatingRef.current || current.phase !== 'ready' || current.saving) return
    flushDraft()
    if (current.text !== current.savedText) {
      setState(previous => ({ ...previous, notice: tRef.current('edit.saveBeforeAnnotate') }))
      return
    }
    annotatingRef.current = true
    void (async () => {
      try {
        const workspace = findWorkspaceForPath(workspaceAccess.list(), current.absolutePath)
        if (workspace === undefined) {
          setState(previous => ({ ...previous, notice: tRef.current('edit.annotateUnavailable') }))
          return
        }
        const relativePath = relativeToWorkspace(current.absolutePath, workspace.path)
        const { file } = await notebook.open({ workspaceId: workspace.workspaceId, path: relativePath })
        const nextTarget = { path: relativePath, fileId: file.id, workspaceId: workspace.workspaceId }
        setReviewTarget(nextTarget)
        const result = await review.open({
          ...nextTarget,
          absolutePath: current.absolutePath,
        }, { mode: 'current', sessionId })
        if (!result.ok) {
          setState(previous => ({ ...previous, notice: result.message ?? tRef.current('review.openFailed') }))
        }
      } catch (error) {
        setState(previous => ({
          ...previous,
          notice: tRef.current('edit.annotateFailed', { message: messageOf(error) }),
        }))
      } finally {
        annotatingRef.current = false
      }
    })()
  }, [flushDraft, notebook, review, sessionId, workspaceAccess])

  const commitView = (next: RevisionViewMode): void => {
    setView(next)
    try {
      info.tab.actions.openResource(address, { params: revisionNavigationParams(navParams, reviewTarget, next) })
    } catch {

    }
  }

  useEffect(() => {
    if (view !== 'annotate' || state.phase !== 'ready' || state.absolutePath === '' || reviewTarget !== null) return
    const workspace = findWorkspaceForPath(workspaceAccess.list(), state.absolutePath)
    if (workspace === undefined) {
      if (workspaceAccess.isSettled()) {
        notify(tRef.current('edit.annotateUnavailable'))
        commitView('edit')
      }
      return
    }
    const relativePath = relativeToWorkspace(state.absolutePath, workspace.path)
    let cancelled = false
    void notebook.open({ workspaceId: workspace.workspaceId, path: relativePath }).then(({ file }) => {
      if (cancelled) return
      setReviewTarget({ path: relativePath, fileId: file.id, workspaceId: workspace.workspaceId })
    }).catch((error: unknown) => {
      if (cancelled) return
      notify(tRef.current('edit.annotateFailed', { message: messageOf(error) }))
      commitView('edit')
    })
    return () => { cancelled = true }
  }, [notebook, reviewTarget, state.absolutePath, state.phase, view, workspaceAccess, workspaceTick])

  const restoreCurrentModeParam = (): void => {
    if (normalizeRevisionViewMode(navParams?.mode) === view) return
    try {
      info.tab.actions.openResource(address, { params: revisionNavigationParams(navParams, reviewTarget, view) })
    } catch {

    }
  }

  const requestEditMode = (): void => {
    const api = annotateApiRef.current
    if (view === 'annotate' && api !== null) {
      if (api.composerOpen) {
        notify(t('edit.finishComposerBeforeEdit'))
        restoreCurrentModeParam()
        return
      }
      if (api.pendingCount > 0) {
        setClearPendingArmed(false)
        setPendingEdit(api)
        return
      }
    }
    pendingDraftCheckedRef.current = address
    commitView('edit')
  }

  const cancelPendingEdit = (): void => {
    setClearPendingArmed(false)
    setPendingEdit(null)
    restoreCurrentModeParam()
  }

  const clearPendingEdit = (): void => {
    if (pendingEdit === null) return
    if (!clearPendingArmed) {
      setClearPendingArmed(true)
      return
    }
    setClearPendingArmed(false)
    pendingEdit.onClearPending()
    pendingDraftCheckedRef.current = address
    setPendingEdit(null)
    notify(t('edit.pendingCleared'))
    commitView('edit')
  }

  useEffect(() => {
    const requested = normalizeRevisionViewMode(navParams?.mode)
    if (requested === undefined || requested === view) return
    if (requested === 'annotate') {
      setView(requested)
      return
    }
    requestEditMode()
  }, [address, navParams?.mode, navRevision, view])

  useEffect(() => {
    if (view !== 'edit' || state.phase !== 'ready') return
    if (pendingDraftCheckedRef.current === address) return
    pendingDraftCheckedRef.current = address
    void (async () => {
      try {
        const current = stateRef.current
        const workspace = findWorkspaceForPath(workspaceAccess.list(), current.absolutePath)
        if (workspace === undefined) return
        const relativePath = relativeToWorkspace(current.absolutePath, workspace.path)
        const { file } = await notebook.open({ workspaceId: workspace.workspaceId, path: relativePath })
        const draft = await notebook.draft(file.id)
        if ((draft?.drafts ?? []).length === 0) return
        notify(tRef.current('edit.pendingBeforeEdit'))
        enterAnnotate()
      } catch {

      }
    })()
  }, [address, enterAnnotate, notebook, notify, state.phase, view, workspaceAccess])

  const diffLabels = useMemo<DiffBlockLabels>(() => ({
    codeLabel: t('review.text'),
    wrapLabel: t('review.wrap'),
    unwrapLabel: t('review.unwrap'),
    copy: t('review.copy'),
    copied: t('review.copied'),
    collapseAria: t('review.collapse'),
    expandAria: hidden => t('review.expand', { hidden }),
    collapse: t('review.collapse'),
    expand: hidden => t('review.expand', { hidden }),
  }), [t])

  if (state.phase === 'loading') {
    return (
      <div className="dsh-desk-edit">
        <p className="dsh-desk-notebook-hint">{t('state.loading')}</p>
      </div>
    )
  }

  if (state.phase === 'error') {
    return (
      <div className="dsh-desk-edit">
        <p className="dsh-desk-notebook-error">{t('state.loadFailed', { message: state.error ?? '' })}</p>
        <div className="dsh-desk-edit-error-actions">
          <Button variant="outline" size="sm" onClick={() => { setReloadKey(value => value + 1) }}>
            {t('edit.retry')}
          </Button>
        </div>
      </div>
    )
  }

  const fileName = fileEditBaseName(state.absolutePath || targetPath || '')
  const modeOptions = [
    { value: 'annotate' as const, label: <ModeSegment value="annotate" label={t('edit.viewAnnotate')} /> as unknown as string },
    { value: 'edit' as const, label: <ModeSegment value="edit" label={t('edit.viewEdit')} /> as unknown as string },
  ]
  const changeMode = (next: RevisionViewMode): void => {
    if (next === 'annotate') {
      if (view !== 'annotate') {
        setAnnotateView('render')
        enterAnnotate()
      }
      return
    }
    requestEditMode()
  }

  const onEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault()
      void save()
    }
  }

  const renderHeader = (annotate?: ReviewEmbeddedHeaderProps): ReactElement => {
    if (annotate !== undefined) annotateApiRef.current = annotate
    return (
      <header className="dsh-desk-edit-head">
      <span className="dsh-desk-edit-brand" aria-hidden="true">
        <DeskGlyph size={18} strokeWidth={2} tone="brand" />
      </span>
      <span className="dsh-desk-edit-brandlabel">{t('edit.revisionMode')}</span>
      <SegmentedControl<RevisionViewMode>
        id={modeId}
        className="dsh-desk-edit-modes"
        label={t('edit.modeLabel')}
        value={view}
        options={modeOptions}
        onChange={changeMode}
      />
      <div className="dsh-desk-edit-actions">
        {view === 'edit'
          ? (
              <>
                {state.readOnly
                  ? <span className="dsh-desk-edit-status" data-state="readonly">{t('edit.readOnly')}</span>
                  : dirty
                    ? <span className="dsh-desk-edit-status" data-state="unsaved">{t('edit.unsaved')}</span>
                    : null}
                <Button
                  variant="ghost"
                  size="sm"
                  className="dsh-desk-edit-act dsh-desk-edit-act-outline"
                  icon={<RestoreIcon />}
                  data-armed={discardArmed ? 'true' : undefined}
                  disabled={!dirty || state.saving}
                  onClick={() => { void discard() }}
                >{discardArmed ? t('edit.discardConfirm') : t('edit.discard')}</Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="dsh-desk-edit-act dsh-desk-edit-act-primary"
                  icon={<IconSaveOutlineRegular />}
                  disabled={!dirty || state.saving || state.readOnly}
                  onClick={() => { void save() }}
                >{state.saving ? t('edit.saving') : t('edit.save')}</Button>
              </>
            )
          : annotate === undefined
            ? null
            : (
              <>
                <Tooltip label={t('review.refresh')} side="bottom" delayMs={400}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="dsh-desk-edit-act dsh-desk-edit-act-icon"
                    icon={<IconRefreshOutlineRegular />}
                    aria-label={t('review.refresh')}
                    disabled={annotate.loading}
                    onClick={annotate.onRefresh}
                  />
                </Tooltip>
                <Tooltip label={t(annotateView === 'render' ? 'edit.viewSource' : 'edit.viewPreview')} side="bottom" delayMs={400}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="dsh-desk-edit-act dsh-desk-edit-act-outline"
                    icon={annotateView === 'render' ? <IconCodeOutlineRegular /> : <IconEyeOutlineRegular />}
                    onClick={() => { setAnnotateView(annotateView === 'render' ? 'source' : 'render') }}
                  >{t(annotateView === 'render' ? 'edit.viewSource' : 'edit.viewPreview')}</Button>
                </Tooltip>
                </>
              )}
        <Tooltip label={t('edit.closeRevision')} side="bottom" delayMs={400}>
          <Button
            variant="ghost"
            size="sm"
            className="dsh-desk-edit-act dsh-desk-edit-act-icon"
            icon={<IconCloseOutlineRegular />}
            aria-label={t('edit.closeRevision')}
            onClick={() => { info.tab.actions.close() }}
          />
        </Tooltip>
      </div>
      </header>
    )
  }

  const currentToast = toasts[0]
  const annotateReady = reviewTarget !== null
    || (navParams?.path !== undefined && navParams.fileId !== undefined && navParams.workspaceId !== undefined)

  return (
    <div className="dsh-desk-edit" data-view={view} data-annotate-view={annotateView}>
      {view === 'annotate'
        ? (
            <div className="dsh-desk-edit-annotate">
              {annotateReady
                ? (
                    <NoteReviewTab
                      {...props}
                      notebook={notebook}
                      bridge={review}
                      sessionId={sessionId}
                      navigationParams={reviewTarget ?? undefined}
                      view={annotateView}
                      sourceReadOnly
                      onNotice={notify}
                      embeddedHeader={embedded => renderHeader(embedded)}
                    />
                  )
                : <p className="dsh-desk-notebook-hint">{t('state.loading')}</p>}
            </div>
          )
        : (
            <>
              {renderHeader()}
              <div className="dsh-desk-edit-body">
                <div className="dsh-desk-edit-shell">
                  <div
                    ref={gutterRef}
                    className="dsh-desk-edit-linenos"
                    aria-hidden="true"
                  />
                  <div ref={mirrorRef} className="dsh-desk-edit-mirror" aria-hidden="true" />
                  <textarea
                    ref={editorInputRef}
                    className="dsh-desk-edit-textarea"
                    aria-label={t('edit.editorLabel')}
                    spellCheck={false}
                    wrap="soft"
                    readOnly={state.readOnly || state.saving}
                    onScroll={gutterScrollHandler}
                    onInput={(event) => {
                      updateEditorText(event.currentTarget.value)
                      scheduleGutterSync()
                    }}
                    onKeyDown={onEditorKeyDown}
                  />
                </div>
              </div>
            </>
          )}
      {currentToast === undefined
        ? null
        : (
            <Toast
              key={currentToast.serial}
              text={currentToast.text}
              {...currentToast.success ? { tone: 'success' as const } : {}}
              onDone={() => {
                setToasts(current => current.filter(item => item.serial !== currentToast.serial))
              }}
            />
          )}
      <Modal
        open={state.conflict !== null}
        onClose={cancelConflict}
        closeLabel={t('review.cancel')}
        title={t('edit.conflictTitle')}
        description={t('edit.conflictDescription')}
        footer={(
          <>
            <Button variant="ghost" size="sm" onClick={cancelConflict}>{t('review.cancel')}</Button>
            <Button variant="outline" size="sm" disabled={state.saving} onClick={loadConflictDisk}>{t('edit.conflictLoad')}</Button>
            <Button variant="primary" size="sm" disabled={state.saving} onClick={overwriteConflict}>{t('edit.conflictOverwrite')}</Button>
          </>
        )}
      >
        <div className="dsh-desk-edit-conflict">
          {state.conflict === null ? null : (
            <DiffBlock
              className="dsh-desk-edit-diff"
              diffs={[{ path: fileName, oldText: state.conflict.diskText, newText: state.text }]}
              labels={diffLabels}
              maxLines={200}
            />
          )}
        </div>
      </Modal>
      <Modal
        open={pendingEdit !== null}
        onClose={cancelPendingEdit}
        className="dsh-desk-edit-dialog dsh-desk-edit-dialog-pending"
        closeLabel={t('review.cancel')}
        title={t('edit.pendingEditTitle', { count: pendingEdit?.pendingCount ?? 0 })}
        description={t('edit.pendingEditDescription')}
        footer={(
          <>
            <Button
              variant="ghost"
              size="sm"
              className="dsh-desk-edit-pending-clear"
              data-armed={clearPendingArmed ? 'true' : undefined}
              onClick={clearPendingEdit}
              onBlur={() => { setClearPendingArmed(false) }}
            >{clearPendingArmed ? t('edit.pendingClearConfirm') : t('edit.pendingClearAndEdit')}</Button>
            <Button variant="primary" size="sm" onClick={cancelPendingEdit}>{t('review.cancel')}</Button>
          </>
        )}
      >
        <div className="dsh-desk-edit-pending" />
      </Modal>
    </div>
  )
}
