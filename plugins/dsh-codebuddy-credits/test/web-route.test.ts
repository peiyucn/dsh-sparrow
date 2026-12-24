
import assert from 'node:assert/strict'
import { request as httpRequest } from 'node:http'
import { describe, it } from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import WebServer, { type WebAdmission, type WebRoute } from '@deepseek-ai/dsh-host-webserver'
import { installCodeBuddyWeb } from '../lib/web.js'


function buildHarness(overrides = {}) {
  const calls = { refreshModels: 0 }
  let route: WebRoute | null = null
  const shared = {
    keyConfigured: async () => true,
    saveKey: async () => {},
    reapply: async () => {},
    removeKey: async () => {},
    quota: async () => ({ total: 0, used: 0 }),
    sessionUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
    turnUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
    active: () => true,
    account: () => ({ enterpriseName: 'Acme' }),
    ensureAccount: async () => {},
    ensureModels: async () => {},
    refreshModels: async () => { calls.refreshModels += 1; return { changed: false, models: [] } },
    models: () => [],
    maxMode: () => false,
    setMaxMode: async () => {},
    autoAdapt: () => true,
    setAutoAdapt: async () => {},
    ...overrides,
  }
  const ctx = {
    inject: (_names, cb) => { cb({ webServer: { register: (def) => { route = def; return () => {} } } }) },
    effect: (fn) => { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
  }
  installCodeBuddyWeb(ctx, shared)
  return { shared, calls, get route() { return route! }, get handler() { return route!.handler } }
}


async function request(handler, url, { method = 'POST', address = '127.0.0.1', headers = { host: '127.0.0.1:3080' }, body }: {
  method?: string
  address?: string
  headers?: Record<string, string>
  body?: string
} = {}) {
  let statusCode = 0
  const chunks: string[] = []
  const res = {
    headersSent: false,
    setHeader: () => {},
    end: (chunk) => { chunks.push(chunk ?? '') },
  }
  Object.defineProperty(res, 'statusCode', { set: (value) => { statusCode = value }, get: () => statusCode })
  const req = { method, url, headers, socket: { remoteAddress: address } }
  if (body !== undefined) {
    req[Symbol.asyncIterator] = async function* () {

      const half = Math.ceil(body.length / 2)
      yield Buffer.from(body.slice(0, half))
      if (half < body.length) yield Buffer.from(body.slice(half))
    }
  }
  await handler(req, res)
  const text = chunks.join('')
  return { statusCode, body: text === '' ? undefined : JSON.parse(text) }
}

const PREVIEW = {
  id: 'hy4-preview',
  name: 'hy4-preview',
  credits: 'x0.79',
  input: ['text', 'image'],
  contextWindow: 1_000_000,
  maxTokens: 32_768,
  reasoning: false,
}

describe('codebuddy host 路由：/refresh-models', () => {
  it('已配 Key 且有变化 应该 回 ok/changed/models/account', async () => {
    const h = buildHarness({ refreshModels: async () => { h.calls.refreshModels += 1; return { changed: true, models: [PREVIEW] } } })
    const result = await request(h.handler, '/api/codebuddy-credits/refresh-models')
    assert.equal(result.statusCode, 200)
    assert.equal(result.body.ok, true)
    assert.equal(result.body.changed, true)
    assert.equal(result.body.account.enterpriseName, 'Acme')
    assert.equal(result.body.models.length, 1)
    assert.equal(result.body.models[0].id, 'hy4-preview')
    assert.equal(result.body.models[0].credits, 'x0.79')
    assert.equal(result.body.models[0].vision, true)   
    assert.equal(h.calls.refreshModels, 1)
  })

  it('无变化 应该 changed=false（UI 显示「已是最新」）', async () => {
    const h = buildHarness({ refreshModels: async () => { h.calls.refreshModels += 1; return { changed: false, models: [PREVIEW] } } })
    const result = await request(h.handler, '/api/codebuddy-credits/refresh-models')
    assert.equal(result.statusCode, 200)
    assert.equal(result.body.changed, false)
    assert.equal(result.body.models.length, 1)
  })

  it('未配置 Key 应该 400 且不触发上游扫描', async () => {
    const h = buildHarness({ keyConfigured: async () => false })
    const result = await request(h.handler, '/api/codebuddy-credits/refresh-models')
    assert.equal(result.statusCode, 400)
    assert.equal(result.body.error, '未配置 Key')
    assert.equal(h.calls.refreshModels, 0)
  })

  it('请求体按**字节**限流：多字节正文超过 16KB 应该 400（字符串长度仍在上限内）', async () => {
    const h = buildHarness()

    const key = '中'.repeat(6000)
    const result = await request(h.handler, '/api/codebuddy-credits/key', {
      headers: { host: '127.0.0.1:3080' },
      body: JSON.stringify({ key }),
    })
    assert.equal(result.statusCode, 400)
    assert.match(result.body.error, /请求体过大/u)
  })

  it('上游失败 应该 透传错误消息为 400（路由统一 catch）', async () => {
    const h = buildHarness({ refreshModels: async () => { throw new Error('CodeBuddy 模型配置接口返回 401') } })
    const result = await request(h.handler, '/api/codebuddy-credits/refresh-models')
    assert.equal(result.statusCode, 400)
    assert.match(result.body.error, /401/u)
  })
})

describe('codebuddy host 路由：/session-usage 与 /turn-usage（异步积分面）', () => {

  it('GET /session-usage 应该 await 异步账本并原样回传', async () => {
    let asked = null
    const h = buildHarness({
      sessionUsage: async (sessionId) => {
        asked = sessionId
        return { credit: 12.5, calls: 3, byModel: [{ model: 'hy4-preview', credit: 12.5, calls: 3 }] }
      },
    })
    const result = await request(h.handler, '/api/codebuddy-credits/session-usage?sessionId=abc', { method: 'GET' })
    assert.equal(result.statusCode, 200)
    assert.equal(asked, 'abc')
    assert.equal(result.body.credit, 12.5, '必须是解析后的对象，不能是 {}')
    assert.equal(result.body.calls, 3)
    assert.equal(result.body.byModel[0].model, 'hy4-preview')
  })

  it('GET /session-usage 缺 sessionId 应该 400 且不调账本', async () => {
    let called = 0
    const h = buildHarness({ sessionUsage: async () => { called += 1; return { credit: 0, calls: 0, byModel: [] } } })
    const result = await request(h.handler, '/api/codebuddy-credits/session-usage', { method: 'GET' })
    assert.equal(result.statusCode, 400)
    assert.equal(called, 0)
  })

  it('GET /turn-usage 应该 回该轮视图', async () => {
    const seen: Array<[unknown, unknown]> = []
    const h = buildHarness({
      turnUsage: async (sessionId, turn) => {
        seen.push([sessionId, turn])
        return { credit: 4, calls: 1, byModel: [] }
      },
    })
    const result = await request(h.handler, '/api/codebuddy-credits/turn-usage?sessionId=s1&turn=7', { method: 'GET' })
    assert.equal(result.statusCode, 200)
    assert.deepEqual(seen, [['s1', 7]])
    assert.equal(result.body.credit, 4)
  })

  it('GET /turn-usage 非法 turn 应该 400（负数 / 非整数 / 缺参）', async () => {
    let called = 0
    const h = buildHarness({ turnUsage: async () => { called += 1; return { credit: 0, calls: 0, byModel: [] } } })
    for (const query of ['sessionId=s1&turn=-1', 'sessionId=s1&turn=1.5', 'sessionId=s1', 'turn=2']) {
      const result = await request(h.handler, `/api/codebuddy-credits/turn-usage?${query}`, { method: 'GET' })
      assert.equal(result.statusCode, 400, `${query} 应 400`)
    }
    assert.equal(called, 0, '非法入参不得触达账本')
  })

  it('账本抛错 应该 被路由统一 catch 成 400（不冒泡进宿主管线）', async () => {
    const h = buildHarness({ sessionUsage: async () => { throw new Error('replay boom') } })
    const result = await request(h.handler, '/api/codebuddy-credits/session-usage?sessionId=abc', { method: 'GET' })
    assert.equal(result.statusCode, 400)
    assert.match(result.body.error, /replay boom/u)
  })
})


describe('codebuddy host 路由：官方 WebServer 默认准入', () => {
  async function withServer(fn) {
    const ctx = new Context()
    await ctx.plugin(WebServer, { host: '127.0.0.1', port: 0 }).await()
    try {
      await fn(ctx)
    } finally {
      await ctx.fiber.dispose()
    }
  }

  function httpCall(port, path, options: { method?: string; headers?: Record<string, string> } = {}) {
    return new Promise<{ status: number; body: string }>((resolve, reject) => {
      const req = httpRequest({
        host: '127.0.0.1',
        port,
        path,
        method: options.method ?? 'GET',
        headers: options.headers ?? {},
      }, (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk: string) => { body += chunk })
        res.on('end', () => { resolve({ status: res.statusCode ?? 0, body }) })
      })
      req.on('error', reject)
      req.end()
    })
  }

  it('未挂 authorize 监听时默认 required 拒绝（503），不触达插件 handler', async () => {
    await withServer(async (ctx) => {
      let keyReads = 0
      installCodeBuddyWeb(ctx, {
        keyConfigured: async () => { keyReads += 1; return true },
        saveKey: async () => {},
        reapply: async () => {},
        removeKey: async () => {},
        quota: async () => ({ total: 0, used: 0 }),
        sessionUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
        turnUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
        active: () => true,
        account: () => ({}),
        ensureAccount: async () => {},
        ensureModels: async () => {},
        refreshModels: async () => ({ changed: false, models: [] }),
        models: () => [],
        maxMode: () => false,
        setMaxMode: async () => {},
        autoAdapt: () => true,
        setAutoAdapt: async () => {},
      })
      await Promise.resolve()
      const result = await httpCall(ctx.webServer.port, '/api/codebuddy-credits/status', {
        headers: { host: `127.0.0.1:${String(ctx.webServer.port)}` },
      })
      assert.equal(result.status, 503)
      assert.equal(keyReads, 0, '未准入的请求不得进入插件 handler')
    })
  })

  it('authorize 收到 required 策略；deny 不执行副作用，无 Peer 的 allow 仍 503，带 Peer 的 allow 才进入 handler', async () => {
    await withServer(async (ctx) => {
      const seen: Array<{ policy: string; path: string; method: string | undefined; origin: string | undefined }> = []
      let removed = 0
      installCodeBuddyWeb(ctx, {
        keyConfigured: async () => true,
        saveKey: async () => {},
        reapply: async () => {},
        removeKey: async () => { removed += 1 },
        quota: async () => ({ total: 0, used: 0 }),
        sessionUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
        turnUsage: async () => ({ credit: 0, calls: 0, byModel: [] }),
        active: () => true,
        account: () => ({}),
        ensureAccount: async () => {},
        ensureModels: async () => {},
        refreshModels: async () => ({ changed: false, models: [] }),
        models: () => [],
        maxMode: () => false,
        setMaxMode: async () => {},
        autoAdapt: () => true,
        setAutoAdapt: async () => {},
      })
      await Promise.resolve()
      const abort = new AbortController()
      const peer = { signal: abort.signal } as unknown as NonNullable<Extract<WebAdmission, { kind: 'allow' }>['peer']>
      let mode: 'deny' | 'no-peer' | 'allow' = 'deny'
      ctx.on('webserver/authorize', (incoming, policy) => {
        const headers = incoming.headers as Record<string, string | undefined>
        seen.push({
          policy,
          path: incoming.url.pathname,
          method: incoming.method,
          origin: headers.origin,
        })
        if (mode === 'deny') return { kind: 'deny', status: 403 }
        if (mode === 'no-peer') return { kind: 'allow' }
        return { kind: 'allow', peer }
      })

      const port = ctx.webServer.port
      const denied = await httpCall(port, '/api/codebuddy-credits/remove-key', {
        method: 'POST',
        headers: {
          host: `127.0.0.1:${String(port)}`,
          origin: 'http://evil.example:3080',
          'sec-fetch-site': 'cross-site',
        },
      })
      assert.equal(denied.status, 403)
      assert.equal(removed, 0, '被官方准入拒绝的跨站请求不得触发 remove-key 副作用')
      assert.equal(seen.at(-1)?.policy, 'required')
      assert.equal(seen.at(-1)?.path, '/api/codebuddy-credits/remove-key')
      assert.equal(seen.at(-1)?.method, 'POST')
      assert.equal(seen.at(-1)?.origin, 'http://evil.example:3080')

      mode = 'no-peer'
      const noPeer = await httpCall(port, '/api/codebuddy-credits/remove-key', { method: 'POST' })
      assert.equal(noPeer.status, 503, 'required 策略下没有活 Peer 的 allow 必须拒绝')
      assert.equal(removed, 0)

      mode = 'allow'
      const allowed = await httpCall(port, '/api/codebuddy-credits/remove-key', { method: 'POST' })
      assert.equal(allowed.status, 200)
      assert.deepEqual(JSON.parse(allowed.body), { ok: true })
      assert.equal(removed, 1)
      assert.equal(seen.at(-1)?.policy, 'required')
    })
  })

  it('注册的 route 不覆写 auth，默认交给官方 required 策略', () => {
    const h = buildHarness()
    assert.equal(h.route.kind, 'prefix')
    assert.equal(h.route.path, '/api/codebuddy-credits')
    assert.equal('auth' in h.route, false, '不得声明 anonymous / deny；留空走官方默认 required')
  })
})

