import { useCallback, useEffect, useRef, useState } from 'react'
import type { DeskEvent, ScheduleEventListResponse, ScheduleStateResponse } from '../../contract.js'
import { createLoadTickets } from '../app/utils.js'
import type { ScheduleApi } from './api.js'

interface ScheduleWindow {
  readonly from: Date
  readonly to: Date
}

interface ScheduleFeedOptions {
  readonly api: ScheduleApi
  readonly range: ScheduleWindow
  readonly upcoming: ScheduleWindow
}

export interface ScheduleFeed {
  readonly state: ScheduleStateResponse | null
  readonly setState: (next: ScheduleStateResponse) => void
  readonly events: readonly DeskEvent[]
  readonly upcomingEvents: readonly DeskEvent[]
  readonly loading: boolean
  readonly error: string | null
  readonly setError: (message: string | null) => void
  readonly syncing: boolean
  readonly load: () => Promise<boolean>
  readonly runSync: () => Promise<void>
}

export function useScheduleFeed({ api, range, upcoming }: ScheduleFeedOptions): ScheduleFeed {
  const [state, setState] = useState<ScheduleStateResponse | null>(null)
  const [events, setEvents] = useState<readonly DeskEvent[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<readonly DeskEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const syncingRef = useRef(false)
  const loadedOnce = useRef(false)
  const loadTickets = useRef(createLoadTickets())

  const load = useCallback(async (): Promise<boolean> => {
    const ticket = loadTickets.current.take()
    let nextState: ScheduleStateResponse
    let payload: ScheduleEventListResponse
    let upcomingPayload: ScheduleEventListResponse
    try {
      [nextState, payload, upcomingPayload] = await Promise.all([
        api.loadState(),
        api.loadEvents(range.from.toISOString(), range.to.toISOString()),
        api.loadEvents(upcoming.from.toISOString(), upcoming.to.toISOString()),
      ])
    } catch (reason) {
      if (!loadTickets.current.isLatest(ticket)) return false
      throw reason
    }
    if (!loadTickets.current.isLatest(ticket)) return false
    setState(nextState)
    setEvents(payload.events)
    setUpcomingEvents(upcomingPayload.events)
    return true
  }, [api, range.from, range.to, upcoming.from, upcoming.to])

  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    let cancelled = false

    if (!loadedOnce.current) setLoading(true)
    load()
      .then((applied) => { if (!cancelled && applied) setError(null) })
      .catch((reason: unknown) => { if (!cancelled) setError(reason instanceof Error ? reason.message : String(reason)) })
      .finally(() => {
        if (cancelled) return
        loadedOnce.current = true
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [load])

  const runSync = useCallback(async (): Promise<void> => {
    if (syncingRef.current) return
    syncingRef.current = true
    setSyncing(true)
    setError(null)
    try {
      await api.sync()
      await loadRef.current()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      syncingRef.current = false
      setSyncing(false)
    }
  }, [api])

  return { state, setState, events, upcomingEvents, loading, error, setError, syncing, load, runSync }
}
