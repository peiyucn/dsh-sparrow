

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { TASK_BOARD_COMPACT_WIDTH } from '../../../constants.js'
import type { DeskTask, DeskTaskGroup } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo, SessionLinkApi } from '../../sessions/contract.js'
import type { DeskSessionStatusMap } from '../../sessions/status.js'
import type { JobsLinkApi } from '../../sessions/jobs.js'
import type { TimelineLinkApi } from '../../sessions/timeline.js'
import type { GroupsData } from '../hooks/useGroupsData.js'
import { useSessionLinks } from '../hooks/useSessionLinks.js'
import type { TaskBoardApi } from '../hooks/useTaskBoard.js'
import { useTaskBoardDrag } from '../hooks/useTaskBoardDrag.js'
import type { TasksData } from '../hooks/useTasksData.js'
import { TASK_LANE_ORDER, withLinkedSessions } from '../types.js'
import { LANE_LABEL_KEY } from '../taskLabels.js'
import { TaskArchiveView } from './TaskArchiveView.js'
import { TaskColumn } from './TaskColumn.js'
import { hasRunningSession } from './taskCardUtils.js'

interface TaskBoardProps {
  readonly t: DeskTranslator
  readonly data: TasksData
  readonly groupsData: GroupsData
  readonly board: TaskBoardApi

  readonly sessionLink: SessionLinkApi
  readonly jobsLink: JobsLinkApi
  readonly timelineLink: TimelineLinkApi
  readonly sessionStatuses?: DeskSessionStatusMap
}

export function TaskBoard({ t, data, groupsData, board, sessionLink, jobsLink, timelineLink, sessionStatuses }: TaskBoardProps): ReactElement {
  const [compact, setCompact] = useState(false)
  const lanesRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const element = lanesRef.current
    if (element === null) return
    const update = (): void => { setCompact(element.clientWidth > 0 && element.clientWidth < TASK_BOARD_COMPACT_WIDTH) }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => { observer.disconnect() }
  }, [data.loading, groupsData.loading])

  const { draggingId, dropTarget, groupDrag, groupDrop, startDrag, startGroupDrag } = useTaskBoardDrag(board)

  const loading = data.loading || groupsData.loading
  const loadError = data.loadError ?? groupsData.loadError
  const actionError = data.actionError ?? groupsData.actionError
  const countText = (count: number): string => count === 1 ? t('task.countOne') : t('task.count', { count })



  const sessionSnapshot = useSessionLinks(sessionLink)
  const sessionById = useMemo(
    () => new Map(sessionSnapshot.sessions.map(session => [session.id, session])),
    [sessionSnapshot.sessions],
  )


  const sessionOptions = sessionSnapshot.sessions
  const sessionsFor = useCallback((ids: readonly string[]): readonly SessionChipInfo[] => ids.map(id =>
    sessionById.get(id) ?? {
      id,
      title: t('task.session.unavailable'),
      running: false,
      availability: 'unavailable' as const,
      updatedAt: 0,
      subagent: false,
    }), [sessionById, t])
  const linkSessions = useCallback((task: DeskTask, sessionIds: readonly string[]): void => {


    data.setTasks(current => withLinkedSessions(current, task.id, sessionIds))
    data.savePatch(task, { sessionIds })
  }, [data.savePatch, data.setTasks])

  const archivedRunningIds = useMemo(() => new Set(
    board.archivedTasks
      .filter(task => hasRunningSession(sessionsFor(task.sessionIds), sessionStatuses))
      .map(task => task.id),
  ), [board.archivedTasks, sessionsFor])


  const deleteArchivedGroup = (group: DeskTaskGroup): void => {
    data.setTasks(current => current.filter(task => task.groupId !== group.id))
    groupsData.removeGroup(group)
  }

  if (loadError !== null) {
    return (
      <div className="dsh-desk-tasksview">
        <p className="dsh-desk-error">{t('state.loadFailed', { message: loadError })}</p>
        <button
          type="button"
          className="dsh-desk-btn"
          onClick={() => { void data.reload(); void groupsData.reload() }}
        >
          {t('action.retry')}
        </button>
      </div>
    )
  }

  return (
    <div className="dsh-desk-tasksview">
      {actionError === null ? null : <p className="dsh-desk-error">{actionError}</p>}
      {board.showArchive
        ? (
            <TaskArchiveView
              tasks={board.archivedTasks}
              groups={board.archivedGroups}
              t={t}
              countText={countText}
              runningTaskIds={archivedRunningIds}
              onRestoreGroup={(group) => { void board.archiveGroup(group, false) }}
              onDeleteGroup={deleteArchivedGroup}
              onRestoreTask={board.restoreTask}
              onDeleteTask={board.deleteTask}
            />
          )
        : (
            <div className="dsh-task-lanes" data-loading={loading} data-compact={compact} ref={lanesRef}>
              {TASK_LANE_ORDER.map(status => (
                <TaskColumn
                  key={status}
                  status={status}
                  title={t(LANE_LABEL_KEY[status])}
                  lane={board.lanes[status]}
                  compact={compact}
                  draft={board.draft}
                  dropTarget={dropTarget}
                  blockDrop={dropTarget?.block === true ? { status: dropTarget.status, index: dropTarget.index } : null}
                  groupDrop={groupDrop}
                  draggingId={draggingId}
                  groupDrag={groupDrag}
                  t={t}
                  onAdd={board.beginDraft}
                  onCommitDraft={board.commitDraft}
                  onCancelDraft={board.cancelDraft}
                  onStartDrag={startDrag}
                  onGroupStartDrag={startGroupDrag}
                  onPatch={data.savePatch}
                  onArchive={board.archiveTask}
                  onDelete={board.deleteTask}
                  isGroupCollapsed={board.isGroupCollapsed}
                  onToggleGroup={board.toggleGroup}
                  onCreateGroup={board.createGroup}
                  onRenameGroup={board.renameGroup}
                  onRemoveGroup={board.removeGroup}
                  onArchiveGroup={(group) => { void board.archiveGroup(group, true) }}
                  sessionEnabled={sessionSnapshot.enabled}
                  sessionOptions={sessionOptions}
                  sessionsFor={sessionsFor}
                  sessionStatuses={sessionStatuses}
                  onLinkSessions={linkSessions}
                  onOpenSession={sessionLink.open}
                  onInspectSession={sessionLink.inspect}
                  jobsLink={jobsLink}
                  timelineLink={timelineLink}
                />
              ))}
            </div>
          )}
    </div>
  )
}
