import type { ReactElement } from 'react'
import type { DeskTask } from '../../../contract.js'
import { ActionTooltip } from '../../app/ActionTooltip.js'
import type { DeskTranslator } from '../../app/types.js'

interface TaskCardActionsProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly canArchive: boolean
  readonly confirmDelete: boolean
  readonly onConfirmDelete: (confirm: boolean) => void
  readonly onArchive: (task: DeskTask) => void
  readonly onDelete: (id: string) => void
}

export function TaskCardActions({
  task, t, canArchive, confirmDelete, onConfirmDelete, onArchive, onDelete,
}: TaskCardActionsProps): ReactElement {
  return (
    <div className="dsh-task-actions" data-confirm={confirmDelete ? 'true' : undefined}>
      {canArchive
        ? (
            <ActionTooltip label={t('task.archive')}>
              <button
                type="button"
                className="dsh-desk-iconbtn dsh-desk-iconbtn-sm"
                aria-label={t('task.archive')}
                onClick={() => onArchive(task)}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 5.5h12v11H4zM3 3.5h14v2H3zM8 9h4" />
                </svg>
              </button>
            </ActionTooltip>
          )
        : null}
      <ActionTooltip label={confirmDelete ? t('task.deleteConfirm') : t('task.delete')}>
        <button
          type="button"
          className="dsh-desk-iconbtn dsh-desk-iconbtn-sm dsh-desk-iconbtn-danger"
          data-confirm={confirmDelete}
          aria-label={confirmDelete ? t('task.deleteConfirm') : t('task.delete')}
          onClick={() => {
            if (confirmDelete) onDelete(task.id)
            else onConfirmDelete(true)
          }}
          onBlur={() => onConfirmDelete(false)}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6.5h12M8 6.5V5h4v1.5M6 6.5l.7 8.5h6.6l.7-8.5M8.5 9v4M11.5 9v4" />
          </svg>
          {confirmDelete ? <span className="dsh-desk-confirm-label">{t('task.deleteConfirm')}</span> : null}
        </button>
      </ActionTooltip>
    </div>
  )
}
