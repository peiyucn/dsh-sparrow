import type { Context } from '@deepseek-ai/cordis'
import type { FileSystem, FsInfo, FsTarget, FsVersion } from '@deepseek-ai/dsh-fs'
import type {} from '@deepseek-ai/dsh-fs'
import type {} from '@deepseek-ai/dsh-sandbox-policy'
import type { SandboxPolicyService } from '@deepseek-ai/dsh-sandbox-policy'
import type {} from '@deepseek-ai/dsh-session'
import type { SessionId } from '@deepseek-ai/dsh-session'
import { FILE_EDIT_MAX_BYTES } from '../constants.js'
import {
  isEditableFilePath, type FileEditPathRequest, type FileEditReadResponse,
  type FileEditResolveResponse, type FileEditWriteRequest, type FileEditWriteResponse,
} from '../file-edit-contract.js'
import { decodeFileEditText, encodeFileEditText } from '../file-edit-text.js'
import { DeskError } from './http.js'

interface SessionLike {
  readonly id?: string
  readonly header?: { readonly cwd?: string }
}

interface WorkingDirectoryLike {
  readonly get?: (session: unknown) => string | undefined
}

interface LocatedFile {
  readonly fs: FileSystem
  readonly session: SessionLike
  readonly target: FsTarget
  readonly absolutePath: string
  readonly info: FsInfo
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function fsCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined
  const code = (error as { readonly code?: unknown }).code
  return typeof code === 'string' ? code : undefined
}

function translateFsError(error: unknown): unknown {
  const code = fsCode(error)
  if (code === 'FS_STALE_VERSION') {
    return new DeskError('FILE_EDIT_CONFLICT', '磁盘上的文件已变化，请重新读取后再保存', 409)
  }
  if (code === 'FS_TOO_LARGE') {
    return new DeskError('FILE_EDIT_TOO_LARGE', '文件超过 1 MB，无法编辑', 413)
  }
  if (code === 'FS_SANDBOX_DENIED' || code === 'FS_PERMISSION_DENIED') {
    return new DeskError('FILE_EDIT_DENIED', messageOf(error), 403)
  }
  if (code === 'FS_NOT_FOUND') {
    return new DeskError('FILE_EDIT_NOT_FOUND', messageOf(error), 404)
  }
  if (code === 'FS_NOT_TEXT' || code === 'FS_NOT_REGULAR_FILE' || code === 'FS_NOT_DIRECTORY') {
    return new DeskError('FILE_EDIT_UNSUPPORTED', messageOf(error), 400)
  }
  return error
}

export class FileEditHost {
  constructor(private readonly ctx: Context) {}

  private fs(): FileSystem {
    const fs = this.ctx.get('fs') as FileSystem | undefined
    if (fs === undefined) {
      throw new DeskError('FILE_EDIT_UNAVAILABLE', '当前宿主没有文件系统服务，无法编辑文件', 503)
    }
    return fs
  }

  private session(sessionId: string): SessionLike {
    const session = this.ctx.sessions.get(sessionId as SessionId) as unknown as SessionLike | undefined
    if (session === undefined) {
      throw new DeskError('UNKNOWN_SESSION', '会话不在当前进程中，无法编辑文件', 404)
    }
    return session
  }

  private cwd(session: SessionLike): string | undefined {
    const workingDirectory = this.ctx.get('workingDirectory') as WorkingDirectoryLike | undefined
    return workingDirectory?.get?.(session) ?? session.header?.cwd
  }

  private policy(session: SessionLike): ReturnType<SandboxPolicyService['resolve']> | undefined {
    const sandboxPolicy = this.ctx.get('sandboxPolicy') as SandboxPolicyService | undefined
    return sandboxPolicy?.resolve({ session: session as never })
  }

  private async locate(input: FileEditPathRequest): Promise<LocatedFile> {
    const fs = this.fs()
    const session = this.session(input.sessionId)
    const cwd = this.cwd(session)
    const target = await fs.resolve(input.path, cwd === undefined ? {} : { cwd }).catch((error: unknown) => {
      throw translateFsError(error)
    })
    const absolutePath = fs.processPath(target)
    const info = await fs.stat(target).catch((error: unknown) => {
      throw translateFsError(error)
    })
    if (info === undefined) {
      throw new DeskError('FILE_EDIT_NOT_FOUND', '文件不存在', 404)
    }
    if (info.type !== 'file') {
      throw new DeskError('FILE_EDIT_UNSUPPORTED', '只能编辑普通文件', 400)
    }
    return { fs, session, target, absolutePath, info }
  }

  async resolve(input: FileEditPathRequest): Promise<FileEditResolveResponse> {
    const { absolutePath } = await this.locate(input)
    if (!isEditableFilePath(absolutePath)) {
      throw new DeskError('FILE_EDIT_UNSUPPORTED', '只支持 .md、.markdown 与 .txt 文件', 400)
    }
    return { absolutePath }
  }

  async read(input: FileEditPathRequest): Promise<FileEditReadResponse> {
    const { fs, session, target, absolutePath, info } = await this.locate(input)
    if (!isEditableFilePath(absolutePath)) {
      throw new DeskError('FILE_EDIT_UNSUPPORTED', '只支持 .md、.markdown 与 .txt 文件', 400)
    }
    if (info.size !== undefined && info.size > FILE_EDIT_MAX_BYTES) {
      throw new DeskError('FILE_EDIT_TOO_LARGE', '文件超过 1 MB，无法编辑', 413)
    }
    const bytes = await fs.readBytes(target, undefined, FILE_EDIT_MAX_BYTES).catch((error: unknown) => {
      throw translateFsError(error)
    })
    const decoded = decodeFileEditText(bytes)
    if (decoded === undefined) {
      throw new DeskError('FILE_EDIT_NOT_TEXT', '文件不是可编辑的 UTF-8 文本', 400)
    }
    const policy = this.policy(session)
    return {
      absolutePath,
      version: String(info.version),
      text: decoded.text,
      newline: decoded.newline,
      bom: decoded.bom,
      readOnly: policy === undefined || policy.mode === 'read-only',
    }
  }

  async write(input: FileEditWriteRequest): Promise<FileEditWriteResponse> {
    const { fs, session, target, absolutePath } = await this.locate(input)
    if (!isEditableFilePath(absolutePath)) {
      throw new DeskError('FILE_EDIT_UNSUPPORTED', '只支持 .md、.markdown 与 .txt 文件', 400)
    }
    const policy = this.policy(session)
    if (policy === undefined) {
      throw new DeskError('FILE_EDIT_UNAVAILABLE', '当前宿主没有沙箱策略服务，无法保存文件', 503)
    }
    if (policy.mode === 'read-only') {
      throw new DeskError('FILE_EDIT_DENIED', '当前会话的文件策略为只读，无法保存', 403)
    }
    const content = encodeFileEditText(input.text, input.newline, input.bom)
    if (new TextEncoder().encode(content).byteLength > FILE_EDIT_MAX_BYTES) {
      throw new DeskError('FILE_EDIT_TOO_LARGE', '保存后的内容超过 1 MB 上限', 413)
    }
    const outcome = await fs.writeText(
      target,
      content,
      { createMode: 0o644, expected: { kind: 'replaceIfVersion', version: input.expectedVersion as FsVersion } },
      undefined,
      policy,
    ).catch((error: unknown) => {
      throw translateFsError(error)
    })
    return { absolutePath, version: String(outcome.version) }
  }
}
