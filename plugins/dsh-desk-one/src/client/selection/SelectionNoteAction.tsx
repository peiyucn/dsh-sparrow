import { useEffect, useRef, useState, type ReactElement } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-message-quotes/client'
import { LOCALE_NAMESPACE } from '../../constants.js'
import { messageOf } from '../app/utils.js'
import { notifyNotesChanged } from '../notes/events.js'
import { showSelectionNotice } from './notice.js'
import { selectionTextProblem } from './text.js'

export interface SelectionNoteInjected {
  readonly createNote: (input: { readonly body?: string }) => Promise<unknown>
}

type SelectionNoteActionProps =
  PropsRuntime<'conversation.chat.selection-actions'>
  & InjectFace<SelectionNoteInjected>
  & PropsLocale<typeof LOCALE_NAMESPACE>

export function SelectionNoteAction(props: SelectionNoteActionProps): ReactElement {
  const { createNote, readText, clearSelection, dismiss, t } = props
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)

  useEffect(() => () => { alive.current = false }, [])

  const save = async (): Promise<void> => {
    if (busy) return
    const text = readText()
    if (text === null) {
      dismiss()
      return
    }
    const problem = selectionTextProblem(text)
    if (problem === 'empty') return
    if (problem === 'too-long') {
      showSelectionNotice(t('selection.tooLong'), false)
      return
    }
    setBusy(true)
    try {
      await createNote({ body: text })
      notifyNotesChanged()
      showSelectionNotice(t('selection.saved'), true)
      clearSelection()
      dismiss()
    } catch (error) {
      if (!alive.current) return
      setBusy(false)
      showSelectionNotice(t('selection.failed', { message: messageOf(error) }), false)
    }
  }

  return (
    <button
      type="button"
      className="dsh-desk-selection-action"
      disabled={busy}
      aria-busy={busy}
      onPointerDown={(event) => { event.preventDefault() }}
      onClick={() => { void save() }}
    >{busy ? t('selection.saving') : t('selection.save')}</button>
  )
}
