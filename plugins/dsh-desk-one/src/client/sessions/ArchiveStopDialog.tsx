import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import type { DeskTranslator } from '../app/types.js'
import { archiveActivityLines, type ArchiveStopRequest } from './archiveActivity.js'

export function ArchiveStopDialog(props: {
  readonly request: ArchiveStopRequest
  readonly t: DeskTranslator
  readonly onCancel: () => void
  readonly onConfirm: (sessionId: string) => Promise<void>
}): ReactElement {
  const { request, t, onCancel, onConfirm } = props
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
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('sessions.archiveStop.cancel')}
      title={t('sessions.archiveStop.title')}
      description={t('sessions.archiveStop.description', { title: request.title })}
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
            {pending ? t('sessions.archiveStop.pending') : t('sessions.archiveStop.action')}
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
          ? <div className="dsh-desk-archive-stop-status" role="status">{t('sessions.archiveStop.pending')}</div>
          : null}
        {error === null
          ? null
          : (
              <div className="dsh-desk-archive-stop-error" role="alert">
                {t('sessions.archiveStop.failed', { message: error })}
              </div>
            )}
      </div>
    </Modal>
  )
}
