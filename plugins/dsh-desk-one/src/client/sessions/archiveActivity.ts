import type { ArchiveActivity } from '../../archive-activity.js'
import type { DeskTranslator } from '../app/types.js'

export interface ArchiveStopRequest {
  readonly sessionId: string
  readonly title: string
  readonly activity: readonly ArchiveActivity[]
}

export function archiveActivityLines(t: DeskTranslator, activity: readonly ArchiveActivity[]): readonly string[] {
  return activity.map((entry) => {
    const items = entry.items ?? []
    const names = items.map(item => {
      const label = item.label?.trim() ?? ''
      return label === '' ? item.id : label
    }).join(t('sessions.archiveStop.separator'))
    switch (entry.kind) {
      case 'turn': return t('sessions.archiveStop.turn')
      case 'subagent': return t('sessions.archiveStop.subagents', { count: items.length, names })
      case 'job': return t('sessions.archiveStop.jobs', { count: items.length, names })
      case 'schedule': return t('sessions.archiveStop.schedules', { count: items.length, names })
      default: return names === ''
        ? t('sessions.archiveStop.other', { kind: entry.kind, count: items.length })
        : t('sessions.archiveStop.otherNamed', { kind: entry.kind, names })
    }
  })
}
