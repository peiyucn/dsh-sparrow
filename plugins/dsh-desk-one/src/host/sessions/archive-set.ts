

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import { SessionId, type SessionHeader } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session-query'
import { WorkspaceId, type Workspace } from '@deepseek-ai/dsh-workspace'
import type {} from '@deepseek-ai/dsh-workspace'
import {
  archiveAlignmentForChildren, type HeaderFactsStore,
} from './archive.js'
import type { ArchiveResponse, UnarchiveResponse } from '../../session-admin.js'
import type { HeaderFacts } from './headers.js'
import { treeHeaderOf } from './headers.js'
import type {} from './events.js'
import { SessionsError } from './errors.js'
import { cachedSnapshotOf, readStrayBlankness, summaryBlockOf, type ProjectionBlock } from './projection.js'
import { PACKAGE_NAME } from './constants.js'
import { archiveActivityKindsText, parseArchiveActivity } from '../../archive-activity.js'


export function workspaceIndexFor(workspaces: readonly Workspace[]): Map<string, readonly string[]> {
  const index = new Map<string, string[]>()
  for (const workspace of workspaces) {
    const workspaceId = String(workspace.id)
    for (const sessionId of workspace.sessionIds) {
      const key = String(sessionId)
      const holders = index.get(key)
      if (holders === undefined) index.set(key, [workspaceId])
      else if (!holders.includes(workspaceId)) holders.push(workspaceId)
    }
  }
  return index
}


function isWorkspaceError(error: unknown, name: string): boolean {
  return error instanceof Error && error.name === name
}


function archiveFailureOf(error: unknown, requestedSessionId?: SessionId): SessionsError {
  if (isWorkspaceError(error, 'WorkspaceActiveSessionError')) {
    const failure = error as { readonly sessionId?: unknown; readonly activity?: unknown }
    const activity = parseArchiveActivity(failure.activity)
    const kinds = archiveActivityKindsText(activity)
    const sessionId = typeof failure.sessionId === 'string' && failure.sessionId !== ''
      ? failure.sessionId
      : requestedSessionId === undefined ? undefined : String(requestedSessionId)
    return new SessionsError(
      'SESSION_ACTIVE',
      `会话有进行中的活动${kinds === '' ? '' : `（${kinds}）`}，请先停止后再归档`,
      409,
      { ...sessionId === undefined ? {} : { sessionId }, activity },
    )
  }
  if (isWorkspaceError(error, 'WorkspaceUnknownSessionError')) {
    return new SessionsError('UNKNOWN_SESSION', '会话持久化中没有这个会话', 404)
  }
  if (error instanceof SessionsError) return error
  throw error
}


export async function archiveSession(
  ctx: Context,
  sessionId: SessionId,
  options?: { readonly stopActivity?: boolean },
): Promise<ArchiveResponse> {
  try {
    if (options?.stopActivity === true) await ctx.workspaceRegistry.archiveSession(sessionId, { stopActivity: true })
    else await ctx.workspaceRegistry.archiveSession(sessionId)
  } catch (error) {
    throw archiveFailureOf(error, sessionId)
  }
  return { ok: true, archivedIds: ctx.workspaceRegistry.archivedSessionIds.map(String) }
}


export async function unarchiveSession(
  ctx: Context,
  headerFacts: HeaderFactsStore<HeaderFacts>,
  sessionId: SessionId,
): Promise<UnarchiveResponse> {
  try {
    await ctx.workspaceRegistry.unarchiveSession(sessionId)
  } catch (error) {
    throw archiveFailureOf(error)
  }
  try {
    const { headers } = await headerFacts.get()
    const header = headers.find(candidate => String(candidate.id) === String(sessionId))
    if (header !== undefined) {
      emitSessionAdded(
        ctx,
        header,
        readStrayBlankness(ctx, header),
        summaryBlockOf(ctx, cachedSnapshotOf(ctx, header)),
      )
    }
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: api-session/added 通知失败（${String(sessionId)}）：${error instanceof Error ? error.message : String(error)}`)
  }
  return { ok: true }
}

export async function detachWorkspaceAccounting(ctx: Context, sessionId: SessionId): Promise<void> {
  for (const workspace of ctx.workspaceRegistry.list()) {
    if (workspace.sessionIds.includes(sessionId)) {
      await workspace.detachSession(sessionId)
    }
  }
}

export async function attachWorkspaceAccounting(ctx: Context, sessionId: SessionId, workspaceIds: readonly string[]): Promise<void> {
  for (const id of workspaceIds) {
    const workspace = ctx.workspaceRegistry.get(WorkspaceId(id))
    if (workspace !== undefined) await workspace.attachSession(sessionId)
  }
}


export async function readArchivedIds(ctx: Context): Promise<SessionId[]> {
  return [...ctx.workspaceRegistry.archivedSessionIds]
}


export async function unarchiveArchivedIds(ctx: Context, ids: readonly string[]): Promise<void> {
  for (const raw of ids) {
    const id = SessionId(raw)
    try {
      await ctx.workspaceRegistry.unarchiveSession(id)
    } catch (error) {
      ctx.logger.warn(`${PACKAGE_NAME}: 移出归档集失败（${String(id)}）：${error instanceof Error ? error.message : String(error)}`)
    }
  }
}


export async function archiveRestoredSession(ctx: Context, sessionId: SessionId): Promise<void> {
  try {
    await ctx.workspaceRegistry.archiveSession(sessionId)
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 还原后加入归档集失败（${String(sessionId)}）：${error instanceof Error ? error.message : String(error)}`)
  }
}


