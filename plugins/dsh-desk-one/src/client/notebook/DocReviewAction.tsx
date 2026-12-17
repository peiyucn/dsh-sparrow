import { useState } from 'react'
import type { ReactNode } from 'react'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import { Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { DeskGlyph } from '../brand.js'
import type { FileEditBridge } from '../file-edit/bridge.js'

export interface DocReviewActionInjected {
  readonly fileEdit: FileEditBridge
}

type DocReviewActionProps =
  PropsRuntime<'sidebar.right.tab.document.actions'>
  & InjectFace<DocReviewActionInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>

const REVIEWABLE_SUFFIXES = ['.md', '.markdown', '.txt']

export function DocReviewAction(props: DocReviewActionProps): ReactNode {
  const { absolutePath, sessionId, fileEdit, t } = props
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  const lower = absolutePath.toLowerCase()
  if (!REVIEWABLE_SUFFIXES.some(suffix => lower.endsWith(suffix))) return null

  const label = failed ?? t('review.entryLabel')
  const openRevision = (): void => {
    setBusy(true)
    setFailed(null)
    void fileEdit.open({ sessionId, path: absolutePath, absolutePath }).then((result) => {
      if (!result.ok) setFailed(result.message ?? t('review.openFailed'))
    }).finally(() => setBusy(false))
  }

  return (
    <span className="dsh-desk-review-header-actions">
      <span className="dsh-desk-review-entry">
        <Tooltip label={label} side="bottom" delayMs={500}>
          <button
            type="button"
            className="dsh-desk-review-tool"
            aria-label={t('review.entryLabel')}
            disabled={busy}
            onClick={openRevision}
          >
            <DeskGlyph size={16} strokeWidth={2} tone="brand" />
          </button>
        </Tooltip>
      </span>
    </span>
  )
}
