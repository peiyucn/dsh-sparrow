# Changelog

English | [简体中文](CHANGELOG.zh-CN.md)

All notable changes to `dsh-desk-one` are documented here. The format follows Keep a Changelog and the version numbers mirror the official DSH release line.

## [0.4.1-alpha.2] - 2027-01-02

### Added

- Active sessions, including sessions with running work, can now be moved to trash or deleted permanently from the Sessions page. Moving a session with active work to trash shows the work that will be stopped and asks for confirmation; stopped work does not resume automatically.

### Fixed

- Unused blank New Session drafts no longer appear in the Desk One active session list or in task-card session selection.

### Improved

- Permanently deleting a session now uses DSH's official cleanup, including its subagent sessions, side conversations, scheduled tasks and workspace references; archived and stray sessions use the same cleanup.
- Adapted to official dsh 0.4.1-alpha.2 (web and desktop); earlier 0.4.1 alpha releases are no longer supported.

## [0.4.1-alpha.1] - 2026-12-30

### Added

- The Note review list now shows a `.md` / `.markdown` / `.txt` suffix badge beside each title and a separate modification-time column (local time, to the minute).

### Fixed

- Annotation buttons, composers and existing cards in Note review previews are no longer covered by sticky code-block headers.
- Conversations started from **Talk to Me**, note review or workspace file browsing now keep the tools they need; with a default Chat session they no longer drop into a Chat-only conversation.
- Opening a note from the Note review list now reuses an existing review conversation when available or starts a new one, instead of taking over the conversation you are in.
- Switching calendar views or date ranges no longer resets Schedule's automatic sync timer.
- The session activity popover on the task board now stays next to the clicked session chip: it flips above when there is more room, uses the available height, and repositions when you switch between linked sessions.

### Improved

- Renamed Note annotations to **Note review**, Revision mode to **Review mode**, and the related entry, view and close labels.
- Schedule now auto-syncs every 5 minutes while visible; returning to it after more than a minute, refocusing the window, coming back into view or reconnecting catches up right away, and the toolbar shows **Syncing…** while a sync runs.
- Edit mode no longer offers **Split** for `.txt` files; Markdown files keep the side-by-side live preview.
- Adding a workspace inside the DSH installation directory now asks for confirmation first and explains that updating DSH may remove files stored there.
- Adapted to official dsh 0.4.1-alpha.1 (web and desktop); earlier 0.4.0 releases are no longer supported.

## [0.4.0-rc.1.1] - 2026-12-29

### Added

- Edit mode in the revision tab now has **Split**: click **Split** in the Edit toolbar to show a live rendered preview beside the editor. Unsaved edits update it immediately, scrolling stays in sync in both directions, the toggle is off by default and remembers your last choice, and the preview is read-only and never changes saving.

### Fixed

- Annotation views now display local images in notes (relative and absolute paths), with images loading normally as you scroll.

## [0.4.0-rc.1] - 2026-12-27

### Added

- The session activity popover now lists the Timeline task trees that belong to the selected session, between subagents and background jobs. Each row shows the tree's status, progress and number of blocked tasks; the current tree comes first, up to 8 are shown with a remaining count, and selecting a row opens the session's Timeline tab. Task cards do not need any manual tree attachment, trees are not combined across sessions, and tree progress never changes a task's status. When Timeline is off, the section is hidden; loading, read failure with **Retry**, unavailable sessions and empty results each have their own state.

### Fixed

- The task board and the Task board section in the session panel now refresh automatically while visible, so changes made by the assistant appear without reopening. A drag or edit in progress is not overwritten by an older refresh.
- Linked tasks now track actual progress: the assistant updates the same task as work starts, is blocked, resumes or finishes, and can reopen a completed task to Doing when follow-up work appears instead of leaving it stale or creating a duplicate. Status still changes only through real work updates and user edits, not from a session merely being active.
- In the Sessions archive, **Move to trash** and **Delete forever** are now disabled with an explanation while DSH still holds the archived session; restart DSH to release it, then try again.
- Selecting text in the session activity popover or session picker no longer starts a task-card drag or clears the selection, and releasing a text selection no longer opens the item. Clicking or slightly moving a task card no longer starts a drag or locks page text selection; normal dragging still works.

### Improved

- Refreshed the task board and its popovers: lanes now have distinct status accents and count badges; task cards, session pickers, colour pickers and the session activity popover have clearer borders, surfaces, shadows and keyboard focus states. All follow the official light and dark themes.
- Adapted to official dsh 0.4.0-rc.1 (web and desktop); earlier 0.4.0 alpha releases are no longer supported.

## [0.4.0-alpha.1] - 2026-12-24

### Added

