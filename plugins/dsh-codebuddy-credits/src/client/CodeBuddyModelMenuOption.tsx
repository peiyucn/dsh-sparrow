import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { OwnerOf } from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-model-selection/client'
import { MODEL_MENU_PANE_KEY, PROVIDER_ID } from '../constants.js'
import { openModelMenuPane, providerFromDirectory, type ModelDirectoryStoreLike } from './model-menu.js'
import { CCB_CLASS } from './styles.js'

type ModelMenuOptions = OwnerOf<'conversation.input.model.options'>

export interface CodeBuddyModelMenuOptionProps extends ModelMenuOptions {
  t: (key: string, vars?: Record<string, string>) => string
  sessionId?: string
  directoryFor?: (sessionId: string) => ModelDirectoryStoreLike | undefined
}

export function CodeBuddyModelMenuOption({
  t,
  sessionId,
  directoryFor,
  locked,
  openPane,
}: CodeBuddyModelMenuOptionProps) {
  const directory = useMemo(() => {
    if (directoryFor === undefined || sessionId === undefined || sessionId === '') return undefined
    try {
      return directoryFor(sessionId)
    } catch {
      return undefined
    }
  }, [directoryFor, sessionId])
  const subscribe = useCallback((listener: () => void) => {
    if (directory === undefined) return () => {}
    return directory.subscribe(listener)
  }, [directory])
  const getProvider = useCallback(() => providerFromDirectory(directory), [directory])
  const provider = useSyncExternalStore(subscribe, getProvider, getProvider)
  if (provider !== PROVIDER_ID) return null
  return (
    <button
      type="button"
      role="menuitem"
      data-model-menu-pane={MODEL_MENU_PANE_KEY}
      disabled={locked}
      className={CCB_CLASS.menuOption}
      onClick={() => { if (!locked) openModelMenuPane(openPane, t('modelMenu.entry')) }}
    >
      <span className={CCB_CLASS.menuOptionLabel}>{t('modelMenu.entry')}</span>
      <span className={CCB_CLASS.menuChevron} aria-hidden="true">›</span>
    </button>
  )
}
