import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Context } from '@deepseek-ai/cordis'
import { createDeskRequestHandler } from '../../../lib/host/router.js'
import { ROUTES } from '../../../lib/constants.js'
import { DeskError } from '../../../lib/host/http.js'
import { createSessionRoutes } from '../../../lib/host/sessions/routes.js'
import { readSessionTimelines, summarizeTimelineView } from '../../../lib/host/sessions/timelines.js'

const task = (
  id: string,
  parent: string | null,
  status: string,
  progress: number,
  timeShare = 1,
  updatedAt = 100,
): Record<string, unknown> => ({
  id,
  parent,
  title: id,
  description: '',
  status,
  done: progress === 0
    ? [0, 1]
    : progress === 0.25
      ? [1, 4]
      : progress === 0.5
        ? [1, 2]
        : progress === 1
          ? [1, 1]
          : [Math.round(progress * 100), 100],
  timeShare,
  remaining: null,
  mode: 'serial',
  priority: null,
  createdAt: updatedAt,
  updatedAt,
})

const tree = (
  id: string,
  tasks: readonly Record<string, unknown>[],
  options: { readonly createdAt?: number; readonly lastTaskUpdate?: number } = {},
): Record<string, unknown> => ({
  id,
  title: id,
  description: '',
  tasks,
  createdAt: options.createdAt ?? 1,
  ...options.lastTaskUpdate === undefined ? {} : { lastTaskUpdate: options.lastTaskUpdate },
})

const view = (trees: readonly Record<string, unknown>[], activeTreeId: string | null = null) => ({
  trees,
  activeTreeId,
})

describe('Timeline 任务树摘要', () => {
  it('按官方权重与状态优先级计算根进度，并统计阻塞叶子', () => {
    const summary = summarizeTimelineView(view([tree('main', [
      task('design', null, 'active', 0.5, 2, 10),
      task('blocked', null, 'blocked', 0.25, 1, 11),
      task('retired', null, 'retired', 0, 99, 12),
    ])]))
    assert.ok(summary !== undefined)
    assert.equal(summary.trees.length, 1)
    const main = summary.trees[0]
    assert.ok(main !== undefined)
    assert.equal(main.status, 'active')
    assert.equal(main.blocked, 1)
    assert.ok(Math.abs(main.progress - 5 / 12) < 1e-9)
  })

  it('父任务状态不覆盖子任务汇总，retired 任务与不可达分支不参与进度', () => {
    const summary = summarizeTimelineView(view([tree('main', [
      task('phase1', null, 'paused', 0, 2, 10),
      task('phase1-a', 'phase1', 'done', 1, 1, 11),
      task('phase1-b', 'phase1', 'blocked', 0.25, 3, 12),
      task('phase2', null, 'active', 0, 1, 9),
      task('phase2-a', 'phase2', 'pending', 0.5, 2, 13),
      task('phase2-retired', 'phase2', 'retired', 0, 5, 14),
      task('retired', null, 'retired', 1, 10, 20),
      task('orphan', 'missing-parent', 'done', 1, 1, 21),
    ])]))
    assert.ok(summary !== undefined)
    const main = summary.trees[0]
    assert.ok(main !== undefined)
    assert.equal(main.status, 'blocked')
    assert.equal(main.blocked, 1)
    assert.ok(Math.abs(main.progress - 11 / 24) < 1e-9)
    assert.equal(main.updatedAt, 21)
  })

  it('根状态按 active > blocked > paused > pending > done 归并', () => {
    const statusOf = (tasks: readonly Record<string, unknown>[]): string | undefined =>
      summarizeTimelineView(view([tree('main', tasks)]))?.trees[0]?.status
    assert.equal(statusOf([task('a', null, 'active', 0), task('b', null, 'blocked', 0)]), 'active')
    assert.equal(statusOf([task('a', null, 'pending', 0), task('b', null, 'blocked', 0)]), 'blocked')
    assert.equal(statusOf([task('a', null, 'pending', 0), task('b', null, 'paused', 0)]), 'paused')
    assert.equal(statusOf([task('a', null, 'pending', 0), task('b', null, 'done', 1)]), 'pending')
    assert.equal(statusOf([task('a', null, 'done', 1), task('b', null, 'done', 1)]), 'done')
  })

  it('空树与全部 retired 的树显示待开始 0%，不伪造完成', () => {
    const summary = summarizeTimelineView(view([
      tree('empty', []),
      tree('gone', [task('retired', null, 'retired', 1, 1, 1)]),
    ]))
    assert.ok(summary !== undefined)
    assert.deepEqual(summary.trees.map(item => ({
      id: item.id, status: item.status, progress: item.progress, blocked: item.blocked,
    })), [
      { id: 'empty', status: 'pending', progress: 0, blocked: 0 },
      { id: 'gone', status: 'pending', progress: 0, blocked: 0 },
    ])
  })

  it('当前树排最前，其余按最近更新时间倒序', () => {
    const summary = summarizeTimelineView(view([
      tree('old', [task('a', null, 'done', 1, 1, 5)], { createdAt: 5 }),
      tree('new', [task('b', null, 'done', 1, 1, 20)], { createdAt: 20 }),
      tree('current', [task('c', null, 'done', 1, 1, 1)], { createdAt: 1 }),
    ], 'current'))
    assert.ok(summary !== undefined)
    assert.deepEqual(summary.trees.map(item => item.id), ['current', 'new', 'old'])
    assert.equal(summary.activeTreeId, 'current')
  })

  it('非法或缺失的投影视图返回 undefined，由调用方降级', () => {
    assert.equal(summarizeTimelineView(undefined), undefined)
    assert.equal(summarizeTimelineView(null), undefined)
    assert.equal(summarizeTimelineView({ trees: [] }), undefined)
    assert.equal(summarizeTimelineView({ trees: 'nope', activeTreeId: null }), undefined)
    assert.equal(summarizeTimelineView({ trees: [{ id: 't', title: 'T', tasks: [{}], createdAt: 1 }], activeTreeId: null }), undefined)
  })
})

