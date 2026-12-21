export interface InlineBox {
  readonly top: number
  readonly left: number
  readonly width: number
  readonly height: number
}


export interface InlineAnchor {
  readonly boxes: readonly InlineBox[]
  readonly top: number
  readonly bottom: number
  readonly left: number
  readonly right: number
}


export interface RawTextChar {
  readonly char: string
  readonly nodeIndex: number
  readonly offset: number
}


export interface StreamMatch {
  readonly startNode: number
  readonly startOffset: number
  readonly endNode: number
  readonly endOffset: number
}


const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'UL', 'OL', 'BLOCKQUOTE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'PRE', 'SECTION', 'ARTICLE', 'HR'])

export const OVERLAY_SELECTOR = '[data-review-overlay]'


export function normalizeQuote(quote: string): string {
  return quote.trim().replace(/\s+/gu, ' ')
}


interface NormalizedTextStream {
  readonly chars: readonly { readonly ch: string; readonly rawIndex: number }[]
  readonly haystack: string
}


function normalizedTextStream(raw: readonly (RawTextChar | null)[]): NormalizedTextStream {
  const chars: { readonly ch: string; readonly rawIndex: number }[] = []
  let pendingSpace = false
  for (let index = 0; index < raw.length; index += 1) {
    const entry = raw[index]
    if (entry === null) {
      if (chars.length > 0) pendingSpace = true
      continue
    }
    if (/\s/u.test(entry.char)) {
      if (chars.length > 0) pendingSpace = true
      continue
    }
    if (pendingSpace) {
      chars.push({ ch: ' ', rawIndex: index })
      pendingSpace = false
    }
    chars.push({ ch: entry.char, rawIndex: index })
  }
  return { chars, haystack: chars.map(item => item.ch).join('') }
}


function occurrenceIndex(haystack: string, needle: string, occurrence: number): number {
  if (needle === '' || occurrence < 0 || !Number.isInteger(occurrence)) return -1
  let from = 0
  let start = -1
  for (let index = 0; index <= occurrence; index += 1) {
    start = haystack.indexOf(needle, from)
    if (start < 0) return -1
    from = start + 1
  }
  return start
}


export function findQuoteInStream(
  raw: readonly (RawTextChar | null)[],
  quote: string,
  occurrence = 0,
): StreamMatch | null {
  const needle = normalizeQuote(quote)
  if (needle === '') return null
  const { chars, haystack } = normalizedTextStream(raw)
  const start = occurrenceIndex(haystack, needle, occurrence)
  if (start < 0) return null
  const firstRaw = raw[chars[start]?.rawIndex ?? -1]
  const lastChar = chars[start + needle.length - 1]
  const lastRaw = raw[lastChar?.rawIndex ?? -1]
  if (firstRaw === undefined || firstRaw === null || lastRaw === undefined || lastRaw === null) return null
  return {
    startNode: firstRaw.nodeIndex,
    startOffset: firstRaw.offset,
    endNode: lastRaw.nodeIndex,
    endOffset: lastRaw.offset + lastRaw.char.length,
  }
}


function nearestBlock(node: Text, root: HTMLElement): Element | null {
  let element = node.parentElement
  while (element !== null && element !== root) {
    if (BLOCK_TAGS.has(element.tagName)) return element
    element = element.parentElement
  }
  return null
}


function collectStream(root: HTMLElement): {
  readonly raw: (RawTextChar | null)[]
  readonly nodes: Text[]
  readonly nodeRawStarts: number[]
} {
  const raw: (RawTextChar | null)[] = []
  const nodes: Text[] = []
  const nodeRawStarts: number[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let previousBlock: Element | null | undefined
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text = node as Text
    const parent = text.parentElement
    if (parent === null || parent.closest(OVERLAY_SELECTOR) !== null) continue
    if (text.data.length === 0) continue
    const block = nearestBlock(text, root)
    if (nodes.length > 0 && block !== previousBlock) raw.push(null)
    previousBlock = block
    const nodeIndex = nodes.length
    nodes.push(text)
    nodeRawStarts.push(raw.length)
    for (let offset = 0; offset < text.data.length; offset += 1) {
      raw.push({ char: text.data[offset] ?? '', nodeIndex, offset })
    }
  }
  return { raw, nodes, nodeRawStarts }
}


