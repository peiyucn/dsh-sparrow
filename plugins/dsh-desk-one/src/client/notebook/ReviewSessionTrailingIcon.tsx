

import { useEffect, useState, type ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { DeskGlyph } from '../brand.js'
import { isAnnotatedReviewSession, subscribeReviewSessions } from './review/sessions.js'

interface ReviewSessionTrailingIconProps extends PropsLocale<typeof LOCALE_NAMESPACE> {
  readonly sessionId: string
  readonly useSessionStatus?: (selector: (statuses: ReadonlyMap<string, { readonly running?: boolean; readonly pendingInteraction?: unknown }>) => boolean) => boolean
}

export function ReviewSessionTrailingIcon({ sessionId, t, useSessionStatus }: ReviewSessionTrailingIconProps): ReactNode {
  const [, setVersion] = useState(0)
  useEffect(() => subscribeReviewSessions(() => { setVersion(value => value + 1) }), [])
  const busy = useSessionStatus === undefined
    ? false
    : useSessionStatus(statuses => {
        const status = statuses.get(sessionId)
        return status !== undefined && (status.running === true || status.pendingInteraction !== undefined)
      })
  if (!isAnnotatedReviewSession(sessionId) || !busy) return null
  return (
    <span className="dsh-desk-review-session-mark dsh-desk-review-session-mark-trailing" title={t('sessions.reviewMark')} aria-hidden="true">
      <DeskGlyph size={13} />
    </span>
  )
}
