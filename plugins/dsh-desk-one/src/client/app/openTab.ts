import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { PANEL_ID, TAB_STORAGE_KEY } from '../../constants.js'
import { requestPanelReset } from './panelReset.js'
import type { Tab } from './types.js'

export function openDeskTab(ctx: ClientContext, tab: Tab): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(TAB_STORAGE_KEY, tab)
  } catch {

  }
  const layout = ctx.get('layout') as { selectPanel?: (panelId: string) => void } | undefined
  layout?.selectPanel?.(PANEL_ID)
  requestPanelReset(tab)
}
