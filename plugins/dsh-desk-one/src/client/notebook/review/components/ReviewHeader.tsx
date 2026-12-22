

import type { ReactElement } from 'react'
import {
  Button, IconCopyOutlineRegular, IconRefreshOutlineRegular, Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { DeskTranslator } from '../../../app/types.js'


const TOOLTIP_DELAY_MS = 400


export function ReviewHeader(props: {
  readonly t: DeskTranslator
  readonly path: string
  readonly title: string | undefined
  readonly loading: boolean
  readonly onCopyPath: () => void
  readonly onRefresh: () => void
}): ReactElement {
  const {
    t, path, title, loading, onCopyPath, onRefresh,
  } = props
  return (
    <header className="dsh-desk-review-head">
      <span className="dsh-desk-review-path" title={path}>{title ?? path}</span>
      <Tooltip label={t('review.copyPath')} side="bottom" delayMs={TOOLTIP_DELAY_MS}>
        <Button variant="ghost" size="sm" icon={<IconCopyOutlineRegular />} aria-label={t('review.copyPath')} onClick={onCopyPath} />
      </Tooltip>
      <Tooltip label={t('review.refresh')} side="bottom" delayMs={TOOLTIP_DELAY_MS}>
        <Button variant="ghost" size="sm" icon={<IconRefreshOutlineRegular />} aria-label={t('review.refresh')} disabled={loading} onClick={onRefresh} />
      </Tooltip>
    </header>
  )
}
