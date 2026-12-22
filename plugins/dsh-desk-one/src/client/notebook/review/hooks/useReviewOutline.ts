import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { outlineActiveIndex, outlineHeadingLevel } from '../outline.js'


export interface OutlineItem {
  readonly id: string
  readonly level: number
  readonly text: string
  readonly element: HTMLElement
}


export interface ReviewOutlineState {
  readonly items: readonly OutlineItem[]
  readonly activeId: string | null
  readonly listRef: RefObject<HTMLElement | null>
  readonly goTo: (item: OutlineItem) => void
}


function sameOutline(left: readonly OutlineItem[], right: readonly OutlineItem[]): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index]
    const b = right[index]
    if (a === undefined || b === undefined || a.id !== b.id || a.element !== b.element
      || a.level !== b.level || a.text !== b.text) return false
  }
  return true
}


function headingText(element: HTMLElement): string {
  return (element.innerText || element.textContent || '').replace(/\s+/gu, ' ').trim()
}


export function useReviewOutline(container: HTMLElement | null, contentKey: string): ReviewOutlineState {
  const [items, setItems] = useState<readonly OutlineItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const listRef = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    if (container === null) {
      setItems([])
      return
    }
    const root = container.querySelector<HTMLElement>('.dsh-desk-review-markdown')
    if (root === null) {
      setItems([])
      return
    }
    let frame = 0
    const read = (): void => {
      frame = 0
      const next: OutlineItem[] = []
      const headings = Array.from(root.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6'))
      for (let index = 0; index < headings.length; index += 1) {
        const element = headings[index]
        if (element === undefined) continue
        const level = outlineHeadingLevel(element.tagName)
        const text = headingText(element)
        if (level === null || text === '') continue
        next.push({ id: `${index}:${level}:${text}`, level, text, element })
      }
      setItems(current => sameOutline(current, next) ? current : next)
    }
    const schedule = (): void => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(read)
    }
    read()
    const observer = new MutationObserver(schedule)
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [container, contentKey])

  useLayoutEffect(() => {
    if (container === null || items.length === 0) {
      setActiveId(null)
      return
    }
    let frame = 0
    const compute = (): void => {
      frame = 0
      const docRect = container.getBoundingClientRect()
      const threshold = Math.min(Math.max(container.clientHeight * 0.22, 56), 140)
      const tops = items.map(item => item.element.isConnected
        ? item.element.getBoundingClientRect().top - docRect.top - container.clientTop
        : Number.POSITIVE_INFINITY)
      const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 2
      const index = outlineActiveIndex(tops, threshold, atBottom)
      const next = index >= 0 ? items[index]?.id ?? null : null
      setActiveId(current => current === next ? current : next)
    }
    const schedule = (): void => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(compute)
    }
    compute()
    container.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resize = new ResizeObserver(schedule)
    resize.observe(container)
    const markdown = container.querySelector<HTMLElement>('.dsh-desk-review-markdown')
    if (markdown !== null) resize.observe(markdown)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      container.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resize.disconnect()
    }
  }, [container, items])

  const goTo = useCallback((item: OutlineItem): void => {
    if (container === null || !item.element.isConnected) return
    const docRect = container.getBoundingClientRect()
    const contentTop = item.element.getBoundingClientRect().top - docRect.top - container.clientTop + container.scrollTop
    const comfort = Math.min(Math.max(container.clientHeight * 0.12, 28), 72)
    const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
    container.scrollTop = Math.min(maxScroll, Math.max(0, contentTop - comfort))
    setActiveId(item.id)
  }, [container])

  return { items, activeId, listRef, goTo }
}
