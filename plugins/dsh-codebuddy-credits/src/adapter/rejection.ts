

import { LlmError } from '@deepseek-ai/dsh-llm'


const RATE_LIMIT_STATUS = 429
const SERVER_STATUS_MIN = 500
const EXCERPT_MAX_LENGTH = 200
const NO_UPSTREAM_DETAIL = '上游未返回说明'

const WHITESPACE_RUN = /\s+/gu
const CONTROL_CHARACTER = /\p{Cc}/gu


export interface ErrorDetail {
  code?: unknown
  msg?: string
  excerpt?: string
}


function structuredDetail(body: unknown): ErrorDetail | undefined {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return undefined
  const record = body as { code?: unknown; msg?: unknown }
  if (record.code === undefined && record.msg === undefined) return undefined
  return {
    ...(record.code === undefined ? {} : { code: record.code }),
    ...(record.msg === undefined ? {} : { msg: String(record.msg) }),
  }
}


function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}


function excerptOf(text: string): string | undefined {
  const excerpt = text.replace(WHITESPACE_RUN, ' ').replace(CONTROL_CHARACTER, '').trim().slice(0, EXCERPT_MAX_LENGTH)
  return excerpt.length === 0 ? undefined : excerpt
}


export async function readErrorDetail(response: Response): Promise<ErrorDetail> {
  let text: string
  try {
    text = await response.text()
  } catch {
    return {}
  }
  const structured = structuredDetail(parseJson(text))
  if (structured !== undefined) return structured
  const excerpt = excerptOf(text)
  return excerpt === undefined ? {} : { excerpt }
}


type RejectionCode = 'RATE_LIMIT' | 'SERVER' | 'PROVIDER'


function rejectionCode(status: number): RejectionCode {
  if (status === RATE_LIMIT_STATUS) return 'RATE_LIMIT'
  if (status >= SERVER_STATUS_MIN) return 'SERVER'
  return 'PROVIDER'
}


export function rejectionError(status: number, detail: ErrorDetail, hint?: string): never {
  const text = detail.msg ?? (detail.code === undefined ? '' : 'code ' + String(detail.code))
  const base = text.length > 0
    ? 'CodeBuddy 请求被拒（HTTP ' + String(status) + '）：' + text
    : 'CodeBuddy 请求失败（HTTP ' + String(status) + '）：' + (detail.excerpt ?? NO_UPSTREAM_DETAIL)
  throw LlmError.fromFailure({ message: hint === undefined ? base : base + '（' + hint + '）', code: rejectionCode(status), status })
}
