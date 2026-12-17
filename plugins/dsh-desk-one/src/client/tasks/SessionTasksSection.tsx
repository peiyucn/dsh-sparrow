import { useCallback, useEffect, useState, type ReactElement } from 'react'
import { HoverCard, HoverCardGroup } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRenderFactories, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-session-panel/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import type { DeskTask, DeskTaskGroup } from '../../contract.js'
import { messageOf } from '../app/utils.js'
import { LANE_LABEL_KEY } from './taskLabels.js'
import {
  taskHoverLines, taskStatusDotState, tasksForSession,
} from './session-tasks.js'
import { daysUntil } from './components/taskCardUtils.js'
import { TaskStatusGlyph } from './components/TaskStatusGlyph.js'

export interface SessionTasksInjected {
  readonly listTasks: () => Promise<readonly DeskTask[]>
  readonly listGroups: () => Promise<readonly DeskTaskGroup[]>
  readonly openTasks: () => void
}

type SessionTasksSectionProps =
  PropsRuntime<'conversation.session.panel.section'>
  & PropsRenderFactories
  & InjectFace<SessionTasksInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>

export function SessionTasksSection(props: SessionTasksSectionProps): ReactElement | null {
  const { sessionId, listTasks, listGroups, openTasks, dismissOverlay, renderFactorySlot, t } = props
  const [tasks, setTasks] = useState<readonly DeskTask[] | null>(null)
  const [groupNames, setGroupNames] = useState<ReadonlyMap<string, string>>(() => new Map())
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (): Promise<void> => {
    try {
      const [all, groups] = await Promise.all([listTasks(), listGroups().catch(() => [])])
      setTasks(tasksForSession(all, sessionId))
      setGroupNames(new Map(groups.map(group => [group.id, group.name])))
      setError(null)
    } catch (reason) {
      setError(messageOf(reason))
    }
  }, [listGroups, listTasks, sessionId])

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
    <HoverCardGroup>
      <ul className="dsh-desk-session-tasks">
        {tasks.map(task => {
          const laneLabel = t(LANE_LABEL_KEY[task.status])
          const dueOverdue = task.due !== undefined && daysUntil(task.due.date) < 0
          const groupName = task.groupId === undefined ? undefined : groupNames.get(task.groupId)
          return (
            <li key={task.id}>
              <HoverCard
                side="start"
                gap={16}
                surface="theme"
                grouped
                content={renderFactorySlot('conversation.session.panel.details', {
                  title: task.title,
                  status: { state: taskStatusDotState(task.status), label: laneLabel },
                  lines: taskHoverLines(task, groupName, t),
                })}
                anchor={(
                  <div className="dsh-desk-session-task" data-session-panel-row="">
                    <button
                      type="button"
                      data-row-part="body"
                      aria-label={`${task.title} · ${laneLabel}${task.due === undefined ? '' : ` · ${t('task.due')} ${task.due.date}`}`}
                      onClick={() => { openTasks(); dismissOverlay() }}
                    >
                      <span
                        data-row-part="icon"
                        className="dsh-desk-session-task-status"
                        data-status={task.status}
                        aria-hidden="true"
                      ><TaskStatusGlyph status={task.status} /></span>
                      <span data-row-part="content">{task.title}</span>
                    </button>
                    {task.due === undefined ? null : (
                      <span data-row-part="trailing" className="dsh-desk-session-task-meta">
                        <span
                          className="dsh-desk-session-task-due"
                          data-overdue={dueOverdue ? 'true' : undefined}
                        >{task.due.date}</span>
                      </span>
                    )}
                  </div>
                )}
              />
            </li>
          )
        })}
      </ul>
    </HoverCardGroup>
  )
}
