# Changelog

English | [简体中文](CHANGELOG.zh-CN.md)

All notable changes to `dsh-desk-one` are documented here. The format follows Keep a Changelog and the version numbers mirror the official DSH release line.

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
