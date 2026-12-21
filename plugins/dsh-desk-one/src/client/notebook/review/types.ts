

import type { NotebookApi } from '../api.js'
import type { ReviewBridge } from '../review-bridge.js'
import type { DraftTextAnchor } from '../../../notebook-contract.js'


export interface NoteReviewInjected {
  readonly notebook: NotebookApi
  readonly bridge: ReviewBridge
  readonly sessionId: string
}


export type OverlayKind = 'annotations' | 'records' | 'diff'



export interface ComposeTarget {
  readonly quote: string
  readonly startLine?: number
  readonly endLine?: number
  readonly quoteOccurrence?: number
  readonly textAnchor?: DraftTextAnchor

  readonly editingId?: string
}


export interface SelectionTarget {
  readonly quote: string
  readonly startLine?: number
  readonly endLine?: number
  readonly quoteOccurrence?: number
  readonly textAnchor?: DraftTextAnchor

  readonly rect: { readonly top: number; readonly left: number }
}


export interface ReviewTarget {
  readonly path: string
  readonly fileId: string
  readonly workspaceId: string
}
