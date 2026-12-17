import type { DeskLocaleKey } from '../i18n.js'
import type { DeskTranslator } from '../app/types.js'
import type { SessionChipInfo } from './contract.js'

export interface DeskSessionStatus {
  readonly running?: boolean
  readonly pendingInteraction?: { readonly kind?: string } | null
  readonly completionUnread?: boolean
  readonly completionFailed?: boolean
}

export type DeskSessionStatusMap = ReadonlyMap<string, DeskSessionStatus>

export interface DeskSessionPresentation {
  readonly state: 'running' | 'waiting' | 'unread' | 'failed' | 'idle' | 'loading' | 'archived' | 'unavailable'
  readonly labelKey: DeskLocaleKey
}

export function deskSessionPresentation(
  chip: Pick<SessionChipInfo, 'availability' | 'running'>,
  status?: DeskSessionStatus,
): DeskSessionPresentation {
  if (chip.availability === 'archived') return { state: 'archived', labelKey: 'task.session.archived' }
  if (chip.availability === 'unavailable') return { state: 'unavailable', labelKey: 'task.session.unavailable' }
  if (chip.availability === 'loading') return { state: 'loading', labelKey: 'task.session.loading' }

  const pending = status?.pendingInteraction
  if (pending !== undefined && pending !== null) {
    switch (pending.kind) {
      case 'approval': return { state: 'waiting', labelKey: 'sessionStatus.waitingApproval' }
      case 'plan-review': return { state: 'waiting', labelKey: 'sessionStatus.planReview' }
      case 'question': return { state: 'waiting', labelKey: 'sessionStatus.waitingAnswer' }
      default: return { state: 'waiting', labelKey: 'sessionStatus.waiting' }
    }
  }
  if ((status?.running ?? chip.running) === true) return { state: 'running', labelKey: 'sessionStatus.running' }
  if (status?.completionUnread === true) {
    return status.completionFailed === true
      ? { state: 'failed', labelKey: 'sessionStatus.failed' }
      : { state: 'unread', labelKey: 'sessionStatus.unread' }
  }
  return { state: 'idle', labelKey: 'sessionStatus.idle' }
}

export function deskSessionStatusText(
  t: DeskTranslator,
  chip: Pick<SessionChipInfo, 'availability' | 'running'>,
  status?: DeskSessionStatus,
): string {
  return t(deskSessionPresentation(chip, status).labelKey)
}
