import { useSyncExternalStore, type ReactElement } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { DeskGlyph } from '../brand.js'
import { editTabDirty, subscribeEditTabDirty } from './draft.js'

type FileEditTabTitleProps = PropsRuntime<'sidebar.right.pane.tab.title'> & PropsLocale<typeof LOCALE_NAMESPACE>

export function FileEditTabTitle(props: FileEditTabTitleProps): ReactElement {
  const { tab } = props.useTabInfo()
  const dirty = useSyncExternalStore(
    subscribeEditTabDirty,
    () => editTabDirty(tab.contentId),
    () => false,
  )
  return (
    <span className="dsh-desk-edit-tabtitle" data-dirty={dirty ? 'true' : 'false'}>
      <DeskGlyph size={16} strokeWidth={2} tone="brand" />
      <span>{tab.title}</span>
      {dirty ? <span className="dsh-desk-edit-tabdot" aria-hidden="true" /> : null}
    </span>
  )
}
