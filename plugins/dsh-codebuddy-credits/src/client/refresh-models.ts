import { API_PREFIX } from '../constants.js'
import { CLIENT_ACTION_TIMEOUT_MS, fetchLocal } from './fetch-timeout.js'
import { syncModelFacts, type ModelFactView } from './model-facts.js'

const REFRESH_URL = `${API_PREFIX}/refresh-models`

export interface ModelRefreshOutcome {
  ok: boolean
  changed: boolean
  models: ModelFactView[]
  error?: string
}

export async function refreshModels(): Promise<ModelRefreshOutcome> {
  try {
    const response = await fetchLocal(REFRESH_URL, { method: 'POST' }, CLIENT_ACTION_TIMEOUT_MS)
    const payload = await response.json().catch(() => null) as
      { error?: string; changed?: boolean; models?: ModelFactView[] } | null
    if (!response.ok) {
      const error = payload?.error
      return {
        ok: false,
        changed: false,
        models: [],
        ...(error === undefined ? {} : { error }),
      }
    }
    const models = Array.isArray(payload?.models) ? payload.models : []
    syncModelFacts(models)
    return {
      ok: true,
      changed: payload?.changed === true,
      models,
    }
  } catch {
    return { ok: false, changed: false, models: [] }
  }
}
