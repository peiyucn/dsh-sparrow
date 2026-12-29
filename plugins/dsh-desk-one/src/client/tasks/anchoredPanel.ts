export type AnchoredPanelSide = 'above' | 'below'

export interface AnchoredPanelRect {
  readonly top: number
  readonly bottom: number
  readonly left: number
  readonly right: number
}

export interface AnchoredPanelPlacementInput {
  readonly anchor: AnchoredPanelRect
  readonly viewport: { readonly width: number; readonly height: number }
  readonly width: number
  readonly height: number
  readonly gap: number
  readonly margin: number
  readonly align: 'start' | 'end'
}

export interface AnchoredPanelPlacement {
  readonly side: AnchoredPanelSide
  readonly top: number
  readonly left: number
  readonly width: number
  readonly maxHeight: number
}

export function computeAnchoredPanelPlacement({
  anchor, viewport, width, height, gap, margin, align,
}: AnchoredPanelPlacementInput): AnchoredPanelPlacement {
  const viewportWidth = Math.max(1, viewport.width)
  const viewportHeight = Math.max(1, viewport.height)
  const safeMargin = Math.max(0, margin)
  const availableWidth = Math.max(1, viewportWidth - safeMargin * 2)
  const panelWidth = Math.min(Math.max(1, width), availableWidth)
  const preferredLeft = align === 'end' ? anchor.right - panelWidth : anchor.left
  const maxLeft = Math.max(safeMargin, viewportWidth - safeMargin - panelWidth)
  const left = Math.min(Math.max(safeMargin, preferredLeft), maxLeft)

  const belowTop = anchor.bottom + gap
  const belowSpace = Math.max(0, viewportHeight - safeMargin - belowTop)
  const aboveBottom = anchor.top - gap
  const aboveSpace = Math.max(0, aboveBottom - safeMargin)
  const panelHeight = Math.max(0, height)
  const fitsBelow = panelHeight <= belowSpace
  const fitsAbove = panelHeight <= aboveSpace
  const side: AnchoredPanelSide = fitsBelow || (!fitsAbove && belowSpace >= aboveSpace) ? 'below' : 'above'
  const maxHeight = side === 'below' ? belowSpace : aboveSpace
  const visibleHeight = Math.min(panelHeight, maxHeight)
  const top = side === 'below'
    ? Math.min(belowTop, Math.max(safeMargin, viewportHeight - safeMargin - visibleHeight))
    : Math.max(safeMargin, aboveBottom - visibleHeight)

  return { side, top, left, width: panelWidth, maxHeight }
}
