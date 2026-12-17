

import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { MAX_TASK_SESSIONS, NOTE_COLORS } from '../../../constants.js'
import type { DeskTask, TaskPatchRequest } from '../../../contract.js'
import { ActionTooltip } from '../../app/ActionTooltip.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import { deskSessionPresentation, type DeskSessionStatusMap } from '../../sessions/status.js'
import type { JobsLinkApi } from '../../sessions/jobs.js'
import { useAnchoredPanel } from '../hooks/useAnchoredPanel.js'
import { readTaskCardUi, writeTaskCardUi } from '../taskCardState.js'
import type { TaskCardUiState } from '../taskCardState.js'
import { SessionActivityPopover } from './SessionActivityPopover.js'
import { TaskSessionChip, sessionStatusText } from './TaskSessionChip.js'
import { autoGrow, daysUntil, hasRunningSession } from './taskCardUtils.js'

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
  readonly sessionStatuses?: DeskSessionStatusMap
}

type EditableField = 'title' | 'body'

export function TaskCard({
  task, dragging, t, onStartDrag, onPatch, onArchive, onDelete,
  sessionEnabled, sessionOptions, sessionChips, onLinkSessions, onOpenSession, onInspectSession, jobsLink, sessionStatuses,
}: TaskCardProps): ReactElement {
  const titleRef = useRef<HTMLTextAreaElement | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement | null>(null)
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
    maxWidth: 320,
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


  useEffect(() => {
    if (editing === 'title') autoGrow(titleRef.current)
    if (editing === 'body') autoGrow(bodyRef.current)
  }, [editing])


  useEffect(() => {
    if (!paletteOpen) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (target instanceof Element
        && (target.closest('.dsh-task-color-pop') !== null || target.closest('[data-color-anchor]') !== null)) return
      setPaletteOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setPaletteOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [paletteOpen])


  useEffect(() => {
    if (!sessionPickerOpen) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (target instanceof Element
        && (target.closest('.dsh-task-session-pop') !== null || target.closest('[data-session-anchor]') !== null)) return
      setSessionPickerOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setSessionPickerOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [sessionPickerOpen])


  useEffect(() => {
    if (activityId === null) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (target instanceof Element && target.closest('.dsh-task-activity-pop') !== null) return
      setActivityId(null)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setActivityId(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [activityId])


  const openActivity = (chip: SessionChipInfo, anchor: HTMLElement): void => {
    if (activityId === chip.id) {
      setActivityId(null)
      return
    }
    activityAnchorRef.current = anchor
    setActivityId(chip.id)
    void onInspectSession(chip.id)
  }

  const toggleSession = (chip: SessionChipInfo): void => {
    const linked = task.sessionIds.includes(chip.id)
    if (!linked && chip.availability === 'unavailable') return
    if (!linked && task.sessionIds.length >= MAX_TASK_SESSIONS) return
    onLinkSessions(linked
      ? task.sessionIds.filter(id => id !== chip.id)
      : [...task.sessionIds, chip.id])
  }

  const sessionSearch = sessionQuery.trim().toLowerCase()
  const visibleSessionOptions = sessionOptions.filter(option =>
    sessionSearch === '' || option.title.toLowerCase().includes(sessionSearch))

  const renderActions = (): ReactElement => (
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
            else setConfirmDelete(true)
          }}
          onBlur={() => setConfirmDelete(false)}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6.5h12M8 6.5V5h4v1.5M6 6.5l.7 8.5h6.6l.7-8.5M8.5 9v4M11.5 9v4" />
          </svg>
          {confirmDelete ? <span className="dsh-desk-confirm-label">{t('task.deleteConfirm')}</span> : null}
        </button>
      </ActionTooltip>
    </div>
  )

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
      {editing === 'title'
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
                setEditing(null)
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
              onClick={() => setEditing('title')}
            >
              {task.title}
            </div>
          )}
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
              {renderActions()}
            </div>
          )
        : null}
      {!cardCollapsed && editing === 'body'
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
                setEditing(null)
                if (event.currentTarget.value !== task.body) onPatch(task, { body: event.currentTarget.value })
              }}
            />
          )
        : null}
      {!cardCollapsed && editing !== 'body'
        ? (
            <div className="dsh-task-body-row">
              <div
                className={task.body === '' ? 'dsh-task-body dsh-task-text dsh-task-body-empty' : 'dsh-task-body dsh-task-text'}
                data-collapsed={!bodyExpanded}
                onClick={() => {
                  if (task.body === '') {
                    setEditing('body')
                    return
                  }
                  if (!bodyExpanded) {
                    toggleBody()
                    return
                  }
                  setEditing('body')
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
                        toggleBody()
                      }}
                    >
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={bodyExpanded ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} />
                      </svg>
                    </button>
                  )}
            </div>
          )
        : null}
      {!cardCollapsed && (sessionEnabled || sessionChips.length > 0)
        ? (
            <div className="dsh-task-sessions">
              {sessionChips.length === 0
                ? null
                : (
                    <div className="dsh-task-session-chips">
                      {sessionChips.map(chip => (
                        <TaskSessionChip
                          key={chip.id}
                          chip={chip}
                          t={t}
                          status={sessionStatuses?.get(chip.id)}
                          onActivity={(anchor) => { openActivity(chip, anchor) }}
                          onUnlink={() => onLinkSessions(task.sessionIds.filter(id => id !== chip.id))}
                        />
                      ))}
                    </div>
                  )}
              {sessionEnabled
                ? (
                    <div className="dsh-task-session-addrow">
                      <ActionTooltip label={t('task.session.add')}>
                        <button
                          ref={sessionAnchorRef}
                          type="button"
                          className="dsh-task-session-add"
                          data-session-anchor="true"
                          aria-label={t('task.session.add')}
                          aria-expanded={sessionPickerOpen}
                          onClick={() => {
                            setSessionPickerOpen(open => !open)
                            setSessionQuery('')
                          }}
                        >
                          @
                        </button>
                      </ActionTooltip>
                    </div>
                  )
                : null}
            </div>
          )
        : null}
      {!cardCollapsed && sessionPickerOpen && sessionEnabled
        ? createPortal(


            <div
              ref={sessionPanelRef}
              className="dsh-task-session-pop"
              style={sessionPanelStyle ?? { visibility: 'hidden' }}
              aria-label={t('task.session.add')}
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
                            <button
                              type="button"
                              className="dsh-task-session-option"
                              aria-pressed={linked}
                              disabled={disabled}
                              data-state={deskSessionPresentation(option, sessionStatuses?.get(option.id)).state}
                              onClick={() => toggleSession(option)}
                            >
                                                <span className="dsh-task-session-option-title">{option.title}</span>
                              <span className="dsh-task-session-option-state">{sessionStatusText(t, option, sessionStatuses?.get(option.id))}</span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
            </div>,
            document.body,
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
        <ActionTooltip label={t('task.color')}>
          <button
            type="button"
            className="dsh-task-color"
            data-color-anchor="true"
            aria-label={t('task.color')}
            aria-haspopup="true"
            aria-expanded={paletteOpen}
            onClick={() => setPaletteOpen(open => !open)}
          >
            {behindColors.map((color, position) => (
              <span
                key={color}
                className="dsh-task-color-layer"
                data-color={color}
                data-depth={position === 0 ? 2 : 1}
                aria-hidden="true"
              />
            ))}
            <span className="dsh-task-color-layer" data-color={task.color} data-depth={0} aria-hidden="true" />
          </button>
        </ActionTooltip>
        {paletteOpen
          ? (
              <div className="dsh-task-color-pop" role="listbox" aria-label={t('task.color')}>
                {NOTE_COLORS.map(color => (
                  <ActionTooltip key={color} label={t(`color.${color}`)}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={task.color === color}
                      className="dsh-task-color-swatch"
                      data-color={color}
                      data-active={task.color === color}
                      aria-label={t(`color.${color}`)}
                      onClick={() => {
                        setPaletteOpen(false)
                        if (color !== task.color) onPatch(task, { color })
                      }}
                    />
                  </ActionTooltip>
                ))}
              </div>
            )
          : null}
        {editingDue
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
            )}
        {renderActions()}
      </div>
          )
        : null}
    </article>
  )
}
