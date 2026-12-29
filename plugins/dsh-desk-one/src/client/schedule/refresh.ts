import { SCHEDULE_SYNC_INTERVAL_MS, SCHEDULE_SYNC_STALE_MS } from '../../constants.js'
import type { DeskScheduleSource } from '../../contract.js'


type SyncSource = Pick<DeskScheduleSource, 'enabled' | 'lastSyncedAt'>

export interface ScheduleRefreshEnvironment {
  readonly isVisible: () => boolean
  readonly setInterval: (callback: () => void, ms: number) => number
  readonly clearInterval: (handle: number) => void
  readonly addVisibilityListener: (listener: () => void) => void
  readonly removeVisibilityListener: (listener: () => void) => void
  readonly addFocusListener: (listener: () => void) => void
  readonly removeFocusListener: (listener: () => void) => void
  readonly addOnlineListener: (listener: () => void) => void
  readonly removeOnlineListener: (listener: () => void) => void
}


export function latestScheduleSyncMs(sources: readonly SyncSource[]): number {
  let newest = 0
  for (const source of sources) {
    if (!source.enabled || source.lastSyncedAt === undefined) continue
    const at = Date.parse(source.lastSyncedAt)
    if (Number.isFinite(at) && at > newest) newest = at
  }
  return newest
}


export function scheduleNeedsSync(
  sources: readonly SyncSource[],
  now = Date.now(),
  staleMs = SCHEDULE_SYNC_STALE_MS,
): boolean {
  if (!sources.some(source => source.enabled)) return false
  return now - latestScheduleSyncMs(sources) > staleMs
}


export function startScheduleRefresh(
  onInterval: () => void,
  onActivity: () => void,
  environment: ScheduleRefreshEnvironment,
): () => void {
  const interval = (): void => {
    if (environment.isVisible()) onInterval()
  }
  const activity = (): void => {
    if (environment.isVisible()) onActivity()
  }
  const handle = environment.setInterval(interval, SCHEDULE_SYNC_INTERVAL_MS)
  environment.addVisibilityListener(activity)
  environment.addFocusListener(activity)
  environment.addOnlineListener(activity)
  return () => {
    environment.clearInterval(handle)
    environment.removeVisibilityListener(activity)
    environment.removeFocusListener(activity)
    environment.removeOnlineListener(activity)
  }
}
