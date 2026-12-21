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


export function findQuoteInStream(raw: readonly (RawTextChar | null)[], quote: string): StreamMatch | null {
  const needle = normalizeQuote(quote)
  if (needle === '') return null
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
  const haystack = chars.map(item => item.ch).join('')
  const start = haystack.indexOf(needle)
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


function collectStream(root: HTMLElement): { readonly raw: (RawTextChar | null)[]; readonly nodes: Text[] } {
  const raw: (RawTextChar | null)[] = []
  const nodes: Text[] = []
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
    for (let offset = 0; offset < text.data.length; offset += 1) {
      raw.push({ char: text.data[offset] ?? '', nodeIndex, offset })
    }
  }
  return { raw, nodes }
}


export function locateQuoteRange(root: HTMLElement, quote: string): Range | null {
  const { raw, nodes } = collectStream(root)
  const match = findQuoteInStream(raw, quote)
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
  if (boxes.length === 0) return null
  let top = Number.POSITIVE_INFINITY
  let bottom = Number.NEGATIVE_INFINITY
  let left = Number.POSITIVE_INFINITY
  let right = Number.NEGATIVE_INFINITY
  for (const box of boxes) {
    top = Math.min(top, box.top)
    bottom = Math.max(bottom, box.top + box.height)
    left = Math.min(left, box.left)
    right = Math.max(right, box.left + box.width)
  }
  return { boxes, top, bottom, left, right }
}


export function overlayDismissTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(OVERLAY_SELECTOR) !== null
}

