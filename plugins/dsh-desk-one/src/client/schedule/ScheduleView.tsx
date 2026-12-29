

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import {
  SCHEDULE_COLORS, SCHEDULE_LIST_DAYS,
  SCHEDULE_UPCOMING_DEFAULT_DAYS, SCHEDULE_UPCOMING_MAX_DAYS,
} from '../../constants.js'
import type { DeskCalendar, DeskEvent } from '../../contract.js'
import type { DeskTranslator } from '../app/types.js'
import type { ScheduleApi } from './api.js'
import { addDays, coversDayKey, dayKey, listRange, monthRange, startOfLocalDay, weekRange, type ScheduleViewName } from './utils.js'
import { createKeyGuard } from '../app/utils.js'
import { ListBoard, MonthBoard, WeekBoard } from './boards.js'
import { EventCard } from './event-card.js'
import { StartPanel, TodayPanel, UpcomingPanel, type TodayContext, type UpcomingRange } from './panels.js'
import type { ClickPoint } from './shared.js'
import { SourcesPage } from './sources/index.js'
import { ScheduleToolbar } from './toolbar.js'
import { persistHiddenCalendarIds, persistScheduleView, readHiddenCalendarIds, readScheduleView } from './storage.js'
import { useScheduleFeed } from './useScheduleFeed.js'
import { scheduleNeedsSync, startScheduleRefresh } from './refresh.js'

type SchedulePage = 'calendar' | 'sources'

export interface ScheduleHeaderActions {
  openSources: () => void

  onSourcesPage: boolean
  backToCalendar: () => void
}

