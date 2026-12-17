import type { ReactElement } from 'react'
import { IconCheckCircleFillRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import type { TaskStatus } from '../../../contract.js'

export function TaskStatusGlyph({ status }: { readonly status: TaskStatus }): ReactElement {
  if (status === 'done') return <IconCheckCircleFillRegular size={16} />
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="7.25" stroke="currentColor" strokeWidth="1.3" />
      {status === 'doing'
        ? <path d="M8 2.8A5.2 5.2 0 0 1 8 13.2Z" fill="currentColor" />
        : null}
    </svg>
  )
}