export async function alignChildArchives(
  ctx: Context,
  headerFacts: HeaderFactsStore<HeaderFacts>,
): Promise<void> {
  try {
    const { headers } = await headerFacts.get()
    const archived = await readArchivedIds(ctx)
    const { add, remove } = archiveAlignmentForChildren(headers.map(treeHeaderOf), archived.map(String))
    if (add.length === 0 && remove.length === 0) return
    for (const id of add) {
      try {
        await ctx.workspaceRegistry.archiveSession(SessionId(id))
      } catch (error) {
        ctx.logger.warn(`${PACKAGE_NAME}: 父子归档对齐失败（归档 ${id}）：${error instanceof Error ? error.message : String(error)}`)
      }
    }
    for (const id of remove) {
      try {
        await ctx.workspaceRegistry.unarchiveSession(SessionId(id))
      } catch (error) {
        ctx.logger.warn(`${PACKAGE_NAME}: 父子归档对齐失败（取消归档 ${id}）：${error instanceof Error ? error.message : String(error)}`)
      }
    }
    ctx.logger.info(`${PACKAGE_NAME}: 父子归档对齐 +${add.length} / -${remove.length}`)
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 父子归档对齐失败：${error instanceof Error ? error.message : String(error)}`)
  }
}


export async function sweepGhostArchivedIds(
  ctx: Context,
  headerFacts: HeaderFactsStore<HeaderFacts>,
): Promise<void> {
  try {
    const { headers } = await headerFacts.get()
    const known = new Set(headers.map(header => String(header.id)))
    const current = await readArchivedIds(ctx)
    const cleaned = current.filter(id => known.has(String(id)))
    if (cleaned.length === current.length) return
    const ghosts = current.filter(id => !known.has(String(id)))
    for (const id of ghosts) {
      try {
        await ctx.workspaceRegistry.unarchiveSession(id)
      } catch (error) {
        ctx.logger.warn(`${PACKAGE_NAME}: 清理幽灵归档 id 失败（${String(id)}）：${error instanceof Error ? error.message : String(error)}`)
      }
    }
    ctx.logger.warn(`${PACKAGE_NAME}: 启动清扫移除 ${current.length - cleaned.length} 个幽灵归档 id`)
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 启动清扫失败：${error instanceof Error ? error.message : String(error)}`)
  }
}


export function addedSummaryFor(header: SessionHeader, blank: boolean): {
  sessionId: SessionId
  updatedAt: number
  running: boolean
  blank: boolean
  parentSessionId?: SessionId
  origin?: 'subagent'
  cwd?: string
} {
  return {
    sessionId: header.id,
    updatedAt: header.createdAt,
    running: false,
    blank,
    ...header.parentSession === undefined ? {} : { parentSessionId: header.parentSession },
    ...header.origin === 'subagent' ? { origin: 'subagent' as const } : {},
    ...header.cwd === undefined ? {} : { cwd: header.cwd },
  }
}


export function emitSessionAdded(
  ctx: Context,
  header: SessionHeader,
  blank: boolean,
  projections?: ProjectionBlock,
): void {
  try {
    ctx.emit('api-session/added', {
      ...addedSummaryFor(header, blank),


      agentAvailable: ctx.agents.get(header.id) !== undefined,
      ...projections === undefined ? {} : {
        projections: { kind: 'cached' as const, asOfSeq: projections.asOfSeq, values: projections.values },
      },
    })
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: api-session/added 通知失败（${String(header.id)}）：${error instanceof Error ? error.message : String(error)}`)
  }
}