describe('读取会话任务树', () => {
  const header = { id: 'session-1', createdAt: 1, version: 4 } as never
  const responseView = view([tree('current', [task('a', null, 'active', 0.5, 1, 10)])], 'current')

  interface Fakes {
    readonly timeline?: { stateOf: (session: unknown) => unknown }
    readonly session?: unknown
    readonly persistenceStat?: (id: unknown) => Promise<{ readonly header: unknown } | undefined>
    readonly cached?: unknown
    readonly project?: unknown
    readonly sessionDataOpen?: (id: unknown, options: unknown) => Promise<unknown>
    readonly writeCache?: (session: unknown) => Promise<void>
    readonly prepare?: (data: unknown, options: unknown) => unknown
  }

  function contextWith(fakes: Fakes): { ctx: Context; warnings: string[] } {
    const warnings: string[] = []
    const services: Record<string, unknown> = {
      sessions: {
        get: () => fakes.session,
        prepare: fakes.prepare,
      },
      sessionPersistence: fakes.persistenceStat === undefined
        ? undefined
        : { stat: fakes.persistenceStat },
      sessionProjections: {
        getProjectionsFromCache: () => fakes.cached,
        ...(fakes.project === undefined ? {} : { getProjections: fakes.project }),
      },
      sessionData: fakes.sessionDataOpen === undefined ? undefined : { open: fakes.sessionDataOpen },
      sessionProjectionCache: fakes.writeCache === undefined ? undefined : { write: fakes.writeCache },
      ...(fakes.timeline === undefined ? {} : { timeline: fakes.timeline }),
    }
    const ctx = {
      logger: { warn: (message: string) => { warnings.push(message) } },
      get: (name: string) => services[name],
      sessions: services.sessions,
    } as unknown as Context
    return { ctx, warnings }
  }

  it('Timeline 未启用时直接返回 disabled，不读取会话或投影', async () => {
    let reads = 0
    const { ctx } = contextWith({
      session: { id: 'session-1' },
      persistenceStat: async () => { reads += 1; return { header } },
    })
    const response = await readSessionTimelines(ctx, 'session-1')
    assert.deepEqual(response, { status: 'disabled', activeTreeId: null, trees: [] })
    assert.equal(reads, 0)
  })

  it('live 会话直接读取 Timeline 服务的 state.view', async () => {
    const seen: unknown[] = []
    const { ctx } = contextWith({
      session: { id: 'session-1' },
      timeline: {
        stateOf: (session) => {
          seen.push(session)
          return { view: responseView }
        },
      },
    })
    const response = await readSessionTimelines(ctx, 'session-1')
    assert.equal(response.status, 'ready')
    assert.equal(response.activeTreeId, 'current')
    assert.equal(response.trees[0]?.status, 'active')
    assert.equal(seen.length, 1)
  })

  it('冷会话先读投影缓存，不触碰会话日志', async () => {
    const calls: Array<{ id: unknown; keys: unknown }> = []
    const { ctx } = contextWith({
      persistenceStat: async () => ({ header }),
      timeline: { stateOf: () => { throw new Error('live only') } },
      cached: { asOfSeq: 1, values: { timeline: responseView } },
    })
    const originalGet = (ctx.get as (name: string) => unknown)
    const services = ctx as unknown as { get: (name: string) => unknown }
    services.get = (name: string) => {
      if (name === 'sessionProjections') {
        return {
          getProjectionsFromCache: (value: unknown, keys: unknown) => {
            calls.push({ id: (value as { id: string }).id, keys })
            return { asOfSeq: 1, values: { timeline: responseView } }
          },
        }
      }
      return originalGet(name)
    }
    const response = await readSessionTimelines(ctx, 'session-1')
    assert.equal(response.status, 'ready')
    assert.deepEqual(calls, [{ id: 'session-1', keys: ['timeline'] }])
  })

  it('冷会话缓存缺失时回填投影，并读取其中的 timeline', async () => {
    const opened: unknown[] = []
    let written = 0
    const data = { flush: async () => {}, close: async () => {} }
    const { ctx } = contextWith({
      persistenceStat: async () => ({ header }),
      timeline: { stateOf: () => { throw new Error('live only') } },
      sessionDataOpen: async (id, options) => {
        opened.push({ id, options })
        return data
      },
      prepare: (input) => {
        assert.equal(input, data)
        return { id: 'session-1' }
      },
      writeCache: async (session) => {
        assert.deepEqual(session, { id: 'session-1' })
        written += 1
      },
      project: () => ({ asOfSeq: 9, values: { timeline: responseView } }),
    })
    const response = await readSessionTimelines(ctx, 'session-1')
    assert.equal(response.status, 'ready')
    assert.equal(written, 1)
    assert.deepEqual(opened, [{ id: 'session-1', options: { mode: 'write' } }])
  })

  it('冷会话回填后仍无 timeline 时返回 unavailable', async () => {
    const { ctx } = contextWith({
      persistenceStat: async () => ({ header }),
      timeline: { stateOf: () => { throw new Error('live only') } },
      sessionDataOpen: async () => ({ flush: async () => {}, close: async () => {} }),
      prepare: () => ({ id: 'session-1' }),
      writeCache: async () => {},
      project: () => ({ asOfSeq: 9, values: {} }),
    })
    const response = await readSessionTimelines(ctx, 'session-1')
    assert.equal(response.status, 'unavailable')
  })

  it('会话不存在返回 404，读取异常降级为 unavailable', async () => {
    const { ctx: missing } = contextWith({
      timeline: { stateOf: () => ({ view: responseView }) },
      persistenceStat: async () => undefined,
    })
    await assert.rejects(
      () => readSessionTimelines(missing, 'session-1'),
      (error: unknown) => error instanceof DeskError && error.status === 404,
    )

    const { ctx: broken, warnings } = contextWith({
      session: { id: 'session-1' },
      timeline: { stateOf: () => { throw new Error('projection boom') } },
    })
    const response = await readSessionTimelines(broken, 'session-1')
    assert.equal(response.status, 'unavailable')
    assert.equal(warnings.length, 1)
  })
})

