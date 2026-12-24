import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { request as sendHttpRequest } from 'node:http'
import { describe, it } from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import WebServer, {
  type WebAdmission, type WebAuthPolicy, type WebAuthRequest,
} from '@deepseek-ai/dsh-host-webserver'
import { apply } from '../lib/host.js'

const ROUTE = '/api/chat-fim/complete'
const SESSION_ID = 'route-auth-session'

type AdmittedPeer = NonNullable<Extract<WebAdmission, { kind: 'allow' }>['peer']>

interface AuthorizeObservation {
  readonly policy: WebAuthPolicy
  readonly method: string | undefined
  readonly url: string
  readonly host: string | undefined
  readonly origin: string | undefined
  readonly secFetchSite: string | undefined
}

interface Stack {
  readonly ctx: Context
  readonly origin: string
  readonly host: string
  readonly peer: AdmittedPeer
  readonly observations: AuthorizeObservation[]
  readonly stats: { sessionReads: number; credentialReads: string[]; upstreamCalls: number }
}

function headerValue(headers: WebAuthRequest['headers'], name: string): string | undefined {
  const value = headers instanceof Headers ? headers.get(name) : headers[name]
  if (typeof value === 'string') return value
  return value?.join(', ') ?? undefined
}

function observe(stack: Stack, request: WebAuthRequest, policy: WebAuthPolicy): void {
  stack.observations.push({
    policy,
    method: request.method,
    url: request.url.pathname + request.url.search,
    host: headerValue(request.headers, 'host'),
    origin: headerValue(request.headers, 'origin'),
    secFetchSite: headerValue(request.headers, 'sec-fetch-site'),
  })
}

interface HttpResult {
  readonly status: number
  readonly body: string
}

function sendHttp(
  origin: string,
  path: string,
  init: { method?: string; headers?: Record<string, string>; body?: string } = {},
): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const req = sendHttpRequest(new URL(path, origin), {
      method: init.method ?? 'GET',
      headers: init.headers,
      agent: false,
    }, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => { chunks.push(chunk) })
      res.on('end', () => { resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString('utf8') }) })
    })
    req.on('error', reject)
    if (init.body !== undefined) req.write(init.body)
    req.end()
  })
}

async function withStack(run: (stack: Stack) => Promise<void>): Promise<void> {
  const ctx = new Context()
  const stats = { sessionReads: 0, credentialReads: [] as string[], upstreamCalls: 0 }
  try {
    const session = { header: { version: 4 }, requestHeader: () => undefined, deriveMessages: () => [] }
    ctx.provide('sessions', {
      get: (id: unknown) => {
        stats.sessionReads++
        return String(id) === SESSION_ID ? session : undefined
      },
    } as never)
    ctx.provide('credentials', {
      resolve: async (ref: unknown) => {
        stats.credentialReads.push(String(ref))
        return { value: 'dummy-key' }
      },
    } as never)
    await ctx.plugin(WebServer, { host: '127.0.0.1', port: 0 })
    const origin = ctx.webServer.getOrigin()
    const peerAbort = new AbortController()
    const peer: AdmittedPeer = {
      id: 'route-auth-test' as AdmittedPeer['id'],
      ctx,
      principal: { kind: 'owner' },
      signal: peerAbort.signal,
      interactions: 'none',
      async dispose() { peerAbort.abort() },
    }
    apply(ctx, {})
    await run({
      ctx,
      origin,
      host: new URL(origin).host,
      peer,
      observations: [],
      stats,
    })
  } finally {
    await ctx.fiber.dispose()
  }
}

