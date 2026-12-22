import { SCHEDULE_HIDDEN_STORAGE_KEY, SCHEDULE_VIEW_STORAGE_KEY } from '../../constants.js'
import { browserStorage } from '../browserStorage.js'
import type { ScheduleViewName } from './utils.js'

export function readScheduleView(): ScheduleViewName {
  try {
    const stored = browserStorage()?.getItem(SCHEDULE_VIEW_STORAGE_KEY)
    if (stored === 'month' || stored === 'week' || stored === 'list') return stored
  } catch {

  }
  return 'month'
}

export function readHiddenCalendarIds(): Set<string> {
  try {
    const stored = browserStorage()?.getItem(SCHEDULE_HIDDEN_STORAGE_KEY)
    if (stored !== undefined && stored !== null) return new Set(JSON.parse(stored) as string[])
  } catch {

  }
  return new Set()
}

export function persistScheduleView(next: ScheduleViewName): void {
  try {
    browserStorage()?.setItem(SCHEDULE_VIEW_STORAGE_KEY, next)
  } catch {

  }
}

export function persistHiddenCalendarIds(next: Set<string>): void {
  try {
    browserStorage()?.setItem(SCHEDULE_HIDDEN_STORAGE_KEY, JSON.stringify([...next]))
  } catch {

  }
}
