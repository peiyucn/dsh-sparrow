

import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, ReactElement, RefObject } from 'react'
import { formatDuration, formatTokenCount, relativeTimeOf } from '../../app/utils.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import type { TimelineLinkApi } from '../../sessions/timeline.js'
import { deskSessionPresentation, type DeskSessionStatusMap } from '../../sessions/status.js'
import { jobDisplayName, jobElapsedMs, type JobRowInfo, type JobsLinkApi } from '../../sessions/jobs.js'
import type { TimelineTreeStatus, TimelineTreeSummary } from '../../../contract.js'
import { sessionStatusText } from './TaskSessionChip.js'
import { hasTextSelection } from './taskCardUtils.js'

const MAX_CHILDREN_PER_LEVEL = 8
const MAX_DEPTH = 3
const MAX_WATCHED_SESSIONS = 10
const MAX_TIMELINE_TREES = 8

interface ActivityProps {
  readonly t: DeskTranslator
  readonly chip: SessionChipInfo
  readonly sessions: readonly SessionChipInfo[]
  readonly jobsLink: JobsLinkApi
  readonly timelineLink: TimelineLinkApi
  readonly style: CSSProperties
  readonly panelRef: RefObject<HTMLDivElement | null>
  readonly onOpenSession: (sessionId: string) => void
  readonly onClose: () => void
  readonly statuses?: DeskSessionStatusMap
}

interface ActivityNode {
  readonly chip: SessionChipInfo
  readonly children: readonly ActivityNode[]
}

type TimelineLoad =
  | { readonly phase: 'loading' }
  | { readonly phase: 'disabled' }
  | { readonly phase: 'error' }
  | {
    readonly phase: 'ready'
    readonly activeTreeId: string | null
    readonly trees: readonly TimelineTreeSummary[]
  }


function childMapOf(sessions: readonly SessionChipInfo[]): Map<string, SessionChipInfo[]> {
  const children = new Map<string, SessionChipInfo[]>()
  for (const session of sessions) {
    if (!session.subagent || session.parentId === undefined) continue
    const list = children.get(session.parentId) ?? []
    list.push(session)
    children.set(session.parentId, list)
  }
  for (const list of children.values()) {
    list.sort((left, right) => Number(right.running) - Number(left.running) || right.updatedAt - left.updatedAt)
  }
  return children
}

function buildTree(root: SessionChipInfo, children: Map<string, SessionChipInfo[]>): {
  readonly nodes: readonly ActivityNode[]
  readonly flat: readonly SessionChipInfo[]
  readonly hidden: number
} {
  const flat: SessionChipInfo[] = []
  let hidden = 0
  const walk = (parentId: string, depth: number): ActivityNode[] => {
    const all = children.get(parentId) ?? []
    const visible = all.slice(0, MAX_CHILDREN_PER_LEVEL)
    hidden += all.length - visible.length
    return visible.map((chip) => {
      flat.push(chip)
      const nested = depth + 1 >= MAX_DEPTH ? [] : walk(chip.id, depth + 1)
      return { chip, children: nested }
    })
  }
  return { nodes: walk(root.id, 0), flat, hidden }
}


function jobStateText(t: DeskTranslator, status: string): string {
  switch (status) {
    case 'running': return t('task.activity.job.running')
    case 'stopping': return t('task.activity.job.stopping')
    case 'completed': return t('task.activity.job.completed')
    case 'killed': return t('task.activity.job.killed')
    case 'failed': return t('task.activity.job.failed')
    default: return status
  }
}

function isLiveJob(status: string): boolean {
  return status === 'running' || status === 'stopping'
}


function relativeText(t: DeskTranslator, at: number): string | undefined {
  const age = relativeTimeOf(at)
  switch (age.unit) {
    case 'never': return undefined
    case 'now': return t('task.session.preview.justNow')
    case 'minutes': return t('task.session.preview.minutesAgo', { count: age.count })
    case 'hours': return t('task.session.preview.hoursAgo', { count: age.count })
    case 'days': return t('task.session.preview.daysAgo', { count: age.count })
  }
}


