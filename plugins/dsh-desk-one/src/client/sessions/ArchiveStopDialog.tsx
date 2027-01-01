import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import type { DeskTranslator } from '../app/types.js'
import { archiveActivityLines, type ArchiveStopRequest } from './archiveActivity.js'

export function ArchiveStopDialog(props: {
  readonly mode: 'archive' | 'trash'
  readonly request: ArchiveStopRequest
  readonly t: DeskTranslator
  readonly onCancel: () => void
  readonly onConfirm: (sessionId: string) => Promise<void>
}): ReactElement {
  const { mode, request, t, onCancel, onConfirm } = props
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const close = useCallback((): void => {
    if (!pending) onCancel()
  }, [onCancel, pending])
  const confirm = useCallback((): void => {
    setPending(true)
    setError(null)
    void onConfirm(request.sessionId).catch((reason: unknown) => {
      setPending(false)
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }, [onConfirm, request.sessionId])
  const lines = archiveActivityLines(t, request.activity)
  const title = mode === 'trash' ? t('sessions.trashStop.title') : t('sessions.archiveStop.title')
  const description = mode === 'trash'
    ? t('sessions.trashStop.description', { title: request.title })
    : t('sessions.archiveStop.description', { title: request.title })
  const action = mode === 'trash' ? t('sessions.trashStop.action') : t('sessions.archiveStop.action')
  const pendingText = mode === 'trash' ? t('sessions.trashStop.pending') : t('sessions.archiveStop.pending')
  const failedText = (message: string): string => mode === 'trash'
    ? t('sessions.trashStop.failed', { message })
    : t('sessions.archiveStop.failed', { message })
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('sessions.archiveStop.cancel')}
      title={title}
      description={description}
      tone="warning"
      className="dsh-desk-archive-stop-dialog"
      footer={(
        <>
          <Button variant="outline" size="sm" disabled={pending} onClick={close}>
            {t('sessions.archiveStop.cancel')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="dsh-desk-archive-stop-confirm"
            disabled={pending}
            onClick={confirm}
          >
            {pending ? pendingText : action}
          </Button>
        </>
      )}
    >
      <div className="dsh-desk-archive-stop">
        <p className="dsh-desk-archive-stop-heading">{t('sessions.archiveStop.activity')}</p>
        <ul className="dsh-desk-archive-stop-list" aria-label={t('sessions.archiveStop.activity')}>
          {lines.length === 0
            ? <li>{t('sessions.archiveStop.empty')}</li>
            : lines.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}
        </ul>
        {pending
          ? <div className="dsh-desk-archive-stop-status" role="status">{pendingText}</div>
          : null}
        {error === null
          ? null
          : (
              <div className="dsh-desk-archive-stop-error" role="alert">
                {failedText(error)}
              </div>
            )}
      </div>
    </Modal>
  )
}
