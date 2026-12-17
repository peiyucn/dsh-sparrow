import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { SidebarRightTabDefinition } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { FileEditTab, type FileEditInjected } from './FileEditTab.js'
import { FileEditTabTitle } from './FileEditTabTitle.js'
import { FILE_EDIT_ADDRESS_PATTERN, FILE_EDIT_TAB_ID, FILE_EDIT_TAB_KIND, fileEditTitle } from './address.js'

export function mountFileEditTab(ctx: ClientContext, deps: FileEditInjected): void {
  const definition: SidebarRightTabDefinition = {
    id: FILE_EDIT_TAB_ID,
    kind: FILE_EDIT_TAB_KIND,
    patterns: [FILE_EDIT_ADDRESS_PATTERN],
    priority: 'extension',
    title: fileEditTitle,
    keepMounted: true,
  }
  ctx.effect(() => ctx.sidebarRightTabs.register(definition), 'dsh-desk-one: file edit tab')
  ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: FILE_EDIT_TAB_ID,
    locale: LOCALE_NAMESPACE,
    inject: () => deps,
  }, FileEditTab))
  ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab.title',
    key: FILE_EDIT_TAB_ID,
    locale: LOCALE_NAMESPACE,
  }, FileEditTabTitle))
}
