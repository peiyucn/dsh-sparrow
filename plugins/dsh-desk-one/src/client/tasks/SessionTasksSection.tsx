import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import { HoverCard, HoverCardGroup } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRenderFactories, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-session-panel/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import type { DeskTask, DeskTaskGroup } from '../../contract.js'
import { createLoadTickets, messageOf } from '../app/utils.js'
import { LANE_LABEL_KEY } from './taskLabels.js'
import {
  taskHoverLines, taskStatusDotState, tasksForSession,
} from './session-tasks.js'
import { daysUntil } from './components/taskCardUtils.js'
import { TaskStatusGlyph } from './components/TaskStatusGlyph.js'
import { subscribeTasksChanged } from './events.js'
import { useTaskRefresh } from './hooks/useTaskRefresh.js'
import { sameRevisionedSnapshot } from './refresh.js'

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
  const loadTickets = useRef(createLoadTickets())
  const loaded = useRef(false)
  const refreshing = useRef(false)

  const load = useCallback(async (silent = false): Promise<void> => {
    const ticket = loadTickets.current.take()
    try {
      const [all, groups] = await Promise.all([listTasks(), listGroups().catch(() => [])])
      if (!loadTickets.current.isLatest(ticket)) return
      const linked = tasksForSession(all, sessionId)
      setTasks(current => current !== null && sameRevisionedSnapshot(current, linked) ? current : linked)
      setGroupNames(current => {
        const next = new Map(groups.map(group => [group.id, group.name]))
        return current.size === next.size && [...next].every(([id, name]) => current.get(id) === name) ? current : next
      })
      setError(null)
      loaded.current = true
    } catch (reason) {
      if (!loadTickets.current.isLatest(ticket) || (silent && loaded.current)) return
      setError(messageOf(reason))
    }
  }, [listGroups, listTasks, sessionId])

  useEffect(() => { void load() }, [load])
  const refresh = useCallback((): void => {
    if (refreshing.current) return
    refreshing.current = true
    void load(true).finally(() => { refreshing.current = false })
  }, [load])
  useTaskRefresh(refresh)
  useEffect(() => subscribeTasksChanged(refresh), [refresh])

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
