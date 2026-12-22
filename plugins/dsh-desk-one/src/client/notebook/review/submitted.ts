import type { DraftAnnotation } from '../../../notebook-contract.js'


export function isSubmittedAnnotation(annotation: DraftAnnotation): boolean {
  return annotation.submittedAt !== undefined && annotation.submittedHash !== undefined
}


export function submittedFileFingerprint(annotations: readonly DraftAnnotation[]): string | undefined {
  return annotations.find(isSubmittedAnnotation)?.submittedHash
}


export function unsubmittedAnnotations(annotations: readonly DraftAnnotation[]): readonly DraftAnnotation[] {
  return annotations.filter(annotation => !isSubmittedAnnotation(annotation))
}


export function textFingerprint(text: string): string {
  let hash = 2166136261
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return `${(hash >>> 0).toString(16)}:${text.length}`
}
