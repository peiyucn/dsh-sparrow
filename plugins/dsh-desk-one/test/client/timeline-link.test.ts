import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ROUTES } from '../../lib/constants.js'
import { createTimelineLink } from '../../lib/client/sessions/timeline.js'

describe('任务树客户端桥接', () => {
  it('load 读取 Desk One 的只读任务树接口并编码 sessionId', async () => {
    const originalFetch = globalThis.fetch
    const urls: string[] = []
    const payload = { status: 'ready', activeTreeId: 't1', trees: [] }
    try {
      globalThis.fetch = async (input) => {
        urls.push(String(input))
        return new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      }
      const link = createTimelineLink()
      const result = await link.api.load('session/a b')
      assert.deepEqual(result, payload)
      assert.deepEqual(urls, [`${ROUTES.sessionTimelines}?sessionId=session%2Fa%20b`])
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('打开任务树会切到所属会话，等待侧栏就位后打开 Timeline', async () => {
    let mounted = 'other-session'
    const calls: string[] = []
    const attempts: string[] = []
    const link = createTimelineLink({ openAttempts: 5, openRetryMs: 2 })
    const detach = link.attachNavigation({
      uiWorkspace: {
        openSession: (sessionId) => {
          calls.push(`openSession:${sessionId}`)
          setTimeout(() => { mounted = sessionId }, 0)
        },
      },
      sidebarRight: {
        mounted: { getSnapshot: () => mounted },
        openTabIn: (sessionId, kind) => {
          attempts.push(`openTabIn:${sessionId}:${kind}`)
          return mounted === sessionId ? 'timeline-tab' : undefined
        },
      },
    })
    assert.equal(await link.api.open('target-session'), true)
    assert.deepEqual(calls, ['openSession:target-session'])
    assert.deepEqual(attempts, ['openTabIn:target-session:timeline'])
    detach()
    assert.equal(await link.api.open('target-session'), false)
  })

  it('侧栏一直未就绪时重试后返回 false，不假报成功', async () => {
    let attempts = 0
    const link = createTimelineLink({ openAttempts: 2, openRetryMs: 0 })
    const detach = link.attachNavigation({
      uiWorkspace: { openSession: () => {} },
      sidebarRight: {
        mounted: { getSnapshot: () => 'other-session' },
        openTabIn: () => {
          attempts += 1
          return undefined
        },
      },
    })
    assert.equal(await link.api.open('target-session'), false)
    assert.equal(attempts, 0)
    detach()
  })

  it('侧栏服务缺席时直接降级', async () => {
    const link = createTimelineLink({ openAttempts: 1, openRetryMs: 0 })
    assert.equal(await link.api.open('target-session'), false)
    assert.equal(await link.api.open('target-session'), false)
  })
})
