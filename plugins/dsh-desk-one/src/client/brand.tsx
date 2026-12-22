
import { useId } from 'react'
import type { ReactElement } from 'react'


const SPARK_PATH = 'M12 4.4C12.55 9.2 14.8 11.45 19.6 12C14.8 12.55 12.55 14.8 12 19.6C11.45 14.8 9.2 12.55 4.4 12C9.2 11.45 11.45 9.2 12 4.4Z'

const QUOTE_TOP_PATH = 'M2.6 16V2.6H9'

const QUOTE_BOTTOM_PATH = 'M21.4 8V21.4H15'

const BRAND_STOPS = [['0', '#67C7FE'], ['1', '#8B5CF6']] as const


function useBrandGradient(prefix: string): string {
  return `${prefix}-${useId().replace(/[^A-Za-z0-9_-]/gu, '-')}`
}

function BrandGradient({ id }: { readonly id: string }): ReactElement {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      {BRAND_STOPS.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
    </linearGradient>
  )
}

export function DeskGlyph({ size = 24, strokeWidth = 1.6, tone = 'plain' }: {
  readonly size?: number
  readonly strokeWidth?: number
  readonly tone?: 'plain' | 'brand'
}): ReactElement {
  const gradient = useBrandGradient('dsh-desk-glyph')
  const paint = tone === 'plain' ? 'currentColor' : `url(#${gradient})`
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {tone === 'plain' ? null : <defs><BrandGradient id={gradient} /></defs>}
      <path d={QUOTE_TOP_PATH} stroke={paint} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d={QUOTE_BOTTOM_PATH} stroke={paint} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d={SPARK_PATH} fill={paint} />
    </svg>
  )
}
