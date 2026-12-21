

import type { DraftAnnotation } from '../../../notebook-contract.js'
import type { DeskTranslator } from '../../app/types.js'


export const REVIEW_COMMENT_MAX_CHARS = 4_000


export function isSaveShortcut(
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>,
): boolean {
  return (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 's'
}


export function quoteBlock(quote: string): string {
  return quote.split('\n').map(line => `> ${line}`).join('\n')
}


export interface LineRange {
  readonly start: number
  readonly end: number
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
}

export function locateQuoteInSource(source: string, quote: string): LineRange | undefined {
  const cleaned = quote.trim()
  if (cleaned === '') return undefined
  let start = source.indexOf(cleaned)
  let length = cleaned.length
  if (start < 0) {
    const tokens = cleaned.split(/\s+/u).filter(token => token !== '')
    if (tokens.length === 0) return undefined
    const match = new RegExp(tokens.map(escapeRegExp).join('\\s+'), 'u').exec(source)
    if (match === null) return undefined
    start = match.index
    length = match[0].length
  }
  let startLine = 1
  for (let index = 0; index < start; index += 1) {
    if (source.charCodeAt(index) === 10) startLine += 1
  }
  let endLine = startLine
  for (let index = start; index < start + length; index += 1) {
    if (source.charCodeAt(index) === 10) endLine += 1
  }
  return { start: startLine, end: endLine }
}

export function lineRangeText(t: DeskTranslator, start: number, end: number | undefined): string {
  const last = end ?? start
  return last === start
    ? t('review.lineSingle', { line: start })
    : t('review.lineHint', { start, end: last })
}


export function selectedRangeOf(
  composer: { readonly startLine?: number; readonly endLine?: number } | null,
  selection: { readonly startLine?: number; readonly endLine?: number } | null,
): LineRange | undefined {
  const active = composer ?? selection
  if (active === null || active.startLine === undefined) return undefined
  return { start: active.startLine, end: active.endLine ?? active.startLine }
}


export function annotationsByLine(annotations: readonly DraftAnnotation[]): Map<number, DraftAnnotation[]> {
  const byLine = new Map<number, DraftAnnotation[]>()
  for (const annotation of annotations) {
    if (annotation.endLine === undefined) continue
    for (let line = annotation.startLine ?? annotation.endLine; line <= annotation.endLine; line += 1) {
      const list = byLine.get(line) ?? []
      list.push(annotation)
      byLine.set(line, list)
    }
  }
  return byLine
}


export function annotationMessage(path: string, annotations: readonly DraftAnnotation[]): string {
  return annotations
    .map((annotation, index) => {
      const header = `【批注 ${index + 1}】文件：${path}`
      const range = annotation.startLine === undefined
        ? ''
        : `行号：${annotation.endLine !== undefined && annotation.endLine !== annotation.startLine ? `${annotation.startLine}-${annotation.endLine}` : annotation.startLine}\n`
      return `${header}\n${range}${quoteBlock(annotation.quote)}\n意见：${annotation.text}`
    })
    .join('\n\n')
}