function tokenTotalOf(chip: SessionChipInfo): number | undefined {
  const values = [chip.inputTokens, chip.outputTokens, chip.cacheReadTokens, chip.cacheWriteTokens]
    .filter((value): value is number => typeof value === 'number')
  return values.length === 0 ? undefined : values.reduce((sum, value) => sum + value, 0)
}

function timelineStatusText(t: DeskTranslator, status: TimelineTreeStatus): string {
  switch (status) {
    case 'pending': return t('task.activity.timeline.status.pending')
    case 'active': return t('task.activity.timeline.status.active')
    case 'paused': return t('task.activity.timeline.status.paused')
    case 'blocked': return t('task.activity.timeline.status.blocked')
    case 'done': return t('task.activity.timeline.status.done')
  }
}

function timelinePercent(tree: TimelineTreeSummary): number {
  if (tree.status === 'done') return 100
  return Math.max(0, Math.min(99, Math.round(tree.progress * 100)))
}


function ActivityNodeList({ t, nodes, onOpenSession, statuses }: {
  readonly t: DeskTranslator
  readonly nodes: readonly ActivityNode[]
  readonly onOpenSession: (sessionId: string) => void
  readonly statuses?: DeskSessionStatusMap
}): ReactElement {
  return (
    <ul className="dsh-task-activity-tree">
      {nodes.map(node => (
        <li key={node.chip.id}>
          <div
            className="dsh-task-activity-node"
            data-state={deskSessionPresentation(node.chip, statuses?.get(node.chip.id)).state}
            role="button"
            tabIndex={node.chip.availability === 'available' ? 0 : -1}
            aria-disabled={node.chip.availability === 'available' ? undefined : 'true'}
            onClick={() => {
              if (node.chip.availability === 'available') onOpenSession(node.chip.id)
            }}
            onKeyDown={(event) => {
              if (node.chip.availability !== 'available') return
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              onOpenSession(node.chip.id)
            }}
          >
            <span className="dsh-task-activity-dot" aria-hidden="true" />
            <span className="dsh-task-activity-node-title">{node.chip.title}</span>
            <span className="dsh-task-activity-node-state">{sessionStatusText(t, node.chip, statuses?.get(node.chip.id))}</span>
          </div>
          {node.children.length === 0
            ? null
            : <ActivityNodeList t={t} nodes={node.children} onOpenSession={onOpenSession} statuses={statuses} />}
        </li>
      ))}
    </ul>
  )
}

