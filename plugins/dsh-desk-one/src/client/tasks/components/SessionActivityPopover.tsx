

import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, ReactElement, RefObject } from 'react'
import { formatDuration, formatTokenCount, relativeTimeOf } from '../../app/utils.js'
import type { DeskTranslator } from '../../app/types.js'
import type { SessionChipInfo } from '../../sessions/contract.js'
import { deskSessionPresentation, type DeskSessionStatusMap } from '../../sessions/status.js'
import { jobDisplayName, jobElapsedMs, type JobRowInfo, type JobsLinkApi } from '../../sessions/jobs.js'
import { sessionStatusText } from './TaskSessionChip.js'

const MAX_CHILDREN_PER_LEVEL = 8
const MAX_DEPTH = 3
const MAX_WATCHED_SESSIONS = 10

interface ActivityProps {
  readonly t: DeskTranslator
  readonly chip: SessionChipInfo
  readonly sessions: readonly SessionChipInfo[]
  readonly jobsLink: JobsLinkApi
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
          <button
            type="button"
            className="dsh-task-activity-node"
            data-state={deskSessionPresentation(node.chip, statuses?.get(node.chip.id)).state}
            disabled={node.chip.availability !== 'available'}
            onClick={() => onOpenSession(node.chip.id)}
          >
            <span className="dsh-task-activity-dot" aria-hidden="true" />
            <span className="dsh-task-activity-node-title">{node.chip.title}</span>
            <span className="dsh-task-activity-node-state">{sessionStatusText(t, node.chip, statuses?.get(node.chip.id))}</span>
          </button>
          {node.children.length === 0
            ? null
            : <ActivityNodeList t={t} nodes={node.children} onOpenSession={onOpenSession} statuses={statuses} />}
        </li>
      ))}
    </ul>
  )
}

export function SessionActivityPopover({
  t, chip, sessions, jobsLink, style, panelRef, onOpenSession, onClose, statuses,
}: ActivityProps): ReactElement {
  const children = useMemo(() => childMapOf(sessions), [sessions])
  const tree = useMemo(() => buildTree(chip, children), [chip, children])
  const watchedIds = useMemo(() => [chip.id, ...tree.flat.map(session => session.id)]
    .slice(0, MAX_WATCHED_SESSIONS), [chip.id, tree.flat])
  const watchedKey = watchedIds.join('\n')
  const [jobs, setJobs] = useState<Readonly<Record<string, readonly JobRowInfo[]>>>(() => jobsLink.rowsFor(watchedIds))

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

  const jobsRows = useMemo(() => Object.entries(jobs)
    .flatMap(([owner, rows]) => rows.map(row => ({ owner, row })))
    .sort((left, right) => Number(isLiveJob(right.row.status)) - Number(isLiveJob(left.row.status))), [jobs])
  const titleOf = useMemo(() => {
    const titles = new Map(sessions.map(session => [session.id, session.title]))
    return (id: string): string => titles.get(id) ?? id
  }, [sessions])

  const tokens = tokenTotalOf(chip)
  const updatedText = relativeText(t, chip.updatedAt)

  return (
    <div
      ref={panelRef}
      className="dsh-task-activity-pop"
      style={style}
      role="dialog"
      aria-label={t('task.activity.subagents')}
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
        : <ActivityNodeList t={t} nodes={tree.nodes} onOpenSession={onOpenSession} statuses={statuses} />}
      {tree.hidden === 0
        ? null
        : <div className="dsh-task-activity-more">{t('task.activity.more', { count: tree.hidden })}</div>}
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
                    <button
                      type="button"
                      className="dsh-task-activity-job"
                      data-status={row.status}
                      title={tooltip}
                      onClick={() => onOpenSession(owner)}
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
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
      {tree.nodes.length === 0 && jobsRows.length === 0
        ? <p className="dsh-task-activity-empty">{t('task.activity.empty')}</p>
        : null}
      <div className="dsh-task-activity-foot">
        <span>{t('task.activity.hint')}</span>
        <button type="button" className="dsh-task-activity-close" onClick={onClose} aria-label={t('task.activity.close')}>Esc</button>
      </div>
    </div>
  )
}
