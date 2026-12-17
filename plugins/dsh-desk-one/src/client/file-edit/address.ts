import { parseFileAddress, sessionFileAddress } from '@deepseek-ai/dsh-util-workspace-path'
import { fileEditBaseName } from '../../file-edit-contract.js'

const FILE_ADDRESS_PREFIX = 'dsh-resource://file/'
const EDIT_ADDRESS_PREFIX = 'dsh-resource://desk-one-edit/'

export const FILE_EDIT_TAB_ID = 'dsh-desk-one-file-edit'

export const FILE_EDIT_TAB_KIND = 'desk-one-edit'

export const FILE_EDIT_ADDRESS_PATTERN = 'dsh-resource://desk-one-edit/**'

export interface FileEditAddress {
  readonly sessionId: string
  readonly path: string
}

export function fileEditAddress(sessionId: string, path: string): string {
  return sessionFileAddress(sessionId, path).replace(FILE_ADDRESS_PREFIX, EDIT_ADDRESS_PREFIX)
}

export function parseFileEditAddress(address: string): FileEditAddress | undefined {
  if (!address.startsWith(EDIT_ADDRESS_PREFIX)) return undefined
  const parsed = parseFileAddress(FILE_ADDRESS_PREFIX + address.slice(EDIT_ADDRESS_PREFIX.length))
  if (parsed?.scope !== 'session') return undefined
  return { sessionId: parsed.sessionId, path: parsed.path }
}

export function fileEditTitle(address: string): string {
  const parsed = parseFileEditAddress(address)
  return parsed === undefined ? address : fileEditBaseName(parsed.path)
}

export function fileEditResourceAddress(sessionId: string, path: string): string {
  return sessionFileAddress(sessionId, path)
}
