

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { LOCALE_NAMESPACE, PACKAGE_NAME } from '../constants.js'
import * as api from './notes/api.js'
import * as taskApi from './tasks/api.js'
import { DeskOnePage } from './app/DeskOnePage.js'
import { notebookApi } from './notebook/api.js'
import { createReviewBridge } from './notebook/review-bridge.js'
import { DocReviewAction } from './notebook/DocReviewAction.js'
import { mountNoteReviewTab } from './notebook/register.js'
import { createWorkspaceAccess } from './notebook/workspaces.js'
import { createSessionLinkBridge, type SessionServices } from './sessions/bridge.js'
import { createJobsLink, type JobsServiceLike } from './sessions/jobs.js'
import { createTimelineLink, type TimelineNavigationServices } from './sessions/timeline.js'
import { scheduleApi } from './schedule/api.js'
import { sessionsArchiveApi } from './sessions/archiveApi.js'
import { LOCALE_DICTS } from './i18n.js'
import { ReviewSessionIcon } from './notebook/ReviewSessionIcon.js'
import { ReviewSessionTrailingIcon } from './notebook/ReviewSessionTrailingIcon.js'
import { hydrateReviewSessions } from './notebook/review/sessions.js'
import { createCoauthorBridge } from './coauthor.js'
import { createNoteQuoteBridge } from './note-quote.js'
import { DESK_TAB_ICONS, DeskBaseIcon } from './tabIcons.js'
import { DeskGlyph } from './brand.js'
import { installDeskClient, passesClientGate } from './install.js'
import { createFileEditBridge } from './file-edit/bridge.js'
import { FILE_EDIT_TAB_KIND } from './file-edit/address.js'
import { flushEditDraft } from './file-edit/draft.js'
import { mountFileEditTab } from './file-edit/register.js'
import { isEditableFilePath } from '../file-edit-contract.js'
import { SelectionNoteAction } from './selection/SelectionNoteAction.js'
import { SelectionNotice } from './selection/SelectionNotice.js'
import { SessionTasksSection } from './tasks/SessionTasksSection.js'
import { openDeskTab } from './app/openTab.js'
import type {} from '@deepseek-ai/dsh-client-ui-context-menu/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'





const REVISION_MENU_ICON_KEY = 'dsh-desk-one.revision-mode'

export const inject = ['slots', 'locale']


