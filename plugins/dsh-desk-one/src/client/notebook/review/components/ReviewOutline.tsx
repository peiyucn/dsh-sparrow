import { useLayoutEffect, type ReactElement } from 'react'
import type { DeskTranslator } from '../../../app/types.js'
import { useReviewOutline } from '../hooks/useReviewOutline.js'
import { outlineDepth } from '../outline.js'


export function ReviewOutline(props: {
  readonly t: DeskTranslator
  readonly container: HTMLElement | null
  readonly contentKey: string
}): ReactElement | null {
  const { items, activeId, listRef, goTo } = useReviewOutline(props.container, props.contentKey)

  useLayoutEffect(() => {
    const list = listRef.current
    if (list === null || activeId === null) return
    const active = list.querySelector<HTMLElement>('[data-active="true"]')
    if (active === null) return
    const box = active.getBoundingClientRect()
    const bounds = list.getBoundingClientRect()
    const margin = 4
    if (box.top < bounds.top + margin) {
      list.scrollTop = Math.max(0, list.scrollTop - (bounds.top + margin - box.top))
    } else if (box.bottom > bounds.bottom - margin) {
      list.scrollTop += box.bottom - (bounds.bottom - margin)
    }
  }, [activeId, items, listRef])

  if (items.length === 0) return null
  const minimumLevel = Math.min(...items.map(item => item.level))
  return (
    <aside className="dsh-desk-review-outline" aria-label={props.t('review.outlineLabel')}>
      <div className="dsh-desk-review-outline-head">
        <span className="dsh-desk-review-outline-title">{props.t('review.outlineTitle')}</span>
        <span className="dsh-desk-review-outline-count">{items.length}</span>
      </div>
      <nav className="dsh-desk-review-outline-list" aria-label={props.t('review.outlineLabel')} ref={listRef}>
        {items.map(item => (
          <button
            key={item.id}
            type="button"
            className="dsh-desk-review-outline-item"
            data-level={item.level}
            data-active={item.id === activeId ? 'true' : undefined}
            aria-current={item.id === activeId ? 'location' : undefined}
            title={item.text}
            style={{ paddingLeft: `${8 + outlineDepth(item.level, minimumLevel) * 10}px` }}
            onClick={() => { goTo(item) }}
          >
            {item.text}
          </button>
        ))}
      </nav>
    </aside>
  )
}
