import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { read } from './helpers.ts'


describe('日程自动同步接线', () => {
  it('runSync 通过最新 load ref 重载，不随日期区间变化重建定时器', async () => {
    const feed = await read('src/client/schedule/useScheduleFeed.ts')
    assert.match(feed, /const loadRef = useRef\(load\)/u)
    assert.match(feed, /loadRef\.current = load/u)
    assert.match(feed, /await loadRef\.current\(\)/u)
    assert.match(feed, /syncingRef\.current = true[\s\S]*?\}, \[api\]\)/u)
  })

  it('日程页使用前台刷新调度；工具栏显示同步中', async () => {
    const view = await read('src/client/schedule/ScheduleView.tsx')
    const toolbar = await read('src/client/schedule/toolbar.tsx')
    assert.match(view, /import \{ scheduleNeedsSync, startScheduleRefresh \} from '\.\/refresh\.js'/u)
    assert.match(view, /const syncIfStale = useCallback/u)
    assert.match(view, /return startScheduleRefresh\(/u)
    assert.match(view, /addOnlineListener: \(listener\) => \{ window\.addEventListener\('online', listener\) \}/u)
    assert.match(view, /autoSyncTried\.current = true[\s\S]*?syncIfStale\(\)/u)
    assert.match(view, /syncing=\{syncing\}/u)
    assert.match(toolbar, /props\.syncing === true[\s\S]*?t\('schedule\.syncing'\)/u)
    assert.match(toolbar, /data-syncing=\{props\.syncing === true \? 'true' : undefined\}/u)
  })
})
