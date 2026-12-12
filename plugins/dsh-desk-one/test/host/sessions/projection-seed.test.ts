
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createHeaderFactsStore } from '../../../lib/host/sessions/archive.js'
import {
  finalizeRestoredSessions, healMissingSessionProjections, seedSessionProjections,
} from '../../../lib/host/sessions/projection-seed.js'

type ProjectionBlock = { kind?: string, asOfSeq: number, values: Record<string, unknown> }
type SessionPayload = {
  sessionId?: string,
  projections?: ProjectionBlock,
  parentSessionId?: string,
  origin?: string,
  agentAvailable?: boolean,
}
type SeedOptions = {
  headers?: Array<{ id: string, origin?: string, parentSession?: string }>,
  rows?: Map<string, { values: Record<string, unknown> }>,
  coldValues?: (header: { id: string }) => Record<string, unknown>,
  writeAvailable?: boolean,
  writeThrows?: boolean,
  summaryKeys?: string[],
  live?: (id: string) => boolean,
  statThrows?: Set<string>,
  openThrows?: Set<string>,
}


function makeCtx(options: SeedOptions = {}) {
  const {
    headers = [], rows = new Map(), coldValues = () => ({ title: '冷标题', sessionStats: { turns: 3 } }),
    writeAvailable = true, writeThrows = false, summaryKeys, live = () => false,
    statThrows = new Set(), openThrows = new Set(),
  } = options
  const emitted: Array<{ event: string, payload: SessionPayload }> = []
  const warnings: string[] = []
  const headerById = new Map(headers.map(header => [String(header.id), header] as const))
  let openCalls = 0
  let prepareCalls = 0
  let writeCalls = 0

  const select = (values: Record<string, unknown>, keys?: readonly string[]) => {
    if (keys === undefined) return values
    const selected = Object.fromEntries(keys.filter(key => Object.hasOwn(values, key)).map(key => [key, values[key]]))
    return Object.keys(selected).length === 0 ? undefined : selected
  }

  const projections = {
    getProjectionsFromCache(meta: { id: unknown }, keys?: readonly string[]) {
      const row = rows.get(String(meta.id))
      if (row === undefined) return undefined
      const values = select(row.values, keys)
      return values === undefined ? undefined : { asOfSeq: 7, values }
    },
    getProjections(session: { id?: unknown, header?: { id: unknown } }, keys?: readonly string[]) {
      const id = String(session.id ?? session.header?.id)
      const header = headerById.get(id)
      if (header === undefined) return undefined
      const values = select(coldValues(header), keys)
      return values === undefined ? undefined : { asOfSeq: 9, values }
    },
    ...summaryKeys === undefined ? {} : { summaryKeys: () => summaryKeys },
  }

  const dataService = writeAvailable
    ? {
        async open(id: unknown) {
          openCalls += 1
          if (openThrows.has(String(id))) throw new Error('open boom')
          const header = headerById.get(String(id))
          if (header === undefined) throw new Error('not found')
          return { header, flush: async () => {}, close: async () => {} }
        },
      }
    : undefined

  const cache = writeAvailable
    ? {
        async write(session: { id: string }) {
          writeCalls += 1
          if (writeThrows) throw new Error('write boom')
          const header = headerById.get(String(session.id))
          if (header === undefined) throw new Error('not found')
          rows.set(String(session.id), { values: coldValues(header) })
        },
      }
    : undefined

  const ctx = {
    sessionPersistence: {
      stat: async (id: unknown) => {
        if (statThrows.has(String(id))) throw new Error('stat boom')
        const header = headerById.get(String(id))
        return header === undefined ? undefined : { header, revision: 1 }
      },
    },
    sessions: {
      get: (id: unknown) => live(String(id)) ? { id } : undefined,
      prepare: (data: { header: { id: unknown } }) => {
        prepareCalls += 1
        return { id: String(data.header.id) }
      },
    },
    agents: { get: () => undefined },
    get: (name: string) => {
      if (name === 'sessionProjections') return projections
      if (name === 'sessionData') return dataService
      if (name === 'sessionProjectionCache') return cache
      return undefined
    },
    logger: { warn: (message: string) => { warnings.push(message) }, info: (message: string) => { warnings.push(message) } },
    emit: (event: string, payload: SessionPayload) => { emitted.push({ event, payload }) },
  }
  return {
    ctx, emitted, warnings, rows,
    calls: () => ({ openCalls, prepareCalls, writeCalls }),
  }
}


