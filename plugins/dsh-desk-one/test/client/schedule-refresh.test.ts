import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SCHEDULE_SYNC_INTERVAL_MS, SCHEDULE_SYNC_STALE_MS } from '../../lib/constants.js'
import {
  latestScheduleSyncMs, scheduleNeedsSync, startScheduleRefresh,
} from '../../lib/client/schedule/refresh.js'


const source = (enabled: boolean, lastSyncedAt?: string) => ({ enabled, ...lastSyncedAt === undefined ? {} : { lastSyncedAt } })

describe('日程自动同步判断', () => {
  const now = Date.parse('2026-12-29T23:00:00.000Z')

  it('只用启用来源的最新同步时间判断是否超过 1 分钟', () => {
    assert.equal(SCHEDULE_SYNC_STALE_MS, 60_000)
    assert.equal(SCHEDULE_SYNC_INTERVAL_MS, 5 * 60_000)
    assert.equal(latestScheduleSyncMs([]), 0)
    assert.equal(latestScheduleSyncMs([
      source(true, '2026-12-29T22:00:00.000Z'),
      source(false, '2026-12-29T22:59:58.000Z'),
      source(true, '2026-12-29T22:59:30.000Z'),
    ]), Date.parse('2026-12-29T22:59:30.000Z'))
    assert.equal(scheduleNeedsSync([], now), false)
    assert.equal(scheduleNeedsSync([source(false, '2026-12-29T21:00:00.000Z')], now), false)
    assert.equal(scheduleNeedsSync([source(true)], now), true)
    assert.equal(scheduleNeedsSync([source(true, '2026-12-29T22:59:30.000Z')], now), false)
    assert.equal(scheduleNeedsSync([source(true, '2026-12-29T22:58:59.000Z')], now), true)
    assert.equal(scheduleNeedsSync([
      source(true, '2026-12-29T22:00:00.000Z'),
      source(true, '2026-12-29T22:59:30.000Z'),
    ], now), false)
    assert.equal(scheduleNeedsSync([source(true, 'not-a-date')], now), true)
  })
})


describe('日程前台刷新调度', () => {
  it('仅在可见时按每 5 分钟间隔/聚焦/恢复可见/联网回调，清理时撤销定时器和监听', () => {
    const intervals: { callback?: () => void; ms?: number } = {}
    const cleared: number[] = []
    const visibility = new Set<() => void>()
    const focus = new Set<() => void>()
    const online = new Set<() => void>()
    let visible = true
    let intervalCalls = 0
    let activityCalls = 0
    const environment = {
      isVisible: () => visible,
      setInterval: (callback, ms) => {
        intervals.callback = callback
        intervals.ms = ms
        return 7
      },
      clearInterval: (handle) => { cleared.push(handle) },
      addVisibilityListener: (listener) => { visibility.add(listener) },
      removeVisibilityListener: (listener) => { visibility.delete(listener) },
      addFocusListener: (listener) => { focus.add(listener) },
      removeFocusListener: (listener) => { focus.delete(listener) },
      addOnlineListener: (listener) => { online.add(listener) },
      removeOnlineListener: (listener) => { online.delete(listener) },
    }
    const stop = startScheduleRefresh(
      () => { intervalCalls += 1 },
      () => { activityCalls += 1 },
      environment,
    )
    assert.equal(intervals.ms, SCHEDULE_SYNC_INTERVAL_MS)
    intervals.callback?.()
    assert.equal(intervalCalls, 1)
    visible = false
    intervals.callback?.()
    for (const listener of [...visibility]) listener()
    for (const listener of [...focus]) listener()
    for (const listener of [...online]) listener()
    assert.equal(intervalCalls, 1)
    assert.equal(activityCalls, 0)
    visible = true
    for (const listener of [...visibility]) listener()
    for (const listener of [...focus]) listener()
    for (const listener of [...online]) listener()
    assert.equal(activityCalls, 3)
    stop()
    assert.deepEqual(cleared, [7])
    assert.equal(visibility.size, 0)
    assert.equal(focus.size, 0)
    assert.equal(online.size, 0)
  })
})
