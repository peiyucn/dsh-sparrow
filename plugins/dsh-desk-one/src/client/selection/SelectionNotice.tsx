import { useSyncExternalStore, type ReactElement } from 'react'
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import {
  dismissSelectionNotice, selectionNoticeSnapshot, subscribeSelectionNotice,
} from './notice.js'

export function SelectionNotice(): ReactElement | null {
  const notice = useSyncExternalStore(subscribeSelectionNotice, selectionNoticeSnapshot, () => null)
  if (notice === null) return null
  return (
    <Toast
      key={notice.serial}
      text={notice.text}
      {...(notice.success ? { tone: 'success' as const } : {})}
      onDone={() => { dismissSelectionNotice(notice.serial) }}
    />
  )
}
