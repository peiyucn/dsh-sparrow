
import { useId } from 'react'
import type { ReactElement } from 'react'


const SPARK_PATH = 'M12 4.4C12.55 9.2 14.8 11.45 19.6 12C14.8 12.55 12.55 14.8 12 19.6C11.45 14.8 9.2 12.55 4.4 12C9.2 11.45 11.45 9.2 12 4.4Z'

const QUOTE_TOP_PATH = 'M2.6 16V2.6H9'

const QUOTE_BOTTOM_PATH = 'M21.4 8V21.4H15'

const BUBBLE_PATH = 'M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337'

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

export function DeskNewSessionGlyph({ size = 16 }: { readonly size?: number }): ReactElement {
  const gradient = useBrandGradient('dsh-desk-session')
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <defs><BrandGradient id={gradient} /></defs>
      <path d={BUBBLE_PATH} stroke={`url(#${gradient})`} vectorEffect="non-scaling-stroke" />
      <path d={SPARK_PATH} fill={`url(#${gradient})`} transform="translate(8 8) scale(0.42) translate(-12 -12)" />
    </svg>
  )
}
