import type { DraftAnnotation } from '../../../notebook-contract.js'

export interface ReanchoredAnnotations {
  readonly annotations: readonly DraftAnnotation[]
  readonly moved: number
  readonly missing: number
}

function newlineCount(text: string, end = text.length): number {
  let count = 0
  for (let index = 0; index < end; index += 1) {
    if (text.charCodeAt(index) === 10) count += 1
  }
  return count
}

function lineAt(source: string, index: number): number {
  return newlineCount(source, index) + 1
}

function quoteIndices(source: string, quote: string): number[] {
  const indices: number[] = []
  let from = 0
  while (from <= source.length) {
    const index = source.indexOf(quote, from)
    if (index < 0) break
    indices.push(index)
    from = index + Math.max(1, quote.length)
  }
  return indices
}

export function reanchorAnnotations(
  annotations: readonly DraftAnnotation[],
  lines: readonly string[],
): ReanchoredAnnotations {
  const source = lines.join('\n')
  let moved = 0
  let missing = 0
  const reanchored = annotations.map((annotation) => {
    if (annotation.scope === 'document') return annotation
    const oldStart = annotation.startLine ?? annotation.endLine
    if (oldStart === undefined || annotation.quote === '') return annotation
    const oldEnd = annotation.endLine ?? oldStart
    const indices = quoteIndices(source, annotation.quote)
    if (indices.length === 0) {
      missing += 1
      return annotation
    }
    let best = indices[0] ?? 0
    let bestDistance = Math.abs(lineAt(source, best) - oldStart)
    for (const index of indices) {
      const distance = Math.abs(lineAt(source, index) - oldStart)
      if (distance < bestDistance) {
        best = index
        bestDistance = distance
      }
    }
    const startLine = lineAt(source, best)
    const endLine = startLine + newlineCount(annotation.quote)
    if (startLine === oldStart && endLine === oldEnd) return annotation
    moved += 1
    return { ...annotation, startLine, endLine }
  })
  return { annotations: reanchored, moved, missing }
}