export function apply(ctx: ClientContext): void {
  if (!passesClientGate(ctx)) return



  const sessionLink = createSessionLinkBridge()
  ctx.inject(['sessions', 'workspaces', 'uiWorkspace'], (sessionCtx) => {
    const detach = sessionLink.attach(sessionCtx as unknown as SessionServices)
    sessionCtx.effect(() => detach, `${PACKAGE_NAME}: session link`)
  })

  const jobsLink = createJobsLink()
  ctx.inject(['jobs'], (jobsCtx) => {
    const detach = jobsLink.attach(jobsCtx.get('jobs') as unknown as JobsServiceLike)
    jobsCtx.effect(() => detach, `${PACKAGE_NAME}: background jobs`)
  })

  const timelineLink = createTimelineLink()
  ctx.inject(['uiWorkspace', 'sidebarRight'], (navigationCtx) => {
    const detach = timelineLink.attachNavigation({
      uiWorkspace: navigationCtx.get('uiWorkspace') as TimelineNavigationServices['uiWorkspace'],
      sidebarRight: navigationCtx.get('sidebarRight') as TimelineNavigationServices['sidebarRight'],
    })
    navigationCtx.effect(() => detach, `${PACKAGE_NAME}: timeline navigation`)
  })



  const workspaceAccess = createWorkspaceAccess()
  ctx.inject(['workspaces'], (workspaceCtx) => {
    const detach = workspaceAccess.attach(workspaceCtx.get('workspaces') as never)
    workspaceCtx.effect(() => detach, `${PACKAGE_NAME}: notebook workspaces`)
  })
  ctx.inject(['uiWorkspace'], (navigationCtx) => {
    const detach = workspaceAccess.attachNavigation(navigationCtx.get('uiWorkspace') as never)
    navigationCtx.effect(() => detach, `${PACKAGE_NAME}: notebook navigation`)
  })



  const coauthor = createCoauthorBridge()
  ctx.inject(['uiWorkspace'], (navigationCtx) => {
    const detach = coauthor.attachNavigation(navigationCtx.get('uiWorkspace') as never)
    navigationCtx.effect(() => detach, `${PACKAGE_NAME}: coauthor navigation`)
  })

  const noteQuote = createNoteQuoteBridge()
  ctx.inject(['uiSession', 'sessions', 'uiWorkspace'], (quoteCtx) => {
    const detach = noteQuote.attach({
      uiSession: quoteCtx.get('uiSession') as never,
      sessions: quoteCtx.get('sessions') as never,
      navigation: quoteCtx.get('uiWorkspace') as never,
    })
    quoteCtx.effect(() => detach, `${PACKAGE_NAME}: note quote`)
  })


  const review = createReviewBridge()
  const fileEdit = createFileEditBridge()
  ctx.inject(['sidebarRight'], (sidebarCtx) => {
    const detach = review.attachSidebar(sidebarCtx.get('sidebarRight') as never)
    sidebarCtx.effect(() => detach, `${PACKAGE_NAME}: review sidebar`)
    const detachFileEdit = fileEdit.attachSidebar(sidebarCtx.get('sidebarRight') as never)
    sidebarCtx.effect(() => detachFileEdit, `${PACKAGE_NAME}: file edit sidebar`)
    sidebarCtx.effect(() => sidebarCtx.sidebarRight.registerCloseHandler(FILE_EDIT_TAB_KIND, (_sessionId, tab) => {
      flushEditDraft(tab.contentId)
    }), `${PACKAGE_NAME}: file edit close handler`)
  })
  ctx.inject(['sessions'], (sessionCtx) => {
    const detach = review.attachSessions(sessionCtx.get('sessions') as never)
    sessionCtx.effect(() => detach, `${PACKAGE_NAME}: review sessions`)
  })

  ctx.inject(['workspaces'], (workspaceCtx) => {
    const detach = review.attachWorkspaces(workspaceCtx.get('workspaces') as never)
    workspaceCtx.effect(() => detach, `${PACKAGE_NAME}: review workspaces`)
  })
  ctx.inject(['uiWorkspace'], (navigationCtx) => {
    const detach = review.attachNavigation(navigationCtx.get('uiWorkspace') as never)
    navigationCtx.effect(() => detach, `${PACKAGE_NAME}: review navigation`)
  })
  ctx.inject(['sidebarRightTabs'], (tabCtx) => {
    mountNoteReviewTab(tabCtx, notebookApi, review)
  })
  ctx.inject(['sidebarRightTabs'], (tabCtx) => {
    mountFileEditTab(tabCtx, { notebook: notebookApi, workspaceAccess, review })
  })
  ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
    name: 'contextMenu.icon',
    key: REVISION_MENU_ICON_KEY,
  }, DeskGlyph))

  ctx.inject(['contextMenus'], (menuCtx) => {
    menuCtx.effect(() => menuCtx.contextMenus.register({
      id: 'dsh-desk-one.file-edit',
      target: 'file',
      order: 90,
      resolve: (target) => {
        if (!isEditableFilePath(target.path)) return []
        return [{
          id: 'dsh-desk-one.edit-file',
          label: menuCtx.locale.bind(LOCALE_NAMESPACE)('edit.contextMenu'),
          icon: { key: REVISION_MENU_ICON_KEY },
          failureLabel: menuCtx.locale.bind(LOCALE_NAMESPACE)('edit.openFailed'),
          run: async () => {
            const result = await fileEdit.open({ sessionId: target.sessionId, path: target.path })
            if (!result.ok) throw new Error(result.message ?? menuCtx.locale.bind(LOCALE_NAMESPACE)('edit.openFailed'))
          },
        }]
      },
    }), `${PACKAGE_NAME}: file edit context menu`)
  })


  ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register({
    name: 'sidebar.right.tab.document.actions',
    id: 'desk-one-note-review',
    order: 100,
    locale: LOCALE_NAMESPACE,
    inject: () => ({ fileEdit }),
  }, DocReviewAction))

  ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
    name: 'conversation.chat.selection-actions',
    id: 'dsh-desk-one-note-selection',
    order: 100,
    locale: LOCALE_NAMESPACE,
    inject: () => ({ createNote: api.createNote }),
  }, SelectionNoteAction))

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'dsh-desk-one-selection-notice',
    order: 80,
  }, SelectionNotice))

  ctx.slots.inject('conversation.session.panel.section', () => ctx.slots.register({
    name: 'conversation.session.panel.section',
    id: 'desk-one-session-tasks',
    order: 40,
    label: () => ctx.locale.bind(LOCALE_NAMESPACE)('task.sessionPanel.title'),
    locale: LOCALE_NAMESPACE,
    inject: () => ({
      listTasks: taskApi.listTasks,
      listGroups: taskApi.listGroups,
      openTasks: () => { openDeskTab(ctx, 'tasks') },
    }),
  }, SessionTasksSection))

  installDeskClient(ctx, {
    page: DeskOnePage,
    baseIcon: DeskBaseIcon,
    icons: DESK_TAB_ICONS,
    locales: LOCALE_DICTS,
    api: {
      notebook: notebookApi,
      workspaceAccess,
      openReview: review.open,
      startWithPrompt: (prompt) => { coauthor.start(prompt) },
      quoteNoteToConversation: (text) => noteQuote.quote(text),
      openBrowser: review.openFilesBrowser,
      listNotes: api.listNotes,
      createNote: api.createNote,
      updateNote: api.updateNote,
      deleteNote: api.deleteNote,
      listTasks: taskApi.listTasks,
      createTask: taskApi.createTask,
      updateTask: taskApi.updateTask,
      deleteTask: taskApi.deleteTask,
      listGroups: taskApi.listGroups,
      createGroup: taskApi.createGroup,
      updateGroup: taskApi.updateGroup,
      moveGroup: taskApi.moveGroup,
      archiveGroup: taskApi.archiveGroup,
      deleteGroup: taskApi.deleteGroup,
      sessionLink: sessionLink.api,
      jobsLink: jobsLink.api,
      timelineLink: timelineLink.api,
      sessionsArchive: sessionsArchiveApi,
      schedule: scheduleApi,
    },
  })

  hydrateReviewSessions(notebookApi)

  void ctx.slots.inject('sidebar.session.row.leading' as never, () => {
    try {
      return ctx.slots.register({
        name: 'sidebar.session.row.leading' as never,
        id: 'dsh-desk-one-review-session',
        order: 40,
        locale: LOCALE_NAMESPACE,
        inject: () => ({ notebook: notebookApi }),
      } as never, ReviewSessionIcon as never)
    } catch {

      return () => {}
    }
  })


  void ctx.slots.inject('sidebar.session.row.trailing' as never, () => {
    try {
      return ctx.slots.register({
        name: 'sidebar.session.row.trailing' as never,
        id: 'dsh-desk-one-review-session-busy',
        order: 40,
        locale: LOCALE_NAMESPACE,
      } as never, ReviewSessionTrailingIcon as never)
    } catch {
      return () => {}
    }
  })



}