- Multi-folder workspaces: notebook browsing, annotations and the revision tab now recognise every folder in a workspace, not only its main folder. Files in secondary folders match the workspace and open from the folder that contains them. Workspace and folder changes refresh notebook matching right away. The workspace menu adds **Edit workspace…**, which opens DSH's workspace name and folder editor. If you remove the current notebook folder from a workspace, the notebook keeps its saved path but stops matching until you choose or edit a workspace again.
- Archiving an active session can now stop its work after confirmation. If DSH reports the session is busy, Desk One lists the turns, subagents, background jobs and scheduled tasks that will be stopped (other kinds show their raw type). Only **Stop and archive** requests the stop and archive; cancelling or closing keeps work running, and a failure keeps the dialog open with its error. Unarchiving restores the session only; stopped work does not resume automatically.
- The session activity popover's background-job summary now uses the job description or label as its heading and shows kind, progress, detail, state, elapsed time for running jobs or final duration, and exit code. It remains a read-only summary: clicking opens the owning session, and there is no live output, kill control or attached/detached switch.

### Fixed

- Fixed annotation drafts missing from the notebook list count when the notebook is rooted in a workspace subfolder and a file is opened from the workspace-root preview: both entry points now refer to the same file and count the same drafts. Duplicate records or orphaned drafts created by earlier versions are not migrated.

### Improved

- Adapted to official DSH 0.4.0-alpha.1 (web and desktop); DSH 0.3.x is no longer supported.

## [0.3.0-rc.4.1] - 2026-12-22

### Added

- The Annotate button and new-annotation composer appear inline at the selection; saved annotations collapse to highlights that open a card on click, and the draft list can locate, edit and delete each annotation. Multiple annotations at the same location are listed together, duplicate quotes are distinguished by occurrence, and existing annotations are edited in the right sidebar on wide layouts or inline on narrow layouts.
- Wide layouts add a fixed annotation sidebar (at about 920px and up) with List / Follow modes; Follow places cards alongside the document, syncs them with scrolling and connects highlights with dashed leaders. At about 1180px and up a Markdown Contents column lists h1–h6 headings with indentation, highlights the active section and supports click-to-jump. The document, contents and annotation columns all reserve bottom clearance for the fade and floating bar.
- Notes gain **Quote to chat**: it inserts the note's current text into the current conversation's composer, starts a new conversation when none is active, never auto-sends, and stays on the notes page with a message if quoting fails.
- Desk One tools called from a conversation now link the current session by default (pass `link_current_session=false` to skip); explicit unlinks are not reattached, exceeding the session limit skips the automatic link with a notice, and task capture / attach chooses Doing or To do from actual progress.

### Fixed

- Annotations save their quote, occurrence index, context and source line range and remap automatically after document changes only when the match is unique; unlocated annotations stay in the list. Fixes cover duplicate or orphan highlights, split highlights across inline elements, bottom-overlay overlap, code-block selections, clipped composer actions, selection-button alignment and preview scroll positioning, plus consistent sizing and alignment for annotation card edit / delete / close buttons.
- In Edit mode, the line-number gutter now realigns with the textarea after Enter adds lines instead of jumping back.

### Improved

- The revision tab now opens in Annotate mode by default (falling back to Edit outside a linked notebook library); preview and right-click entries share the file's last-used mode, and the Desk One icon stays visible on long file names.
- Annotate mode shows a one-time hint — "Select text, click \"Annotate\" to start." — with **Got it** stored in localStorage so it stays dismissed.
- Annotations are now preview-only: select text directly in the rendered Markdown (including frontmatter and code blocks) to annotate, with no source-view annotations or source/preview switch. Text normalization also handles nested HTML tags robustly.
- The annotation composer grows with its content up to about 40vh while keeping its actions visible. Annotation surfaces use the warning amber, the Annotate / Edit switch uses amber / blue semantics, and the session-list annotation icon and start hint keep their original colours.
- After handing annotations to AI, the right sidebar exits fullscreen if active and focuses the main conversation composer.

## [0.3.0-rc.4] - 2026-12-18

