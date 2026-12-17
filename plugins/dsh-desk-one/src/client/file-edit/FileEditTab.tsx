import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from 'react'
import {
  Button, DiffBlock, IconSaveOutlineRegular, MarkdownText, Menu, Modal,
  type DiffBlockLabels, type MarkdownLabels,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-resources/client'
import type {} from '@deepseek-ai/dsh-api-workspace-files/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { fileEditBaseName, type FileEditNewline } from '../../file-edit-contract.js'
import { normalizeFileEditNewlines } from '../../file-edit-text.js'
import { HttpError } from '../http.js'
import { messageOf } from '../app/utils.js'
import { fileEditApi } from './api.js'
import { fileEditResourceAddress, parseFileEditAddress } from './address.js'
import {
  clearEditDraft, readEditDraft, registerEditDraftFlusher, setEditTabDirty, writeEditDraft,
} from './draft.js'

const DRAFT_SAVE_DELAY_MS = 350

type ViewMode = 'edit' | 'preview' | 'split'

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
  readonly diskVersion: string
  readonly bom: boolean
  readonly newline: FileEditNewline
  readonly readOnly: boolean
  readonly saving: boolean
  readonly conflict: ConflictState | null
  readonly notice: string | null
  readonly error: string | null
}

const INITIAL_EDITOR_STATE: EditorState = {
  phase: 'loading',
  absolutePath: '',
  text: '',
  savedText: '',
  baseVersion: '',
  diskVersion: '',
  bom: false,
  newline: 'lf',
  readOnly: false,
  saving: false,
  conflict: null,
  notice: null,
  error: null,
}

type FileEditTabProps = PropsRuntime<'sidebar.right.pane.tab'> & PropsLocale<typeof LOCALE_NAMESPACE>

export function FileEditTab(props: FileEditTabProps): ReactElement {
  const { t, useTabInfo, useResource } = props
  const info = useTabInfo()
  const address = info.tab.contentId
  const target = parseFileEditAddress(address)
  const targetSessionId = target?.sessionId
  const targetPath = target?.path
  const live = useResource<'file'>(target === undefined ? '' : fileEditResourceAddress(target.sessionId, target.path))
  const liveVersion = live.status === 'live' ? live.value?.version : undefined

  const [state, setState] = useState<EditorState>(INITIAL_EDITOR_STATE)
  const [reloadKey, setReloadKey] = useState(0)
  const [view, setView] = useState<ViewMode>('edit')
  const [viewMenuOpen, setViewMenuOpen] = useState(false)
  const [discardArmed, setDiscardArmed] = useState(false)

  const stateRef = useRef(state)
  stateRef.current = state
  const tRef = useRef(t)
  tRef.current = t
  const sessionIdRef = useRef<string | undefined>(targetSessionId)
  sessionIdRef.current = targetSessionId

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
          diskVersion: disk.version,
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
    if (liveVersion === undefined || state.phase !== 'ready' || liveVersion === state.diskVersion) return
    setState(previous => {
      if (previous.phase !== 'ready' || previous.diskVersion === liveVersion) return previous
      return { ...previous, diskVersion: liveVersion, notice: tRef.current('edit.externalChanged') }
    })
  }, [liveVersion, state.phase, state.diskVersion])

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
        diskVersion: result.version,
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
        diskVersion: disk.version,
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
      diskVersion: conflict.diskVersion,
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

  const markdownLabels = useMemo<MarkdownLabels>(() => ({
    code: { copyLabel: t('review.copy'), copiedLabel: t('review.copied') },
    footnotes: t('review.footnotes'),
  }), [t])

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
  const isMarkdown = /\.(?:md|markdown)$/iu.test(fileName)
  const status = state.readOnly ? t('edit.readOnly') : dirty ? t('edit.unsaved') : t('edit.saved')
  const viewLabel = view === 'edit' ? t('edit.viewEdit') : view === 'preview' ? t('edit.viewPreview') : t('edit.viewSplit')
  const viewItems = [
    { id: 'edit', label: t('edit.viewEdit') },
    { id: 'preview', label: t('edit.viewPreview') },
    { id: 'split', label: t('edit.viewSplit') },
  ]

  const onEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault()
      void save()
    }
  }

  const preview = (
    <div className="dsh-desk-edit-preview" aria-label={t('edit.previewLabel')}>
      {isMarkdown
        ? <MarkdownText text={state.text} labels={markdownLabels} omitHtml />
        : <pre className="dsh-desk-edit-pre">{state.text}</pre>}
    </div>
  )

  return (
    <div className="dsh-desk-edit">
      <header className="dsh-desk-edit-head">
        <span className="dsh-desk-edit-title" title={state.absolutePath}>{fileName}</span>
        <span className="dsh-desk-edit-status" data-state={dirty ? 'unsaved' : 'saved'}>{status}</span>
        <Menu
          open={viewMenuOpen}
          onClose={() => setViewMenuOpen(false)}
          align="end"
          portal
          autoFocus
          dense
          selectedId={view}
          items={viewItems}
          onSelect={(id) => {
            setViewMenuOpen(false)
            if (id === 'edit' || id === 'preview' || id === 'split') setView(id)
          }}
          anchor={(
            <Button
              variant="ghost"
              size="sm"
              aria-haspopup="menu"
              aria-expanded={viewMenuOpen}
              onClick={() => { setViewMenuOpen(open => !open) }}
            >{viewLabel}</Button>
          )}
        />
        <Button
          variant="primary"
          size="sm"
          icon={<IconSaveOutlineRegular />}
          disabled={!dirty || state.saving || state.readOnly}
          onClick={() => { void save() }}
        >{state.saving ? t('edit.saving') : t('edit.save')}</Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!dirty || state.saving}
          onClick={() => { void discard() }}
        >{discardArmed ? t('edit.discardConfirm') : t('edit.discard')}</Button>
      </header>
      {state.readOnly ? <p className="dsh-desk-edit-readonly" role="status">{t('edit.readOnlyNotice')}</p> : null}
      {state.newline === 'mixed' ? <p className="dsh-desk-edit-mixed" role="status">{t('edit.mixedNewline')}</p> : null}
      {state.notice === null ? null : <p className="dsh-desk-edit-notice" role="status">{state.notice}</p>}
      <div className="dsh-desk-edit-body" data-view={view}>
        {view !== 'preview' ? (
          <textarea
            className="dsh-desk-edit-textarea"
            aria-label={t('edit.editorLabel')}
            spellCheck={false}
            readOnly={state.readOnly || state.saving}
            value={state.text}
            onChange={(event) => {
              const text = event.target.value
              setState(previous => ({ ...previous, text, notice: null }))
            }}
            onKeyDown={onEditorKeyDown}
          />
        ) : null}
        {view !== 'edit' ? preview : null}
      </div>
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
    </div>
  )
}
