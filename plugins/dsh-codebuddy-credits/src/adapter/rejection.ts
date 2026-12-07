

import { LlmError } from '@deepseek-ai/dsh-llm'


const RATE_LIMIT_STATUS = 429
const SERVER_STATUS_MIN = 500


export interface ErrorDetail {
  code?: unknown
  msg?: string
}


export async function readErrorDetail(response: Response): Promise<ErrorDetail> {
  try {
    const body = await response.json() as { code?: unknown; msg?: unknown }
    return {
      ...(body.code === undefined ? {} : { code: body.code }),
      ...(body.msg === undefined ? {} : { msg: String(body.msg) }),
    }
  } catch {

    return {}
  }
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
    : 'CodeBuddy 请求失败（HTTP ' + String(status) + '）'
  throw LlmError.fromFailure({ message: hint === undefined ? base : base + '（' + hint + '）', code: rejectionCode(status), status })
}
