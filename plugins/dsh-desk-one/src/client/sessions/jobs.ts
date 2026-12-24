import type { IJobs, JobView } from '@deepseek-ai/dsh-api-job-controller/client'

export type JobRowInfo = Pick<
  JobView,
  'id' | 'kind' | 'label' | 'description' | 'status' | 'progress' | 'detail' | 'owner' | 'startedAt' | 'finishedAt' | 'exitCode'
>

export interface JobsLinkApi {
  readonly enabled: boolean
  subscribe(listener: () => void): () => void
  rowsFor(sessionIds: readonly string[]): Readonly<Record<string, readonly JobRowInfo[]>>
  watch(sessionId: string): () => void
}

export type JobsServiceLike = Pick<IJobs, 'state' | 'watchRows'>

export interface JobsLinkBridge {
  readonly api: JobsLinkApi
  attach(service: JobsServiceLike): () => void
}

export function jobDisplayName(row: Pick<JobRowInfo, 'id' | 'label' | 'description'>): string {
  const description = row.description?.trim() ?? ''
  if (description !== '') return description
  const label = row.label.trim()
  return label === '' ? String(row.id) : label
}

export function jobElapsedMs(
  row: Pick<JobRowInfo, 'status' | 'startedAt' | 'finishedAt'>,
  now: number = Date.now(),
): number | undefined {
  const start = row.startedAt
  if (!Number.isFinite(start) || start < 0) return undefined
  let end: number
  if (row.finishedAt !== undefined) {
    if (!Number.isFinite(row.finishedAt) || row.finishedAt < start) return undefined
    end = row.finishedAt
  } else if (row.status === 'running' || row.status === 'stopping') {
    if (!Number.isFinite(now) || now < start) return undefined
    end = now
  } else {
    return undefined
  }
  return Math.max(0, end - start)
}

function toRow(job: JobView): JobRowInfo {
  return {
    id: job.id,
    kind: job.kind,
    label: job.label,
    status: job.status,
    startedAt: job.startedAt,
    ...job.description === undefined ? {} : { description: job.description },
    ...job.progress === undefined ? {} : { progress: job.progress },
    ...job.detail === undefined ? {} : { detail: job.detail },
    ...job.owner === undefined ? {} : { owner: job.owner },
    ...job.finishedAt === undefined ? {} : { finishedAt: job.finishedAt },
    ...job.exitCode === undefined ? {} : { exitCode: job.exitCode },
  }
}

export function createJobsLink(): JobsLinkBridge {
  let service: JobsServiceLike | null = null
  const listeners = new Set<() => void>()
  const emit = (): void => { for (const listener of listeners) listener() }

  const attach = (next: JobsServiceLike): (() => void) => {
    service = next
    const unsubscribe = next.state.subscribe(emit)
    emit()
    return () => {
      unsubscribe()
      if (service === next) service = null
      emit()
    }
  }

  const api: JobsLinkApi = {
    get enabled() { return service !== null },
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    rowsFor(sessionIds) {
      if (service === null) return {}
      const rows = service.state.getSnapshot().rows
      const out: Record<string, readonly JobRowInfo[]> = {}
      for (const id of sessionIds) {
        const list = rows[id]
        if (list === undefined || list.length === 0) continue
        out[id] = list.map(toRow)
      }
      return out
    },
    watch(sessionId) {
      return service === null ? () => {} : service.watchRows(sessionId as Parameters<IJobs['watchRows']>[0])
    },
  }

  return { api, attach }
}