export function locateQuoteRange(root: HTMLElement, quote: string, occurrence = 0): Range | null {
  const { raw, nodes } = collectStream(root)
  const match = findQuoteInStream(raw, quote, occurrence)
  if (match === null) return null
  const startNode = nodes[match.startNode]
  const endNode = nodes[match.endNode]
  if (startNode === undefined || endNode === undefined) return null
  const range = document.createRange()
  try {
    range.setStart(startNode, match.startOffset)
    range.setEnd(endNode, match.endOffset)
  } catch {
    return null
  }
  return range
}


function rangeStartRawIndex(
  range: Range,
  nodes: readonly Text[],
  nodeRawStarts: readonly number[],
): number {
  if (range.startContainer.nodeType === Node.TEXT_NODE) {
    const nodeIndex = nodes.indexOf(range.startContainer as Text)
    if (nodeIndex < 0) return -1
    return (nodeRawStarts[nodeIndex] ?? 0) + range.startOffset
  }
  for (let nodeIndex = 0; nodeIndex < nodes.length; nodeIndex += 1) {
    const node = nodes[nodeIndex]
    if (node === undefined || !range.intersectsNode(node)) continue
    let low = 0
    let high = node.data.length
    while (low < high) {
      const middle = Math.floor((low + high) / 2)
      if (range.comparePoint(node, middle) < 0) low = middle + 1
      else high = middle
    }
    return (nodeRawStarts[nodeIndex] ?? 0) + low
  }
  return -1
}


export function quoteOccurrenceForRange(root: HTMLElement, range: Range, quote: string): number {
  const needle = normalizeQuote(quote)
  if (needle === '') return 0
  const { raw, nodes, nodeRawStarts } = collectStream(root)
  const startRaw = rangeStartRawIndex(range, nodes, nodeRawStarts)
  if (startRaw < 0) return 0
  const { chars, haystack } = normalizedTextStream(raw)
  let firstChar = chars.length
  for (let index = 0; index < chars.length; index += 1) {
    const entry = chars[index]
    if (entry !== undefined && entry.rawIndex >= startRaw) {
      firstChar = index
      break
    }
  }
  let from = 0
  let occurrence = 0
  while (from <= haystack.length) {
    const index = haystack.indexOf(needle, from)
    if (index < 0) return 0
    if (index >= firstChar) return occurrence
    occurrence += 1
    from = index + 1
  }
  return 0
}


const BOX_MERGE_GAP_PX = 1

export function mergeInlineBoxes(boxes: readonly InlineBox[]): InlineBox[] {
  const sorted = [...boxes].sort((left, right) => left.top - right.top || left.left - right.left)
  const merged: InlineBox[] = []
  for (const box of sorted) {
    const boxRight = box.left + box.width
    const boxBottom = box.top + box.height
    const previous = merged.at(-1)
    if (previous !== undefined) {
      const previousRight = previous.left + previous.width
      const previousBottom = previous.top + previous.height
      const horizontalGap = Math.max(previous.left, box.left) - Math.min(previousRight, boxRight)
      const verticalOverlap = Math.min(previousBottom, boxBottom) - Math.max(previous.top, box.top)
      if (horizontalGap <= BOX_MERGE_GAP_PX && verticalOverlap > 0) {
        const left = Math.min(previous.left, box.left)
        const top = Math.min(previous.top, box.top)
        merged[merged.length - 1] = {
          top,
          left,
          width: Math.max(previousRight, boxRight) - left,
          height: Math.max(previousBottom, boxBottom) - top,
        }
        continue
      }
    }
    merged.push(box)
  }
  return merged
}


export function anchorForRange(range: Range, container: HTMLElement): InlineAnchor | null {
  const base = container.getBoundingClientRect()
  const boxes: InlineBox[] = []
  for (const rect of Array.from(range.getClientRects())) {
    if (rect.width <= 0 || rect.height <= 0) continue
    boxes.push({
      top: rect.top - base.top - container.clientTop + container.scrollTop,
      left: rect.left - base.left - container.clientLeft + container.scrollLeft,
      width: rect.width,
      height: rect.height,
    })
  }
  const merged = mergeInlineBoxes(boxes)
  if (merged.length === 0) return null
  let top = Number.POSITIVE_INFINITY
  let bottom = Number.NEGATIVE_INFINITY
  let left = Number.POSITIVE_INFINITY
  let right = Number.NEGATIVE_INFINITY
  for (const box of merged) {
    top = Math.min(top, box.top)
    bottom = Math.max(bottom, box.top + box.height)
    left = Math.min(left, box.left)
    right = Math.max(right, box.left + box.width)
  }
  return { boxes: merged, top, bottom, left, right }
}


export function overlayDismissTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(OVERLAY_SELECTOR) !== null
}
