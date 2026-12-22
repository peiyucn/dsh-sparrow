import type {
  ConversationLike, SessionNavigationLike, SessionsLike, SessionScopeLike,
} from './notebook/faces.js'


export type NoteQuoteFailure = 'empty' | 'create-failed' | 'unavailable'


export type NoteQuoteResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: NoteQuoteFailure }


export interface UiSessionCurrentLike {
  getSnapshot(): { readonly key?: string | undefined }
  subscribe(listener: () => void): () => void
}


export interface UiSessionLike {
  readonly adapter: {
    readonly current: UiSessionCurrentLike
  }
}


export interface NoteQuoteServices {
  readonly uiSession: UiSessionLike
  readonly sessions: SessionsLike
  readonly navigation: SessionNavigationLike
}


export interface NoteQuoteBridgeOptions {
  readonly sessionTimeoutMs?: number
}


export interface NoteQuoteBridge {
  quote(text: string): Promise<NoteQuoteResult>
  attach(services: NoteQuoteServices): () => void
}


const SESSION_CREATE_TIMEOUT_MS = 10_000


function focusAfterPaint(input: { focus(): void }): void {
  if (typeof requestAnimationFrame !== 'function') return
  requestAnimationFrame(() => {
    try {
      input.focus()
    } catch {

    }
  })
}


function insertInto(services: NoteQuoteServices, sessionId: string, text: string): NoteQuoteResult {
  try {
    const scope = services.sessions.scope(sessionId) as SessionScopeLike | undefined
    if (scope === undefined) return { ok: false, reason: 'unavailable' }
    const conversation = scope.get('conversation') as ConversationLike | undefined
    const input = conversation?.input.for(scope)
    if (input === undefined) return { ok: false, reason: 'unavailable' }
    if (!input.insertQuote(text)) return { ok: false, reason: 'unavailable' }
    try {
      services.navigation.openSession?.(sessionId)
    } catch {

    }
    input.focus()
    focusAfterPaint(input)
    return { ok: true }
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
}


function waitForNewSession(
  current: UiSessionCurrentLike,
  navigation: SessionNavigationLike,
  timeoutMs: number,
): Promise<string | undefined> {
  return new Promise((resolve) => {
    let settled = false
    let unsubscribe: (() => void) | undefined
    const pending: { timer?: ReturnType<typeof setTimeout> } = {}
    const finish = (sessionId: string | undefined): void => {
      if (settled) return
      settled = true
      if (pending.timer !== undefined) clearTimeout(pending.timer)
      try {
        unsubscribe?.()
      } catch {

      }
      resolve(sessionId)
    }
    const changed = (): void => {
      const key = current.getSnapshot().key
      if (key !== undefined) finish(key)
    }
    try {
      const stop = current.subscribe(changed)
      if (settled) {
        try {
          stop()
        } catch {

        }
      } else {
        unsubscribe = stop
      }
    } catch {
      finish(undefined)
      return
    }
    if (settled) return
    const before = current.getSnapshot().key
    if (before !== undefined) {
      finish(before)
      return
    }
    pending.timer = setTimeout(() => { finish(undefined) }, timeoutMs)
    try {
      navigation.startSession()
    } catch {
      finish(undefined)
      return
    }
    const after = current.getSnapshot().key
    if (after !== undefined) finish(after)
  })
}


export function createNoteQuoteBridge(options: NoteQuoteBridgeOptions = {}): NoteQuoteBridge {
  let services: NoteQuoteServices | undefined
  const timeoutMs = options.sessionTimeoutMs ?? SESSION_CREATE_TIMEOUT_MS
  return {
    async quote(text) {
      const trimmed = text.trim()
      if (trimmed === '') return { ok: false, reason: 'empty' }
      const current = services
      if (current === undefined
        || current.navigation.openSession === undefined
        || typeof current.navigation.startSession !== 'function') {
        return { ok: false, reason: 'unavailable' }
      }
      const sessionId = current.uiSession.adapter.current.getSnapshot().key
      if (sessionId !== undefined) return insertInto(current, sessionId, trimmed)
      const created = await waitForNewSession(current.uiSession.adapter.current, current.navigation, timeoutMs)
      if (services !== current) return { ok: false, reason: 'unavailable' }
      if (created === undefined) return { ok: false, reason: 'create-failed' }
      return insertInto(current, created, trimmed)
    },
    attach(next) {
      services = next
      return () => {
        if (services === next) services = undefined
      }
    },
  }
}
