import type { QuotaView } from './use-credits-status.js'

export function formatReset(raw: string | undefined): string | undefined {
  if (raw === undefined) return undefined
  const match = /^(\d{4}-\d{2}-\d{2}) 00:00:00$/u.exec(raw)
  return match === null ? raw : match[1]
}

export function daysUntil(date: string, now: number = Date.now()): number | null {
  const time = Date.parse(date.replace(' ', 'T'))
  if (Number.isNaN(time)) return null
  const days = Math.ceil((time - now) / 86_400_000)
  return days >= 1 ? days : null
}

export function percentText(ratio: number): string {
  const percent = ratio * 100
  return percent < 1 ? percent.toFixed(3) : String(Math.round(percent))
}

export interface QuotaScale {
  ratio: number
  percent: number
  percentLabel: string
}

export function quotaScale(quota: Pick<QuotaView, 'used' | 'limit'> | undefined): QuotaScale {
  const ratio = quota !== undefined && quota.limit > 0
    ? Math.min(1, Math.max(0, quota.used / quota.limit))
    : 0
  return {
    ratio,
    percent: Math.round(ratio * 100),
    percentLabel: percentText(ratio),
  }
}
