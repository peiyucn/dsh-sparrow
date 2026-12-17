import { useCallback, useState, useSyncExternalStore } from 'react'
import type { OwnerOf } from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-model-selection/client'
import { BusyDot } from './BusyDot.js'
import { CodeBuddyMark } from './CodeBuddyMark.js'
import { formatCredits } from './format.js'
import { getMaxMode, subscribeMaxMode } from './maxMode.js'
import { refreshModelsFromMenu, toggleMaxModeFromMenu } from './model-menu-actions.js'
import { daysUntil, formatReset, quotaScale } from './quota-format.js'
import { CCB_CLASS } from './styles.js'
import { useCreditsStatus, type QuotaView, type StatusPayload } from './use-credits-status.js'

type ModelMenuPaneOwner = OwnerOf<'conversation.input.model.pane'>

export interface CodeBuddyModelMenuPaneProps extends ModelMenuPaneOwner {
  t: (key: string, vars?: Record<string, string>) => string
}

export interface ModelMenuPaneViewProps {
  t: (key: string, vars?: Record<string, string>) => string
  locked: boolean
  status: StatusPayload | undefined
  loadError: string | undefined
  quota: QuotaView | undefined
  quotaError: string | undefined
  maxMode: boolean
  maxBusy: boolean
  refreshing: boolean
  refreshNote: string | undefined
  onToggleMaxMode: () => void
  onRefresh: () => void
}

export function ModelMenuPaneView({
  t,
  locked,
  status,
  loadError,
  quota,
  quotaError,
  maxMode,
  maxBusy,
  refreshing,
  refreshNote,
  onToggleMaxMode,
  onRefresh,
}: ModelMenuPaneViewProps) {
  const { percent, percentLabel } = quotaScale(quota)
  const resetAt = formatReset(quota?.resetAt)
  const resetDays = resetAt === undefined ? null : daysUntil(resetAt)
  const configured = status?.keyConfigured === true

  return (
    <div className={CCB_CLASS.menuPane}>
      <div className={CCB_CLASS.menuHead}>
        <CodeBuddyMark size={16} />
        <span className={CCB_CLASS.menuTitle}>{t('modelMenu.entry')}</span>
      </div>
      {status === undefined && loadError === undefined
        ? <BusyDot label={t('indicator.loading')} className={CCB_CLASS.caption} />
        : null}
      {configured
        ? (
          <>
            {quota === undefined && quotaError === undefined
              ? <BusyDot label={t('indicator.loading')} className={CCB_CLASS.caption} />
              : null}
            {quota !== undefined
              ? (
                <>
                  <div className={CCB_CLASS.quotaTitle}>{t('indicator.quotaTitle')}</div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className={CCB_CLASS.quotaTrack}
                  >
                    {quota.used > 0
                      ? <div className={CCB_CLASS.quotaFill} style={{ width: percent + '%' }} />
                      : null}
                    <span className={CCB_CLASS.quotaText}>
                      {t('indicator.used', {
                        used: formatCredits(quota.used),
                        limit: formatCredits(quota.limit),
                        percent: percentLabel,
                      })}
                    </span>
                  </div>
                  <div className={CCB_CLASS.caption}>
                    {t('indicator.remainingLabel')}{' '}
                    <span className={CCB_CLASS.creditValue}>{formatCredits(quota.remaining)}</span>
                  </div>
                  {resetAt !== undefined
                    ? (
                      <div className={CCB_CLASS.caption}>
                        {t('indicator.reset', { reset: resetAt })}
                        {resetDays !== null
                          ? ' ' + t('indicator.resetDays', { days: String(resetDays) })
                          : ''}
                      </div>
                    )
                    : null}
                </>
              )
              : null}
            {quotaError !== undefined
              ? <div className={CCB_CLASS.danger}>{quotaError}</div>
              : null}
            <div className={CCB_CLASS.divider} />
            <div className={CCB_CLASS.maxRow}>
              <span className={CCB_CLASS.maxLabel}>{t('indicator.max.title')}</span>
              <button
                type="button"
                role="switch"
                aria-checked={maxMode}
                aria-label={t('indicator.max.title')}
                title={t('indicator.max.hint')}
                disabled={locked || maxBusy}
                autoFocus
                onClick={onToggleMaxMode}
                className={maxMode ? `${CCB_CLASS.maxSwitch} ${CCB_CLASS.maxSwitchOn}` : CCB_CLASS.maxSwitch}
              >
                <span className={CCB_CLASS.maxKnob} />
              </button>
            </div>
            <div className={CCB_CLASS.divider} />
            <button
              type="button"
              role="menuitem"
              className={CCB_CLASS.menuRefresh}
              disabled={locked || refreshing}
              onClick={onRefresh}
            >
              {refreshing ? t('modelMenu.refreshing') : t('modelMenu.refresh')}
            </button>
            {refreshNote !== undefined
              ? <div role="status" className={CCB_CLASS.caption}>{refreshNote}</div>
              : null}
          </>
        )
        : null}
      {status !== undefined && !configured
        ? <div className={CCB_CLASS.caption}>{t('modelMenu.unconfigured')}</div>
        : null}
      {loadError !== undefined
        ? <div className={CCB_CLASS.danger}>{loadError}</div>
        : null}
    </div>
  )
}

export function CodeBuddyModelMenuPane({ t, locked, reportFailure }: CodeBuddyModelMenuPaneProps) {
  const { status, loadError, quota, quotaError } = useCreditsStatus(true, t)
  const maxMode = useSyncExternalStore(subscribeMaxMode, getMaxMode, getMaxMode)
  const [maxBusy, setMaxBusy] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshNote, setRefreshNote] = useState<string | undefined>(undefined)

  const toggleMaxMode = useCallback(() => {
    if (locked || maxBusy) return
    setMaxBusy(true)
    void toggleMaxModeFromMenu({
      locked,
      enabled: maxMode,
      reportFailure,
      failureMessage: t('indicator.max.failed'),
    }).finally(() => { setMaxBusy(false) })
  }, [locked, maxBusy, maxMode, reportFailure, t])

  const refresh = useCallback(() => {
    if (locked || refreshing) return
    setRefreshing(true)
    setRefreshNote(undefined)
    void refreshModelsFromMenu({ locked, reportFailure, t })
      .then(result => {
        if (!result.failed && result.note !== undefined) setRefreshNote(result.note)
      })
      .finally(() => { setRefreshing(false) })
  }, [locked, refreshing, reportFailure, t])

  return (
    <ModelMenuPaneView
      t={t}
      locked={locked}
      status={status}
      loadError={loadError}
      quota={quota}
      quotaError={quotaError}
      maxMode={maxMode}
      maxBusy={maxBusy}
      refreshing={refreshing}
      refreshNote={refreshNote}
      onToggleMaxMode={toggleMaxMode}
      onRefresh={refresh}
    />
  )
}
