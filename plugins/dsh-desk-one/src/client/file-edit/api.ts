import { ROUTES } from '../../constants.js'
import type {
  FileEditPathRequest, FileEditReadResponse, FileEditResolveResponse, FileEditWriteRequest, FileEditWriteResponse,
} from '../../file-edit-contract.js'
import { postJson } from '../http.js'

export interface FileEditApi {
  resolve(input: FileEditPathRequest): Promise<FileEditResolveResponse>
  read(input: FileEditPathRequest): Promise<FileEditReadResponse>
  write(input: FileEditWriteRequest): Promise<FileEditWriteResponse>
}

export const fileEditApi: FileEditApi = {
  resolve(input) {
    return postJson<FileEditResolveResponse>(ROUTES.fileEditResolve, input)
  },
  read(input) {
    return postJson<FileEditReadResponse>(ROUTES.fileEditRead, input)
  },
  write(input) {
    return postJson<FileEditWriteResponse>(ROUTES.fileEditWrite, input)
  },
}
