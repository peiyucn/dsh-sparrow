import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import { SessionId, type SessionHeader } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-workspace'
import { archiveActivityKindsText, parseArchiveActivity, type ArchiveActivity } from '../../archive-activity.js'
import { PACKAGE_NAME } from './constants.js'
import { SessionsError } from './errors.js'
import { treeHeaderOf } from './headers.js'
import { subagentDescendantIds } from './session-tree.js'


export async function readSessionActivity(ctx: Context, sessionId: SessionId): Promise<readonly ArchiveActivity[]> {
  const raw = await ctx.waterfall('workspace/session-activity', { sessionId }, () => Promise.resolve([]))
  return parseArchiveActivity(raw)
}


export function activityConflictError(sessionId: SessionId, activity: readonly ArchiveActivity[]): SessionsError {
  const kinds = archiveActivityKindsText(activity)
  return new SessionsError(
    'SESSION_ACTIVE',
    `会话有进行中的活动${kinds === '' ? '' : `（${kinds}）`}，请先停止后再移入回收站`,
    409,
    { sessionId: String(sessionId), activity },
  )
}


export function trashStopIds(headers: readonly SessionHeader[], sessionId: SessionId): readonly SessionId[] {
  const unique = new Map<string, SessionHeader>()
  for (const header of headers) {
    const id = String(header.id)
    if (!unique.has(id)) unique.set(id, header)
  }
  const descendants = subagentDescendantIds([...unique.values()].map(treeHeaderOf), String(sessionId))
  return [...new Set([String(sessionId), ...descendants])].map(id => SessionId(id))
}


export function anySessionLive(ctx: Context, sessionIds: readonly SessionId[]): boolean {
  return sessionIds.some(id => ctx.sessions.get(id) !== undefined || ctx.agents.get(id) !== undefined)
}


export async function stopSessionsForTrash(
  ctx: Context,
  sessionIds: readonly SessionId[],
  sessionId: SessionId,
): Promise<void> {
  try {
    await ctx.parallel('workspace/session-stop', { sessionIds })
  } catch (error) {
    ctx.logger.warn(`${PACKAGE_NAME}: 停止会话工作失败（${String(sessionId)}）：${error instanceof Error ? error.message : String(error)}`)
  }
}
