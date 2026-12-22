import type { DraftTextAnchor } from '../../../notebook-contract.js'


export const ANCHOR_CONTEXT_CHARS = 24


export interface SourceQuoteCandidate {
  readonly index: number
  readonly startLine: number
  readonly endLine: number
  readonly before: string
  readonly after: string
}


export interface RenderedQuoteOccurrence {
  readonly occurrence: number
  readonly start: number
  readonly end: number
  readonly before: string
  readonly after: string
  readonly startLine?: number
  readonly endLine?: number
}


export interface AnchorLineRange {
  readonly startLine: number
  readonly endLine: number
}


function stripInlineMarkdown(line: string): string {
  if (/^\s*([-*_])(?:\s*\1){2,}\s*$/u.test(line)) return ''
  if (/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/u.test(line)) return ''
  let text = line.replace(/^(\s*>)+/u, '')
  text = text.replace(/^\s{0,3}#{1,6}\s+/u, '')
  text = text.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/u, '')
  const codes: string[] = []
  text = text.replace(/`+([^`]*)`+/gu, (_match, code: string) => {
    codes.push(code)
    return `\uE000${codes.length - 1}\uE001`
  })
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/gu, '$1')
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
  text = text.replace(/\[([^\]]+)\]\[[^\]]*\]/gu, '$1')
  let previousHtml = ''
  while (previousHtml !== text) {
    previousHtml = text
    text = text.replace(/<\/?[A-Za-z][^>]*>/gu, '')
  }
  text = text.replace(/(\*\*|__|~~)/gu, '')
  let previous = ''
  while (previous !== text) {
    previous = text
    text = text.replace(/(\*|_)([^*_\n]+)\1/gu, '$2')
  }
  text = text.replace(/\\([\\`*{}[\]()#+\-.!_>~|])/gu, '$1')
  text = text.replace(/\|/gu, ' ')
  text = text.replace(/\uE000(\d+)\uE001/gu, (_match, index: string) => codes[Number(index)] ?? '')
  return text
}


export function normalizeSourceForSearch(source: string): { readonly text: string; readonly lineAt: readonly number[] } {
  const lines = source.replace(/\r\n/gu, '\n').split('\n')
  let text = ''
  const lineAt: number[] = []
  let inFence = false
  let fence = ''
  const append = (part: string, lineNumber: number): void => {
    const collapsed = part.replace(/\s+/gu, ' ').trim()
    if (collapsed === '') return
    if (text.length > 0) {
      text += ' '
      lineAt.push(lineNumber)
    }
    text += collapsed
    for (let index = 0; index < collapsed.length; index += 1) lineAt.push(lineNumber)
  }
  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index] ?? ''
    const lineNumber = index + 1
    const trimmed = raw.trimStart()
    const marker = /^(`{3,}|~{3,})/u.exec(trimmed)
    if (inFence) {
      if (marker !== null && trimmed.startsWith(fence)) {
        inFence = false
        continue
      }
      append(raw, lineNumber)
      continue
    }
    if (marker !== null) {
      inFence = true
      fence = marker[1] ?? '```'
      continue
    }
    append(stripInlineMarkdown(raw), lineNumber)
  }
  return { text, lineAt }
}


export function findSourceQuoteCandidates(
  source: string,
  quote: string,
  contextChars = ANCHOR_CONTEXT_CHARS,
): readonly SourceQuoteCandidate[] {
  const needle = quote.trim().replace(/\s+/gu, ' ')
  if (needle === '') return []
  const { text, lineAt } = normalizeSourceForSearch(source)
  const candidates: SourceQuoteCandidate[] = []
  let from = 0
  while (from <= text.length) {
    const start = text.indexOf(needle, from)
    if (start < 0) break
    const end = start + needle.length
    const startLine = lineAt[start] ?? 1
    const endLine = lineAt[end - 1] ?? startLine
    candidates.push({
      index: candidates.length,
      startLine,
      endLine,
      before: text.slice(Math.max(0, start - contextChars), start),
      after: text.slice(end, end + contextChars),
    })
    from = start + 1
  }
  return candidates
}


export function renderedQuoteOccurrences(
  haystack: string,
  quote: string,
  contextChars = ANCHOR_CONTEXT_CHARS,
): readonly RenderedQuoteOccurrence[] {
  const needle = quote.trim().replace(/\s+/gu, ' ')
  if (needle === '') return []
  const occurrences: RenderedQuoteOccurrence[] = []
  let from = 0
  while (from <= haystack.length) {
    const start = haystack.indexOf(needle, from)
    if (start < 0) break
    const end = start + needle.length
    occurrences.push({
      occurrence: occurrences.length,
      start,
      end,
      before: haystack.slice(Math.max(0, start - contextChars), start),
      after: haystack.slice(end, end + contextChars),
    })
    from = start + 1
  }
  return occurrences
}


function commonPrefixLength(left: string, right: string): number {
  const limit = Math.min(left.length, right.length)
  let index = 0
  while (index < limit && left[index] === right[index]) index += 1
  return index
}


function commonSuffixLength(left: string, right: string): number {
  const limit = Math.min(left.length, right.length)
  let index = 0
  while (index < limit && left[left.length - 1 - index] === right[right.length - 1 - index]) index += 1
  return index
}


