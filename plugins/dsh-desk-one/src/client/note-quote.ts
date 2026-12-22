import type {
  ConversationLike, SessionNavigationLike, SessionsLike, SessionScopeLike, SnapshotLike,
} from './notebook/faces.js'


export type NoteQuoteFailure = 'empty' | 'no-conversation' | 'unavailable'


export type NoteQuoteResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: NoteQuoteFailure }


export interface UiSessionLike {
  readonly adapter: {
    readonly current: SnapshotLike<{ readonly key?: string | undefined }>
  }
}


export interface NoteQuoteServices {
  readonly uiSession: UiSessionLike
  readonly sessions: SessionsLike
  readonly navigation: SessionNavigationLike
}


export interface NoteQuoteBridge {
  quote(text: string): NoteQuoteResult
  attach(services: NoteQuoteServices): () => void
}


export function createNoteQuoteBridge(): NoteQuoteBridge {
  let uiSession: UiSessionLike | undefined
  let sessions: SessionsLike | undefined
  let navigation: SessionNavigationLike | undefined
  return {
    quote(text) {
      const trimmed = text.trim()
      if (trimmed === '') return { ok: false, reason: 'empty' }
      if (uiSession === undefined || sessions === undefined || navigation?.openSession === undefined) {
        return { ok: false, reason: 'unavailable' }
      }
      const sessionId = uiSession.adapter.current.getSnapshot().key
      if (sessionId === undefined) return { ok: false, reason: 'no-conversation' }
      try {
        const scope = sessions.scope(sessionId) as SessionScopeLike | undefined
        if (scope === undefined) return { ok: false, reason: 'unavailable' }
        const conversation = scope.get('conversation') as ConversationLike | undefined
        const input = conversation?.input.for(scope)
        if (input === undefined) return { ok: false, reason: 'unavailable' }
        if (!input.insertQuote(trimmed)) return { ok: false, reason: 'unavailable' }
        try {
          navigation.openSession?.(sessionId)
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
        return { ok: true }
      } catch {
        return { ok: false, reason: 'unavailable' }
      }
    },
    attach(services) {
      uiSession = services.uiSession
      sessions = services.sessions
      navigation = services.navigation
      return () => {
        if (uiSession === services.uiSession) uiSession = undefined
        if (sessions === services.sessions) sessions = undefined
        if (navigation === services.navigation) navigation = undefined
      }
    },
  }
}
