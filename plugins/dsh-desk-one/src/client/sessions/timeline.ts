import { ROUTES } from '../../constants.js'
import type { SessionTimelinesResponse } from '../../contract.js'
import { fetchJson } from '../http.js'

const OPEN_ATTEMPTS = 20
const OPEN_RETRY_MS = 100

interface SnapshotLike<T> {
  getSnapshot(): T
}

export interface TimelineNavigationServices {
  readonly uiWorkspace?: {
    readonly openSession?: (sessionId: string) => void
  }
  readonly sidebarRight?: {
    readonly openTabIn?: (sessionId: string, kind: string) => unknown
    readonly mounted?: SnapshotLike<string | undefined>
  }
}

export interface TimelineLinkApi {
  readonly load: (sessionId: string) => Promise<SessionTimelinesResponse>
  readonly open: (sessionId: string) => Promise<boolean>
}

interface TimelineLinkOptions {
  readonly openAttempts?: number
  readonly openRetryMs?: number
}

function pause(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function createTimelineLink(options: TimelineLinkOptions = {}): {
  readonly api: TimelineLinkApi
  readonly attachNavigation: (services: TimelineNavigationServices) => () => void
} {
  const attempts = Math.max(1, Math.floor(options.openAttempts ?? OPEN_ATTEMPTS))
  const retryMs = Math.max(0, options.openRetryMs ?? OPEN_RETRY_MS)
  let services: TimelineNavigationServices | undefined

  const load = (sessionId: string): Promise<SessionTimelinesResponse> => fetchJson<SessionTimelinesResponse>(
    `${ROUTES.sessionTimelines}?sessionId=${encodeURIComponent(sessionId)}`,
  )

  const open = async (sessionId: string): Promise<boolean> => {
    const navigation = services
    const sidebar = navigation?.sidebarRight
    if (navigation === undefined || typeof sidebar?.openTabIn !== 'function') return false
    try {
      navigation.uiWorkspace?.openSession?.(sessionId)
    } catch {
      return false
    }
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const mounted = sidebar.mounted
      if (mounted === undefined || mounted.getSnapshot() === sessionId) {
        try {
          if (sidebar.openTabIn(sessionId, 'timeline') !== undefined) return true
        } catch {
        }
      }
      if (attempt + 1 < attempts) await pause(retryMs)
    }
    return false
  }

  return {
    api: { load, open },
    attachNavigation: (next) => {
      services = next
      return () => {
        if (services === next) services = undefined
      }
    },
  }
}
