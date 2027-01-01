

import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import type { DeskTranslator } from '../app/types.js'
import type { SessionChipInfo, SessionLinkSnapshot } from './contract.js'
import type { SessionsArchiveApi } from './archiveApi.js'
import { ArchiveStopDialog } from './ArchiveStopDialog.js'
import type { ArchiveStopRequest } from './archiveActivity.js'
import { SessionArchiveActiveError } from './archiveError.js'
import { activeSessionGroups } from './catalog.js'
import { excludeKnownSessions, pruneKnownHidden, type KnownSessions } from './known.js'
import { ArchiveSections } from './ArchiveSections.js'
import { SessionCopyActions } from './SessionCopyActions.js'
import { SessionRowAction } from './SessionRowAction.js'
import { SessionTreeRow } from './SessionTreeRow.js'
import { deskSessionPresentation, type DeskSessionStatus, type DeskSessionStatusMap } from './status.js'
import { formatDateTime, formatTokens } from '../app/utils.js'

interface SessionsViewProps {
  readonly snapshot: SessionLinkSnapshot
  readonly t: DeskTranslator
  readonly onOpen: (sessionId: string) => void
  readonly archive: SessionsArchiveApi
  readonly sessionStatuses?: DeskSessionStatusMap
}

function sessionMeta(t: DeskTranslator, session: SessionChipInfo): string {
  const parts: string[] = []
  if (session.turns !== undefined) parts.push(`${session.turns} ${t('sessions.archive.turns')}`)
  const tokens = (session.inputTokens ?? 0) + (session.outputTokens ?? 0) + (session.cacheReadTokens ?? 0) + (session.cacheWriteTokens ?? 0)
  if (tokens > 0) parts.push(formatTokens(tokens))
  parts.push(formatDateTime(session.updatedAt))
  return parts.join(' · ')
}

