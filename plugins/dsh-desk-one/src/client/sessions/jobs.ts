

export interface JobRowInfo {
  readonly id: string
  readonly label: string
  readonly status: string
  readonly progress?: string
  readonly detail?: string
  readonly owner?: string
}


export interface JobsLinkApi {
  readonly enabled: boolean
  subscribe(listener: () => void): () => void
  rowsFor(sessionIds: readonly string[]): Readonly<Record<string, readonly JobRowInfo[]>>
  watch(sessionId: string): () => void
}


interface JobViewLike {
  readonly id: string
  readonly label: string
  readonly status: string
  readonly progress?: string
  readonly detail?: string
  readonly owner?: string
}


interface JobsSourceLike {
  getSnapshot(): { readonly rows: Readonly<Record<string, readonly JobViewLike[]>> }
  subscribe(listener: () => void): () => void
}


export interface JobsServiceLike {
  readonly state: JobsSourceLike
  watchRows(sessionId: string): () => void
}


interface JobsLinkBridge {
  readonly api: JobsLinkApi
  attach(service: JobsServiceLike): () => void
}


function toRow(job: JobViewLike): JobRowInfo {
  return {
    id: job.id,
    label: job.label,
    status: job.status,
    ...job.progress === undefined ? {} : { progress: job.progress },
    ...job.detail === undefined ? {} : { detail: job.detail },
    ...job.owner === undefined ? {} : { owner: job.owner },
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
      service = null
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
      return service === null ? () => {} : service.watchRows(sessionId)
    },
  }

  return { api, attach }
}