function pairingScore(rendered: RenderedQuoteOccurrence, source: SourceQuoteCandidate): number {
  return commonSuffixLength(rendered.before, source.before) + commonPrefixLength(rendered.after, source.after)
}


function withLines(item: RenderedQuoteOccurrence, lines: AnchorLineRange | undefined): RenderedQuoteOccurrence {
  return lines === undefined ? item : { ...item, startLine: lines.startLine, endLine: lines.endLine }
}


export function annotateRenderedOccurrences(
  rendered: readonly RenderedQuoteOccurrence[],
  sourceCandidates: readonly SourceQuoteCandidate[],
): readonly RenderedQuoteOccurrence[] {
  if (rendered.length === 0 || sourceCandidates.length === 0) return rendered
  if (sourceCandidates.length === rendered.length) {
    return rendered.map((item, index) => withLines(item, sourceCandidates[index]))
  }
  if (sourceCandidates.length === 1) {
    return rendered.length === 1 ? rendered.map(item => withLines(item, sourceCandidates[0])) : rendered
  }
  return rendered.map((item) => {
    const scored = sourceCandidates
      .map(candidate => ({ candidate, score: pairingScore(item, candidate) }))
      .sort((left, right) => right.score - left.score)
    const best = scored[0]
    const second = scored[1]
    if (best === undefined || best.score < 4) return item
    if (second !== undefined && best.score - second.score < 2) return item
    return withLines(item, best.candidate)
  })
}


export function lineRangeForOccurrence(
  haystack: string,
  source: string,
  quote: string,
  occurrence: RenderedQuoteOccurrence,
): AnchorLineRange | undefined {
  const sourceCandidates = findSourceQuoteCandidates(source, quote)
  if (sourceCandidates.length === 0) return undefined
  const annotated = annotateRenderedOccurrences(renderedQuoteOccurrences(haystack, quote), sourceCandidates)
  const matched = annotated.find(item => item.occurrence === occurrence.occurrence)
  if (matched?.startLine === undefined) return undefined
  return { startLine: matched.startLine, endLine: matched.endLine ?? matched.startLine }
}


export interface StoredAnchorSignals {
  readonly before?: string | undefined
  readonly after?: string | undefined
  readonly startLine?: number | undefined
  readonly quoteOccurrence?: number | undefined
}


export function chooseRemappedOccurrence(
  candidates: readonly RenderedQuoteOccurrence[],
  stored: StoredAnchorSignals,
): number | null {
  if (candidates.length === 0) return null
  if (candidates.length === 1) return candidates[0]?.occurrence ?? null
  const storedBefore = stored.before ?? ''
  const storedAfter = stored.after ?? ''
  const storedLength = storedBefore.length + storedAfter.length
  if (storedLength === 0) {
    if (stored.startLine !== undefined) {
      const atLine = candidates.filter(candidate => candidate.startLine !== undefined
        && candidate.startLine <= stored.startLine!
        && (candidate.endLine ?? candidate.startLine) >= stored.startLine!)
      if (atLine.length === 1) return atLine[0]?.occurrence ?? null
    }
    if (stored.quoteOccurrence !== undefined && stored.quoteOccurrence >= 0 && stored.quoteOccurrence < candidates.length) {
      return candidates[stored.quoteOccurrence]?.occurrence ?? null
    }
    return null
  }
  const scored = candidates.map(candidate => ({
    occurrence: candidate.occurrence,
    context: commonSuffixLength(storedBefore, candidate.before) + commonPrefixLength(storedAfter, candidate.after),
    lineDistance: stored.startLine === undefined || candidate.startLine === undefined
      ? undefined
      : Math.abs(stored.startLine - candidate.startLine),
  }))
  const requirement = Math.min(6, storedLength)
  const sorted = [...scored].sort((left, right) => right.context - left.context)
  const best = sorted[0]
  const second = sorted[1]
  if (best === undefined) return null
  if (best.context >= requirement) {
    if (second === undefined || best.context - second.context >= 2) return best.occurrence
    const top = scored.filter(entry => entry.context === best.context)
    const exactTop = top.filter(entry => entry.lineDistance === 0)
    if (exactTop.length === 1) return exactTop[0]?.occurrence ?? null
    if (top.length === 1) {
      const exactAll = scored.filter(entry => entry.lineDistance === 0)
      if (exactAll.length === 1) return exactAll[0]?.occurrence ?? null
    }
    return null
  }
  const exact = scored.filter(entry => entry.lineDistance === 0)
  return exact.length === 1 ? exact[0]?.occurrence ?? null : null
}


export function makeTextAnchor(input: {
  readonly start: number
  readonly end: number
  readonly documentHash: string
  readonly occurrence?: RenderedQuoteOccurrence | undefined
  readonly lines?: AnchorLineRange | undefined
}): DraftTextAnchor {
  const { start, end, documentHash, occurrence, lines } = input
  return {
    start,
    end,
    documentHash,
    ...occurrence === undefined
      ? {}
      : { before: occurrence.before, after: occurrence.after },
    ...lines === undefined ? {} : { startLine: lines.startLine, endLine: lines.endLine },
  }
}
