import type { FileEditNewline, FileEditSaveNewline } from './file-edit-contract.js'

export interface DecodedFileEditText {
  readonly text: string
  readonly bom: boolean
  readonly newline: FileEditNewline
}

export function normalizeFileEditNewlines(text: string): string {
  return text.replace(/\r\n?/gu, '\n')
}

export function fileEditNewlineOf(text: string): FileEditNewline {
  let crlf = 0
  let lf = 0
  let cr = 0
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index)
    if (code === 13) {
      if (text.charCodeAt(index + 1) === 10) {
        crlf += 1
        index += 1
      } else {
        cr += 1
      }
    } else if (code === 10) {
      lf += 1
    }
  }
  if (crlf + lf + cr === 0) return 'none'
  if (crlf > 0 && lf === 0 && cr === 0) return 'crlf'
  if (crlf === 0 && cr === 0) return 'lf'
  return 'mixed'
}

export function decodeFileEditText(bytes: Uint8Array): DecodedFileEditText | undefined {
  const bom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bom ? bytes.subarray(3) : bytes)
  } catch {
    return undefined
  }
  if (text.includes('\u0000')) return undefined
  return {
    text: normalizeFileEditNewlines(text),
    bom,
    newline: fileEditNewlineOf(text),
  }
}

export function encodeFileEditText(text: string, newline: FileEditSaveNewline, bom: boolean): string {
  const normalized = normalizeFileEditNewlines(text)
  const body = newline === 'crlf' ? normalized.replace(/\n/gu, '\r\n') : normalized
  return `${bom ? '\uFEFF' : ''}${body}`
}
