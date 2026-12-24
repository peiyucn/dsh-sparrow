export const TASK_REFRESH_INTERVAL_MS = 3_000

interface Revisioned {
  readonly id: string
  readonly revision: number
}

export function sameRevisionedSnapshot(
  left: readonly Revisioned[],
  right: readonly Revisioned[],
): boolean {
  if (left.length !== right.length) return false
  const rightById = new Map(right.map(item => [item.id, item.revision]))
  return left.every(item => rightById.get(item.id) === item.revision)
}

export interface TaskRefreshEnvironment {
  readonly isVisible: () => boolean
  readonly setInterval: (callback: () => void, ms: number) => number
  readonly clearInterval: (handle: number) => void
  readonly addVisibilityListener: (listener: () => void) => void
  readonly removeVisibilityListener: (listener: () => void) => void
  readonly addFocusListener: (listener: () => void) => void
  readonly removeFocusListener: (listener: () => void) => void
}

export function startTaskRefresh(refresh: () => void, environment: TaskRefreshEnvironment): () => void {
  const refreshIfVisible = (): void => {
    if (environment.isVisible()) refresh()
  }
  const handle = environment.setInterval(refreshIfVisible, TASK_REFRESH_INTERVAL_MS)
  environment.addVisibilityListener(refreshIfVisible)
  environment.addFocusListener(refreshIfVisible)
  return () => {
    environment.clearInterval(handle)
    environment.removeVisibilityListener(refreshIfVisible)
    environment.removeFocusListener(refreshIfVisible)
  }
}
