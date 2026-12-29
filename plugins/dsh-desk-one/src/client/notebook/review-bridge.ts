

import {
  isReviewSession, pickReusableReviewSession, rememberReviewSession, reviewSessionCandidates, reviewSessionsReady,
} from './review/sessions.js'
import type { ReusableSessionFacts } from './review/sessions.js'
import { pruneReviewTabParams } from './review/tab-memory.js'
import { DESK_AGENT_PRESET } from '../../constants.js'
import type {
  ConversationLike, SessionNavigationLike, SessionScopeLike, SessionsLike, SidebarRightLike, WorkspacesLike,
} from './faces.js'
import { FILE_EDIT_TAB_KIND, fileEditAddress } from '../file-edit/address.js'
import type { RevisionNavigationParams } from '../file-edit/revision-types.js'
import { workspaceViewsFrom } from './workspaces.js'


export const REVIEW_TAB_ID = 'dsh-desk-one-note-review'

export const REVIEW_TAB_KIND = 'note-review'


export interface NoteReviewParams {

  readonly path: string

  readonly fileId: string

  readonly workspaceId: string

  readonly markOnOpen?: boolean
}


export type ReviewOpenMode = 'current' | 'new' | 'reuse'


export interface ReviewOpenOptions {

  readonly mode?: ReviewOpenMode

  readonly sessionId?: string
}


export interface ReviewOpenInput extends NoteReviewParams {
  readonly absolutePath?: string
}


export interface ReviewOpenResult {
  readonly ok: boolean
  readonly message?: string
}


export interface ReviewBridge {

  open(input: ReviewOpenInput, options?: ReviewOpenOptions): Promise<ReviewOpenResult>

  openFilesBrowser(workspaceId: string): Promise<ReviewOpenResult>

  sendQuote(sessionId: string, text: string): boolean
  attachSidebar(service: SidebarRightLike): () => void
  attachSessions(service: SessionsLike): () => void
  attachWorkspaces(service: WorkspacesLike): () => void
  attachNavigation(service: SessionNavigationLike): () => void
}


const OPEN_RETRIES = 20

const OPEN_RETRY_MS = 100

const MOUNT_RETRIES = 40

const MOUNT_RETRY_MS = 50

const TURNS_TIMEOUT_MS = 1_500

const TURNS_WARM_CONCURRENCY = 4


function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}


