export interface SelectionNoticeState {
  readonly serial: number
  readonly text: string
  readonly success: boolean
}

let current: SelectionNoticeState | null = null
let serial = 0
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of [...listeners]) listener()
}

export function showSelectionNotice(text: string, success: boolean): void {
  serial += 1
  current = { serial, text, success }
  emit()
}

export function dismissSelectionNotice(target: number): void {
  if (current?.serial !== target) return
  current = null
  emit()
}

export function selectionNoticeSnapshot(): SelectionNoticeState | null {
  return current
}

export function subscribeSelectionNotice(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
