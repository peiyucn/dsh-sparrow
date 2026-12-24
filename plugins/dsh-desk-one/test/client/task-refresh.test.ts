
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { subscribeTasksChanged, notifyTasksChanged } from '../../lib/client/tasks/events.js'
import {
  TASK_REFRESH_INTERVAL_MS, sameRevisionedSnapshot, startTaskRefresh,
} from '../../lib/client/tasks/refresh.js'
import { updateTask } from '../../lib/client/tasks/api.js'


describe('任务自动刷新调度', () => {
  it('重拉结果没有新增、删除或 revision 变化时视为同一快照', () => {
    const task = (id: string, revision: number) => ({ id, revision })
    const before = [task('a', 2), task('b', 1)]
    assert.equal(sameRevisionedSnapshot(before, [task('b', 1), task('a', 2)]), true)
    assert.equal(sameRevisionedSnapshot(before, [task('a', 3), task('b', 1)]), false)
    assert.equal(sameRevisionedSnapshot(before, [task('a', 2)]), false)
    assert.equal(sameRevisionedSnapshot(before, [task('a', 2), task('c', 1)]), false)
  })

  it('只在页面可见时轮询；恢复可见和重新聚焦时立即刷新；清理时撤销监听和定时器', () => {
    let visible = true
    let refreshes = 0
    const scheduled: { callback?: () => void; ms?: number } = {}
    const cleared: number[] = []
    const visibilityListeners = new Set<() => void>()
    const focusListeners = new Set<() => void>()
    const stop = startTaskRefresh(() => { refreshes += 1 }, {
      isVisible: () => visible,
      setInterval: (callback, ms) => {
        scheduled.callback = callback
        scheduled.ms = ms
        return 42
      },
      clearInterval: (handle) => { cleared.push(handle) },
      addVisibilityListener: (listener) => { visibilityListeners.add(listener) },
      removeVisibilityListener: (listener) => { visibilityListeners.delete(listener) },
      addFocusListener: (listener) => { focusListeners.add(listener) },
      removeFocusListener: (listener) => { focusListeners.delete(listener) },
    })
    assert.equal(scheduled.ms, TASK_REFRESH_INTERVAL_MS)
    assert.ok(TASK_REFRESH_INTERVAL_MS <= 5_000, '轮询间隔超过 5s 会让任务状态长时间不回来')
    assert.ok(scheduled.callback !== undefined)
    scheduled.callback()
    assert.equal(refreshes, 1)
    visible = false
    scheduled.callback()
    assert.equal(refreshes, 1, '页面隐藏时不应轮询')
    visible = true
    for (const listener of [...visibilityListeners]) listener()
    assert.equal(refreshes, 2, '恢复可见时必须立即刷新')
    for (const listener of [...focusListeners]) listener()
    assert.equal(refreshes, 3, '重新聚焦时必须立即刷新')
    stop()
    assert.deepEqual(cleared, [42])
    assert.equal(visibilityListeners.size, 0)
    assert.equal(focusListeners.size, 0)
  })
})


describe('任务变更通知', () => {
  it('通知当前所有订阅者，取消订阅后不再触发', () => {
    const calls: string[] = []
    const offFirst = subscribeTasksChanged(() => { calls.push('first') })
    const offSecond = subscribeTasksChanged(() => { calls.push('second') })
    try {
      notifyTasksChanged()
      assert.deepEqual(calls, ['first', 'second'])
      offFirst()
      notifyTasksChanged()
      assert.deepEqual(calls, ['first', 'second', 'second'])
    } finally {
      offFirst()
      offSecond()
    }
  })

  it('客户端任务更新成功后立即通知，失败时不通知', async () => {
    const originalFetch = globalThis.fetch
    let notifications = 0
    const off = subscribeTasksChanged(() => { notifications += 1 })
    try {
      globalThis.fetch = async () => new Response(JSON.stringify({
        task: {
          id: 't1', title: '任务', sessionIds: ['s1'], archived: false, status: 'done', color: 'default',
          tags: [], body: '', order: 0, createdAt: 't', updatedAt: 't', revision: 2, schema: 1, kind: 'task',
        },
      }), { status: 200, headers: { 'content-type': 'application/json' } })
      await updateTask({ id: 't1', expectedRevision: 1, patch: { status: 'done' } })
      assert.equal(notifications, 1)
      globalThis.fetch = async () => new Response(JSON.stringify({
        error: { code: 'REVISION_CONFLICT', message: '任务已被修改' },
      }), { status: 409, headers: { 'content-type': 'application/json' } })
      await assert.rejects(() => updateTask({ id: 't1', expectedRevision: 1, patch: { status: 'done' } }))
      assert.equal(notifications, 1, '失败的写入不能触发刷新通知')
    } finally {
      off()
      globalThis.fetch = originalFetch
    }
  })
})
