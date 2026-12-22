import type { Dispatch, ReactElement, RefObject, SetStateAction } from 'react'
import type { DeskTask } from '../../../contract.js'
import { ActionTooltip } from '../../app/ActionTooltip.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import type { DeskSessionStatusMap } from '../../sessions/status.js'
import { TaskSessionChip } from './TaskSessionChip.js'

interface TaskCardSessionsProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly sessionEnabled: boolean
  readonly sessionChips: readonly SessionChipInfo[]
  readonly sessionStatuses?: DeskSessionStatusMap
  readonly sessionPickerOpen: boolean
  readonly setSessionPickerOpen: Dispatch<SetStateAction<boolean>>
  readonly setSessionQuery: Dispatch<SetStateAction<string>>
  readonly sessionAnchorRef: RefObject<HTMLButtonElement | null>
  readonly onLinkSessions: (sessionIds: readonly string[]) => void
  readonly onActivity: (chip: SessionChipInfo, anchor: HTMLElement) => void
}

export function TaskCardSessions({
  task, t, sessionEnabled, sessionChips, sessionStatuses, sessionPickerOpen, setSessionPickerOpen,
  setSessionQuery, sessionAnchorRef, onLinkSessions, onActivity,
}: TaskCardSessionsProps): ReactElement {
  return (
    <div className="dsh-task-sessions">
      {sessionChips.length === 0
        ? null
        : (
            <div className="dsh-task-session-chips">
              {sessionChips.map(chip => (
                <TaskSessionChip
                  key={chip.id}
                  chip={chip}
                  t={t}
                  status={sessionStatuses?.get(chip.id)}
                  onActivity={(anchor) => { onActivity(chip, anchor) }}
                  onUnlink={() => onLinkSessions(task.sessionIds.filter(id => id !== chip.id))}
                />
              ))}
            </div>
          )}
      {sessionEnabled
        ? (
            <div className="dsh-task-session-addrow">
              <ActionTooltip label={t('task.session.add')}>
                <button
                  ref={sessionAnchorRef}
                  type="button"
                  className="dsh-task-session-add"
                  data-session-anchor="true"
                  aria-label={t('task.session.add')}
                  aria-expanded={sessionPickerOpen}
                  onClick={() => {
                    setSessionPickerOpen(open => !open)
                    setSessionQuery('')
                  }}
                >
                  @
                </button>
              </ActionTooltip>
            </div>
          )
        : null}
    </div>
  )
}
