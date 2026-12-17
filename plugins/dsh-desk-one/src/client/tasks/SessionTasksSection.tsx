import { useCallback, useEffect, useState, type ReactElement } from 'react'
import { IconChecklistOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-session-panel/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import type { DeskTask } from '../../contract.js'
import { messageOf } from '../app/utils.js'
import { LANE_LABEL_KEY } from './taskLabels.js'
import { tasksForSession } from './session-tasks.js'
import { daysUntil } from './components/taskCardUtils.js'

export interface SessionTasksInjected {
  readonly listTasks: () => Promise<readonly DeskTask[]>
  readonly openTasks: () => void
}

type SessionTasksSectionProps =
  PropsRuntime<'conversation.session.panel.section'>
  & InjectFace<SessionTasksInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>

export function SessionTasksSection(props: SessionTasksSectionProps): ReactElement | null {
  const { sessionId, listTasks, openTasks, dismissOverlay, t } = props
  const [tasks, setTasks] = useState<readonly DeskTask[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (): Promise<void> => {
    try {
      const all = await listTasks()
      setTasks(tasksForSession(all, sessionId))
      setError(null)
    } catch (reason) {
      setError(messageOf(reason))
    }
  }, [listTasks, sessionId])

  useEffect(() => { void load() }, [load])

  if (error !== null) {
    return (
      <div className="dsh-desk-session-tasks-error" role="alert">
        <span>{t('state.loadFailed', { message: error })}</span>
        <button type="button" className="dsh-desk-btn" onClick={() => { void load() }}>{t('action.retry')}</button>
      </div>
    )
  }
  if (tasks === null || tasks.length === 0) return null

  return (
    <ul className="dsh-desk-session-tasks">
      {tasks.map(task => (
        <li key={task.id}>
          <div className="dsh-desk-session-task" data-session-panel-row="">
            <button
              type="button"
              data-row-part="body"
              onClick={() => { openTasks(); dismissOverlay() }}
            >
              <span data-row-part="icon"><IconChecklistOutlineRegular size={16} /></span>
              <span data-row-part="content">{task.title}</span>
            </button>
            <span data-row-part="trailing" className="dsh-desk-session-task-meta">
              <span className="dsh-desk-session-task-status" data-status={task.status}>
                {t(LANE_LABEL_KEY[task.status])}
              </span>
              {task.due === undefined ? null : (
                <span
                  className="dsh-desk-session-task-due"
                  data-overdue={daysUntil(task.due.date) < 0 ? 'true' : undefined}
                >{task.due.date}</span>
              )}
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