export async function warmSessionTurns(
  sessionIds: readonly string[],
  refresh: (sessionId: string) => Promise<void>,
  options: { readonly concurrency?: number; readonly timeoutMs?: number } = {},
): Promise<void> {
  const concurrency = Math.max(1, Math.min(Math.floor(options.concurrency ?? TURNS_WARM_CONCURRENCY), sessionIds.length))
  const timeoutMs = options.timeoutMs ?? TURNS_TIMEOUT_MS
  let next = 0
  const worker = async (): Promise<void> => {
    while (next < sessionIds.length) {
      const sessionId = sessionIds[next] as string
      next += 1
      try {
        await Promise.race([refresh(sessionId), delay(timeoutMs)])
      } catch {

      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
}


async function waitForMounted(sidebar: SidebarRightLike, sessionId: string): Promise<boolean> {
  const mounted = sidebar.mounted
  if (mounted === undefined) return false
  for (let attempt = 0; attempt < MOUNT_RETRIES; attempt += 1) {
    if (mounted.getSnapshot() === sessionId) return true
    await delay(MOUNT_RETRY_MS)
  }
  return false
}


async function openReviewTab(
  sidebar: SidebarRightLike,
  sessionId: string,
  absolutePath: string,
  params: RevisionNavigationParams,
): Promise<boolean> {
  if (sidebar.openResource === undefined) return false
  const address = fileEditAddress(sessionId, absolutePath)
  for (let attempt = 0; attempt < OPEN_RETRIES; attempt += 1) {
    try {
      sidebar.openResource(address, { kind: FILE_EDIT_TAB_KIND, params })
      return true
    } catch {
      await delay(OPEN_RETRY_MS)
    }
  }
  return false
}

function absolutePathFor(input: ReviewOpenInput, workspaces: WorkspacesLike | undefined): string {
  if (input.absolutePath !== undefined && input.absolutePath !== '') return input.absolutePath
  const views = workspaceViewsFrom(
    workspaces?.list?.getSnapshot().items ?? [],
    workspaces?.environments?.getSnapshot() ?? [],
  )
  const root = views.find(item => item.workspaceId === input.workspaceId)?.path
  if (root !== undefined && root !== '' && !/^(?:[A-Za-z]:[\\/]|[\\/])/u.test(input.path)) {
    return `${root.replace(/[\\/]+$/u, '')}/${input.path.replace(/^[\\/]+/u, '')}`
  }
  return input.path
}

function mainViewSessionId(sessions: SessionsLike | undefined): string | undefined {
  const byId = sessions?.list?.getSnapshot().byId
  if (byId === undefined) return undefined
  for (const [sessionId, summary] of Object.entries(byId)) {
    if ((summary.retainedBy?.mainView ?? 0) > 0) return sessionId
  }
  return undefined
}


export function createReviewBridge(): ReviewBridge {
  let sidebarRight: SidebarRightLike | undefined
  let sessions: SessionsLike | undefined
  let workspaces: WorkspacesLike | undefined
  let navigation: SessionNavigationLike | undefined


  const inspect = (sessionId: string): ReusableSessionFacts => {
    const list = sessions?.list?.getSnapshot()
    const turns = list?.projectionsBySession?.[sessionId]?.values?.sessionStats?.turns
    const archived = workspaces?.list?.getSnapshot().archivedSessionIds
    return {
      openable: list?.ids?.includes(sessionId) === true && archived?.includes(sessionId) !== true,
      ...turns === undefined ? {} : { turns },
    }
  }


  const warmTurns = async (sessionIds: readonly string[]): Promise<void> => {
    const refresh = sessions?.refreshProjections
    if (refresh === undefined || sessionIds.length === 0) return
    await warmSessionTurns(sessionIds, sessionId => refresh.call(sessions, sessionId))
  }


  const pruneStaleTabMemos = (currentSessionId: string | undefined): void => {
    const ids = sessions?.list?.getSnapshot().ids
    if (ids === undefined || ids.length === 0) return
    pruneReviewTabParams(sessionId => sessionId === currentSessionId
      || isReviewSession(sessionId)
      || ids.includes(sessionId))
  }


  const reusableSession = async (input: NoteReviewParams): Promise<string | undefined> => {
    await reviewSessionsReady()
    const candidates = reviewSessionCandidates(input.fileId)
    if (candidates.length === 0) return undefined

    await warmTurns(candidates
      .filter(info => info.workspaceId === undefined || info.workspaceId === input.workspaceId)
      .map(info => info.sessionId)
      .filter(sessionId => inspect(sessionId).openable))
    return pickReusableReviewSession(candidates, input.workspaceId, inspect)
  }

  return {
    async open(input, options) {
      const sidebar = sidebarRight
      if (sidebar === undefined) return { ok: false, message: '右侧栏服务不可用（无法打开批注视图）' }
      const params: NoteReviewParams = { path: input.path, fileId: input.fileId, workspaceId: input.workspaceId }
      const mode = options?.mode ?? 'current'
      const absolutePath = absolutePathFor(input, workspaces)
      if (mode === 'current') {
        const mounted = sidebar.mounted?.getSnapshot()
        const sessionId = options?.sessionId ?? mounted ?? mainViewSessionId(sessions)
        if (sessionId === undefined) {
          return { ok: false, message: '当前会话不可用（无法打开修订视图）' }
        }
        if (mounted !== sessionId) navigation?.openSession?.(sessionId)
        if (!await openReviewTab(sidebar, sessionId, absolutePath, { mode: 'annotate', ...params })) {
          return { ok: false, message: '当前会话的右侧栏没有就绪，请再点一次「批注」' }
        }
        pruneStaleTabMemos(options?.sessionId)
        return { ok: true }
      }

      const nav = navigation
      if (nav === undefined) return { ok: false, message: '对话导航服务不可用（无法新建批注会话）' }

      if (mode !== 'new' && nav.openSession !== undefined) {
        try {
          const reusable = await reusableSession(input)
          if (reusable !== undefined) {
            nav.openSession(reusable)
            if (sidebar.mounted === undefined) {


              if (await openReviewTab(sidebar, reusable, absolutePath, { mode: 'annotate', ...params })) {
                rememberReviewSession(reusable)
                pruneStaleTabMemos(reusable)
                return { ok: true }
              }
              return { ok: false, message: '批注会话已打开，但右侧栏没有就绪，请再点一次「批注」' }
            }
            if (await waitForMounted(sidebar, reusable) && await openReviewTab(sidebar, reusable, absolutePath, { mode: 'annotate', ...params })) {
              rememberReviewSession(reusable)
              pruneStaleTabMemos(reusable)
              return { ok: true }
            }


            return { ok: false, message: '原批注会话正在加载，请稍后再点一次「批注」（不会新建会话）' }
          }
        } catch {

        }
      }

      let createdSessionId: string | undefined
      const createdParams: NoteReviewParams = { ...params, markOnOpen: true }
      try {


        if (nav.openWorkspace !== undefined) {
          await nav.openWorkspace(input.workspaceId, (sessionId) => {
            createdSessionId = sessionId
            rememberReviewSession(sessionId)
          }, { agentPreset: DESK_AGENT_PRESET })
        } else {
          nav.startSession(input.workspaceId, { agentPreset: DESK_AGENT_PRESET })
        }
      } catch (cause) {
        return { ok: false, message: `新建批注会话失败：${cause instanceof Error ? cause.message : String(cause)}` }
      }
      const createdId = createdSessionId ?? sidebar.mounted?.getSnapshot()
      if (createdId === undefined || !await openReviewTab(sidebar, createdId, absolutePath, { mode: 'annotate', ...createdParams })) {
        return { ok: false, message: '批注会话已创建，但右侧栏没有就绪，请再点一次「批注」' }
      }
      pruneStaleTabMemos(createdSessionId)
      return { ok: true }
    },
    async openFilesBrowser(workspaceId) {
      const nav = navigation
      const sidebar = sidebarRight
      if (nav === undefined) return { ok: false, message: '对话导航服务不可用（无法新建会话）' }
      if (sidebar === undefined) return { ok: false, message: '右侧栏服务不可用（无法打开文件浏览）' }
      try {
        nav.startSession(workspaceId, { agentPreset: DESK_AGENT_PRESET })
      } catch (cause) {
        return { ok: false, message: `新建会话失败：${cause instanceof Error ? cause.message : String(cause)}` }
      }
      for (let attempt = 0; attempt < OPEN_RETRIES; attempt += 1) {
        try {
          sidebar.openTab('files')
          return { ok: true }
        } catch {
          await delay(OPEN_RETRY_MS)
        }
      }
      return { ok: false, message: '会话已创建，但右侧栏没有就绪，请再点一次「打开文件浏览」' }
    },
    sendQuote(sessionId, text) {
      const scope = sessions?.scope(sessionId) as SessionScopeLike | undefined
      const conversation = scope?.get('conversation') as ConversationLike | undefined
      if (scope === undefined || conversation === undefined) return false
      const input = conversation.input.for(scope)
      const accepted = input.insertQuote(text)
      if (accepted) {
        const sidebar = sidebarRight
        try {
          if (sidebar?.isFullscreen?.() === true) sidebar.exitFullscreen?.()
        } catch {

        }
        input.focus()
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            try {
              input.focus()
            } catch {

            }
          })
        }
      }
      return accepted
    },
    attachSidebar(service) {
      sidebarRight = service
      return () => { if (sidebarRight === service) sidebarRight = undefined }
    },
    attachSessions(service) {
      sessions = service
      return () => { if (sessions === service) sessions = undefined }
    },
    attachWorkspaces(service) {
      workspaces = service
      return () => { if (workspaces === service) workspaces = undefined }
    },
    attachNavigation(service) {
      navigation = service
      return () => { if (navigation === service) navigation = undefined }
    },
  }
}
