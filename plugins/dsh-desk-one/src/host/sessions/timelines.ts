import type { Context } from '@deepseek-ai/cordis'
import { SessionId, type SessionHeader } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session'
import { PACKAGE_NAME } from '../../constants.js'
import type {
  SessionTimelinesResponse, TimelineTreeStatus, TimelineTreeSummary,
} from '../../contract.js'
import { DeskError } from '../http.js'
import { cachedSnapshotOf, seedColdProjections } from './projection.js'

const TASK_STATUSES = ['pending', 'active', 'paused', 'blocked', 'done', 'retired'] as const

type RawTaskStatus = (typeof TASK_STATUSES)[number]

interface RawTask {
  readonly id: string
  readonly parent: string | null
  readonly status: RawTaskStatus
  readonly done: readonly [number, number]
  readonly timeShare: number
  readonly updatedAt: number
}

interface RawTree {
  readonly id: string
  readonly title: string
  readonly tasks: readonly RawTask[]
  readonly updatedAt: number
}

interface Measure {
  readonly progress: number
  readonly status: TimelineTreeStatus
  readonly blocked: number
}

interface TimelineServiceLike {
  stateOf(session: unknown): unknown
}

interface SessionsLike {
  get(sessionId: SessionId): unknown
}

interface PersistenceLike {
  stat(sessionId: SessionId): Promise<{ readonly header: SessionHeader } | undefined>
}

function recordOf(value: unknown): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Readonly<Record<string, unknown>>
    : undefined
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined
}

function parseTask(raw: unknown): RawTask | undefined {
  const task = recordOf(raw)
  if (task === undefined) return undefined
  const id = nonEmptyString(task.id)
  const parent = task.parent === null ? null : nonEmptyString(task.parent)
  const status = TASK_STATUSES.includes(task.status as RawTaskStatus) ? task.status as RawTaskStatus : undefined
  const done = Array.isArray(task.done) && task.done.length === 2
    ? [finiteNumber(task.done[0]), finiteNumber(task.done[1])] as const
    : undefined
  const timeShare = finiteNumber(task.timeShare)
  const updatedAt = finiteNumber(task.updatedAt)
  if (id === undefined || parent === undefined || status === undefined
    || done === undefined || done[0] === undefined || done[1] === undefined
    || done[0] < 0 || done[1] <= 0 || timeShare === undefined || timeShare <= 0
    || updatedAt === undefined) return undefined
  return { id, parent, status, done: [done[0], done[1]], timeShare, updatedAt }
}

function parseTree(raw: unknown): RawTree | undefined {
  const tree = recordOf(raw)
  if (tree === undefined) return undefined
  const id = nonEmptyString(tree.id)
  const title = nonEmptyString(tree.title)
  const createdAt = finiteNumber(tree.createdAt)
  if (id === undefined || title === undefined || createdAt === undefined || !Array.isArray(tree.tasks)) return undefined
  const lastTaskUpdate = tree.lastTaskUpdate === undefined ? undefined : finiteNumber(tree.lastTaskUpdate)
  if (tree.lastTaskUpdate !== undefined && lastTaskUpdate === undefined) return undefined
  const tasks: RawTask[] = []
  for (const item of tree.tasks) {
    const task = parseTask(item)
    if (task === undefined) return undefined
    tasks.push(task)
  }
  const updatedAt = tasks.reduce(
    (latest, task) => Math.max(latest, task.updatedAt),
    Math.max(createdAt, lastTaskUpdate ?? 0),
  )
  return { id, title, tasks, updatedAt }
}

function treeStatus(statuses: readonly TimelineTreeStatus[]): TimelineTreeStatus {
  if (statuses.every(status => status === 'done')) return 'done'
  if (statuses.includes('active')) return 'active'
  if (statuses.includes('blocked')) return 'blocked'
  if (statuses.includes('paused')) return 'paused'
  return 'pending'
}

