import type { DraftAnnotation, DraftTextAnchor } from '../../../notebook-contract.js'
import {
  ANCHOR_CONTEXT_CHARS, annotateRenderedOccurrences, chooseRemappedOccurrence, findSourceQuoteCandidates,
  lineRangeForOccurrence, makeTextAnchor, renderedQuoteOccurrences, type RenderedQuoteOccurrence,
} from './anchor-source.js'


export interface InlineAnchor {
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


export interface ReviewTextIndex {
  readonly haystack: string
  readonly locateQuote: (quote: string, occurrence?: number) => Range | null
  readonly locateAnchor: (anchor: DraftTextAnchor, quote: string) => Range | null
  readonly locateAnchorInSource: (anchor: DraftTextAnchor, quote: string, source: string, documentHash: string) => { readonly range: Range; readonly anchor: DraftTextAnchor } | null
  readonly anchorForRange: (range: Range, quote: string, documentHash: string, source?: string) => DraftTextAnchor | null
  readonly lineOfRange: (range: Range, quote: string, source: string) => { readonly startLine: number; readonly endLine: number } | undefined
}


export interface ResolvedAnnotation {
  readonly annotation: DraftAnnotation
  readonly range: Range
  readonly key: string
  readonly anchor: DraftTextAnchor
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


export function anchorMatchesQuote(haystack: string, anchor: DraftTextAnchor, quote: string): boolean {
  const needle = normalizeQuote(quote)
  if (needle === '' || !Number.isInteger(anchor.start) || !Number.isInteger(anchor.end)) return false
  if (anchor.start < 0 || anchor.end <= anchor.start || anchor.end > haystack.length) return false
  return haystack.slice(anchor.start, anchor.end) === needle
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


export function createReviewTextIndex(root: HTMLElement): ReviewTextIndex {
  const { raw, nodes, nodeRawStarts } = collectStream(root)
  const { chars, haystack } = normalizedTextStream(raw)

  const rangeForIndices = (start: number, end: number): Range | null => {
    if (start < 0 || end <= start || end > chars.length) return null
    const first = chars[start]
    const last = chars[end - 1]
    if (first === undefined || last === undefined) return null
    const firstRaw = raw[first.rawIndex]
    const lastRaw = raw[last.rawIndex]
    if (firstRaw === undefined || firstRaw === null || lastRaw === undefined || lastRaw === null) return null
    const startNode = nodes[firstRaw.nodeIndex]
    const endNode = nodes[lastRaw.nodeIndex]
    if (startNode === undefined || endNode === undefined) return null
    const range = document.createRange()
    try {
      range.setStart(startNode, firstRaw.offset)
      range.setEnd(endNode, lastRaw.offset + lastRaw.char.length)
    } catch {
      return null
    }
    return range
  }

  const locateQuote = (quote: string, occurrence = 0): Range | null => {
    const needle = normalizeQuote(quote)
    if (needle === '') return null
    const start = occurrenceIndex(haystack, needle, occurrence)
    if (start < 0) return null
    return rangeForIndices(start, start + needle.length)
  }

  const hitAt = (range: Range, quote: string): RenderedQuoteOccurrence | null => {
    const needle = normalizeQuote(quote)
    if (needle === '') return null
    const startRaw = rangeStartRawIndex(range, nodes, nodeRawStarts)
    if (startRaw < 0) return null
    let firstChar = chars.length
    for (let index = 0; index < chars.length; index += 1) {
      const entry = chars[index]
      if (entry !== undefined && entry.rawIndex >= startRaw) {
        firstChar = index
        break
      }
    }
    const start = haystack.indexOf(needle, firstChar)
    if (start < 0) return null
    const end = start + needle.length
    let occurrence = 0
    let from = 0
    while (from < start) {
      const found = haystack.indexOf(needle, from)
      if (found < 0 || found >= start) break
      occurrence += 1
      from = found + 1
    }
    return {
      occurrence,
      start,
      end,
      before: haystack.slice(Math.max(0, start - ANCHOR_CONTEXT_CHARS), start),
      after: haystack.slice(end, end + ANCHOR_CONTEXT_CHARS),
    }
  }

  const locateAnchor = (anchor: DraftTextAnchor, quote: string): Range | null => {
    if (!anchorMatchesQuote(haystack, anchor, quote)) return null
    return rangeForIndices(anchor.start, anchor.end)
  }

  const anchorForRange = (
    range: Range,
    quote: string,
    documentHash: string,
    source?: string,
  ): DraftTextAnchor | null => {
    const hit = hitAt(range, quote)
    if (hit === null) return null
    const lines = source === undefined ? undefined : lineRangeForOccurrence(haystack, source, quote, hit)
    return makeTextAnchor({ start: hit.start, end: hit.end, documentHash, occurrence: hit, lines })
  }

  const lineOfRange = (
    range: Range,
    quote: string,
    source: string,
  ): { readonly startLine: number; readonly endLine: number } | undefined => {
    const hit = hitAt(range, quote)
    if (hit === null) return undefined
    return lineRangeForOccurrence(haystack, source, quote, hit)
  }

  const locateAnchorInSource = (
    anchor: DraftTextAnchor,
    quote: string,
    source: string,
    documentHash: string,
  ): { readonly range: Range; readonly anchor: DraftTextAnchor } | null => {
    const sourceCandidates = findSourceQuoteCandidates(source, quote)
    const annotated = annotateRenderedOccurrences(renderedQuoteOccurrences(haystack, quote), sourceCandidates)
    const exact = anchorMatchesQuote(haystack, anchor, quote)
      ? annotated.find(item => item.start === anchor.start && item.end === anchor.end)
      : undefined
    if (exact !== undefined) {
      const range = rangeForIndices(exact.start, exact.end)
      if (range === null) return null
      const lines = exact.startLine === undefined ? undefined : { startLine: exact.startLine, endLine: exact.endLine ?? exact.startLine }
      return {
        range,
        anchor: makeTextAnchor({ start: exact.start, end: exact.end, documentHash, occurrence: exact, lines }),
      }
    }
    const chosen = chooseRemappedOccurrence(annotated, {
      before: anchor.before,
      after: anchor.after,
      startLine: anchor.startLine,
    })
    if (chosen === null) return null
    const occurrence = annotated.find(item => item.occurrence === chosen)
    if (occurrence === undefined) return null
    const range = rangeForIndices(occurrence.start, occurrence.end)
    if (range === null) return null
    const lines = occurrence.startLine === undefined ? undefined : { startLine: occurrence.startLine, endLine: occurrence.endLine ?? occurrence.startLine }
    return {
      range,
      anchor: makeTextAnchor({ start: occurrence.start, end: occurrence.end, documentHash, occurrence, lines }),
    }
  }

  return { haystack, locateQuote, locateAnchor, locateAnchorInSource, anchorForRange, lineOfRange }
}


interface MeasuredRect {
  readonly top: number
  readonly left: number
  readonly width: number
  readonly height: number
}


function anchorFromRect(rect: MeasuredRect, container: HTMLElement): InlineAnchor | null {
  if (rect.width <= 0 || rect.height <= 0) return null
  const base = container.getBoundingClientRect()
  const top = rect.top - base.top - container.clientTop + container.scrollTop
  const left = rect.left - base.left - container.clientLeft + container.scrollLeft
  return {
    top,
    bottom: top + rect.height,
    left,
    right: left + rect.width,
  }
}


export function measureRangeAnchor(range: Range, container: HTMLElement): InlineAnchor | null {
  return anchorFromRect(range.getBoundingClientRect(), container)
}


export function measureRangeStartAnchor(range: Range, container: HTMLElement): InlineAnchor | null {
  const first = Array.from(range.getClientRects()).find(rect => rect.width > 0 && rect.height > 0)
  return anchorFromRect(first ?? range.getBoundingClientRect(), container)
}


export function overlayDismissTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(OVERLAY_SELECTOR) !== null
}
