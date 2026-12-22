import { useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react'
import type { DeskTranslator } from '../../../app/types.js'
import { autoGrow } from '../../../tasks/components/taskCardUtils.js'
import { REVIEW_COMMENT_MAX_CHARS, isSaveShortcut, lineRangeText, quoteBlock } from '../format.js'
import { cancelNeedsConfirmation } from '../hooks/useReviewInteraction.js'
import type { ComposeTarget } from '../types.js'

export function ReviewComposer(props: {
  readonly t: DeskTranslator
  readonly composer: ComposeTarget
  readonly initialComment: string
  readonly composerRef: RefObject<HTMLDivElement | null>
  readonly onSave: (comment: string) => void
  readonly onCancel: () => void
}): ReactElement {
  const { t, composer, initialComment, composerRef, onSave, onCancel } = props
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const [armed, setArmed] = useState(false)
  const [empty, setEmpty] = useState(initialComment.trim() === '')
  const editing = composer.editingId !== undefined

  useLayoutEffect(() => {
    const input = inputRef.current
    if (input === null) return
    input.value = initialComment
    autoGrow(input)
    input.focus({ preventScroll: true })
  }, [initialComment])

  const save = (): void => {
    const input = inputRef.current
    if (input === null || input.value.trim() === '') return
    onSave(input.value)
  }

  return (
    <div
      ref={composerRef}
      className="dsh-desk-review-composer"
      data-editing={editing ? 'true' : undefined}
    >
      <div className="dsh-desk-review-annohead">
        <span className="dsh-desk-review-annorange">
            {composer.startLine === undefined
              ? t('review.quoteLabel')
              : lineRangeText(t, composer.startLine, composer.endLine)}
        </span>
        <span className="dsh-desk-review-annoquote">
          {editing ? t('review.editTitle') : t('review.placeholder')}
        </span>
      </div>
      <p className="dsh-desk-review-quote dsh-desk-review-quote-inline">{quoteBlock(composer.quote)}</p>
      <textarea
        ref={inputRef}
        className="dsh-desk-review-input"
        maxLength={REVIEW_COMMENT_MAX_CHARS}
        placeholder={t(editing ? 'review.editPlaceholder' : 'review.placeholder')}
        onInput={(event) => {
          const input = event.currentTarget
          autoGrow(input)
          const blank = input.value.trim() === ''
          setEmpty(blank)
          if (armed) setArmed(false)
        }}
        onKeyDown={(event) => {
          if (!isSaveShortcut(event)) return
          event.preventDefault()
          save()
        }}
      />
      <div className="dsh-desk-review-actions">
        <button
          type="button"
          className="dsh-desk-btn"
          data-confirm={armed ? 'true' : undefined}
          onClick={() => {
            const input = inputRef.current
            if (input === null) return
            if (!cancelNeedsConfirmation(input.value) || armed) {
              onCancel()
              return
            }
            setArmed(true)
          }}
        >
          {armed ? t('review.cancelConfirm') : t('review.cancel')}
        </button>
        <button
          type="button"
          className="dsh-desk-action dsh-desk-action-primary"
          disabled={empty}
          onClick={save}
        >
          {t(editing ? 'review.saveEdit' : 'review.save')}
        </button>
      </div>
    </div>
  )
}
