import { MODEL_MENU_PANE_KEY, PROVIDER_ID } from '../constants.js'

export interface ModelDirectorySnapshot {
  current: unknown
}

export interface ModelDirectoryStoreLike {
  getSnapshot(): ModelDirectorySnapshot
  subscribe(listener: () => void): () => void
}

export interface ModelMenuPaneTarget {
  key: string
  title: string
}

export function selectedProviderId(snapshot: { current?: unknown } | undefined): string | undefined {
  const current = snapshot?.current
  if (typeof current !== 'object' || current === null) return undefined
  const provider = (current as { provider?: unknown }).provider
  return typeof provider === 'string' ? provider : undefined
}

export function isCodeBuddyProviderSelected(snapshot: { current?: unknown } | undefined): boolean {
  return selectedProviderId(snapshot) === PROVIDER_ID
}

export function providerFromDirectory(directory: ModelDirectoryStoreLike | undefined): string | undefined {
  if (directory === undefined) return undefined
  try {
    return selectedProviderId(directory.getSnapshot())
  } catch {
    return undefined
  }
}

export function openModelMenuPane(openPane: (pane: ModelMenuPaneTarget) => void, title: string): void {
  openPane({ key: MODEL_MENU_PANE_KEY, title })
}
