import { SCHEDULE_REQUEST_TIMEOUT_MS } from '../../constants.js'

export async function discardBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel()
  } catch {

  }
}

export function resolveTimeout(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : SCHEDULE_REQUEST_TIMEOUT_MS
}

export function looksLikeHtmlPage(contentType: string, body: string): boolean {
  if (/text\/html/i.test(contentType)) return true
  return /^\s*<(?:!doctype\s+html|html)\b/i.test(body)
}

export function describeNetworkError(error: unknown): string {
  if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return '请求超时或被中止'
  }
  return error instanceof Error ? error.message : String(error)
}
