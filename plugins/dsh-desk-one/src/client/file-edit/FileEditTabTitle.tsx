import { useSyncExternalStore, type ReactElement } from 'react'
import { IconEditOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { LOCALE_NAMESPACE } from '../../constants.js'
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
      <IconEditOutlineRegular size={16} />
      <span>{tab.title}</span>
      {dirty ? <span className="dsh-desk-edit-tabdot" aria-hidden="true" /> : null}
    </span>
  )
}
