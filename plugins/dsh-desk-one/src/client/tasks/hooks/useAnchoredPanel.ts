

import { useLayoutEffect, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { computeAnchoredPanelPlacement } from '../anchoredPanel.js'

interface AnchoredPanelOptions {
  readonly open: boolean
  readonly anchorRef: RefObject<HTMLElement | null>
  readonly panelRef: RefObject<HTMLElement | null>
  readonly gap?: number
  readonly margin?: number
  readonly maxWidth?: number

  readonly fitContent?: boolean

  readonly align?: 'start' | 'end'

  readonly anchorKey?: string | number | null
}

export function useAnchoredPanel({
  open, anchorRef, panelRef, gap = 6, margin = 8, maxWidth = 280, fitContent = false, align = 'start', anchorKey,
}: AnchoredPanelOptions): CSSProperties | null {
  const [style, setStyle] = useState<CSSProperties | null>(null)

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null)
      return
    }
    let frame = 0
    const update = (): void => {
      const anchor = anchorRef.current
      const panel = panelRef.current
      if (anchor === null || panel === null) return
      const rect = anchor.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const available = Math.max(1, viewportWidth - margin * 2)
      let width = Math.min(maxWidth, available)
      if (fitContent) {


        panel.style.width = ''
        const measured = panel.getBoundingClientRect().width || panel.offsetWidth || Math.min(160, maxWidth)
        width = Math.min(Math.max(1, measured), maxWidth, available)
      } else {
        panel.style.width = `${width}px`
      }
      const borderY = Math.max(0, panel.offsetHeight - panel.clientHeight)
      const height = Math.max(panel.offsetHeight, panel.scrollHeight + borderY) || 280
      const placement = computeAnchoredPanelPlacement({
        anchor: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right },
        viewport: { width: viewportWidth, height: viewportHeight },
        width,
        height,
        gap,
        margin,
        align,
      })
      setStyle(current => {
        const next: CSSProperties = {
          position: 'fixed',
          left: placement.left,
          top: placement.top,
          ...(fitContent ? {} : { width: placement.width }),
          maxHeight: placement.maxHeight,
          zIndex: 1000,
        }
        const same = current !== null
          && current.left === next.left
          && current.top === next.top
          && current.width === next.width
          && current.maxHeight === next.maxHeight
        return same ? current : next
      })
    }
    update()
    const panel = panelRef.current
    const observer = panel !== null && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }) : null
    if (panel !== null && observer !== null) observer.observe(panel)
    window.addEventListener('resize', update)
    document.addEventListener('scroll', update, true)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', update)
      document.removeEventListener('scroll', update, true)
    }
  }, [align, anchorKey, anchorRef, fitContent, gap, margin, maxWidth, open, panelRef])

  return style
}
