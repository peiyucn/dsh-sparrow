

import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { ModelDirectory } from '@deepseek-ai/dsh-client-ui-model-selection/client'

type DirectoryStore = Pick<ModelDirectory['store'], 'getSnapshot' | 'subscribe'>
type DirectoryState = ReturnType<DirectoryStore['getSnapshot']>

export function createLazyDirectoryStore(
  directoryFor: (sessionId: SessionId) => DirectoryStore | undefined,
  sessionId: SessionId | undefined,
): { getSnapshot: () => DirectoryState['current']; subscribe: (listener: () => void) => () => void } {
  let resolved: DirectoryStore | undefined

  const pending = new Map<() => void, (() => void) | undefined>()
  const ensure = (): DirectoryStore | undefined => {
    if (resolved !== undefined) return resolved
    if (sessionId === undefined) return undefined
    try {
      const hit = directoryFor(sessionId)
      if (hit !== undefined) {
        resolved = hit

        for (const listener of pending.keys()) {
          pending.set(listener, hit.subscribe(listener))
          listener()
        }
      }
    } catch {

    }
    return resolved
  }
  return {
    getSnapshot: () => ensure()?.getSnapshot().current ?? null,
    subscribe: (listener) => {
      const hit = ensure()
      if (hit !== undefined) return hit.subscribe(listener)
      pending.set(listener, undefined)
      return () => {
        pending.get(listener)?.()
        pending.delete(listener)
      }
    },
  }
}