const header = (id: string, extra: Record<string, unknown> = {}) => ({ id, createdAt: 1, isSeeded: false, cwd: 'C:\\w', ...extra })

describe('projection-seed：还原 / 启动修复的投影行回填', () => {
  it('缓存行缺失 应该 经 sessionData.open + sessions.prepare + cache.write 回填并补 cached 投影块', async () => {
    const { ctx, rows, calls } = makeCtx({ headers: [header('s1')] })
    const facts = await seedSessionProjections(ctx, ['s1'])
    assert.deepEqual(calls(), { openCalls: 1, prepareCalls: 1, writeCalls: 1 })
    const entry = facts.get('s1')
    assert.ok(entry !== undefined)
    assert.equal(entry.projections?.asOfSeq, 9)
    assert.equal(entry.projections?.values.title, '冷标题')
    assert.equal(rows.get('s1')?.values.title, '冷标题')
  })

  it('行已可用 应该 零日志读取（stat + getProjectionsFromCache 即可）', async () => {
    const { ctx, calls } = makeCtx({
      headers: [header('s1')],
      rows: new Map([['s1', { values: { title: '缓存标题', sessionStats: { turns: 5 } } }]]),
    })
    const facts = await seedSessionProjections(ctx, ['s1'])
    assert.deepEqual(calls(), { openCalls: 0, prepareCalls: 0, writeCalls: 0 })
    const entry = facts.get('s1')
    assert.equal(entry?.projections?.values.title, '缓存标题')
    assert.equal(entry?.blank, false)
  })

  it('空白会话（turns === 0）应该 回填后标记 blank', async () => {
    const { ctx } = makeCtx({
      headers: [header('empty')],
      coldValues: () => ({ title: '空会话', sessionStats: { turns: 0 } }),
    })
    const facts = await seedSessionProjections(ctx, ['empty'])
    assert.equal(facts.get('empty')?.blank, true)
  })

  it('子会话 行有 title 但缺 subagent 单元 应该 重新回填（composer displayTitle 依赖它）', async () => {
    const { ctx, calls } = makeCtx({
      headers: [header('c1', { origin: 'subagent', parentSession: 'p' })],
      rows: new Map([['c1', { values: { title: '子会话标题' } }]]),
      coldValues: () => ({ title: '子会话标题', subagent: { mode: 'one-shot', label: '审查代码' } }),
    })
    const facts = await seedSessionProjections(ctx, ['c1'])
    assert.equal(calls().writeCalls, 1, '缺 subagent 单元必须回填（否则 composer 显示裸 id）')
    assert.equal(facts.get('c1')?.projections?.values.subagent?.label, '审查代码')
  })

  it('宿主没有公共写回面 应该 仍返回 header 事实且不抛错', async () => {
    const { ctx, warnings } = makeCtx({ headers: [header('s1')], writeAvailable: false })
    const facts = await seedSessionProjections(ctx, ['s1'])
    assert.equal(facts.get('s1')?.projections, undefined)
    assert.equal(facts.get('s1')?.header.id, 's1')
    assert.ok(warnings.some(message => message.includes('跳过投影行回填')), `应有降级告警，实际：${JSON.stringify(warnings)}`)
  })

  it('写回抛错 应该 只告警并降级（不中断整批）', async () => {
    const { ctx, warnings } = makeCtx({ headers: [header('bad'), header('good')], writeThrows: true })
    const facts = await seedSessionProjections(ctx, ['bad', 'good'])
    assert.equal(facts.has('bad'), true)
    assert.equal(facts.get('bad')?.projections, undefined)
    assert.ok(warnings.some(message => message.includes('write boom')))
  })

  it('打开会话数据失败 应该 只告警并继续下一条', async () => {
    const { ctx, warnings } = makeCtx({
      headers: [header('bad'), header('good')],
      openThrows: new Set(['bad']),
    })
    const facts = await seedSessionProjections(ctx, ['bad', 'good'])
    assert.equal(facts.has('bad'), true)
    assert.equal(facts.get('bad')?.projections, undefined)
    assert.equal(facts.get('good')?.projections?.values.title, '冷标题')
    assert.ok(warnings.some(message => message.includes('bad')))
  })

  it('stat 失败 / 会话不在持久化 应该 跳过该条', async () => {
    const { ctx } = makeCtx({ headers: [header('s1')], statThrows: new Set(['boom']) })
    const facts = await seedSessionProjections(ctx, ['boom', 'missing', 's1'])
    assert.equal(facts.has('boom'), false)
    assert.equal(facts.has('missing'), false)
    assert.equal(facts.has('s1'), true)
  })

  it('输入 id 去重 且保持顺序', async () => {
    const { ctx, emitted } = makeCtx({ headers: [header('b'), header('a')] })
    await finalizeRestoredSessions(ctx, ['b', 'a', 'b'])
    assert.deepEqual(emitted.map(entry => String(entry.payload.sessionId)), ['b', 'a'])
  })

  it('finalizeRestoredSessions 应该 按输入顺序补发带 cached 投影块的 added', async () => {
    const { ctx, emitted } = makeCtx({
      headers: [header('root'), header('child', { origin: 'subagent', parentSession: 'root' })],
    })
    await finalizeRestoredSessions(ctx, ['root', 'child'])
    assert.deepEqual(emitted.map(entry => entry.event), ['api-session/added', 'api-session/added'])
    assert.deepEqual(emitted.map(entry => String(entry.payload.sessionId)), ['root', 'child'])
    for (const entry of emitted) {
      assert.equal(entry.payload.projections?.kind, 'cached')
      assert.equal(typeof entry.payload.projections?.asOfSeq, 'number')
      assert.equal(typeof entry.payload.projections?.values.title, 'string')
      assert.equal(entry.payload.agentAvailable, false)
    }
    assert.equal(emitted[1].payload.parentSessionId, 'root')
    assert.equal(emitted[1].payload.origin, 'subagent')
  })

  it('added 的投影块 应该 只保留官方 summary 键集（避免把整行几十 KB 塞进列表事件）', async () => {
    const { ctx, emitted } = makeCtx({
      headers: [header('s1')],
      coldValues: () => ({ title: '摘要标题', sessionStats: { turns: 2 }, contextBreakdown: { systemTokens: 1 } }),
      summaryKeys: ['title', 'sessionStats'],
    })
    await finalizeRestoredSessions(ctx, ['s1'])
    const values: Record<string, unknown> = emitted[0]?.payload.projections?.values ?? {}
    assert.deepEqual(Object.keys(values).sort(), ['sessionStats', 'title'])
    assert.equal(values.title, '摘要标题')
  })

  it('healMissingSessionProjections 应该 跳过 live / 已有行，只回填缺行列并补发 added', async () => {
    const { ctx, emitted } = makeCtx({
      headers: [header('live'), header('cached'), header('missing')],
      rows: new Map([['cached', { values: { title: '已有标题' } }]]),
      live: id => id === 'live',
    })
    const store = createHeaderFactsStore(async () => ({
      headers: [header('live'), header('cached'), header('missing')],
      sizes: new Map(),
    }), 30_000, () => 0)
    await healMissingSessionProjections(ctx, store)
    assert.deepEqual(emitted.map(entry => String(entry.payload.sessionId)), ['missing'])
    assert.equal(emitted[0]?.payload.projections?.values.title, '冷标题')
  })

  it('healMissingSessionProjections 无缺行时 应该 零 added、零日志读取', async () => {
    const { ctx, emitted, calls } = makeCtx({
      headers: [header('a')],
      rows: new Map([['a', { values: { title: '标题 A' } }]]),
    })
    const store = createHeaderFactsStore(async () => ({ headers: [header('a')], sizes: new Map() }), 30_000, () => 0)
    await healMissingSessionProjections(ctx, store)
    assert.deepEqual(emitted, [])
    assert.deepEqual(calls(), { openCalls: 0, prepareCalls: 0, writeCalls: 0 })
  })

  it('宿主没有公共写回面时 heal 应该 直接返回（不白读整机日志）', async () => {
    const { ctx, emitted, calls } = makeCtx({ headers: [header('s1')], writeAvailable: false })
    const store = createHeaderFactsStore(async () => ({ headers: [header('s1')], sizes: new Map() }), 30_000, () => 0)
    await healMissingSessionProjections(ctx, store)
    assert.deepEqual(emitted, [])
    assert.deepEqual(calls(), { openCalls: 0, prepareCalls: 0, writeCalls: 0 })
  })
})
