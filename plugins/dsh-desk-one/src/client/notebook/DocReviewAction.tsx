
import { useState } from 'react'
import type { ReactNode } from 'react'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import { IconChevronDownOutlineRegular, IconEditOutlineRegular, Menu, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { DeskGlyph } from '../brand.js'
import { messageOf } from '../app/utils.js'
import type { NotebookApi } from './api.js'
import type { ReviewBridge } from './review-bridge.js'
import type { WorkspaceAccess } from './workspaces.js'
import { findWorkspaceForPath, relativeToWorkspace } from './workspaces.js'
import type { FileEditBridge } from '../file-edit/bridge.js'


export interface DocReviewActionInjected {
  readonly notebook: NotebookApi
  readonly review: ReviewBridge
  readonly workspaceAccess: WorkspaceAccess
  readonly fileEdit: FileEditBridge
}

type DocReviewActionProps =
  PropsRuntime<'sidebar.right.tab.document.actions'>
  & InjectFace<DocReviewActionInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>


const REVIEWABLE_SUFFIXES = ['.md', '.markdown', '.txt']


export function DocReviewAction(props: DocReviewActionProps): ReactNode {
  const { absolutePath, sessionId, notebook, review, workspaceAccess, fileEdit, t } = props
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const lower = absolutePath.toLowerCase()
  if (!REVIEWABLE_SUFFIXES.some(suffix => lower.endsWith(suffix))) return null

  const workspace = findWorkspaceForPath(workspaceAccess.list(), absolutePath)
  if (workspace === undefined) return null
  const relativePath = relativeToWorkspace(absolutePath, workspace.path)
  const label = failed ?? t('review.entryLabel')

  const openReview = (): void => {
    setMenuOpen(false)
    setBusy(true)
    setFailed(null)
    void notebook.open({ workspaceId: workspace.workspaceId, path: relativePath }).then(({ file }) => (
      review.open({ path: relativePath, fileId: file.id, workspaceId: workspace.workspaceId })
    )).then((result) => {
      if (!result.ok) setFailed(result.message ?? t('review.openFailed'))
    }, (cause: unknown) => {
      setFailed(messageOf(cause))
    }).finally(() => setBusy(false))
  }

  const openEdit = (): void => {
    setMenuOpen(false)
    setBusy(true)
    setFailed(null)
    void fileEdit.open({ sessionId, path: absolutePath }).then((result) => {
      if (!result.ok) setFailed(result.message ?? t('edit.openFailed'))
    }).finally(() => setBusy(false))
  }

  const expanded = menuOpen && !busy

  return (
    <Menu
      className="dsh-desk-review-header-actions"
      open={expanded}
      onClose={() => setMenuOpen(false)}
      align="end"
      portal
      autoFocus
      dense
      items={[
        {
          id: 'annotate',
          icon: <DeskGlyph size={16} strokeWidth={2} tone="brand" />,
          label: t('review.annotate'),
        },
        {
          id: 'edit',
          icon: <IconEditOutlineRegular size={16} />,
          label: t('review.edit'),
        },
      ]}
      onSelect={(id) => {
        if (id === 'annotate') openReview()
        else if (id === 'edit') openEdit()
      }}
      anchor={(
        <span className="dsh-desk-review-entry">
          <Tooltip label={label} side="bottom" delayMs={500}>
            <button
              type="button"
              className="dsh-desk-review-tool dsh-desk-review-tool-arrow"
              aria-label={t('review.entryLabel')}
              aria-haspopup="menu"
              aria-expanded={expanded}
              disabled={busy}
              onClick={() => setMenuOpen(value => !value)}
            >
              <DeskGlyph size={16} strokeWidth={2} tone="brand" />
              <IconChevronDownOutlineRegular size={14} />
            </button>
          </Tooltip>
        </span>
      )}
    />
  )
}