- Selecting text in a conversation now offers **Save to note**, saving the selection to the Desk One notes wall with a result toast.
- The session list, task-card session chips and session activity popover show full session states (waiting for approval, plan awaiting review, waiting for answer, unread, run failed, running, idle).
- The session panel adds a **Task board** section for the current conversation's unarchived tasks, with status icons, due dates and hover details; clicking a task opens the board.
- Right-pane documents now have a single revision entry: one Desk One-icon button in the preview header, tooltip **Enter revision mode**, and a right-click file action **Enter revision mode** with the Desk One icon that opens edit mode directly. In-tab Markdown preview is removed, and annotations no longer create or switch to a dedicated annotation session.
- New editor: explicit Save (button or Ctrl/Cmd+S), Revert and an unsaved marker. Drafts stay in localStorage; saving checks the file version and offers load-disk, overwrite or cancel on conflict. Whole-document annotations are removed; only selection / line-range annotations remain.
- The revision toolbar is one compact neutral-surface bar with an icon-bearing **Annotate / Edit** switch, an outlined Revert button, Save as the only filled primary button, and icon buttons for Refresh / Close. Loaded / saved notices use the auto-dismissing official Toast.
- The annotation input saves with Ctrl/Cmd+S and grows with its content up to 40vh. **Edit** hides the original card and prefills the text; saving overwrites the same annotation.
- The editor has a line-number gutter that follows wrapped lines and scrolls in sync; typing in Edit and Annotate is noticeably faster.
- **Hand to AI** annotations stay waiting for edits and clear automatically once the file changes; entering Edit with pending annotations opens a guard that only allows cancelling or clearing them first. Cancel is the primary button, while Clear all annotations and edit is a quieter red secondary button that needs a second click to confirm, so an accidental click does not wipe annotations.
- When a new session references (@ mentions) an old session linked to exactly one unarchived task, the current session is automatically linked to that task.
- Adapted to official dsh 0.3.0-rc.3 and 0.3.0-rc.4 (web and desktop); rc.3 was not released separately and its changes are included here.

## [0.3.0-rc.2.1] - 2026-12-15

- Archiving the currently open session from DeskOne's Sessions tab (for example, when only one active session is left) no longer closes the DeskOne panel and jumps back to the home screen; the panel stays in place after the session moves to the archive.

## [0.3.0-rc.2] - 2026-12-14

- Adapted to official dsh 0.3.0-rc.2 (web and desktop); no user-perceivable changes.

## [0.3.0-rc.1] - 2026-12-13

- Adapted to official dsh 0.3.0-rc.1 (web and desktop); no user-perceivable changes.

## [0.3.0-alpha.1] - 2026-12-12

- Fixed: after a conversation was moved to the trash or permanently deleted, an error thrown by another plugin while it received the
  notification made Desk One report an operation that had already succeeded as failed. The operation now succeeds and only a warning is
  written to the log.
- Desk One's tools keep their host-independent declaration after official dsh 0.3.0-alpha.1 renamed the tool execution field, so
  they stay callable after a conversation switches to a remote execution host.
- Cold session titles, subagent labels and list facts now read through the official projection-cache API; direct cache-row access is
  limited to invalidation and cleanup.
- Adapted to official dsh 0.3.0-alpha.1 (web and desktop).

## [0.2.2-rc.5.1] - 2026-11-22

- Task capture now treats project and code work as task work: when a request has a concrete outcome — files, code, config, data or documents changed, a deliverable, verification, or follow-up — Desk One asks once whether to create a task and link the conversation. It checks the first real work request and can ask once later if the work turns into a multi-step task; it still never creates or links silently.
- The assistant can now permanently delete a task card when you explicitly ask. Only the card is removed; linked conversations and groups are untouched.

## [0.2.2-rc.5] - 2026-11-22

- Task cards now start with a one-line description that expands on click; the whole card can collapse to a compact row showing title, color, due date and linked-session count. Both states are remembered across reloads.
- When any linked session is running, the whole task card shows a running ring in the card's own color, including archived rows and session chips. The ring always rotates as a status cue.
- New-conversation task capture now asks once when the first message looks like trackable work, checks whether this conversation is already linked, and offers to link an existing unlinked task instead of creating a duplicate. It never creates or links silently.
- Tasks can be filtered by the current conversation, linked to it, or detached from a session.
- Earlier unreleased improvements: archive refresh and two-step confirmations, session deletion confirmation, session list pagination/sorting/time display, and a unified color palette for notes and tasks.
- Annotations open in the current conversation by default; a secondary "new session" action creates a dedicated one. Opening the view no longer marks the conversation — the first saved annotation or an explicit new session does, and the session badge can be clicked to clear an accidental mark.
- The “Talk to Me” menu wraps each suggestion in double quotes, so the list reads like spoken prompts.
- The header and every feature page now share a consistent content width, keeping page content and the “Pin to sidebar” control aligned; the Annotations page uses the full content width.
- The annotation composer closes only with Cancel: outside clicks and Escape no longer dismiss it, even when empty. With text, Cancel asks for a second click; an empty composer closes immediately. Opening another annotation while one is open no longer replaces it.
- Microsoft Outlook sign-in now returns to Desk One correctly on desktop instead of leaving the window on a failed callback; the success page no longer sends the window back to the sign-in page.
- Adapted to official dsh 0.2.2-rc.5 (web and desktop); the official web-search default change does not affect this plugin.

## [0.2.2-rc.3] - 2026-11-15

* **First release — Desk One is live.** One desk for annotations, notes, tasks, a read-only schedule and session management. See the [README](README.md) for the feature tour, install steps and known limitations.
