const START_HINT_DISMISSED_KEY = 'dsh-desk-one.review-start-hint.v1'

function browserStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

export function readReviewStartHintDismissed(): boolean {
  try {
    return browserStorage()?.getItem(START_HINT_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

export function dismissReviewStartHint(): void {
  try {
    browserStorage()?.setItem(START_HINT_DISMISSED_KEY, '1')
  } catch {

  }
}