function fakeResponse() {
  const result = { statusCode: 0, headers: {} as Record<string, string>, body: '', headersSent: false }
  return {
    get headersSent() { return result.headersSent },
    get statusCode() { return result.statusCode },
    set statusCode(value: number) { result.statusCode = value },
    get body() { return result.body },
    setHeader(name: string, value: string) { result.headers[name] = value },
    end(chunk: string) {
      result.headersSent = true
      result.body = chunk
    },
  }
}

describe('任务树 REST 路由', () => {
  it('挂在统一前缀下并校验 sessionId', async () => {
    const ctx = {
      logger: { warn: () => {} },
      get: () => undefined,
    } as unknown as Context
    const routes = createSessionRoutes({
      ctx, settings: {}, surface: {}, headerFacts: {}, startup: {},
    } as never)
    const handler = createDeskRequestHandler({
      ctx, store: {} as never, sessions: { routes, refreshIndex: async () => 0 },
    })
    assert.ok(ROUTES.sessionTimelines.includes('/api/desk-one/sessions/'))
    const res = fakeResponse()
    await handler(Object.assign(
      (async function* () {})(),
      {
        method: 'GET',
        url: `${ROUTES.sessionTimelines}?sessionId=`,
        headers: { host: '127.0.0.1:3080' },
      },
    ) as never, res as never)
    assert.equal(res.statusCode, 400)
    assert.equal(JSON.parse(res.body).error.code, 'BAD_BODY')
  })

  it('Timeline 未启用时返回 200 disabled', async () => {
    const ctx = {
      logger: { warn: () => {} },
      get: () => undefined,
    } as unknown as Context
    const routes = createSessionRoutes({
      ctx, settings: {}, surface: {}, headerFacts: {}, startup: {},
    } as never)
    const handler = createDeskRequestHandler({
      ctx, store: {} as never, sessions: { routes, refreshIndex: async () => 0 },
    })
    const res = fakeResponse()
    await handler(Object.assign(
      (async function* () {})(),
      {
        method: 'GET',
        url: `${ROUTES.sessionTimelines}?sessionId=session-1`,
        headers: { host: '127.0.0.1:3080' },
      },
    ) as never, res as never)
    assert.equal(res.statusCode, 200)
    assert.deepEqual(JSON.parse(res.body), { status: 'disabled', activeTreeId: null, trees: [] })
  })
})
