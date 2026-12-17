export type FileEditNewline = 'lf' | 'crlf' | 'mixed' | 'none'

export type FileEditSaveNewline = 'lf' | 'crlf'

export interface FileEditPathRequest {
  readonly sessionId: string
  readonly path: string
}

export interface FileEditResolveResponse {
  readonly absolutePath: string
}

export interface FileEditReadResponse {
  readonly absolutePath: string
  readonly version: string
  readonly text: string
  readonly newline: FileEditNewline
  readonly bom: boolean
  readonly readOnly: boolean
}

export interface FileEditWriteRequest extends FileEditPathRequest {
  readonly text: string
  readonly expectedVersion: string
  readonly newline: FileEditSaveNewline
  readonly bom: boolean
}

export interface FileEditWriteResponse {
  readonly version: string
  readonly absolutePath: string
}

export interface FileEditDraft {
  readonly absolutePath: string
  readonly text: string
  readonly baseVersion: string
  readonly newline: FileEditNewline
  readonly bom: boolean
  readonly savedAt: number
}

export function isEditableFilePath(path: string): boolean {
  return /\.(?:md|markdown|txt)$/iu.test(path)
}

export function fileEditBaseName(path: string): string {
  const segments = path.split(/[\\/]/u).filter(segment => segment.length > 0)
  return segments[segments.length - 1] ?? path
}
