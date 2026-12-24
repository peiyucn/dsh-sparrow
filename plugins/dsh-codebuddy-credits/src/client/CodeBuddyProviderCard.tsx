

import { useCallback, useEffect, useRef, useState } from 'react'
import { Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import { modelFactsParts } from './format.js'
import { BusyDot } from './BusyDot.js'
import { CLIENT_ACTION_TIMEOUT_MS, fetchLocal } from './fetch-timeout.js'
import { syncModelFacts, type ModelFactView } from './model-facts.js'
import { isRowEditTrigger, shouldAutoExpandSetup } from './settings-row.js'
import { API_PREFIX } from '../constants.js'
import { CCB_CLASS } from './styles.js'

const STATUS_URL = `${API_PREFIX}/status`
const KEY_URL = `${API_PREFIX}/key`
const REMOVE_URL = `${API_PREFIX}/remove-key`
const REFRESH_URL = `${API_PREFIX}/refresh-models`
const AUTO_ADAPT_URL = `${API_PREFIX}/auto-adapt`

const STATUS_CHANGED_EVENT = 'codebuddy-credits-status-changed'

interface CardStatus {
  keyConfigured: boolean
  account?: { enterpriseName?: string; accountType?: string }
  models?: ModelFactView[]
  autoAdapt?: boolean
}

interface CardProps {
  t: (key: string, vars?: Record<string, string>) => string

  keyConfigured?: boolean
}


const LEGAL_API_KEY = /^[\x21-\x7E]+$/

function keyFailure(draft: string): boolean {
  if (draft.length === 0) return false
  const value = draft.trim()
  if (value.length === 0) return true
  return !LEGAL_API_KEY.test(value)
}


function accountTypeLabel(t: CardProps['t'], raw: string | undefined): string | undefined {
  if (raw === undefined) return undefined
  if (raw === 'enterprise' || raw === 'ultimate') return t('account.enterprise')
  if (raw === 'personal') return t('account.personal')
  return raw
}

export function CodeBuddyProviderCard({ t, keyConfigured: ownerKeyConfigured }: CardProps) {
  const [status, setStatus] = useState<CardStatus | undefined>(undefined)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshNote, setRefreshNote] = useState<string | undefined>(undefined)
  const [refreshError, setRefreshError] = useState<string | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [adaptBusy, setAdaptBusy] = useState(false)
  const [autoAdapt, setAutoAdapt] = useState(true)
  const [message, setMessage] = useState<string | undefined>(undefined)
  const [messageKind, setMessageKind] = useState<'error' | 'info'>('info')

  const [savedNotice, setSavedNotice] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async () => {
    try {
      const response = await fetchLocal(STATUS_URL, { cache: 'no-store' })
      if (!response.ok) return
      const payload = await response.json() as CardStatus
      setStatus(payload)
      if (payload.autoAdapt !== undefined) setAutoAdapt(payload.autoAdapt)

      syncModelFacts(payload.models ?? [])
    } catch {

    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])


  const refreshModels = useCallback(async () => {
    if (refreshing) return
    setRefreshing(true)
    setRefreshError(undefined)
    setRefreshNote(undefined)
    try {
      const response = await fetchLocal(REFRESH_URL, { method: 'POST' }, CLIENT_ACTION_TIMEOUT_MS)
      const payload = await response.json().catch(() => null) as
        { error?: string; changed?: boolean; models?: ModelFactView[] } | null
      if (!response.ok) {
        setRefreshError(payload?.error ?? t('models.failed'))
        return
      }
      const list = Array.isArray(payload?.models) ? payload.models : []

      syncModelFacts(list)
      setStatus(previous => previous === undefined ? previous : { ...previous, models: list })
      setRefreshNote(payload?.changed === true
        ? t('models.updated', { count: String(list.length) })
        : t('models.latest'))
    } catch {
      setRefreshError(t('models.failed'))
    } finally {
      setRefreshing(false)
    }
  }, [refreshing, t])


  const toggleAutoAdapt = useCallback(async (enabled: boolean) => {
    if (adaptBusy) return
    setAdaptBusy(true)
    setAutoAdapt(enabled)
    setMessage(undefined)
    try {
      const response = await fetchLocal(AUTO_ADAPT_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ enabled }),
      })
      if (!response.ok) throw new Error('toggle failed')
    } catch {
      setAutoAdapt(!enabled)
      setMessageKind('error')
      setMessage(t('autoAdapt.failed'))
    } finally {
      setAdaptBusy(false)
    }
  }, [adaptBusy, t])


  useEffect(() => {
    const onClickCapture = (event: MouseEvent): void => {
      if (!isRowEditTrigger(rootRef.current, event.target)) return
      event.preventDefault()
      event.stopPropagation()

      setEditing(value => !value)
    }
    document.addEventListener('click', onClickCapture, true)
    return () => document.removeEventListener('click', onClickCapture, true)
  }, [])


  useEffect(() => {
    if (editing) setSavedNotice(false)
  }, [editing])

  useEffect(() => {
    if (shouldAutoExpandSetup(rootRef.current)) setEditing(true)
  }, [])


  const configured = status?.keyConfigured === true || ownerKeyConfigured === true
  const pending = status === undefined && ownerKeyConfigured !== true
  const showEditor = editing
  const illegal = keyFailure(draft)

  const save = async () => {
    const key = draft.trim()

    if (key.length === 0 && !configured) {
      setMessageKind('error')
      setMessage(t('error.empty'))
      return
    }
    setBusy(true)
    setMessage(undefined)
    try {
      const response = await fetchLocal(KEY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key }),
      }, CLIENT_ACTION_TIMEOUT_MS)
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) {

        setMessageKind('error')
        setMessage(payload.error ?? t('error.saveFailed'))
        return
      }
      setDraft('')

      setMessage(undefined)
      setSavedNotice(true)
      setEditing(false)
      await load()

      window.dispatchEvent(new Event(STATUS_CHANGED_EVENT))
    } catch {
      setMessageKind('error')
      setMessage(t('error.saveFailed'))
    } finally {
      setBusy(false)
    }
  }

  const cancel = () => {
    setDraft('')
    setMessage(undefined)
    setSavedNotice(false)

    setEditing(false)
  }


  const clearKey = async () => {
    setBusy(true)
    setMessage(undefined)
    try {
      const response = await fetchLocal(REMOVE_URL, { method: 'POST' })
      if (!response.ok) {
        setMessageKind('error')
        setMessage(t('error.clearFailed'))
        return
      }
      setDraft('')
      setEditing(false)
      setSavedNotice(false)
      setMessage(undefined)
      await load()

      window.dispatchEvent(new Event(STATUS_CHANGED_EVENT))
    } catch {
      setMessageKind('error')
      setMessage(t('error.clearFailed'))
    } finally {
      setBusy(false)
    }
  }

  const account = status?.account
  const models = status?.models ?? []
  const accountParts = [
    accountTypeLabel(t, account?.accountType),
    account?.enterpriseName,
  ].filter((part): part is string => part !== undefined)



  if (pending || !showEditor) {
    return (
      <div className={savedNotice ? CCB_CLASS.cardRoot : `${CCB_CLASS.cardRoot} ${CCB_CLASS.cardRootHidden}`} ref={rootRef}>
        {savedNotice
          ? <p role="status" aria-live="polite" className={CCB_CLASS.cardNotice}>{t('saved.provider')}</p>
          : null}
      </div>
    )
  }

  return (
    <div ref={rootRef} className={`${CCB_CLASS.cardRoot} ${CCB_CLASS.cardEditor}`}>
      <div className={CCB_CLASS.cardHeader}>
        <span className={CCB_CLASS.cardTitle}>CodeBuddy Credits</span>
      </div>
      <div className={CCB_CLASS.cardField}>
        <span className={CCB_CLASS.cardLabel}>{t('key.label')}</span>
        <input
          aria-label="CodeBuddy API Key"
          className={CCB_CLASS.cardInput}
          type="password"
          placeholder={configured ? t('key.stored') : t('key.placeholder')}
          value={draft}
          onChange={event => setDraft(event.target.value)}
          disabled={busy}
          autoComplete="new-password"
          aria-invalid={illegal}
        />
        {illegal ? <p className={CCB_CLASS.cardError}>{t('key.illegal')}</p> : null}
      </div>
      {configured && accountParts.length > 0
        ? (
          <p className={CCB_CLASS.cardHint}>
            {t('state.configured', { account: accountParts.join(' · ') })}
          </p>
        )
        : null}
      {configured
        ? (
          <div className={CCB_CLASS.cardField}>
            <label className={CCB_CLASS.cardLabel}>
              <input
                type="checkbox"
                checked={autoAdapt}
                disabled={adaptBusy || busy}
                onChange={event => void toggleAutoAdapt(event.target.checked)}
              />
              {t('autoAdapt.label')}
            </label>
            <span className={CCB_CLASS.cardHint}>{t('autoAdapt.hint')}</span>
          </div>
        )
        : null}
      {message !== undefined
        ? <p className={messageKind === 'error' ? CCB_CLASS.cardError : CCB_CLASS.cardHint}>{message}</p>
        : null}
      {configured
        ? (
          <div className={CCB_CLASS.cardModels}>
            <div className={CCB_CLASS.cardModelsHeader}>
              <span className={CCB_CLASS.cardLabel}>{t('models.title')}</span>
              <button
                type="button"
                onClick={() => void refreshModels()}
                disabled={refreshing}
                className={`${CCB_CLASS.cardButton} ${CCB_CLASS.cardButtonRefresh}`}
              >
                {refreshing ? t('models.fetching') : t('models.fetch')}
              </button>
            </div>
            {status === undefined
              ? <BusyDot label={t('picker.trigger.loading')} className={CCB_CLASS.cardHint} />
              : models.length === 0
                ? <p className={CCB_CLASS.cardHint}>{t('models.empty')}</p>
                : models.map(model => {
                  const facts = modelFactsParts(model)
                  return (
                    <div key={model.id} className={CCB_CLASS.cardModelRow}>
                      <span className={CCB_CLASS.cardModelName} title={model.id}>{model.name}</span>
                      <span className={CCB_CLASS.cardModelFact}>
                        {facts.credits === undefined ? null : <Tag tone="info" className={`${CCB_CLASS.factTag} ${CCB_CLASS.factCredits}`}>{facts.credits}</Tag>}
                        {facts.capacity === undefined ? null : <Tag tone="neutral" className={`${CCB_CLASS.factTag} ${CCB_CLASS.factCapacity}`}>{facts.capacity}</Tag>}
                      </span>
                    </div>
                  )
                })}
            {refreshNote === undefined ? null : <p className={CCB_CLASS.cardHint}>{refreshNote}</p>}
            {refreshError === undefined ? null : <p className={CCB_CLASS.cardError}>{refreshError}</p>}
          </div>
        )
        : null}
      <div className={CCB_CLASS.cardActions}>
        {configured
          ? (
            <button
              type="button"
              onClick={() => void clearKey()}
              disabled={busy}
              className={`${CCB_CLASS.cardButton} ${CCB_CLASS.cardButtonDanger} ${CCB_CLASS.cardButtonClear}`}
            >
              {t('action.clearKey')}
            </button>
          )
          : null}
        <button
          type="button"
          onClick={cancel}
          disabled={busy}
          className={`${CCB_CLASS.cardButton} ${CCB_CLASS.cardButtonSecondary}`}
        >
          {t('action.cancel')}
        </button>
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || illegal}
          className={`${CCB_CLASS.cardButton} ${CCB_CLASS.cardButtonPrimary}`}
        >
          {busy ? t('action.applying') : t('action.apply')}
        </button>
      </div>
    </div>
  )
}
