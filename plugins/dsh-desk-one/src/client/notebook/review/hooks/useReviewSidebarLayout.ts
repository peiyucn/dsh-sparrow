import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { ResolvedAnnotation } from '../inline-anchor.js'


export const FOLLOW_GAP_PX = 8
export const FOLLOW_PADDING_PX = 6
export const FOLLOW_MIN_HEIGHT_PX = 56
export const FOLLOW_COMPOSER_KEY = 'composer:new'
export const FOLLOW_LEADER_DROP_PX = 3


export interface FollowStackItem {
  readonly key: string
  readonly top: number
  readonly height: number
}


export interface FollowPosition {
  readonly top: number
  readonly height: number
}


export interface FollowLeaderEnd {
  readonly x: number
  readonly y: number
}


export interface FollowLeader {
  readonly key: string
  readonly path: string
  readonly active: boolean
  readonly startX: number
  readonly startY: number
  readonly ends: readonly FollowLeaderEnd[]
}


export interface FollowLayout {
  readonly positions: ReadonlyMap<string, FollowPosition>
  readonly leaders: readonly FollowLeader[]
  readonly canvasHeight: number
}


export interface FollowComposerInput {
  readonly replacesKey: string | null
  readonly range: Range | null
}


export interface FollowComputeInput {
  readonly stage: HTMLElement
  readonly container: HTMLElement
  readonly aside: HTMLElement
  readonly resolved: readonly ResolvedAnnotation[]
  readonly composer: FollowComposerInput | null
  readonly activeKey: string | null
}


export function stackFollowItems(
  items: readonly FollowStackItem[],
  gap = FOLLOW_GAP_PX,
  padding = FOLLOW_PADDING_PX,
): readonly FollowStackItem[] {
  const ordered = items
    .map((item, index) => ({ ...item, index }))
    .sort((left, right) => left.top - right.top || left.index - right.index)
  const placed: FollowStackItem[] = []
  let cursor = Number.NEGATIVE_INFINITY
  for (const item of ordered) {
    const top = Math.max(padding, item.top, cursor)
    placed.push({ key: item.key, top: Math.round(top * 100) / 100, height: item.height })
    cursor = top + item.height + gap
  }
  return placed
}


export function followLeaderPath(
  startX: number,
  startY: number,
  gutterX: number,
  ends: readonly FollowLeaderEnd[],
): string {
  if (ends.length === 0) return ''
  const round = (value: number): number => Math.round(value * 100) / 100
  const bendY = startY + FOLLOW_LEADER_DROP_PX
  const endYs = ends.map(end => end.y)
  const topY = Math.min(bendY, ...endYs)
  const bottomY = Math.max(bendY, ...endYs)
  const parts = [
    `M ${round(startX)} ${round(startY)}`,
    `L ${round(startX)} ${round(bendY)}`,
    `L ${round(gutterX)} ${round(bendY)}`,
  ]
  if (Math.abs(bottomY - topY) > 0.01) {
    parts.push(`M ${round(gutterX)} ${round(topY)}`, `L ${round(gutterX)} ${round(bottomY)}`)
  }
  for (const end of ends) {
    parts.push(`M ${round(gutterX)} ${round(end.y)}`, `L ${round(end.x)} ${round(end.y)}`)
  }
  return parts.join(' ')
}


function firstLineRect(range: Range): DOMRect | null {
  for (const rect of Array.from(range.getClientRects())) {
    if (rect.width > 0 && rect.height > 0) return rect
  }
  return null
}


function visibleLineRect(range: Range, top: number, bottom: number): DOMRect | null {
  for (const rect of Array.from(range.getClientRects())) {
    if (rect.width <= 0 || rect.height <= 0) continue
    if (rect.bottom <= top + 1 || rect.top >= bottom - 1) continue
    return rect
  }
  return null
}


function lastVisibleLineRect(range: Range, top: number, bottom: number): DOMRect | null {
  let chosen: DOMRect | null = null
  for (const rect of Array.from(range.getClientRects())) {
    if (rect.width <= 0 || rect.height <= 0) continue
    if (rect.bottom <= top + 1 || rect.top >= bottom - 1) continue
    if (chosen === null || rect.bottom > chosen.bottom + 0.5
      || (Math.abs(rect.bottom - chosen.bottom) <= 0.5 && rect.right > chosen.right)) {
      chosen = rect
    }
  }
  return chosen
}


