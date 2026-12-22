import type { ReactElement } from 'react'
import type { FollowLeader } from '../hooks/useReviewSidebarLayout.js'


export function ReviewLeaders(props: { readonly leaders: readonly FollowLeader[] }): ReactElement | null {
  if (props.leaders.length === 0) return null
  return (
    <svg className="dsh-desk-review-leaders" aria-hidden="true" focusable="false">
      {props.leaders.map((leader) => (
        <g key={leader.key} className="dsh-desk-review-leader" data-review-leader={leader.key} data-active={leader.active ? 'true' : undefined}>
          <path d={leader.path} className="dsh-desk-review-leader-path" />
          <circle cx={leader.startX} cy={leader.startY} r={2.5} className="dsh-desk-review-leader-dot" />
          <circle cx={leader.endX} cy={leader.endY} r={2} className="dsh-desk-review-leader-end" />
        </g>
      ))}
    </svg>
  )
}