describe('codebuddy host 路由：/auto-adapt（「自适应 API 拦截」开关）', () => {
  it('GET /status 回 autoAdapt 字段（设置卡据此渲染开关）', async () => {
    const h = buildHarness({ autoAdapt: () => true })
    const result = await request(h.handler, '/api/codebuddy-credits/status', { method: 'GET' })
    assert.equal(result.statusCode, 200)
    assert.equal(result.body.autoAdapt, true)
  })

  it('POST /auto-adapt 写设置并回显当前值', async () => {
    const seen: boolean[] = []
    const h = buildHarness({
      setAutoAdapt: async (enabled) => { seen.push(enabled) },
      autoAdapt: () => seen.at(-1) ?? true,
    })
    const result = await request(h.handler, '/api/codebuddy-credits/auto-adapt', {
      body: JSON.stringify({ enabled: false }),
    })
    assert.equal(result.statusCode, 200)
    assert.deepEqual(seen, [false])
    assert.equal(result.body.autoAdapt, false)
  })

  it('POST /auto-adapt 非布尔 enabled 应该 400 且不写设置', async () => {
    const seen: boolean[] = []
    const h = buildHarness({ setAutoAdapt: async (enabled) => { seen.push(enabled) } })
    const result = await request(h.handler, '/api/codebuddy-credits/auto-adapt', {
      body: JSON.stringify({ enabled: 'yes' }),
    })
    assert.equal(result.statusCode, 400)
    assert.equal(seen.length, 0)
  })
})
