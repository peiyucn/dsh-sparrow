

import type { ReactElement, RefObject } from 'react'
import { NOTE_DEFAULT_HEIGHT, NOTE_DEFAULT_WIDTH } from '../../constants.js'
import type { DeskNote, NoteColor } from '../../contract.js'
import type { PlacedNote } from '../app/types.js'
import type { DeskTranslator } from '../app/types.js'
import { NoteCard } from './components/NoteCard.js'
import type { NoteDrag } from './hooks/useNoteDrag.js'


export function NotesWall(props: {
  readonly t: DeskTranslator
  readonly setWallRef: (node: HTMLDivElement | null) => void
  readonly canvasRef: RefObject<HTMLDivElement | null>
  readonly placed: readonly PlacedNote[]
  readonly loading: boolean
  readonly empty: boolean
  readonly animating: boolean
  readonly trashingIds: ReadonlySet<string>
  readonly onAddAt: (point: { readonly x: number; readonly y: number }) => void
  readonly onRaise: (noteId: string) => void
  readonly onDragStart: NoteDrag['startDrag']
  readonly onResizeStart: NoteDrag['startResize']
  readonly onColor: (note: DeskNote, color: NoteColor) => void
  readonly onTrash: (note: DeskNote) => void
  readonly onBodyCommit: (note: DeskNote, element: HTMLTextAreaElement) => void
  readonly onQuote: (note: DeskNote, text: string) => void
  readonly quoteBusy: boolean

  readonly onAskDesk: () => void
}): ReactElement {
  const {
    t, setWallRef, canvasRef, placed, loading, empty, animating, trashingIds,
    onAddAt, onRaise, onDragStart, onResizeStart, onColor, onTrash, onBodyCommit, onQuote, quoteBusy, onAskDesk,
  } = props
  return (
    <div
      className="dsh-desk-wall"
      ref={setWallRef}
      onDoubleClick={(event) => {


        const target = event.target as HTMLElement
        if (target.closest('.dsh-desk-note, button, textarea, input, .dsh-desk-wall-tip')) return
        const canvas = canvasRef.current
        if (canvas === null) return
        const rect = canvas.getBoundingClientRect()
        onAddAt({
          x: event.clientX - rect.left - NOTE_DEFAULT_WIDTH / 2,
          y: event.clientY - rect.top - NOTE_DEFAULT_HEIGHT / 2,
        })
      }}
    >
      <div className="dsh-desk-wall-canvas" ref={canvasRef}>
        {loading
          ? <p className="dsh-desk-wall-hint">{t('state.loading')}</p>
          : empty
            ? (
                <p className="dsh-desk-wall-tip">
                  <span className="dsh-desk-wall-tip-main">{t('wall.tip')}</span>
                  <span className="dsh-desk-wall-tip-sub">{t('wall.tipAlt')}</span>
                  <button type="button" className="dsh-desk-wall-ask" onClick={onAskDesk}>
                    {t('wall.askDesk')}
                  </button>
                </p>
              )
            : null}
        {placed.map((item, index) => (
          <NoteCard
            key={item.note.id}
            item={item}
            animating={animating || trashingIds.has(item.note.id)}
            animationDelayMs={animating ? Math.min(index, 8) * 18 : 0}
            t={t}
            onRaise={onRaise}
            onDragStart={onDragStart}
            onResizeStart={onResizeStart}
            onColor={onColor}
            onTrash={onTrash}
            onBodyCommit={onBodyCommit}
            onQuote={onQuote}
            quoteBusy={quoteBusy}
          />
        ))}
      </div>
    </div>
  )
}
