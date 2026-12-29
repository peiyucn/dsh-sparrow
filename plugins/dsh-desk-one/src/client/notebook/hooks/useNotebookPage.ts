

import { useCallback, useState } from 'react'
import type { DeskTranslator } from '../../app/types.js'
import { NOTEBOOK_HISTORY_WARN_BYTES } from '../../../constants.js'
import type { NotebookApi } from '../api.js'
import type { ReviewOpenInput, ReviewOpenOptions, ReviewOpenResult } from '../review-bridge.js'
import type { WorkspaceAccess } from '../workspaces.js'
import type { NotebookMode, NotebookPageController } from '../page-types.js'
import { useNotebookActions } from './useNotebookActions.js'
import { useNotebookLibrary } from './useNotebookLibrary.js'
import { useNotebookRows } from './useNotebookRows.js'

export type { NotebookMode, NotebookPageController, NotebookRow } from '../page-types.js'


export function useNotebookPage(input: {
  readonly t: DeskTranslator
  readonly active: boolean
  readonly notebook: NotebookApi
  readonly workspaceAccess: WorkspaceAccess
  readonly onOpenReview: (input: ReviewOpenInput, options?: ReviewOpenOptions) => Promise<ReviewOpenResult>
  readonly onOpenBrowser: (workspaceId: string) => Promise<ReviewOpenResult>
}): NotebookPageController {
  const { t, active, notebook, workspaceAccess, onOpenReview, onOpenBrowser } = input
  const [mode, setModeState] = useState<NotebookMode>('recent')
  const [query, setQueryState] = useState('')
  const [page, setPageState] = useState(1)

  const resetView = useCallback((): void => {
    setModeState('recent')
    setQueryState('')
    setPageState(1)
  }, [])
  const setMode = useCallback((next: NotebookMode): void => {
    setModeState(next)
    setPageState(1)
  }, [])
  const setQuery = useCallback((next: string): void => {
    setQueryState(next)
    setPageState(1)
  }, [])
  const setPage = useCallback((next: number): void => {
    setPageState(next)
  }, [])

  const library = useNotebookLibrary({ active, notebook, workspaceAccess })
  const actions = useNotebookActions({
    t,
    notebook,
    workspaceAccess,
    library,
    onOpenReview,
    onOpenBrowser,
    resetView,
  })
  const rows = useNotebookRows({
    t,
    notebook,
    active,
    state: library.state,
    history: library.history,
    rootPath: library.rootPath,
    mode,
    query,
    page,
    setError: library.setError,
    setPage: setPageState,
    openPage: actions.openPage,
    deleteHistory: actions.deleteHistory,
  })

  const historyBytes = library.state?.historyBytes ?? 0
  return {
    t,
    state: library.state,
    rootPath: library.rootPath,
    workspace: library.workspace,
    workspaces: library.workspaces,
    error: library.error,
    notice: library.notice,
    clearNotice: () => { library.setNotice(null) },
    busy: library.busy,
    mode,
    query,
    searching: rows.searching,
    rows: rows.rows,
    page: rows.page,
    pages: rows.pages,
    totalCount: rows.totalCount,
    total: library.state?.stats.total ?? 0,
    summary: rows.summary,
    summaryHint: rows.summaryHint,
    history: library.history,
    historyBytes,
    historyWarn: historyBytes >= NOTEBOOK_HISTORY_WARN_BYTES,
    reload: library.reload,
    ready: library.ready,
    openFolder: actions.openFolder,
    chooseRoot: actions.chooseRoot,
    pickNewWorkspace: actions.pickNewWorkspace,
    editWorkspace: actions.editWorkspace,
    switchTo: actions.switchTo,
    setMode,
    setQuery,
    setPage,
    openPage: actions.openPage,
    deleteHistory: actions.deleteHistory,
    installationDirectoryPrompt: actions.installationDirectoryPrompt,
    answerInstallationDirectory: actions.answerInstallationDirectory,
  }
}