export function ScheduleView({ t, api, headerActionsRef, todayContext, onPageChange, onHealthChange }: {
  readonly t: DeskTranslator
  readonly api: ScheduleApi
  readonly headerActionsRef?: { current: ScheduleHeaderActions | null }
  readonly todayContext: TodayContext

  readonly onPageChange?: (onSourcesPage: boolean) => void

  readonly onHealthChange?: (issues: number) => void
}): ReactElement {
  const today = useMemo(() => startOfLocalDay(new Date()), [])
  const [page, setPage] = useState<SchedulePage>('calendar')
  const [view, setView] = useState<ScheduleViewName>(readScheduleView)
  const [cursor, setCursor] = useState<Date>(today)
  const [hidden, setHidden] = useState<Set<string>>(readHiddenCalendarIds)
  const [selected, setSelected] = useState<{ event: DeskEvent; point?: ClickPoint } | null>(null)
  const [listStart, setListStart] = useState<Date>(today)
  const [listDays, setListDays] = useState(SCHEDULE_LIST_DAYS)
  const [upcomingDays, setUpcomingDays] = useState(SCHEDULE_UPCOMING_DEFAULT_DAYS)
  const autoSyncTried = useRef(false)

  const calendarWrites = useRef(createKeyGuard())

  const range = useMemo(() => {
    if (view === 'month') return monthRange(cursor)
    if (view === 'week') return weekRange(cursor)
    return listRange(listStart, listDays)
  }, [cursor, listDays, listStart, today, view])

  const upcoming = useMemo(
    () => listRange(today, SCHEDULE_UPCOMING_MAX_DAYS + 1),
    [today],
  )

  const { state, setState, events, upcomingEvents, loading, error, setError, syncing, load, runSync } = useScheduleFeed({
    api,
    range,
    upcoming,
  })
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => { onPageChange?.(page === 'sources') }, [page, onPageChange])


  useEffect(() => {
    if (headerActionsRef === undefined) return
    headerActionsRef.current = {
      openSources: () => { setSelected(null); setPage('sources') },
      onSourcesPage: page === 'sources',
      backToCalendar: () => { setPage('calendar') },
    }
    return () => { headerActionsRef.current = null }
  }, [headerActionsRef, page])


  const syncIfStale = useCallback((): void => {
    const current = stateRef.current
    if (current === null || !scheduleNeedsSync(current.sources)) return
    void runSync()
  }, [runSync])

  useEffect(() => {
    if (state === null || autoSyncTried.current) return
    autoSyncTried.current = true
    syncIfStale()
  }, [state, syncIfStale])

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    return startScheduleRefresh(
      () => { void runSync() },
      syncIfStale,
      {
        isVisible: () => document.visibilityState === 'visible',
        setInterval: (callback, ms) => window.setInterval(callback, ms),
        clearInterval: (handle) => { window.clearInterval(handle) },
        addVisibilityListener: (listener) => { document.addEventListener('visibilitychange', listener) },
        removeVisibilityListener: (listener) => { document.removeEventListener('visibilitychange', listener) },
        addFocusListener: (listener) => { window.addEventListener('focus', listener) },
        removeFocusListener: (listener) => { window.removeEventListener('focus', listener) },
        addOnlineListener: (listener) => { window.addEventListener('online', listener) },
        removeOnlineListener: (listener) => { window.removeEventListener('online', listener) },
      },
    )
  }, [runSync, syncIfStale])

  const chooseView = useCallback((next: ScheduleViewName): void => {
    setView(next)
    persistScheduleView(next)
  }, [])

  const persistHidden = useCallback((next: Set<string>): void => {
    persistHiddenCalendarIds(next)
  }, [])

  const toggleHidden = useCallback((calendar: DeskCalendar): void => {
    setHidden(previous => {
      const next = new Set(previous)
      if (next.has(calendar.id)) next.delete(calendar.id)
      else next.add(calendar.id)
      persistHidden(next)
      return next
    })
  }, [persistHidden])


  const cycleColor = useCallback(async (calendar: DeskCalendar): Promise<void> => {
    await calendarWrites.current.run(calendar.id, async () => {
      const index = (SCHEDULE_COLORS as readonly string[]).indexOf(calendar.color)
      const next = SCHEDULE_COLORS[(index + 1) % SCHEDULE_COLORS.length] ?? SCHEDULE_COLORS[0]
      try {
        setState(await api.updateCalendar({ id: calendar.id, expectedRevision: calendar.revision, patch: { color: next } }))
        setError(null)
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : String(reason))
      }
    })
  }, [api])

  const setCalendarEnabled = useCallback(async (calendar: DeskCalendar, enabled: boolean): Promise<void> => {
    await calendarWrites.current.run(calendar.id, async () => {
      try {
        setState(await api.updateCalendar({ id: calendar.id, expectedRevision: calendar.revision, patch: { enabled } }))
        setError(null)
        if (enabled) await api.sync()
        await load()
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : String(reason))
      }
    })
  }, [api, load])

  const openEvent = (event: DeskEvent, point?: ClickPoint): void => {
    setSelected(point === undefined ? { event } : { event, point })
  }


  const openDay = (date: Date): void => {
    setListStart(startOfLocalDay(date))
    chooseView('list')
    setCursor(date)
  }

  const visibleEvents = useMemo(
    () => events.filter(event => !hidden.has(event.calendarNodeId)),
    [events, hidden],
  )
  const upcomingRange: UpcomingRange = useMemo(() => ({
    days: upcomingDays,
    from: addDays(today, 1),
    to: addDays(today, 1 + upcomingDays),
  }), [today, upcomingDays])
  const visibleUpcoming = useMemo(
    () => upcomingEvents.filter(event => !hidden.has(event.calendarNodeId)),
    [upcomingEvents, hidden],
  )
  const calendars = state?.calendars ?? []
  const sources = state?.sources ?? []
  const counts = state?.counts ?? {}
  const staleSources = sources.filter(source => source.syncState === 'error')
  const failedCalendars = calendars.filter(calendar => calendar.lastError !== undefined)
  const issues = staleSources.length + failedCalendars.length + (error === null || staleSources.length > 0 || failedCalendars.length > 0 ? 0 : 1)
  useEffect(() => {
    onHealthChange?.(issues)
  }, [issues, onHealthChange])
  const lastSyncedAt = useMemo(() => {
    const times = sources
      .map(source => source.lastSyncedAt)
      .filter((value): value is string => value !== undefined && Number.isFinite(Date.parse(value)))
      .sort()
    return times[times.length - 1]
  }, [sources])

  if (page === 'sources') {
    return (
      <SourcesPage
        t={t}
        api={api}
        sources={sources}
        calendars={calendars}
        counts={counts}
        hidden={hidden}
        onToggle={toggleHidden}
        onColor={cycleColor}
        onSetEnabled={setCalendarEnabled}
        onChanged={async () => { await load() }}
        onSync={() => { void runSync() }}
        syncing={syncing}
        syncError={error}
      />
    )
  }

  const step = (direction: -1 | 1): void => {
    if (view === 'month') setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1))
    else if (view === 'week') setCursor(addDays(cursor, direction * 7))
    else {
      const next = addDays(listStart, direction)
      setListStart(next)
      setCursor(next)
    }
  }

  const chooseViewFromTab = (next: ScheduleViewName): void => {
    if (next === 'list' && view !== 'list') setListStart(today)
    chooseView(next)
  }

  return (
    <div className="dsh-desk-schedule">
      <ScheduleToolbar
        t={t}
        view={view}
        cursor={view === 'list' ? listStart : cursor}
        syncing={syncing}
        {...(lastSyncedAt === undefined ? {} : { lastSyncedAt })}
        onView={chooseViewFromTab}
        onStep={step}
        onToday={() => { setCursor(today); setListStart(today) }}
      />
      {state === null ? (
        <p className="dsh-desk-schedule-hint">{loading ? t('state.loading') : t('schedule.sourcesEmpty')}</p>
      ) : sources.length === 0 ? (
        <div className="dsh-desk-schedule-empty">
          <p>{t('schedule.sourcesEmpty')}</p>
          <button type="button" className="dsh-desk-btn dsh-desk-btn-primary" onClick={() => { setPage('sources') }}>
            {t('schedule.addConnection')}
          </button>
        </div>
      ) : (
        <>
          <div className="dsh-desk-schedule-top">
            <StartPanel t={t} context={todayContext} />
            <TodayPanel
              t={t}
              today={today}
              events={visibleUpcoming.filter(event => coversDayKey(event, dayKey(today)))}
              calendars={calendars}
              context={todayContext}
              onOpenEvent={openEvent}
              onOpenSchedule={() => { setListStart(today); chooseView('list'); setCursor(today) }}
            />
            <UpcomingPanel
              t={t}
              today={today}
              events={visibleUpcoming}
              calendars={calendars}
              range={upcomingRange}
              onRangeChange={setUpcomingDays}
              onOpen={openEvent}
            />
          </div>
          <section className="dsh-desk-schedule-main">
            {view === 'month' ? (
              <MonthBoard
                t={t}
                cursor={cursor}
                today={today}
                events={visibleEvents}
                calendars={calendars}
                onOpen={openEvent}
                onOpenDay={openDay}
                onStep={step}
              />
            ) : view === 'week' ? (
              <WeekBoard t={t} from={range.from} today={today} events={visibleEvents} calendars={calendars} onOpen={openEvent} />
            ) : (
              <ListBoard
                t={t}
                today={today}
                from={listStart}
                events={visibleEvents}
                calendars={calendars}
                days={listDays}
                onOpen={openEvent}
                onLoadMore={() => { setListDays(days => days + SCHEDULE_LIST_DAYS) }}
              />
            )}
          </section>
        </>
      )}
      {selected === null ? null : (
        <EventCard
          t={t}
          event={selected.event}
          calendars={calendars}
          sources={sources}
          {...(selected.point === undefined ? {} : { point: selected.point })}
          onClose={() => { setSelected(null) }}
        />
      )}
    </div>
  )
}