function ensureRangeVisible(container: HTMLElement, range: Range): void {
  const docRect = container.getBoundingClientRect()
  const docTop = docRect.top + container.clientTop
  const docBottom = docTop + container.clientHeight
  if (visibleLineRect(range, docTop, docBottom) !== null) return
  const rect = firstLineRect(range)
  if (rect === null) return
  const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
  const comfort = Math.max(48, container.clientHeight * 0.25)
  container.scrollTop = Math.min(maxScroll, Math.max(0, container.scrollTop + rect.top - docTop - comfort))
}


function heightOfCard(cards: ReadonlyMap<string, HTMLElement>, key: string): number {
  const height = cards.get(key)?.getBoundingClientRect().height ?? FOLLOW_MIN_HEIGHT_PX
  return Math.max(FOLLOW_MIN_HEIGHT_PX, Math.ceil(height))
}


export function computeFollowLayout(input: FollowComputeInput): FollowLayout {
  const { stage, container, aside, resolved, composer, activeKey } = input
  const stageRect = stage.getBoundingClientRect()
  const docRect = container.getBoundingClientRect()
  const body = aside.querySelector<HTMLElement>('.dsh-desk-review-aside-body') ?? aside
  const bodyRect = body.getBoundingClientRect()
  const asideRect = aside.getBoundingClientRect()
  const docContentTop = docRect.top + container.clientTop - container.scrollTop
  const offset = docRect.top + container.clientTop - (bodyRect.top + body.clientTop)
  const composerKey = composer === null ? null : composer.replacesKey ?? FOLLOW_COMPOSER_KEY
  const cards = new Map<string, HTMLElement>()
  for (const node of Array.from(aside.querySelectorAll<HTMLElement>('[data-follow-key]'))) {
    const key = node.dataset.followKey
    if (key !== undefined && !cards.has(key)) cards.set(key, node)
  }
  const entries = new Map<string, { readonly range: Range | null; readonly active: boolean }>()
  for (const item of resolved) {
    if (entries.has(item.key) || item.key === composerKey) continue
    entries.set(item.key, { range: item.range, active: item.key === activeKey })
  }
  if (composer !== null && composerKey !== null) {
    const range = composer.range ?? (composer.replacesKey === null
      ? null
      : resolved.find(item => item.key === composerKey)?.range ?? null)
    entries.set(composerKey, { range, active: true })
  }

  const placed: FollowStackItem[] = []
  const tail: FollowStackItem[] = []
  for (const [key, entry] of entries) {
    const height = heightOfCard(cards, key)
    const rect = entry.range === null ? null : firstLineRect(entry.range)
    if (rect === null) {
      tail.push({ key, top: FOLLOW_PADDING_PX, height })
      continue
    }
    placed.push({ key, top: rect.top - docContentTop + offset, height })
  }
  const placedAnchored = stackFollowItems(placed).slice().sort((left, right) => left.top - right.top)
  let bottom = FOLLOW_PADDING_PX
  for (const item of placedAnchored) bottom = Math.max(bottom, item.top + item.height + FOLLOW_PADDING_PX)
  const docTrackHeight = Math.max(1, container.scrollHeight + offset)
  bottom = Math.max(bottom, docTrackHeight)
  const placedTail: FollowStackItem[] = []
  for (const item of tail) {
    placedTail.push({ key: item.key, top: Math.round(bottom * 100) / 100, height: item.height })
    bottom += item.height + FOLLOW_GAP_PX
  }
  const positions = new Map<string, FollowPosition>()
  for (const item of [...placedAnchored].sort((left, right) => left.top - right.top)) {
    positions.set(item.key, { top: item.top, height: item.height })
  }
  for (const item of placedTail) positions.set(item.key, { top: item.top, height: item.height })
  const canvasHeight = Math.max(docTrackHeight, bottom)

  const leaders: FollowLeader[] = []
  const docTop = docRect.top + container.clientTop
  const docBottom = docTop + container.clientHeight
  const bodyTop = bodyRect.top + body.clientTop
  const bodyBottom = bodyTop + body.clientHeight
  const gutterX = asideRect.left - stageRect.left + 2
  for (const item of placedAnchored) {
    const entry = entries.get(item.key)
    const card = cards.get(item.key)
    if (entry === undefined || entry.range === null || card === undefined) continue
    const anchor = lastVisibleLineRect(entry.range, docTop, docBottom)
    if (anchor === null) continue
    const cardRect = card.getBoundingClientRect()
    if (cardRect.bottom <= bodyTop + 1 || cardRect.top >= bodyBottom - 1) continue
    const startX = anchor.right - stageRect.left
    const startY = anchor.bottom - stageRect.top
    if (gutterX - startX < 4) continue
    const endX = cardRect.left - stageRect.left + 1
    const notes = Array.from(card.querySelectorAll<HTMLElement>('.dsh-desk-review-aside-note'))
      .map(note => note.getBoundingClientRect())
      .filter(rect => rect.width > 0 && rect.height > 0)
    const ends: FollowLeaderEnd[] = notes.length > 0
      ? notes.map(rect => ({
          x: Math.round(endX * 100) / 100,
          y: Math.round((rect.top - stageRect.top + Math.min(18, rect.height / 2)) * 100) / 100,
        }))
      : [{
          x: Math.round(endX * 100) / 100,
          y: Math.round((cardRect.top - stageRect.top + Math.min(20, cardRect.height / 2)) * 100) / 100,
        }]
    leaders.push({
      key: item.key,
      path: followLeaderPath(startX, startY, gutterX, ends),
      active: entry.active,
      startX: Math.round(startX * 100) / 100,
      startY: Math.round(startY * 100) / 100,
      ends,
    })
  }
  return { positions, leaders, canvasHeight }
}


