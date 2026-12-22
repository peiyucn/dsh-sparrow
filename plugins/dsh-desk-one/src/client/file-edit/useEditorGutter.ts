import { useCallback, useRef } from 'react'


export function useEditorGutter() {
  const editorInputRef = useRef<HTMLTextAreaElement | null>(null)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  const mirrorRef = useRef<HTMLDivElement | null>(null)
  const gutterRowsRef = useRef<HTMLElement[]>([])
  const mirrorRowsRef = useRef<HTMLDivElement[]>([])
  const gutterHostRef = useRef<HTMLDivElement | null>(null)
  const syncedTextRef = useRef<string | null>(null)
  const pendingSyncRef = useRef(false)
  const gutterScrollHandler = useCallback((): void => {
    const gutter = gutterRef.current
    const input = editorInputRef.current
    if (gutter === null || input === null) return
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
  }, [])
  const measureRows = useCallback((indices: readonly number[] | null): void => {
    const rows = gutterRowsRef.current
    const measured = mirrorRowsRef.current
    const count = Math.min(rows.length, measured.length)
    if (indices === null) {
      const heights: number[] = []
      for (let index = 0; index < count; index += 1) heights.push(measured[index]?.getBoundingClientRect().height ?? 0)
      for (let index = 0; index < count; index += 1) {
        const height = heights[index] ?? 0
        const row = rows[index]
        if (height <= 0 || row === undefined) continue
        const next = `${height}px`
        if (row.style.height !== next) row.style.height = next
      }
      return
    }
    const heights = new Map<number, number>()
    for (const index of indices) heights.set(index, measured[index]?.getBoundingClientRect().height ?? 0)
    for (const [index, height] of heights) {
      const row = rows[index]
      if (height <= 0 || row === undefined) continue
      const next = `${height}px`
      if (row.style.height !== next) row.style.height = next
    }
  }, [])
  const syncGutter = useCallback((incremental = false): void => {
    const gutter = gutterRef.current
    const input = editorInputRef.current
    const mirror = mirrorRef.current
    if (gutter === null || input === null || mirror === null) return
    const text = syncedTextRef.current ?? ''
    const lines = text.split('\n')
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
    const width = `${input.clientWidth}px`
    if (mirror.style.width !== width) mirror.style.width = width
    const rows = gutterRowsRef.current
    const measured = mirrorRowsRef.current
    const reuse = incremental && rows.length === lines.length && measured.length === lines.length && gutterHostRef.current === gutter
    if (!reuse) {
      const minWidth = `max(3.2em, calc(${String(lines.length).length}ch + 18px))`
      if (gutter.style.minWidth !== minWidth) gutter.style.minWidth = minWidth
      const numberFragment = document.createDocumentFragment()
      const nextRows: HTMLElement[] = []
      for (let index = 0; index < lines.length; index += 1) {
        const row = document.createElement('span')
        row.className = 'dsh-desk-edit-lineno'
        row.textContent = String(index + 1)
        numberFragment.appendChild(row)
        nextRows.push(row)
      }
      gutter.replaceChildren(numberFragment)
      const mirrorFragment = document.createDocumentFragment()
      const nextMeasured: HTMLDivElement[] = []
      for (const line of lines) {
        const cell = document.createElement('div')
        cell.textContent = line === '' ? '\u200b' : line
        mirrorFragment.appendChild(cell)
        nextMeasured.push(cell)
      }
      mirror.replaceChildren(mirrorFragment)
      gutterRowsRef.current = nextRows
      mirrorRowsRef.current = nextMeasured
      gutterHostRef.current = gutter
      measureRows(null)
    } else {
      const changed: number[] = []
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index]
        const nextText = line === '' ? '\u200b' : line
        const cell = measured[index]
        if (cell === undefined) continue
        const current = cell.firstChild
        if (current !== null && current.nodeType === Node.TEXT_NODE) {
          if (current.nodeValue !== nextText) {
            current.nodeValue = nextText
            changed.push(index)
          }
        } else if (cell.textContent !== nextText) {
          const textNode = document.createTextNode(nextText)
          cell.replaceChildren(textNode)
          changed.push(index)
        }
      }
      if (changed.length > 0) measureRows(changed)
    }
    if (gutter.scrollTop !== input.scrollTop) gutter.scrollTop = input.scrollTop
  }, [measureRows])
  const scheduleGutterSync = useCallback((): void => {
    if (pendingSyncRef.current) return
    pendingSyncRef.current = true
    window.requestAnimationFrame(() => {
      pendingSyncRef.current = false
      syncGutter(true)
    })
  }, [syncGutter])
  const resetGutter = useCallback((): void => {
    gutterRowsRef.current = []
    mirrorRowsRef.current = []
    gutterHostRef.current = null
  }, [])
  const gutterIsFresh = useCallback((): boolean => gutterHostRef.current === gutterRef.current, [])
  return {
    editorInputRef,
    gutterRef,
    mirrorRef,
    syncedTextRef,
    gutterScrollHandler,
    syncGutter,
    scheduleGutterSync,
    resetGutter,
    gutterIsFresh,
  }
}
