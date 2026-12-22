import type { Dispatch, ReactElement, SetStateAction } from 'react'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'

interface TaskDueControlProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly overdue: boolean
  readonly dueSoon: boolean
  readonly editingDue: boolean
  readonly setEditingDue: Dispatch<SetStateAction<boolean>>
  readonly onPatch: (task: DeskTask, patch: TaskPatchRequest) => void
}

export function TaskDueControl({
  task, t, overdue, dueSoon, editingDue, setEditingDue, onPatch,
}: TaskDueControlProps): ReactElement {
  return (
    editingDue
      ? (
          <input
            className="dsh-task-due-input"
            type="date"
            defaultValue={task.due?.date ?? ''}
            autoFocus
            onBlur={(event) => {
              setEditingDue(false)
              onPatch(task, { due: event.currentTarget.value === '' ? null : { date: event.currentTarget.value } })
            }}
          />
        )
      : (
          <button
            type="button"
            className="dsh-task-due"
            data-set={task.due !== undefined}
            data-overdue={overdue}
            data-soon={dueSoon}
            aria-label={task.due === undefined ? t('task.setDue') : `${t('task.due')}: ${task.due.date}`}
            title={task.due === undefined ? t('task.setDue') : `${t('task.due')}: ${task.due.date}`}
            onClick={() => setEditingDue(true)}
          >
            <svg className="dsh-task-due-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <rect x="3.5" y="4.5" width="13" height="12" rx="1.5" />
              <path d="M3.5 8h13M6.5 3.5v3M13.5 3.5v3" />
            </svg>
            {task.due === undefined ? null : <span className="dsh-task-due-date">{task.due.date}</span>}
          </button>
        )
  )
}
