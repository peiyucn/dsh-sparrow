import { useEffect, useRef, type ReactElement } from 'react'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import { autoGrow } from './taskCardUtils.js'

interface TaskCardBodyProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly editing: boolean
  readonly bodyExpanded: boolean
  readonly onStartEdit: () => void
  readonly onStopEdit: () => void
  readonly onToggleBody: () => void
  readonly onPatch: (task: DeskTask, patch: TaskPatchRequest) => void
}

export function TaskCardBody({
  task, t, editing, bodyExpanded, onStartEdit, onStopEdit, onToggleBody, onPatch,
}: TaskCardBodyProps): ReactElement {
  const bodyRef = useRef<HTMLTextAreaElement | null>(null)
  useEffect(() => {
    if (editing) autoGrow(bodyRef.current)
  }, [editing])

  return editing
    ? (
        <textarea
          ref={bodyRef}
          className="dsh-task-body"
          rows={1}
          defaultValue={task.body}
          autoFocus
          placeholder={t('task.bodyPlaceholder')}
          spellCheck={false}
          onFocus={event => autoGrow(event.currentTarget)}
          onInput={event => autoGrow(event.currentTarget)}
          onBlur={(event) => {
            onStopEdit()
            if (event.currentTarget.value !== task.body) onPatch(task, { body: event.currentTarget.value })
          }}
        />
      )
    : (
        <div className="dsh-task-body-row">
          <div
            className={task.body === '' ? 'dsh-task-body dsh-task-text dsh-task-body-empty' : 'dsh-task-body dsh-task-text'}
            data-collapsed={!bodyExpanded}
            onClick={() => {
              if (task.body === '') {
                onStartEdit()
                return
              }
              if (!bodyExpanded) {
                onToggleBody()
                return
              }
              onStartEdit()
            }}
          >
            {task.body === '' ? t('task.bodyPlaceholder') : task.body}
          </div>
          {task.body === ''
            ? null
            : (
                <button
                  type="button"
                  className="dsh-task-body-toggle"
                  aria-label={bodyExpanded ? t('task.body.collapse') : t('task.body.expand')}
                  aria-expanded={bodyExpanded}
                  title={bodyExpanded ? t('task.body.collapse') : t('task.body.expand')}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation()
                    onToggleBody()
                  }}
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={bodyExpanded ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} />
                  </svg>
                </button>
              )}
        </div>
      )
}