describe('chat-fim host 路由：官方 WebServer 默认准入', () => {
  it('未注册准入监听器时 GET 与 POST 均为默认 required 拒绝，FIM handler 不执行', async () => {
    await withStack(async (stack) => {
      const get = await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`)
      const post = await sendHttp(stack.origin, ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: SESSION_ID, prompt: '帮我看看这个' }),
      })
      assert.deepEqual(get, { status: 503, body: 'authentication unavailable' })
      assert.deepEqual(post, { status: 503, body: 'authentication unavailable' })
      assert.equal(stack.stats.sessionReads, 0)
      assert.deepEqual(stack.stats.credentialReads, [])
      assert.equal(stack.stats.upstreamCalls, 0)
    })
  })

  it('准入监听器收到 required 策略和原始请求；deny 后 GET/POST 都在 handler 前被拒', async () => {
    await withStack(async (stack) => {
      stack.ctx.on('webserver/authorize', (request, policy) => {
        observe(stack, request, policy)
        return { kind: 'deny', status: 403 }
      })
      const headers = { origin: 'http://evil.example', 'sec-fetch-site': 'cross-site' }
      const get = await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`, { headers })
      const post = await sendHttp(stack.origin, ROUTE, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: SESSION_ID, prompt: '帮我看看这个' }),
      })
      assert.deepEqual(get, { status: 403, body: 'forbidden' })
      assert.deepEqual(post, { status: 403, body: 'forbidden' })
      assert.equal(stack.observations.length, 2)
      assert.deepEqual(stack.observations.map(item => item.policy), ['required', 'required'])
      assert.deepEqual(stack.observations.map(item => item.method), ['GET', 'POST'])
      assert.deepEqual(stack.observations.map(item => item.url), [`${ROUTE}?diagnostics=1`, ROUTE])
      assert.ok(stack.observations.every(item => item.origin === 'http://evil.example'))
      assert.ok(stack.observations.every(item => item.secFetchSite === 'cross-site'))
      assert.equal(stack.stats.sessionReads, 0)
      assert.deepEqual(stack.stats.credentialReads, [])
      assert.equal(stack.stats.upstreamCalls, 0)
    })
  })

  it('deny 401/403 由 WebServer 按准入结果返回；allow 未交付 Peer 仍 503，均不触达 FIM', async () => {
    await withStack(async (stack) => {
      let admission: WebAdmission = { kind: 'allow' }
      stack.ctx.on('webserver/authorize', (request, policy) => {
        observe(stack, request, policy)
        return admission
      })
      const first = await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`)
      assert.deepEqual(first, { status: 503, body: 'authentication unavailable' })
      admission = { kind: 'deny', status: 401 }
      assert.deepEqual(await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`), { status: 401, body: 'unauthorized' })
      admission = { kind: 'deny', status: 403 }
      assert.deepEqual(await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`), { status: 403, body: 'forbidden' })
      assert.ok(stack.observations.every(item => item.policy === 'required'))
      assert.equal(stack.stats.sessionReads, 0)
    })
  })

  it('准入根据 Host/Origin 拒绝不触达 FIM；放行并交付 Peer 后 GET/POST 正常走通', async () => {
    await withStack(async (stack) => {
      stack.ctx.on('webserver/authorize', (request, policy) => {
        observe(stack, request, policy)
        const host = headerValue(request.headers, 'host')
        const origin = headerValue(request.headers, 'origin')
        if (host !== stack.host || (origin !== undefined && origin !== stack.origin)) {
          return { kind: 'deny', status: 403 }
        }
        return { kind: 'allow', peer: stack.peer }
      })

      const rejected = await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`, {
        headers: { host: 'evil.example:3080', origin: 'http://evil.example:3080' },
      })
      assert.deepEqual(rejected, { status: 403, body: 'forbidden' })
      assert.equal(stack.stats.sessionReads, 0)
      assert.deepEqual(stack.stats.credentialReads, [])
      assert.equal(stack.stats.upstreamCalls, 0)

      const diagnostics = await sendHttp(stack.origin, `${ROUTE}?diagnostics=1`, {
        headers: { origin: stack.origin },
      })
      assert.equal(diagnostics.status, 200)
      assert.equal(typeof (JSON.parse(diagnostics.body) as { requests?: unknown }).requests, 'number')

      const originalFetch = globalThis.fetch
      globalThis.fetch = async () => {
        stack.stats.upstreamCalls++
        return new Response(JSON.stringify({
          choices: [{ text: '这是建议。' }],
          usage: { prompt_tokens: 12, completion_tokens: 3 },
        }), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      try {
        const post = await sendHttp(stack.origin, ROUTE, {
          method: 'POST',
          headers: { origin: stack.origin, 'content-type': 'application/json' },
          body: JSON.stringify({ sessionId: SESSION_ID, prompt: '帮我看看这个' }),
        })
        assert.equal(post.status, 200)
        assert.deepEqual(JSON.parse(post.body), {
          suggestions: ['这是建议。'],
          model: 'deepseek-flash',
          temperature: 0.3,
          usage: { promptTokens: 12, completionTokens: 3 },
        })
      } finally {
        globalThis.fetch = originalFetch
      }
      assert.equal(stack.stats.sessionReads, 1)
      assert.deepEqual(stack.stats.credentialReads, ['DEEPSEEK_API_KEY'])
      assert.equal(stack.stats.upstreamCalls, 1)
      assert.ok(stack.observations.every(item => item.policy === 'required'))
      assert.equal(stack.observations[0]?.host, 'evil.example:3080')
      assert.equal(stack.observations[0]?.origin, 'http://evil.example:3080')
    })
  })

  it('路由注册未绕过默认准入，且已移除本地 Host/Origin 信任栅栏', async () => {
    const [host, routes] = await Promise.all([
      readFile(new URL('../src/host.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/host/routes.ts', import.meta.url), 'utf8'),
    ])
    assert.match(host, /ctx\.webServer\.register\(\{/u)
    assert.ok(!/\bauth\s*:/u.test(host), '路由注册不得覆盖官方默认 auth')
    assert.ok(!/isTrustedBrowserRequest|officialTrustedHosts|trust\.js/u.test(routes), 'handler 不得重复 Host/Origin 准入')
  })
})
