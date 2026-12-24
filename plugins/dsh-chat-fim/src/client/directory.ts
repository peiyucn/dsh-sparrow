import type { SessionId } from '@deepseek-ai/dsh-session/types'

export interface ModelDirectoryProvider<S> {
  readonly directoryFor: (sessionId: SessionId) => { readonly store: S }
}

export interface ModelDirectoryLookup<S> {
  get(name: 'modelDirectories'): ModelDirectoryProvider<S> | undefined
}

export function resolveDirectoryStore<S>(
  ctx: ModelDirectoryLookup<S>,
  sessionId: SessionId,
): S | undefined {
  try {
    return ctx.get('modelDirectories')?.directoryFor(sessionId).store
  } catch {
    return undefined
  }
}
