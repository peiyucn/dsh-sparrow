import { MAX_BODY_CHARS } from '../../constants.js'

export type SelectionTextProblem = 'empty' | 'too-long'

export function selectionTextProblem(text: string): SelectionTextProblem | undefined {
  if (text.trim() === '') return 'empty'
  if (text.length > MAX_BODY_CHARS) return 'too-long'
  return undefined
}
