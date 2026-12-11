
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { LlmError } from '@deepseek-ai/dsh-llm'
import { readErrorDetail, rejectionError } from '../lib/adapter/rejection.js'


const RATE_LIMIT_STATUS = 429
const EXCERPT_MAX_LENGTH = 200
const NO_UPSTREAM_DETAIL = '上游未返回说明'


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


function excerptOf(message: string): string {
  const marker = '）：'
  const index = message.indexOf(marker)
  assert.ok(index >= 0, `消息应带「${marker}」分隔符：${message}`)
  return message.slice(index + marker.length)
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


describe('readErrorDetail / rejectionError：保留上游错误内容', () => {
  it('JSON { msg } → 文案保持现状（请求被拒 + msg）', async () => {
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response(JSON.stringify({ msg: 'rate limited, please retry later' }), { status: RATE_LIMIT_STATUS }))
    assert.equal(failure.code, 'RATE_LIMIT')
    assert.equal(failure.message, 'CodeBuddy 请求被拒（HTTP 429）：rate limited, please retry later')
  })

  it('JSON { code, msg } → msg 优先，文案保持现状', async () => {
    const detail = await readErrorDetail(new Response(JSON.stringify({ code: 11128, msg: 'Illegal API invocation' }), { status: 400 }))
    assert.deepEqual(detail, { code: 11128, msg: 'Illegal API invocation' })
    assert.equal(failureOf(400, detail).message, 'CodeBuddy 请求被拒（HTTP 400）：Illegal API invocation')
  })

  it('JSON 只有 code → 文案保持现状（code <值>）', async () => {
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response(JSON.stringify({ code: 10086 }), { status: RATE_LIMIT_STATUS }))
    assert.equal(failure.message, 'CodeBuddy 请求被拒（HTTP 429）：code 10086')
  })

  it('JSON 不含 msg / code → 以响应体原文做摘录', async () => {
    const failure = await failureOfResponse(500, new Response(JSON.stringify({ error: { message: 'internal error' } }), { status: 500 }))
    assert.equal(failure.code, 'SERVER')
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 500）：{"error":{"message":"internal error"}}')
  })

  it('非 JSON 文本响应体 → 摘录压成一行：折叠空白、去掉控制字符', async () => {
    const body = '<html>\n\t\u0000\u0007Too   many\r\nrequests\u001b[0m</html>'
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response(body, { status: RATE_LIMIT_STATUS }))
    assert.equal(failure.code, 'RATE_LIMIT')
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 429）：<html> Too many requests[0m</html>')
  })

  it('超长响应体 → 摘录不超过上限', async () => {
    const body = 'a'.repeat(150) + '\n' + 'b'.repeat(150)
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response(body, { status: RATE_LIMIT_STATUS }))
    const excerpt = excerptOf(failure.message)
    assert.equal(excerpt, 'a'.repeat(150) + ' ' + 'b'.repeat(EXCERPT_MAX_LENGTH - 151))
    assert.ok(excerpt.length <= EXCERPT_MAX_LENGTH)
  })

  it('空响应体 → 明确写出上游未返回说明', async () => {
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response('', { status: RATE_LIMIT_STATUS }))
    assert.equal(failure.code, 'RATE_LIMIT')
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 429）：' + NO_UPSTREAM_DETAIL)
  })

  it('仅空白的响应体 → 视同空响应体', async () => {
    const failure = await failureOfResponse(RATE_LIMIT_STATUS, new Response(' \n\t\r\n', { status: RATE_LIMIT_STATUS }))
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 429）：' + NO_UPSTREAM_DETAIL)
  })

  it('响应体读取失败 → 明确写出上游未返回说明，不抛出读取异常', async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.error(new Error('socket hang up'))
      },
    })
    const detail = await readErrorDetail(new Response(stream, { status: RATE_LIMIT_STATUS }))
    assert.deepEqual(detail, {})
    const failure = failureOf(RATE_LIMIT_STATUS, detail)
    assert.equal(failure.code, 'RATE_LIMIT')
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 429）：' + NO_UPSTREAM_DETAIL)
  })

  it('无上游说明时仍追加调用方提示（hint）', () => {
    const failure = failureOf(400, {}, '该模型可能不支持图片输入')
    assert.equal(failure.message, 'CodeBuddy 请求失败（HTTP 400）：' + NO_UPSTREAM_DETAIL + '（该模型可能不支持图片输入）')
  })
})
