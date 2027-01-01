import type { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-workspace'
import type { DeleteMutationResponse } from '../../session-admin.js'
import { SessionsError } from './errors.js'


function isErrorNamed(error: unknown, name: string): boolean {
  return error instanceof Error && error.name === name
}


function remainingIdsOf(error: unknown): string[] {
  const raw = (error as { readonly remainingSessionIds?: unknown } | null)?.remainingSessionIds
  return Array.isArray(raw) ? raw.map(String) : []
}


function deleteFailureOf(error: unknown): unknown {
  if (isErrorNamed(error, 'WorkspaceUnknownSessionError')) {
    return new SessionsError('UNKNOWN_SESSION', '会话持久化中没有这个会话', 404)
  }
  if (isErrorNamed(error, 'WorkspaceSessionDeleteOriginError')) {
    return new SessionsError('DELETE_ORIGIN', '子会话只能随创建它的会话一起删除', 409)
  }
  if (isErrorNamed(error, 'WorkspaceSessionDeleteUnsupportedError')) {
    return new SessionsError('BACKEND_UNSUPPORTED', '当前会话持久化后端不支持永久删除会话', 501)
  }
  if (isErrorNamed(error, 'WorkspaceSessionReleaseTimeoutError')) {
    return new SessionsError('SESSION_LIVE', '等待释放会话超时，未删除任何内容；请稍后重试', 409)
  }
  if (isErrorNamed(error, 'SessionAlreadyOwnedError')) {
    return new SessionsError('SESSION_LIVE', '会话仍被其他进程占用，未删除任何内容；请关闭占用后重试', 409)
  }
  if (isErrorNamed(error, 'WorkspaceSessionDeleteFailedError')) {
    const remaining = remainingIdsOf(error)
    const suffix = remaining.length === 0 ? '' : `；仍未删除：${remaining.join('、')}`
    return new SessionsError('IO_ERROR', `删除会话失败${suffix}`, 500)
  }
  return error
}


export async function deleteSessionPermanently(
  ctx: Context,
  sessionId: SessionId,
  workspaceIds: readonly string[],
): Promise<DeleteMutationResponse> {
  let deletedIds: readonly SessionId[]
  try {
    deletedIds = await ctx.workspaceRegistry.deleteSession(sessionId)
  } catch (error) {
    throw deleteFailureOf(error)
  }
  return {
    ok: true,
    deleted: true,
    workspaceIds: [...workspaceIds],
    subagentIds: deletedIds.map(String).filter(id => id !== String(sessionId)),
  }
}