export function SessionActivityPopover({
  t, chip, sessions, jobsLink, timelineLink, style, panelRef, onOpenSession, onClose, statuses,
}: ActivityProps): ReactElement {
  const children = useMemo(() => childMapOf(sessions), [sessions])
  const tree = useMemo(() => buildTree(chip, children), [chip, children])
  const watchedIds = useMemo(() => [chip.id, ...tree.flat.map(session => session.id)]
    .slice(0, MAX_WATCHED_SESSIONS), [chip.id, tree.flat])
  const watchedKey = watchedIds.join('\n')
  const [jobs, setJobs] = useState<Readonly<Record<string, readonly JobRowInfo[]>>>(() => jobsLink.rowsFor(watchedIds))
  const [timelineLoad, setTimelineLoad] = useState<TimelineLoad>({ phase: 'loading' })
  const [timelineAttempt, setTimelineAttempt] = useState(0)
  const [openingTreeId, setOpeningTreeId] = useState<string | null>(null)
  const [timelineOpenFailed, setTimelineOpenFailed] = useState(false)

  useEffect(() => {
    const ids = watchedKey === '' ? [] : watchedKey.split('\n')
    const read = (): void => { setJobs(jobsLink.rowsFor(ids)) }
    read()
    const unsubscribe = jobsLink.subscribe(read)
    const stops = jobsLink.enabled ? ids.map(id => jobsLink.watch(id)) : []
    return () => {
      unsubscribe()
      for (const stop of stops) stop()
    }
  }, [jobsLink, watchedKey])

  useEffect(() => {
    let active = true
    setTimelineLoad({ phase: 'loading' })
    setOpeningTreeId(null)
    setTimelineOpenFailed(false)
    void timelineLink.load(chip.id).then((response) => {
      if (!active) return
      if (response?.status === 'disabled') {
        setTimelineLoad({ phase: 'disabled' })
      } else if (response?.status === 'ready' && Array.isArray(response.trees)) {
        setTimelineLoad({
          phase: 'ready',
          activeTreeId: typeof response.activeTreeId === 'string' ? response.activeTreeId : null,
          trees: response.trees,
        })
      } else {
        setTimelineLoad({ phase: 'error' })
      }
    }, () => {
      if (active) setTimelineLoad({ phase: 'error' })
    })
    return () => { active = false }
  }, [chip.id, timelineAttempt, timelineLink])

  const jobsRows = useMemo(() => Object.entries(jobs)
    .flatMap(([owner, rows]) => rows.map(row => ({ owner, row })))
    .sort((left, right) => Number(isLiveJob(right.row.status)) - Number(isLiveJob(left.row.status))), [jobs])
  const titleOf = useMemo(() => {
    const titles = new Map(sessions.map(session => [session.id, session.title]))
    return (id: string): string => titles.get(id) ?? id
  }, [sessions])

  const tokens = tokenTotalOf(chip)
  const updatedText = relativeText(t, chip.updatedAt)
  const timelineTrees = timelineLoad.phase === 'ready' ? timelineLoad.trees.slice(0, MAX_TIMELINE_TREES) : []
  const timelineHidden = timelineLoad.phase === 'ready' ? timelineLoad.trees.length - timelineTrees.length : 0
  const activeTreeId = timelineLoad.phase === 'ready' ? timelineLoad.activeTreeId : null
  const canOpenTimeline = chip.availability === 'available'

  const openTimeline = (tree: TimelineTreeSummary): void => {
    if (!canOpenTimeline || openingTreeId !== null || hasTextSelection()) return
    setOpeningTreeId(tree.id)
    setTimelineOpenFailed(false)
    void timelineLink.open(chip.id).then((opened) => {
      setOpeningTreeId(null)
      if (opened) onClose()
      else setTimelineOpenFailed(true)
    }, () => {
      setOpeningTreeId(null)
      setTimelineOpenFailed(true)
    })
  }

  const openSession = (sessionId: string): void => {
    if (hasTextSelection()) return
    onOpenSession(sessionId)
  }

  return (
    <div
      ref={panelRef}
      className="dsh-task-activity-pop"
      style={style}
      role="dialog"
      aria-label={t('task.activity.title')}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div className="dsh-task-activity-head">
        <span
          className="dsh-task-activity-dot"
          data-state={deskSessionPresentation(chip, statuses?.get(chip.id)).state}
          aria-hidden="true"
        />
        <span className="dsh-task-activity-title" title={chip.title}>{chip.title}</span>
        <button
          type="button"
          className="dsh-task-activity-open"
          disabled={chip.availability !== 'available'}
          onClick={() => onOpenSession(chip.id)}
        >
          {t('task.activity.open')}
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 11l6-6M6 5h5v5" />
          </svg>
        </button>
      </div>
      <div className="dsh-task-activity-stats">
        {tokens === undefined ? null : <span>{formatTokenCount(tokens)} tok</span>}
        {chip.turns === undefined ? null : <span>{t('task.session.preview.turns')} {chip.turns}</span>}
        {chip.steps === undefined ? null : <span>{t('task.session.preview.steps')} {chip.steps}</span>}
        {chip.llmMs === undefined ? null : <span>{formatDuration(chip.llmMs)}</span>}
        {updatedText === undefined ? null : <span>{updatedText}</span>}
      </div>
      <div className="dsh-task-activity-section">
        <span>{t('task.activity.subagents')}</span>
        <span className="dsh-task-activity-count">{tree.flat.length}</span>
      </div>
      {tree.nodes.length === 0
        ? null
        : <ActivityNodeList t={t} nodes={tree.nodes} onOpenSession={openSession} statuses={statuses} />}
      {tree.hidden === 0
        ? null
        : <div className="dsh-task-activity-more">{t('task.activity.more', { count: tree.hidden })}</div>}
      {timelineLoad.phase === 'disabled'
        ? null
        : (
            <>
              <div className="dsh-task-activity-section">
                <span>{t('task.activity.timeline')}</span>
                {timelineLoad.phase === 'ready'
                  ? <span className="dsh-task-activity-count">{timelineLoad.trees.length}</span>
                  : null}
              </div>
              {timelineLoad.phase === 'loading'
                ? <p className="dsh-task-activity-timeline-state" role="status">{t('task.activity.timeline.loading')}</p>
                : null}
              {timelineLoad.phase === 'error'
                ? (
                    <div className="dsh-task-activity-timeline-state" role="status">
                      <span>{t('task.activity.timeline.unavailable')}</span>
                      <button
                        type="button"
                        className="dsh-task-activity-timeline-retry"
                        onClick={() => setTimelineAttempt(value => value + 1)}
                      >
                        {t('task.activity.timeline.retry')}
                      </button>
                    </div>
                  )
                : null}
              {timelineTrees.length === 0
                ? null
                : (
                    <ul className="dsh-task-activity-timelines">
                      {timelineTrees.map((item) => {
                        const percent = timelinePercent(item)
                        const statusText = timelineStatusText(t, item.status)
                        const blocked = item.blocked > 0
                          ? t('task.activity.timeline.blocked', { count: item.blocked })
                          : undefined
                        const current = item.id === activeTreeId
                        const opening = openingTreeId === item.id
                        const disabled = !canOpenTimeline || openingTreeId !== null
                        const label = [
                          t('task.activity.timeline.open'),
                          item.title,
                          `${percent}%`,
                          statusText,
                          blocked,
                        ].filter((part): part is string => part !== undefined).join(' · ')
                        return (
                          <li key={item.id}>
                            <div
                              className="dsh-task-activity-timeline"
                              data-status={item.status}
                              data-current={current ? 'true' : undefined}
                              data-opening={opening ? 'true' : undefined}
                              role="button"
                              tabIndex={disabled ? -1 : 0}
                              aria-disabled={disabled ? 'true' : undefined}
                              aria-label={label}
                              aria-busy={opening}
                              title={canOpenTimeline ? label : t('task.activity.timeline.sessionUnavailable')}
                              onClick={() => {
                                if (!disabled) openTimeline(item)
                              }}
                              onKeyDown={(event) => {
                                if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return
                                event.preventDefault()
                                openTimeline(item)
                              }}
                            >
                              <span className="dsh-task-activity-timeline-head">
                                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M3 4.5h10M3 8h6.5M3 11.5h4" />
                                </svg>
                                <span className="dsh-task-activity-timeline-title">{item.title}</span>
                                {current
                                  ? <span className="dsh-task-activity-timeline-current">{t('task.activity.timeline.current')}</span>
                                  : null}
                                <span className="dsh-task-activity-timeline-percent">{percent}%</span>
                              </span>
                              <span className="dsh-task-activity-timeline-track" aria-hidden="true">
                                <span
                                  className="dsh-task-activity-timeline-fill"
                                  style={{ width: `${percent}%` }}
                                />
                              </span>
                              <span className="dsh-task-activity-timeline-meta">
                                <span className="dsh-task-activity-timeline-status">
                                  <span className="dsh-task-activity-timeline-status-dot" aria-hidden="true" />
                                  {statusText}
                                </span>
                                {blocked === undefined
                                  ? null
                                  : <span className="dsh-task-activity-timeline-blocked">{blocked}</span>}
                                <svg className="dsh-task-activity-timeline-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M5 11l6-6M6 5h5v5" />
                                </svg>
                              </span>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
              {timelineHidden > 0
                ? <div className="dsh-task-activity-more">{t('task.activity.timeline.more', { count: timelineHidden })}</div>
                : null}
              {!canOpenTimeline && timelineTrees.length > 0
                ? <p className="dsh-task-activity-timeline-note">{t('task.activity.timeline.sessionUnavailable')}</p>
                : null}
              {openingTreeId !== null
                ? <p className="dsh-task-activity-timeline-state" role="status">{t('task.activity.timeline.opening')}</p>
                : null}
              {timelineOpenFailed
                ? <p className="dsh-task-activity-timeline-failed" role="alert">{t('task.activity.timeline.openFailed')}</p>
                : null}
            </>
          )}
      <div className="dsh-task-activity-section">
        <span>{t('task.activity.jobs')}</span>
        <span className="dsh-task-activity-count">{jobsRows.length}</span>
      </div>
      {jobsRows.length === 0
        ? null
        : (
            <ul className="dsh-task-activity-jobs">
              {jobsRows.map(({ owner, row }) => {
                const label = row.label.trim() === '' ? String(row.id) : row.label
                const name = jobDisplayName(row)
                const kind = row.kind.trim()
                const detail = row.detail?.trim() ?? ''
                const elapsed = jobElapsedMs(row)
                const duration = elapsed === undefined ? undefined : formatDuration(elapsed)
                const state = [
                  jobStateText(t, row.status),
                  duration === undefined
                    ? undefined
                    : isLiveJob(row.status)
                      ? t('task.activity.job.elapsed', { duration })
                      : t('task.activity.job.duration', { duration }),
                  row.exitCode === undefined ? undefined : t('task.activity.job.exit', { code: row.exitCode }),
                ].filter((part): part is string => part !== undefined).join(' · ')
                const tooltip = [
                  name,
                  name !== label ? label : undefined,
                  detail === '' ? undefined : detail,
                ].filter((part): part is string => part !== undefined).join('\n')
                return (
                  <li key={`${owner}:${row.id}`}>
                    <div
                      className="dsh-task-activity-job"
                      data-status={row.status}
                      role="button"
                      tabIndex={0}
                      title={tooltip}
                      onClick={() => openSession(owner)}
                      onKeyDown={(event) => {
                        if (event.key !== 'Enter' && event.key !== ' ') return
                        event.preventDefault()
                        openSession(owner)
                      }}
                    >
                      <span className="dsh-task-activity-job-dot" aria-hidden="true" />
                      <span className="dsh-task-activity-job-body">
                        <span className="dsh-task-activity-job-main">
                          {kind === '' ? null : <span className="dsh-task-activity-job-kind">{kind}</span>}
                          <span className="dsh-task-activity-job-label">{name}</span>
                          {owner === chip.id ? null : <span className="dsh-task-activity-job-owner">{titleOf(owner)}</span>}
                        </span>
                        <span className="dsh-task-activity-job-meta">
                          {row.progress === undefined || row.progress === ''
                            ? null
                            : <span className="dsh-task-activity-job-progress">{row.progress}</span>}
                          {detail === '' ? null : <span className="dsh-task-activity-job-detail">{detail}</span>}
                          <span className="dsh-task-activity-job-state">{state}</span>
                        </span>
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
      {tree.nodes.length === 0 && jobsRows.length === 0
        && (timelineLoad.phase === 'disabled' || (timelineLoad.phase === 'ready' && timelineLoad.trees.length === 0))
        ? (
            <p className="dsh-task-activity-empty">
              {timelineLoad.phase === 'ready'
                ? t('task.activity.emptyWithTimelines')
                : t('task.activity.empty')}
            </p>
          )
        : null}
      <div className="dsh-task-activity-foot">
        <span>{t('task.activity.hint')}</span>
        <button type="button" className="dsh-task-activity-close" onClick={onClose} aria-label={t('task.activity.close')}>Esc</button>
      </div>
    </div>
  )
}
