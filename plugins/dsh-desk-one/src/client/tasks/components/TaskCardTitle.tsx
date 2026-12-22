import { useEffect, useRef, type ReactElement } from 'react'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import { autoGrow } from './taskCardUtils.js'

interface TaskCardTitleProps {
  readonly task: DeskTask
  readonly t: DeskTranslator
  readonly editing: boolean
  readonly onStartEdit: () => void
  readonly onStopEdit: () => void
  readonly onPatch: (task: DeskTask, patch: TaskPatchRequest) => void
}

export function TaskCardTitle({ task, t, editing, onStartEdit, onStopEdit, onPatch }: TaskCardTitleProps): ReactElement {
  const titleRef = useRef<HTMLTextAreaElement | null>(null)
  useEffect(() => {
    if (editing) autoGrow(titleRef.current)
  }, [editing])

  return editing
    ? (
        <textarea
          ref={titleRef}
          className="dsh-task-title"
          rows={1}
          defaultValue={task.title}
          autoFocus
          aria-label={t('task.title')}
          spellCheck={false}
          onFocus={event => autoGrow(event.currentTarget)}
          onInput={event => autoGrow(event.currentTarget)}
          onBlur={(event) => {
            onStopEdit()
            const title = event.currentTarget.value.trim()
            if (title === '' || title === task.title) return
            onPatch(task, { title })
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              event.currentTarget.blur()
            }
            if (event.key === 'Escape') {
              event.currentTarget.value = task.title
              event.currentTarget.blur()
            }
          }}
        />
      )
    : (
        <div
          className="dsh-task-title dsh-task-text"
          onClick={onStartEdit}
        >
          {task.title}
        </div>
      )
}
