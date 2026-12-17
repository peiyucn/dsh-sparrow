
import type { ReactElement } from 'react'
import { ActionTooltip } from '../../app/ActionTooltip.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import {
  deskSessionPresentation, deskSessionStatusText, type DeskSessionStatus,
} from '../../sessions/status.js'

interface TaskSessionChipProps {
  readonly chip: SessionChipInfo
  readonly t: DeskTranslator
  readonly onActivity: (anchor: HTMLElement) => void
  readonly onUnlink: () => void
  readonly status?: DeskSessionStatus
}


export function sessionStatusText(t: DeskTranslator, chip: SessionChipInfo, status?: DeskSessionStatus): string {
  return deskSessionStatusText(t, chip, status)
}

export function TaskSessionChip({
  chip, t, onActivity, onUnlink, status,
}: TaskSessionChipProps): ReactElement {
  const presentation = deskSessionPresentation(chip, status)
  return (
    <span
      className="dsh-task-session"
      data-state={presentation.state}
      onClick={(event) => { onActivity(event.currentTarget) }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <ActionTooltip label={`${chip.title} · ${sessionStatusText(t, chip, status)}`}>
        <button type="button" className="dsh-task-session-title">
          {chip.title}
        </button>
      </ActionTooltip>
      <ActionTooltip label={t('task.session.remove')}>
        <button
          type="button"
          className="dsh-task-session-remove"
          aria-label={t('task.session.remove')}
          onClick={(event) => {
            event.stopPropagation()
            onUnlink()
          }}
        >
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l6 6M9 3L3 9" />
          </svg>
        </button>
      </ActionTooltip>
    </span>
  )
}
