import type { IncomingMessage, ServerResponse } from 'node:http'
import { FILE_EDIT_WRITE_BODY_BYTES, ROUTES } from '../constants.js'
import type {
  FileEditPathRequest, FileEditWriteRequest,
} from '../file-edit-contract.js'
import { DeskError, bodyObject, readJsonBody, sendJson } from './http.js'
import type { DeskRouteContext, DeskRouteEntry } from './router.js'

function hostOf(route: DeskRouteContext) {
  const host = route.fileEdit
  if (host === undefined) throw new DeskError('FILE_EDIT_UNAVAILABLE', '文件编辑服务不可用', 503)
  return host
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value === '') throw new DeskError('BAD_BODY', `缺少 ${field}`)
  return value
}

function pathRequest(body: unknown): FileEditPathRequest {
  const object = bodyObject<Record<string, unknown>>(body, '请求体必须是对象')
  return {
    sessionId: requiredString(object.sessionId, 'sessionId'),
    path: requiredString(object.path, 'path'),
  }
}

async function resolveRoute(route: DeskRouteContext, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = pathRequest(await readJsonBody(req))
  sendJson(res, 200, await hostOf(route).resolve(body))
}

async function readRoute(route: DeskRouteContext, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = pathRequest(await readJsonBody(req))
  sendJson(res, 200, await hostOf(route).read(body))
}

async function writeRoute(route: DeskRouteContext, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const raw = bodyObject<Record<string, unknown>>(await readJsonBody(req, FILE_EDIT_WRITE_BODY_BYTES), '请求体必须是对象')
  const base = pathRequest(raw)
  if (typeof raw.text !== 'string') throw new DeskError('BAD_BODY', '缺少 text')
  if (typeof raw.expectedVersion !== 'string' || raw.expectedVersion === '') throw new DeskError('BAD_BODY', '缺少 expectedVersion')
  if (raw.newline !== 'lf' && raw.newline !== 'crlf') throw new DeskError('BAD_BODY', 'newline 必须是 lf 或 crlf')
  if (typeof raw.bom !== 'boolean') throw new DeskError('BAD_BODY', '缺少 bom')
  const input: FileEditWriteRequest = {
    ...base,
    text: raw.text,
    expectedVersion: raw.expectedVersion,
    newline: raw.newline,
    bom: raw.bom,
  }
  sendJson(res, 200, await hostOf(route).write(input))
}

export const FILE_EDIT_ROUTES: readonly DeskRouteEntry[] = [
  { method: 'POST', path: ROUTES.fileEditResolve, handle: resolveRoute },
  { method: 'POST', path: ROUTES.fileEditRead, handle: readRoute },
  { method: 'POST', path: ROUTES.fileEditWrite, handle: writeRoute },
]
