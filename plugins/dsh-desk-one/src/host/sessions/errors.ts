

type SessionsErrorCode =
  | 'BAD_BODY'
  | 'NOT_ARCHIVED'
  | 'UNKNOWN_SESSION'
  | 'UNKNOWN_TRASH'
  | 'SESSION_LIVE'
  | 'SESSION_ACTIVE'
  | 'BACKEND_UNSUPPORTED'
  | 'CONFIRMATION_FAILED'
  | 'TARGET_EXISTS'
  | 'FORBIDDEN'
  | 'IO_ERROR'
  | 'DELETE_ORIGIN'

export class SessionsError extends Error {
  constructor(
    readonly code: SessionsErrorCode,
    message: string,
    readonly status = 400,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = 'SessionsError'
  }
}
