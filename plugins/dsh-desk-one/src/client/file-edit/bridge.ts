import { messageOf } from '../app/utils.js'
import { fileEditApi } from './api.js'
import { FILE_EDIT_TAB_KIND, fileEditAddress } from './address.js'
import type { RevisionNavigationParams, RevisionViewMode } from './revision-types.js'

export interface FileEditSidebarLike {
  openResource(address: string, options?: { readonly kind?: string; readonly params?: unknown }): void
}

export interface FileEditOpenInput {
  readonly sessionId: string
  readonly path: string
  readonly absolutePath?: string
  readonly mode?: RevisionViewMode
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
        const params: RevisionNavigationParams | undefined = input.mode === undefined ? undefined : { mode: input.mode }
        sidebarRight.openResource(fileEditAddress(input.sessionId, absolutePath), {
          kind: FILE_EDIT_TAB_KIND,
          ...params === undefined ? {} : { params },
        })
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
