

import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { NOTE_COLORS } from '../../../constants.js'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import type { DeskSessionStatusMap } from '../../sessions/status.js'
import type { JobsLinkApi } from '../../sessions/jobs.js'
import type { TimelineLinkApi } from '../../sessions/timeline.js'
import { useAnchoredPanel } from '../hooks/useAnchoredPanel.js'
import { useDismissOnOutside } from '../hooks/useDismissOnOutside.js'
import { readTaskCardUi, writeTaskCardUi } from '../taskCardState.js'
import type { TaskCardUiState } from '../taskCardState.js'
import { SessionActivityPopover } from './SessionActivityPopover.js'
import { daysUntil, hasRunningSession } from './taskCardUtils.js'
import { TaskCardActions } from './TaskCardActions.js'
import { TaskCardBody } from './TaskCardBody.js'
import { TaskCardSessionPicker } from './TaskCardSessionPicker.js'
import { TaskCardSessions } from './TaskCardSessions.js'
import { TaskCardTitle } from './TaskCardTitle.js'
import { TaskColorMenu } from './TaskColorMenu.js'
import { TaskDueControl } from './TaskDueControl.js'

interface TaskCardProps {
  readonly task: DeskTask
  readonly dragging: boolean
  readonly t: DeskTranslator
  readonly onStartDrag: (task: DeskTask, event: ReactPointerEvent<HTMLElement>) => void
  readonly onPatch: (task: DeskTask, patch: TaskPatchRequest) => void
  readonly onArchive: (task: DeskTask) => void
  readonly onDelete: (id: string) => void

  readonly sessionEnabled: boolean

  readonly sessionOptions: readonly SessionChipInfo[]

  readonly sessionChips: readonly SessionChipInfo[]
  readonly onLinkSessions: (sessionIds: readonly string[]) => void
  readonly onOpenSession: (sessionId: string) => void

  readonly onInspectSession: (sessionId: string) => Promise<void>
  readonly jobsLink: JobsLinkApi
  readonly timelineLink: TimelineLinkApi
  readonly sessionStatuses?: DeskSessionStatusMap
}

type EditableField = 'title' | 'body'

