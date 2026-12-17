import { messageOf } from '../app/utils.js'
import { fileEditApi } from './api.js'
import { FILE_EDIT_TAB_KIND, fileEditAddress } from './address.js'

export interface FileEditSidebarLike {
  openResource(address: string, options?: { readonly kind?: string }): void
}

export interface FileEditOpenInput {
  readonly sessionId: string
  readonly path: string
  readonly absolutePath?: string
}

export interface FileEditOpenResult {
  readonly ok: boolean
  readonly message?: string
}

export interface FileEditBridge {
  open(input: FileEditOpenInput): Promise<FileEditOpenResult>
  attachSidebar(service: FileEditSidebarLike): () => void
}

export function createFileEditBridge(): FileEditBridge {
  let sidebarRight: FileEditSidebarLike | undefined
  return {
    async open(input) {
      if (sidebarRight === undefined) return { ok: false, message: '右栏尚未就绪' }
      try {
        const absolutePath = input.absolutePath ?? (await fileEditApi.resolve({ sessionId: input.sessionId, path: input.path })).absolutePath
        sidebarRight.openResource(fileEditAddress(input.sessionId, absolutePath), { kind: FILE_EDIT_TAB_KIND })
        return { ok: true }
      } catch (error) {
        return { ok: false, message: messageOf(error) }
      }
    },
    attachSidebar(service) {
      sidebarRight = service
      return () => { if (sidebarRight === service) sidebarRight = undefined }
    },
  }
}
