const listeners = new Set<() => void>()

export function notifyTasksChanged(): void {
  for (const listener of [...listeners]) listener()
}

export function subscribeTasksChanged(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
