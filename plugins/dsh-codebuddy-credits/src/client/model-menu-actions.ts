import { setMaxMode } from './maxMode.js'
import { refreshModels } from './refresh-models.js'

export type ModelMenuTranslate = (key: string, vars?: Record<string, string>) => string

export interface MaxModeToggleOptions {
  locked: boolean
  enabled: boolean
  reportFailure: (message: string) => void
  failureMessage: string
}

export async function toggleMaxModeFromMenu(options: MaxModeToggleOptions): Promise<void> {
  if (options.locked) return
  try {
    await setMaxMode(!options.enabled)
  } catch {
    options.reportFailure(options.failureMessage)
  }
}

export interface ModelMenuRefreshOutcome {
  attempted: boolean
  failed: boolean
  note?: string
}

export interface ModelRefreshOptions {
  locked: boolean
  reportFailure: (message: string) => void
  t: ModelMenuTranslate
}

export async function refreshModelsFromMenu(options: ModelRefreshOptions): Promise<ModelMenuRefreshOutcome> {
  if (options.locked) return { attempted: false, failed: false }
  const outcome = await refreshModels()
  if (!outcome.ok) {
    options.reportFailure(outcome.error ?? options.t('models.failed'))
    return { attempted: true, failed: true }
  }
  return {
    attempted: true,
    failed: false,
    note: outcome.changed
      ? options.t('models.updated', { count: String(outcome.models.length) })
      : options.t('models.latest'),
  }
}
