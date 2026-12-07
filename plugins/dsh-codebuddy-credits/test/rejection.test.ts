
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { LlmError } from '@deepseek-ai/dsh-llm'
import { readErrorDetail, rejectionError } from '../lib/adapter/rejection.js'


const RATE_LIMIT_STATUS = 429


interface Failure {
  code: string
  message: string
  status: number | undefined
}


function failureOf(status: number, detail: object, hint?: string): Failure {
  try {
    rejectionError(status, detail, hint)
  } catch (error) {
    assert.ok(error instanceof LlmError, 'rejectionError 必须抛 LlmError')
    return { code: error.code, message: error.message, status: error.failure.status }
  }
  throw new Error('rejectionError 必须抛错')
}


async function failureOfResponse(status: number, response: Response, hint?: string): Promise<Failure> {
  return failureOf(status, await readErrorDetail(response), hint)
}


describe('rejectionError：按 HTTP 状态归类失败码', () => {
  it('429 → RATE_LIMIT', () => {
    const failure = failureOf(RATE_LIMIT_STATUS, {})
    assert.equal(failure.code, 'RATE_LIMIT')
    assert.equal(failure.status, RATE_LIMIT_STATUS)
  })

  for (const status of [500, 502, 503]) {
    it(`${status} → SERVER`, () => {
      const failure = failureOf(status, {})
      assert.equal(failure.code, 'SERVER')
      assert.equal(failure.status, status)
    })
  }

  for (const status of [400, 401, 403]) {
    it(`${status} → 仍是 PROVIDER`, () => {
      const failure = failureOf(status, {})
      assert.equal(failure.code, 'PROVIDER')
      assert.equal(failure.status, status)
    })
  }

  it('400 + code 11128（自适应降级用尽）→ 仍是 PROVIDER，且保留降级提示', () => {
    const failure = failureOf(400, { code: 11128, msg: 'Illegal API invocation from an unapproved channel' }, '已尝试自动降级，仍被拒；需升级插件')
    assert.equal(failure.code, 'PROVIDER')
    assert.equal(failure.status, 400)
    assert.match(failure.message, /Illegal API invocation from an unapproved channel/u)
    assert.match(failure.message, /已尝试自动降级/u)
  })

  it('归类只看状态码：带 msg 的 429 / 503 同样归为 RATE_LIMIT / SERVER', async () => {
    const rateLimited = await failureOfResponse(RATE_LIMIT_STATUS, new Response(JSON.stringify({ msg: 'too many requests' }), { status: RATE_LIMIT_STATUS }))
    assert.equal(rateLimited.code, 'RATE_LIMIT')
    const unavailable = await failureOfResponse(503, new Response(JSON.stringify({ msg: 'upstream unavailable' }), { status: 503 }))
    assert.equal(unavailable.code, 'SERVER')
  })
})
