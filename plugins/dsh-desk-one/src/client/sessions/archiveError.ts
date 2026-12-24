import { archiveActivityKindsText, parseArchiveActivity, type ArchiveActivity } from '../../archive-activity.js'

export class SessionArchiveActiveError extends Error {
  constructor(
    message: string,
    readonly sessionId: string,
    readonly activity: readonly ArchiveActivity[],
  ) {
    super(message)
    this.name = 'SessionArchiveActiveError'
  }
}

interface ActiveFailureLike {
  readonly code?: unknown
  readonly details?: unknown
  readonly rpcError?: {
    readonly code?: unknown
    readonly details?: unknown
  }
}

export function activeArchiveErrorOf(reason: unknown, sessionId: string): SessionArchiveActiveError | undefined {
  if (typeof reason !== 'object' || reason === null) return undefined
  const failure = reason as ActiveFailureLike
  const rpcActive = failure.rpcError?.code === 'workspace/session-active'
  const httpActive = failure.code === 'SESSION_ACTIVE'
  if (!rpcActive && !httpActive) return undefined
  const details = rpcActive ? failure.rpcError?.details : failure.details
  const record = typeof details === 'object' && details !== null
    ? details as { readonly sessionId?: unknown; readonly activity?: unknown }
    : undefined
  const activity = parseArchiveActivity(record?.activity)
  const kinds = archiveActivityKindsText(activity)
  const id = typeof record?.sessionId === 'string' && record.sessionId !== '' ? record.sessionId : sessionId
  return new SessionArchiveActiveError(
    `会话有进行中的活动${kinds === '' ? '' : `（${kinds}）`}，请先停止后再归档`,
    id,
    activity,
  )
}
