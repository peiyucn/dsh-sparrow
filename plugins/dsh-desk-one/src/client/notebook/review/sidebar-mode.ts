export type ReviewSidebarMode = 'list' | 'follow'

const SIDEBAR_MODE_KEY = 'dsh-desk-one.review-sidebar-mode.v1'

function browserStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

export function normalizeSidebarMode(value: unknown): ReviewSidebarMode {
  return value === 'follow' ? 'follow' : 'list'
}

export function readReviewSidebarMode(): ReviewSidebarMode {
  try {
    return normalizeSidebarMode(browserStorage()?.getItem(SIDEBAR_MODE_KEY))
  } catch {
    return 'list'
  }
}

export function writeReviewSidebarMode(mode: ReviewSidebarMode): void {
  try {
    browserStorage()?.setItem(SIDEBAR_MODE_KEY, normalizeSidebarMode(mode))
  } catch {

  }
}