export function TaskCard({
  task, dragging, t, onStartDrag, onPatch, onArchive, onDelete,
  sessionEnabled, sessionOptions, sessionChips, onLinkSessions, onOpenSession, onInspectSession, jobsLink, timelineLink, sessionStatuses,
}: TaskCardProps): ReactElement {
  const [editing, setEditing] = useState<EditableField | null>(null)
  const [editingDue, setEditingDue] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [ui, setUi] = useState<TaskCardUiState>(() => readTaskCardUi(task.id))
  const cardCollapsed = ui.card === 'collapsed'
  const bodyExpanded = ui.body === 'expanded'
  const running = hasRunningSession(sessionChips, sessionStatuses)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [sessionPickerOpen, setSessionPickerOpen] = useState(false)
  const [sessionQuery, setSessionQuery] = useState('')
  const sessionAnchorRef = useRef<HTMLButtonElement | null>(null)
  const sessionPanelRef = useRef<HTMLDivElement | null>(null)
  const sessionPanelStyle = useAnchoredPanel({
    open: sessionPickerOpen && sessionEnabled,
    anchorRef: sessionAnchorRef,
    panelRef: sessionPanelRef,
  })
  const [activityId, setActivityId] = useState<string | null>(null)
  const activityAnchorRef = useRef<HTMLElement | null>(null)
  const activityPanelRef = useRef<HTMLDivElement | null>(null)
  const activityPanelStyle = useAnchoredPanel({
    open: activityId !== null,
    anchorRef: activityAnchorRef,
    panelRef: activityPanelRef,
    maxWidth: 348,
    anchorKey: activityId,
  })
  const activityChip = activityId === null
    ? undefined
    : sessionChips.find(chip => chip.id === activityId) ?? sessionOptions.find(chip => chip.id === activityId)

  const remaining = task.due === undefined ? undefined : daysUntil(task.due.date)
  const overdue = remaining !== undefined && remaining < 0
  const dueSoon = remaining !== undefined && remaining >= 0 && remaining <= 1
  const canArchive = task.status === 'done'


  const updateUi = (patch: TaskCardUiState): void => {
    setUi(current => {
      const next = { ...current, ...patch }
      writeTaskCardUi(task.id, next)
      return next
    })
  }

  const toggleCard = (): void => {
    setPaletteOpen(false)
    setSessionPickerOpen(false)
    setActivityId(null)
    updateUi({ card: cardCollapsed ? undefined : 'collapsed' })
  }

  const toggleBody = (): void => {
    updateUi({ body: bodyExpanded ? undefined : 'expanded' })
  }


  const colorIndex = NOTE_COLORS.indexOf(task.color)
  const behindColors = [2, 1].map(offset => NOTE_COLORS[(colorIndex + offset) % NOTE_COLORS.length])


  useDismissOnOutside(paletteOpen, '.dsh-task-color-pop, [data-color-anchor]', () => { setPaletteOpen(false) })
  useDismissOnOutside(sessionPickerOpen, '.dsh-task-session-pop, [data-session-anchor]', () => { setSessionPickerOpen(false) })
  useDismissOnOutside(activityId !== null, '.dsh-task-activity-pop', () => { setActivityId(null) })


  const openActivity = (chip: SessionChipInfo, anchor: HTMLElement): void => {
    if (activityId === chip.id) {
      setActivityId(null)
      return
    }
    activityAnchorRef.current = anchor
    setActivityId(chip.id)
    void onInspectSession(chip.id)
  }

  return (
    <article
      className="dsh-task-card"
      data-color={task.color}
      data-task-id={task.id}
      data-dragging={dragging}
      data-overdue={overdue}
      data-due-soon={dueSoon}
      data-card-collapsed={cardCollapsed ? 'true' : undefined}
      data-running={running ? 'true' : undefined}
      onPointerDown={(event) => onStartDrag(task, event)}
    >
      <div className="dsh-task-head">
      <TaskCardTitle
        task={task}
        t={t}
        editing={editing === 'title'}
        onStartEdit={() => setEditing('title')}
        onStopEdit={() => setEditing(null)}
        onPatch={onPatch}
      />
        <button
          type="button"
          className="dsh-task-collapse"
          aria-label={cardCollapsed ? t('task.card.expand') : t('task.card.collapse')}
          aria-expanded={!cardCollapsed}
          title={cardCollapsed ? t('task.card.expand') : t('task.card.collapse')}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            toggleCard()
          }}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={cardCollapsed ? 'M4 6l4 4 4-4' : 'M4 10l4-4 4 4'} />
          </svg>
        </button>
      </div>
      {cardCollapsed
        ? (
            <div className="dsh-task-compact">
              {task.due === undefined
                ? null
                : (
                    <span className="dsh-task-compact-due" data-overdue={overdue} data-soon={dueSoon} title={`${t('task.due')}: ${task.due.date}`}>
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                        <rect x="3.5" y="4.5" width="13" height="12" rx="1.5" />
                        <path d="M3.5 8h13M6.5 3.5v3M13.5 3.5v3" />
                      </svg>
                      <span>{task.due.date}</span>
                    </span>
                  )}
              {task.sessionIds.length === 0
                ? null
                : (
                    <span className="dsh-task-compact-sessions" title={t('task.session.count', { count: task.sessionIds.length })}>
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 5.5h12v8H9l-3 2.5v-2.5H4z" />
                      </svg>
                      <span>{task.sessionIds.length}</span>
                    </span>
                  )}
              <TaskCardActions
                task={task}
                t={t}
                canArchive={canArchive}
                confirmDelete={confirmDelete}
                onConfirmDelete={setConfirmDelete}
                onArchive={onArchive}
                onDelete={onDelete}
              />
            </div>
          )
        : null}
      {!cardCollapsed
        ? (
            <TaskCardBody
              task={task}
              t={t}
              editing={editing === 'body'}
              bodyExpanded={bodyExpanded}
              onStartEdit={() => setEditing('body')}
              onStopEdit={() => setEditing(null)}
              onToggleBody={toggleBody}
              onPatch={onPatch}
            />
          )
        : null}
      {!cardCollapsed && (sessionEnabled || sessionChips.length > 0)
        ? (
            <TaskCardSessions
              task={task}
              t={t}
              sessionEnabled={sessionEnabled}
              sessionChips={sessionChips}
              sessionStatuses={sessionStatuses}
              sessionPickerOpen={sessionPickerOpen}
              setSessionPickerOpen={setSessionPickerOpen}
              setSessionQuery={setSessionQuery}
              sessionAnchorRef={sessionAnchorRef}
              onLinkSessions={onLinkSessions}
              onActivity={openActivity}
            />
          )
        : null}
      {!cardCollapsed && sessionPickerOpen && sessionEnabled
        ? (
            <TaskCardSessionPicker
              task={task}
              t={t}
              panelRef={sessionPanelRef}
              panelStyle={sessionPanelStyle}
              sessionQuery={sessionQuery}
              setSessionQuery={setSessionQuery}
              sessionOptions={sessionOptions}
              sessionStatuses={sessionStatuses}
              onLinkSessions={onLinkSessions}
            />
          )
        : null}
      {!cardCollapsed && activityChip !== undefined
        ? createPortal(
            <SessionActivityPopover
              t={t}
              chip={activityChip}
              sessions={sessionOptions}
              statuses={sessionStatuses}
              jobsLink={jobsLink}
              timelineLink={timelineLink}
              style={activityPanelStyle ?? { visibility: 'hidden' }}
              panelRef={activityPanelRef}
              onOpenSession={(sessionId) => { onOpenSession(sessionId); setActivityId(null) }}
              onClose={() => setActivityId(null)}
            />,
            document.body,
          )
        : null}
      {!cardCollapsed
        ? (
            <div className="dsh-task-foot">
        <TaskColorMenu
          task={task}
          t={t}
          paletteOpen={paletteOpen}
          setPaletteOpen={setPaletteOpen}
          behindColors={behindColors}
          onPatch={onPatch}
        />
        <TaskDueControl
          task={task}
          t={t}
          overdue={overdue}
          dueSoon={dueSoon}
          editingDue={editingDue}
          setEditingDue={setEditingDue}
          onPatch={onPatch}
        />
        <TaskCardActions
          task={task}
          t={t}
          canArchive={canArchive}
          confirmDelete={confirmDelete}
          onConfirmDelete={setConfirmDelete}
          onArchive={onArchive}
          onDelete={onDelete}
        />
      </div>
          )
        : null}
    </article>
  )
}
