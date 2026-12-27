import type { CSSProperties, Dispatch, ReactElement, RefObject, SetStateAction } from 'react'
import { createPortal } from 'react-dom'
import { MAX_TASK_SESSIONS } from '../../../constants.js'
import type { DeskTask } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import { deskSessionPresentation, type DeskSessionStatusMap } from '../../sessions/status.js'
import { sessionStatusText } from './TaskSessionChip.js'
import { hasTextSelection } from './taskCardUtils.js'

interface TaskCardSessionPickerProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly panelRef: RefObject<HTMLDivElement | null>
  readonly panelStyle: CSSProperties | null
  readonly sessionQuery: string
  readonly setSessionQuery: Dispatch<SetStateAction<string>>
  readonly sessionOptions: readonly SessionChipInfo[]
  readonly sessionStatuses?: DeskSessionStatusMap
  readonly onLinkSessions: (sessionIds: readonly string[]) => void
}

export function TaskCardSessionPicker({
  task, t, panelRef, panelStyle, sessionQuery, setSessionQuery, sessionOptions, sessionStatuses, onLinkSessions,
}: TaskCardSessionPickerProps): ReactElement {
  const sessionSearch = sessionQuery.trim().toLowerCase()
  const visibleSessionOptions = sessionOptions.filter(option =>
    sessionSearch === '' || option.title.toLowerCase().includes(sessionSearch))
  const toggleSession = (chip: SessionChipInfo): void => {
    const linked = task.sessionIds.includes(chip.id)
    if (!linked && chip.availability === 'unavailable') return
    if (!linked && task.sessionIds.length >= MAX_TASK_SESSIONS) return
    onLinkSessions(linked
      ? task.sessionIds.filter(id => id !== chip.id)
      : [...task.sessionIds, chip.id])
  }

  return createPortal(
    <div
      ref={panelRef}
      className="dsh-task-session-pop"
      style={panelStyle ?? { visibility: 'hidden' }}
      aria-label={t('task.session.add')}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <input
        autoFocus
        className="dsh-task-session-search"
        placeholder={t('task.session.search')}
        value={sessionQuery}
        onChange={event => setSessionQuery(event.currentTarget.value)}
      />
      {visibleSessionOptions.length === 0
        ? <p className="dsh-task-session-empty">{t('task.session.empty')}</p>
        : (
            <ul className="dsh-task-session-list">
              {visibleSessionOptions.map(option => {
                const linked = task.sessionIds.includes(option.id)
                const disabled = !linked
                  && (option.availability === 'unavailable' || task.sessionIds.length >= MAX_TASK_SESSIONS)
                return (
                  <li key={option.id}>
                    <div
                      className="dsh-task-session-option"
                      role="button"
                      tabIndex={disabled ? -1 : 0}
                      aria-pressed={linked}
                      aria-disabled={disabled ? 'true' : undefined}
                      data-state={deskSessionPresentation(option, sessionStatuses?.get(option.id)).state}
                      onClick={() => {
                        if (!disabled && !hasTextSelection()) toggleSession(option)
                      }}
                      onKeyDown={(event) => {
                        if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return
                        event.preventDefault()
                        toggleSession(option)
                      }}
                    >
                      <span className="dsh-task-session-option-title">{option.title}</span>
                      <span className="dsh-task-session-option-state">{sessionStatusText(t, option, sessionStatuses?.get(option.id))}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
    </div>,
    document.body,
  )
}
