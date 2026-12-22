import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { computeFollowLayout, ensureRangeVisible, FOLLOW_COMPOSER_KEY, sameLayout, type FollowComposerInput, type FollowLayout } from '../follow-layout.js'
import type { ResolvedAnnotation } from '../inline-anchor.js'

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
