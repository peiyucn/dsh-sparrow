const listeners = new Set<() => void>()

export function notifyNotesChanged(): void {
  for (const listener of [...listeners]) listener()
}

export function subscribeNotesChanged(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