function sameLayout(left: FollowLayout | null, right: FollowLayout): boolean {
  if (left === null) return false
  if (Math.abs(left.canvasHeight - right.canvasHeight) > 0.5) return false
  if (left.positions.size !== right.positions.size || left.leaders.length !== right.leaders.length) return false
  for (const [key, value] of right.positions) {
    const prior = left.positions.get(key)
    if (prior === undefined || Math.abs(prior.top - value.top) > 0.2 || Math.abs(prior.height - value.height) > 0.2) return false
  }
  for (let index = 0; index < right.leaders.length; index += 1) {
    const a = left.leaders[index]
    const b = right.leaders[index]
    if (a === undefined || b === undefined || a.key !== b.key || a.path !== b.path || a.active !== b.active) return false
  }
  return true
}


export function useReviewFollowLayout(input: {
  readonly stage: HTMLElement | null
  readonly container: HTMLElement | null
  readonly asideRef: RefObject<HTMLElement | null>
  readonly resolved: readonly ResolvedAnnotation[]
  readonly composer: FollowComposerInput | null
  readonly activeKey: string | null
  readonly enabled: boolean
}): FollowLayout | null {
  const { stage, container, asideRef, resolved, composer, activeKey, enabled } = input
  const active = enabled && stage !== null && container !== null
  const [layout, setLayout] = useState<FollowLayout | null>(null)
  const inputsRef = useRef({ resolved, composer, activeKey })
  inputsRef.current = { resolved, composer, activeKey }
  const liveRef = useRef<FollowLayout | null>(null)
  const scheduleRef = useRef<() => void>(() => {})
  const composerKey = composer === null ? null : composer.replacesKey ?? FOLLOW_COMPOSER_KEY
  const composerRangeNull = composer === null || composer.range === null
  const resolvedSignature = resolved.map(item => `${item.key}:${item.annotation.id}`).join('|')
  const entrySignature = `${resolvedSignature}#${composerKey ?? ''}#${composerRangeNull ? '0' : '1'}#${activeKey ?? ''}`

  useLayoutEffect(() => {
    const aside = asideRef.current
    if (!active || stage === null || container === null || aside === null) {
      liveRef.current = null
      scheduleRef.current = () => {}
      setLayout(null)
      return
    }
    const body = aside.querySelector<HTMLElement>('.dsh-desk-review-aside-body') ?? aside
    let frame = 0
    const syncScroll = (): void => {
      if (Math.abs(body.scrollTop - container.scrollTop) > 0.5) body.scrollTop = container.scrollTop
    }
    const recompute = (): void => {
      syncScroll()
      const next = computeFollowLayout({
        stage, container, aside,
        resolved: inputsRef.current.resolved,
        composer: inputsRef.current.composer,
        activeKey: inputsRef.current.activeKey,
      })
      if (!sameLayout(liveRef.current, next)) {
        liveRef.current = next
        setLayout(next)
      }
    }
    const schedule = (): void => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        recompute()
      })
    }
    scheduleRef.current = schedule
    const composerInput = inputsRef.current.composer
    if (composerInput !== null && composerInput.range !== null) ensureRangeVisible(container, composerInput.range)
    schedule()
    const onScroll = (): void => {
      syncScroll()
      schedule()
    }
    container.addEventListener('scroll', onScroll, { passive: true })
    const onWheel = (event: WheelEvent): void => {
      if (event.ctrlKey) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? container.clientHeight : 1
      container.scrollTop += event.deltaY * unit
      syncScroll()
      schedule()
    }
    body.addEventListener('wheel', onWheel, { passive: false })
    const resize = new ResizeObserver(schedule)
    resize.observe(stage)
    resize.observe(container)
    resize.observe(aside)
    resize.observe(body)
    const markdown = container.querySelector<HTMLElement>('.dsh-desk-review-markdown')
    const mutations = new MutationObserver(schedule)
    if (markdown !== null) {
      resize.observe(markdown)
      mutations.observe(markdown, { childList: true, subtree: true, characterData: true })
    }
    window.addEventListener('resize', schedule)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      scheduleRef.current = () => {}
      resize.disconnect()
      mutations.disconnect()
      container.removeEventListener('scroll', onScroll)
      body.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', schedule)
    }
  }, [active, asideRef, composerKey, composerRangeNull, container, entrySignature, resolvedSignature, stage])

  const nodeSignature = layout === null ? '' : Array.from(layout.positions.keys()).join('|')

  useLayoutEffect(() => {
    if (!active) return
    const aside = asideRef.current
    if (aside === null || container === null) return
    const body = aside.querySelector<HTMLElement>('.dsh-desk-review-aside-body') ?? aside
    if (Math.abs(body.scrollTop - container.scrollTop) > 0.5) body.scrollTop = container.scrollTop
    const resize = new ResizeObserver(() => { scheduleRef.current() })
    for (const node of Array.from(aside.querySelectorAll<HTMLElement>('[data-follow-key]'))) resize.observe(node)
    for (const node of Array.from(aside.querySelectorAll<HTMLElement>('[data-follow-key] [data-follow-card]'))) resize.observe(node)
    scheduleRef.current()
    return () => { resize.disconnect() }
  }, [active, asideRef, container, nodeSignature, resolvedSignature])

  useEffect(() => {
    if (!active || composer === null || composer.range === null || container === null) return
    const aside = asideRef.current
    if (aside === null) return
    const body = aside.querySelector<HTMLElement>('.dsh-desk-review-aside-body') ?? aside
    const node = aside.querySelector<HTMLElement>('[data-follow-key="' + composerKey + '"]')
    if (node === null) return
    const adjust = (): void => {
      const target = node.querySelector<HTMLElement>('[data-follow-card]') ?? node
      const box = target.getBoundingClientRect()
      const bounds = body.getBoundingClientRect()
      const topPad = 8
      let delta = 0
      if (box.bottom > bounds.bottom - topPad) delta = box.bottom - (bounds.bottom - topPad)
      else if (box.top < bounds.top + topPad) delta = box.top - (bounds.top + topPad)
      if (Math.abs(delta) < 1) return
      const max = Math.max(0, container.scrollHeight - container.clientHeight)
      const next = Math.min(max, Math.max(0, container.scrollTop + delta))
      if (Math.abs(next - container.scrollTop) < 1) return
      container.scrollTop = next
      if (Math.abs(body.scrollTop - next) > 0.5) body.scrollTop = next
      scheduleRef.current()
    }
    const frame = window.requestAnimationFrame(adjust)
    const resize = new ResizeObserver(adjust)
    resize.observe(node)
    const target = node.querySelector<HTMLElement>('[data-follow-card]')
    if (target !== null) resize.observe(target)
    return () => {
      window.cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [active, asideRef, composer, composerKey, container, layout?.canvasHeight])

  return active ? layout : null
}
