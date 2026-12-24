import type { InputActions, TokenSpan } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { SuggestionRecord } from './contracts.js'

export interface SuggestAdoption {
  readonly sessionId: SessionId
  readonly draft: string
  readonly text: string
}

export interface SuggestAdoptionEffects {
  markAdoption(adoption: SuggestAdoption): void
  clearAdoption(): void
  clearSuggestion(): void
  clearBusy(sessionId: SessionId): void
}

export interface AdoptKeyEvent {
  readonly key: string
  readonly shiftKey: boolean
  readonly ctrlKey: boolean
  readonly altKey: boolean
  readonly metaKey: boolean
  readonly isComposing?: boolean
  readonly keyCode?: number
}

export function isAdoptSuggestionKey(event: AdoptKeyEvent): boolean {
  if (event.isComposing === true || event.keyCode === 229) return false
  return event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey
}

export function adoptSuggestion(
  suggestion: SuggestionRecord,
  insertText: InputActions['insertText'],
  effects: SuggestAdoptionEffects,
): boolean {
  const span: TokenSpan = {
    start: suggestion.detectEnd,
    end: suggestion.detectEnd,
    draftRev: suggestion.draftRev,
  }
  effects.markAdoption({
    sessionId: suggestion.sessionId,
    draft: suggestion.draft,
    text: suggestion.text,
  })
  if (insertText(suggestion.text, span)) {
    effects.clearSuggestion()
    effects.clearBusy(suggestion.sessionId)
    return true
  }
  effects.clearAdoption()
  return false
}