function SessionRow({
  session, depth, t, onOpen, childCount, collapsed, onToggle, actions, badges, status,
}: {
  readonly session: SessionChipInfo
  readonly depth?: number
  readonly t: DeskTranslator
  readonly onOpen: (sessionId: string) => void
  readonly childCount: number
  readonly collapsed: boolean
  readonly onToggle: () => void
  readonly actions?: ReactElement
  readonly badges?: ReactElement
  readonly status?: DeskSessionStatus
}): ReactElement {
  const presentation = deskSessionPresentation(session, status)
  const archived = session.availability === 'archived'
  const unavailable = session.availability === 'unavailable' || session.availability === 'loading'
  const openable = !archived && !unavailable
  return (
    <li>
      <SessionTreeRow
        variant="active"
        title={session.title}
        depth={depth ?? 0}
        subagent={session.subagent}
        tag={t('sessions.subagent')}
        live={archived}
        disabled={!openable}
        status={t(presentation.labelKey)}
        statusState={presentation.state}
        meta={sessionMeta(t, session)}
        hasChildren={childCount > 0}
        expanded={!collapsed}
        onToggleExpand={onToggle}
        actions={actions}
        badges={badges}
        onOpen={() => onOpen(session.id)}
        expandLabel={t('sessions.archive.expand')}
        collapseLabel={t('sessions.archive.collapse')}
      />
    </li>
  )
}
export function SessionsView({ snapshot, t, onOpen, archive, sessionStatuses }: SessionsViewProps): ReactElement {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [armedTrash, setArmedTrash] = useState<string | null>(null)
  const [armedDelete, setArmedDelete] = useState<string | null>(null)

  const [archiveRefresh, setArchiveRefresh] = useState(0)
  const [stopRequest, setStopRequest] = useState<(ArchiveStopRequest & { readonly mode: 'archive' | 'trash' }) | null>(null)

  const [known, setKnown] = useState<KnownSessions>({ archived: new Set(), trashed: new Set() })
  const activeSessions = excludeKnownSessions(snapshot.sessions, known)
  const onKnownChange = useCallback((next: KnownSessions): void => {
    setKnown(next)
    setHidden(previous => pruneKnownHidden(previous, next))
  }, [])
  const groups = activeSessionGroups(activeSessions, snapshot.workspaces)
  const activeCount = groups.reduce((sum, group) => sum + group.sessions.length, 0)
  const finished = (sessionId: string): void => {
    setHidden(previous => new Set(previous).add(sessionId))
    setArchiveRefresh(previous => previous + 1)
  }
  const archiveSession = async (sessionId: string): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await archive.archive(sessionId)
      finished(sessionId)
    } catch (reason) {
      if (reason instanceof SessionArchiveActiveError) {
        const title = snapshot.sessions.find(session => session.id === sessionId)?.title ?? sessionId
        setStopRequest({ sessionId, title, activity: reason.activity, mode: 'archive' })
      } else {
        setError(reason instanceof Error ? reason.message : String(reason))
      }
    } finally {
      setBusy(false)
    }
  }
  const trashSession = async (session: SessionChipInfo): Promise<void> => {
    if (armedTrash !== session.id) {
      setArmedTrash(session.id)
      return
    }
    setArmedTrash(null)
    setBusy(true)
    setError(null)
    try {
      await archive.moveToTrash(session.id)
      finished(session.id)
    } catch (reason) {
      if (reason instanceof SessionArchiveActiveError) {
        setStopRequest({ sessionId: session.id, title: session.title, activity: reason.activity, mode: 'trash' })
      } else {
        setError(reason instanceof Error ? reason.message : String(reason))
      }
    } finally {
      setBusy(false)
    }
  }
  const confirmStop = async (sessionId: string): Promise<void> => {
    const request = stopRequest
    if (request === null) return
    setBusy(true)
    setError(null)
    try {
      if (request.mode === 'archive') await archive.archive(sessionId, { stopActivity: true })
      else await archive.moveToTrash(sessionId, { stopActivity: true })
      finished(sessionId)
      setStopRequest(null)
    } finally {
      setBusy(false)
    }
  }
  const deleteActiveSession = async (session: SessionChipInfo): Promise<void> => {
    if (armedDelete !== session.id) {
      setArmedDelete(session.id)
      return
    }
    setArmedDelete(null)
    setBusy(true)
    setError(null)
    try {
      await archive.deleteSession({ sessionId: session.id, confirmTitle: session.title })
      finished(session.id)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      setBusy(false)
    }
  }
  const toggleCollapsed = (id: string): void => {
    setCollapsed(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  type ActiveNode = { session: SessionChipInfo; depth: number; childCount: number; children: ActiveNode[] }

  const treeOf = (rows: readonly { session: SessionChipInfo; depth: number; childCount: number }[]): ActiveNode[] => {
    const roots: ActiveNode[] = []
    const stack: ActiveNode[] = []
    for (const row of rows) {
      const node: ActiveNode = { ...row, children: [] }
      while (stack.length > 0 && (stack[stack.length - 1]?.depth ?? 0) >= row.depth) stack.pop()
      const parent = stack[stack.length - 1]
      if (parent === undefined) roots.push(node)
      else parent.children.push(node)
      stack.push(node)
    }
    return roots
  }
  const renderNode = (node: ActiveNode): ReactElement | null => {
    if (hidden.has(node.session.id)) return null
    const isCollapsed = collapsed.has(node.session.id)
    const children = isCollapsed ? [] : node.children
    return (
      <li key={node.session.id}>
        <SessionRow
          session={node.session}
          status={sessionStatuses?.get(node.session.id)}
          depth={0}
          t={t}
          onOpen={onOpen}
          childCount={node.children.length}
          collapsed={isCollapsed}
          onToggle={() => toggleCollapsed(node.session.id)}
          badges={node.children.length === 0 ? undefined : (
            <span className="dsh-desk-archive-badge">{t('sessions.childCount', { count: node.children.length })}</span>
          )}
          actions={(
            <>
              <SessionCopyActions title={node.session.title} sessionId={node.session.id} t={t} />
              {node.depth === 0 ? (
                <>
                  <SessionRowAction
                    kind="archive"
                    label={t('sessions.archive.archive')}
                    disabled={busy}
                    onClick={() => { void archiveSession(node.session.id) }}
                  />
                  <SessionRowAction
                    kind="trash"
                    label={t('sessions.archive.toTrash')}
                    confirmLabel={t('sessions.archive.toTrashConfirm')}
                    armed={armedTrash === node.session.id}
                    disabled={busy}
                    onClick={() => { void trashSession(node.session) }}
                  />
                  <SessionRowAction
                    kind="delete"
                    label={t('sessions.archive.delete')}
                    confirmLabel={t('sessions.archive.deleteConfirm')}
                    armed={armedDelete === node.session.id}
                    danger
                    disabled={busy}
                    onClick={() => { void deleteActiveSession(node.session) }}
                  />
                </>
              ) : null}
            </>
          )}
        />
        {children.length === 0 ? null : (
          <ul className="dsh-desk-tree-children">
            {children.map(renderNode)}
          </ul>
        )}
      </li>
    )
  }
  return (
    <div className="dsh-desk-sessionsview">
      {snapshot.enabled ? (
        <section className="dsh-desk-session-section" data-active="true">
          <header className="dsh-desk-session-section-head">
            <h2 className="dsh-desk-session-section-title">{t('sessions.active')}</h2>
            <span className="dsh-desk-session-section-count">{t('sessions.count', { count: activeCount })}</span>
          </header>
          {error === null ? null : <p className="dsh-desk-archive-error">{error}</p>}
          {groups.length === 0
            ? <p className="dsh-desk-page-hint">{t('sessions.activeEmpty')}</p>
            : groups.map(group => (
                <div className="dsh-desk-session-group" key={group.key}>
                  <div className="dsh-desk-session-group-head" title={group.key}>
                    <span className="dsh-desk-session-group-title">
                      {group.label === '' ? t('sessions.noWorkspace') : group.label}
                    </span>
                    <span className="dsh-desk-session-group-count">{group.sessions.length}</span>
                  </div>
                  <ul className="dsh-desk-session-list">
                    {treeOf(group.rows).map(renderNode)}
                  </ul>
                </div>
              ))}
        </section>
      ) : <p className="dsh-desk-page-hint">{t('sessions.disabled')}</p>}
      <ArchiveSections t={t} api={archive} onOpen={onOpen} onKnownChange={onKnownChange} refreshToken={archiveRefresh} />
      {stopRequest === null
        ? null
        : (
            <ArchiveStopDialog
              key={`${stopRequest.mode}-${stopRequest.sessionId}`}
              mode={stopRequest.mode}
              request={stopRequest}
              t={t}
              onCancel={() => { setStopRequest(null) }}
              onConfirm={confirmStop}
            />
          )}
    </div>
  )
}