function measureTree(tasks: readonly RawTask[]): Measure {
  const children = new Map<string | null, RawTask[]>()
  for (const task of tasks) {
    if (task.status === 'retired') continue
    const rows = children.get(task.parent)
    if (rows === undefined) children.set(task.parent, [task])
    else rows.push(task)
  }
  const visit = (id: string | null): Measure | undefined => {
    const rows = children.get(id)
    if (rows === undefined) return undefined
    const values = rows.map((task) => {
      const value = visit(task.id) ?? {
        progress: task.status === 'done' ? 1 : task.done[0] / task.done[1],
        status: task.status as TimelineTreeStatus,
        blocked: task.status === 'blocked' ? 1 : 0,
      }
      return { task, value }
    })
    const largest = Math.max(...rows.map(task => task.timeShare))
    const total = values.reduce((sum, { task }) => sum + task.timeShare / largest, 0)
    const status = treeStatus(values.map(({ value }) => value.status))
    const progress = status === 'done'
      ? 1
      : Math.min(0.9999, values.reduce(
        (sum, { task, value }) => sum + (task.timeShare / largest) * value.progress,
        0,
      ) / total)
    return {
      progress,
      status,
      blocked: values.reduce((sum, { value }) => sum + value.blocked, 0),
    }
  }
  return visit(null) ?? { progress: 0, status: 'pending', blocked: 0 }
}

export function summarizeTimelineView(raw: unknown): Pick<SessionTimelinesResponse, 'activeTreeId' | 'trees'> | undefined {
  const view = recordOf(raw)
  if (view === undefined || !Array.isArray(view.trees)) return undefined
  const activeTreeId = view.activeTreeId === null
    ? null
    : nonEmptyString(view.activeTreeId)
  if (activeTreeId === undefined) return undefined
  const trees: TimelineTreeSummary[] = []
  for (const item of view.trees) {
    const tree = parseTree(item)
    if (tree === undefined) return undefined
    trees.push({
      id: tree.id,
      title: tree.title,
      ...measureTree(tree.tasks),
      updatedAt: tree.updatedAt,
    })
  }
  trees.sort((left, right) => {
    if (left.id === activeTreeId && right.id !== activeTreeId) return -1
    if (right.id === activeTreeId && left.id !== activeTreeId) return 1
    return right.updatedAt - left.updatedAt || left.title.localeCompare(right.title) || left.id.localeCompare(right.id)
  })
  return { activeTreeId, trees }
}

function timelineService(ctx: Context): TimelineServiceLike | undefined {
  const service = ctx.get('timeline') as unknown
  if (typeof service !== 'object' || service === null) return undefined
  const candidate = service as { readonly stateOf?: unknown }
  return typeof candidate.stateOf === 'function' ? service as TimelineServiceLike : undefined
}

function viewFromState(state: unknown): unknown {
  const candidate = recordOf(state)
  return candidate?.view
}

function viewFromSnapshot(snapshot: unknown): unknown {
  const values = recordOf(recordOf(snapshot)?.values)
  return values?.timeline
}

async function coldTimelineView(ctx: Context, sessionId: SessionId): Promise<unknown> {
  const persistence = ctx.get('sessionPersistence') as unknown as PersistenceLike | undefined
  if (typeof persistence?.stat !== 'function') return undefined
  const stored = await persistence.stat(sessionId)
  if (stored === undefined) {
    throw new DeskError('UNKNOWN_SESSION', '会话不存在或已从持久化中移除', 404)
  }
  const cached = viewFromSnapshot(cachedSnapshotOf(ctx, stored.header, ['timeline']))
  if (cached !== undefined) return cached
  return viewFromSnapshot(await seedColdProjections(ctx, stored.header))
}

function unavailable(): SessionTimelinesResponse {
  return { status: 'unavailable', activeTreeId: null, trees: [] }
}

export async function readSessionTimelines(ctx: Context, rawSessionId: string): Promise<SessionTimelinesResponse> {
  const sessionId = SessionId(rawSessionId)
  const service = timelineService(ctx)
  if (service === undefined) return { status: 'disabled', activeTreeId: null, trees: [] }
  try {
    const sessions = ctx.get('sessions') as unknown as SessionsLike | undefined
    const live = sessions?.get(sessionId)
    const view = live === undefined
      ? await coldTimelineView(ctx, sessionId)
      : viewFromState(service.stateOf(live))
    const summary = summarizeTimelineView(view)
    return summary === undefined ? unavailable() : { status: 'ready', ...summary }
  } catch (error) {
    if (error instanceof DeskError) throw error
    ctx.logger.warn(`${PACKAGE_NAME}: 读取会话任务树失败（${sessionId}）：${error instanceof Error ? error.message : String(error)}`)
    return unavailable()
  }
}
