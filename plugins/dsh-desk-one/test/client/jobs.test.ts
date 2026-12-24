import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createJobsLink, jobDisplayName, jobElapsedMs } from '../../lib/client/sessions/jobs.js'

function job(overrides: Record<string, unknown> = {}) {
  return {
    id: 'job-1',
    kind: 'shell',
    label: 'run tests',
    description: '构建并运行测试',
    owner: 's1',
    status: 'completed',
    progress: 'last progress',
    detail: 'exit code: 0',
    exitCode: 0,
    startedAt: 1_000,
    finishedAt: 3_500,
    output: { total: 42, earliest: 0 },
    ...overrides,
  }
}

describe('后台任务摘要：官方 JobView 投影', () => {
  it('映射保留说明、类型、时间、进度、详情与退出码，不复制 attached/output 等无关字段', () => {
    const rowsBySession: Record<string, readonly unknown[]> = {
      s1: [job({ attached: true })],
      s2: [],
    }
    const removed: string[] = []
    const service = {
      state: {
        getSnapshot: () => ({ rows: rowsBySession, observed: {} }),
        subscribe: () => () => { removed.push('state') },
      },
      watchRows: (sessionId: string) => () => { removed.push(sessionId) },
    }
    const bridge = createJobsLink()
    assert.equal(bridge.api.enabled, false)
    assert.deepEqual(bridge.api.rowsFor(['s1']), {})
    bridge.attach(service as never)
    assert.equal(bridge.api.enabled, true)
    const rows = bridge.api.rowsFor(['s1', 's2', 'missing'])
    assert.deepEqual(Object.keys(rows), ['s1'])
    assert.deepEqual(rows.s1, [{
      id: 'job-1',
      kind: 'shell',
      label: 'run tests',
      description: '构建并运行测试',
      owner: 's1',
      status: 'completed',
      progress: 'last progress',
      detail: 'exit code: 0',
      exitCode: 0,
      startedAt: 1_000,
      finishedAt: 3_500,
    }])
    assert.equal('attached' in (rows.s1?.[0] ?? {}), false)
    assert.equal('output' in (rows.s1?.[0] ?? {}), false)

    const release = bridge.api.watch('s1')
    release()
    assert.deepEqual(removed, ['s1'])
  })

  it('可选字段缺省时不补造 undefined，来源变化会通知订阅者且 detach 清理', () => {
    const listeners = new Set<() => void>()
    let currentRows: Record<string, readonly unknown[]> = { s1: [job({ status: 'running', finishedAt: undefined, exitCode: undefined, progress: undefined, detail: undefined, description: undefined })] }
    const unsubscribed: string[] = []
    const service = {
      state: {
        getSnapshot: () => ({ rows: currentRows, observed: {} }),
        subscribe: (listener: () => void) => { listeners.add(listener); return () => { unsubscribed.push('state'); listeners.delete(listener) } },
      },
      watchRows: () => () => {},
    }
    const bridge = createJobsLink()
    let notifications = 0
    bridge.api.subscribe(() => { notifications += 1 })
    const detach = bridge.attach(service as never)
    const initial = bridge.api.rowsFor(['s1']).s1?.[0]
    assert.deepEqual(Object.keys(initial ?? {}).sort(), ['id', 'kind', 'label', 'owner', 'startedAt', 'status'])
    assert.equal(notifications, 1)

    currentRows = { s1: [job({ status: 'failed', finishedAt: 2_000, exitCode: 2 })] }
    for (const listener of listeners) listener()
    assert.equal(notifications, 2)
    assert.equal(bridge.api.rowsFor(['s1']).s1?.[0]?.status, 'failed')
    assert.equal(bridge.api.rowsFor(['s1']).s1?.[0]?.exitCode, 2)

    detach()
    assert.equal(bridge.api.enabled, false)
    assert.equal(listeners.size, 0)
    assert.deepEqual(unsubscribed, ['state'])
    assert.deepEqual(bridge.api.rowsFor(['s1']), {})
    assert.deepEqual(bridge.api.watch('s1')(), undefined)
  })
})

describe('后台任务摘要：展示名与耗时纯函数', () => {
  it('名称优先非空 description，再 label，最后 id', () => {
    assert.equal(jobDisplayName({ id: 'job-1', label: 'run tests', description: '  构建并测试  ' }), '构建并测试')
    assert.equal(jobDisplayName({ id: 'job-1', label: '  run tests ', description: '   ' }), 'run tests')
    assert.equal(jobDisplayName({ id: 'job-1', label: '   ' }), 'job-1')
    assert.equal(jobDisplayName({ id: 'job-1', label: '', description: 'only description' }), 'only description')
  })

  it('已结束用 finishedAt，运行中按 now 计算，缺失或异常时间返回 undefined', () => {
    assert.equal(jobElapsedMs({ status: 'completed', startedAt: 1_000, finishedAt: 3_500 }, 99_999), 2_500)
    assert.equal(jobElapsedMs({ status: 'running', startedAt: 1_000 }, 2_500), 1_500)
    assert.equal(jobElapsedMs({ status: 'stopping', startedAt: 1_000 }, 2_500), 1_500)
    assert.equal(jobElapsedMs({ status: 'running', startedAt: 0 }, 1_000), 1_000)
    assert.equal(jobElapsedMs({ status: 'running', startedAt: 1_000, finishedAt: 2_000 }, 9_999), 1_000)
    assert.equal(jobElapsedMs({ status: 'completed', startedAt: 1_000, finishedAt: 1_000 }, 9_999), 0)
    assert.equal(jobElapsedMs({ status: 'completed', startedAt: 1_000 }, 9_999), undefined)
    assert.equal(jobElapsedMs({ status: 'killed', startedAt: 1_000 }, 9_999), undefined)
    assert.equal(jobElapsedMs({ status: 'running', startedAt: 1_000, finishedAt: 500 }, 9_999), undefined)
    assert.equal(jobElapsedMs({ status: 'running', startedAt: 1_000 }, 500), undefined)
    assert.equal(jobElapsedMs({ status: 'failed', startedAt: Number.NaN, finishedAt: 2_000 }, 9_999), undefined)
    assert.equal(jobElapsedMs({ status: 'completed', startedAt: -1, finishedAt: 2_000 }, 9_999), undefined)
  })
})
