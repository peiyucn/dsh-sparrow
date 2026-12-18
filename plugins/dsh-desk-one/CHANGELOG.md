# Changelog

English | [简体中文](CHANGELOG.zh-CN.md)

All notable changes to `dsh-desk-one` are documented here. The format follows Keep a Changelog and the version numbers mirror the official DSH release line.

## [0.3.0-rc.4] - 2026-12-18

- Selecting text in a conversation now offers **Save to note**: the selection is saved to the Desk One notes wall, the selection is cleared, and a success or failure toast is shown.
- The session list, task-card session chips and the session activity popover now show full session states — waiting for approval, plan awaiting review, waiting for answer, unread, run failed, running and idle — and fall back to the previous running flag when full status is unavailable.
- The official conversation session panel adds a **Task board** section that lists the unarchived tasks linked to the current conversation. A three-state leading glyph shows To do (hollow circle), Doing (half-filled circle) and Done (official check circle), with the due date at the trailing end when set; hovering opens the official-style details card with the full title, status, due date, group and body excerpt. Clicking a task opens the task board, and the section hides itself when there are no linked tasks.
- The right-pane document workflow is unified behind a single **Revise** entry: the official preview header has one **Revise** button (no dropdown), and the file context menu's **Edit in DSH** opens the same revision tab directly in edit mode. The revision tab has one toolbar with a two-part **Annotate / Edit** switch — Preview and Split are removed (use the official preview tab and the official right-pane split for side-by-side reading), and annotate mode no longer repeats the second header's copy / view-menu / title controls. Document text follows DSH's content font size setting, and Edit and Annotate share the same surface and blue edge. Annotate stays in the current conversation by default (no new or switched annotation session); save or revert pending edits first. The editor provides a textarea, explicit Save (button, or Ctrl/Cmd+S while the editor is focused), Revert and an unsaved dot; unsaved text is kept in browser localStorage drafts (at most 8 drafts and 2,000,000 UTF-8 bytes in total, 1 MB per file), external changes are checked on save, and a save conflict opens a dialog with three choices (load disk, overwrite with mine or cancel), still using the session sandbox.
- Revision toolbar: the revision tab now uses the Desk One icon; its top is a neutral-surface compact toolbar (38px high) — Desk One icon, **Revision mode**, an official SegmentedControl **Annotate / Edit** switch with 13px quote / pencil icons and a 14px gap from the label, current-mode actions and close-exit. All controls share one 28px-high / 8px-radius / 12px 500-weight scale, icons 14px. Revert is an outlined secondary button with a return icon (turns red on the second click to confirm), Save is the only inverted-ink filled primary button, Refresh / Close are 28px ghost icon squares. Loaded-disk / saved and similar transient messages now use the official auto-dismissing Toast instead of staying in the document area; a single-line annotation shows **Line N**; switching to Edit with pending annotations opens a guard (an open composer must be saved or cancelled first), so edits cannot shift draft annotation line numbers.
- Handed-over annotations now stay as **handed to AI, waiting for edits** instead of disappearing immediately; they can be inserted into the composer again, and are cleared automatically with a toast once a file content change (for example an AI edit) is detected.
- Revision fixes: the primary annotation button is always **Hand to AI** (it still only fills the composer and does not send; the separate **Insert into composer again** label is removed, and clicking it again while waiting for edits still refills the composer); the **The disk file changed; saving will confirm the current version** toast on background file changes is removed, with real save conflicts still confirmed by the dialog; cancelling the edit guard after a page reload or after **Edit in DSH** no longer loses the annotation file identity, which used to make the second click on Edit skip the guard.
- Tightened edit guard: while any annotation is still pending (including handed to AI and waiting for edits), entering Edit shows **N annotations are still pending** with only **Cancel** / **Clear all annotations and edit**. The **Hand to AI and edit** option is removed so deleting the composer text without sending cannot bypass the guard.
- Notebook annotations fix: **Open original** in Desk One's notebook annotation records no longer reports **Current conversation unavailable**; it opens from the mainView current conversation and returns to that conversation's main view. Notebook notices now use the floating official Toast instead of an inline line.
- Auto-link from referenced sessions: when a new session references (@ mentions) an old session linked to exactly one unarchived task, the host automatically links the current session to that task; it never creates a task, and skips multiple candidates and subagent sessions.
- Removed the placeholder-style annotation guidance from the review-session composer (no more `conversation.input.overlay` replacing the official placeholder); the composer shows its standard placeholder again.
- Fixed the session panel being covered by the composer when it shows as a narrow-window overlay: only while the panel is an overlay, its Chat aside layer is raised above the composer seat.
- Annotation input: the annotation textarea supports Ctrl/Cmd+S to save (blank text is not saved); it grows downward with its content up to 40vh and then scrolls internally. Clicking **Edit** on an existing annotation hides its card and prefills the original text at the same position: heading **Edit annotation**, placeholder **Edit this annotation…**, primary button **Save changes**; overwriting keeps the annotation's id and createdAt. Cancel still asks for confirmation when there is text. Only selection / line-range annotations remain; the **Annotate whole document** entry and its logic are removed.
- Editor line numbers and typing performance: Edit mode now also shows a line-number gutter (right-aligned, non-selectable, same font / size / line-height as the editor), measured per logical line through a hidden mirror layer of the same width and wrapping rules. Long lines wrap normally, each logical line shows one number aligned to its first line; scrolling stays in sync and window / sidebar resizes recompute heights. The editor is an uncontrolled textarea, the gutter and mirror update incrementally per line and only re-measure changed lines, and the annotation draft state lives in an isolated composer component, so typing no longer triggers a page-wide style recalc or re-renders the whole source view (isolated measurement: per-key input event cost about 9.6→0.4 ms for Edit and 9.5→1.0 ms for Annotate).
- Adapted to official dsh 0.3.0-rc.3 and 0.3.0-rc.4 (web and desktop); rc.3 was not published separately, so this release includes both rc.3 and rc.4 adaptations.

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
