# Desk One (同桌)

**dsh-sparrow** is a collection of DeepSeek Harness (DSH) plugins; **Desk One** is the core plugin.

English | [简体中文](README.zh-CN.md)

**One desk for you and harness.**

![Desk One hero](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-desk-one-hero.png)

## What it is

* Annotations and file editing: Link a registered DSH workspace as the notebook library, browse its Markdown / text files, and open a page for line-level annotation — exact source lines and a per-session round baseline. Annotations stay in the current conversation by default instead of creating or switching to a dedicated annotation session. Markdown and text files (`.md`, `.markdown`, `.txt`) can also be edited in a right-pane tab with explicit save, browser-local drafts and conflict handling. No git dependency and no new-note form.
* Notes: A free-form sticky canvas with in-place editing, drag, resize, colour, layer order and a trash; **Smash!** clears the wall into the trash after a confirmation.
* Tasks: To do / Doing / Done lanes with colour tags, day-granular due dates, pointer dragging, one-level groups and a Done archive. Cards can link DSH sessions with **@**.
* Schedule: WeCom, iCloud and personal Outlook (Microsoft Graph) calendars plus public ICS subscriptions, shown as Start / Today / Upcoming plus month / week / list views.
* Sessions: Active sessions grouped by workspace, plus archived / stray / trash sections with restore and permanent delete.

## Requirements

* DSH >=0.3.0-alpha.1 <0.3.1-0 (plugin version 0.3.0-rc.4)
* Node.js ^24.22.3 || >=26.13.1, matching DSH 0.3
* Notes, tasks and session management need no network or account setup. **Schedule aggregation** needs at least one source configured in the panel (WeCom CalDAV sync password, iCloud app-specific password, or personal Outlook via Microsoft Graph); public ICS subscriptions are added from the same settings page.

## Install

* Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **Desk One** and install it from the card.
* Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## Annotations and editing

* **Where to start:** open a `.md`, `.markdown` or `.txt` file in the official file preview. The preview header now has a single Desk One-icon button, tooltip **Enter revision mode** (no dropdown), that opens the unified revision tab in the right pane. Right-clicking a file and choosing **Enter revision mode** (with the Desk One icon) opens that same tab and follows the same default / remembered mode as the preview entry: Annotate by default (falling back to Edit outside the linked notebook library), then the file's last-used mode.
* **Modes:** the top of the revision tab is a neutral mini-toolbar carrying the Desk One icon, the **Revision mode** label, an official **Annotate / Edit** segmented switch, the active mode's actions and a close-exit control, all sharing one compact control scale (28px height, 8px radius, 12px medium labels), with a small icon beside each Annotate / Edit label; Revert is a hairline-outlined secondary button, Save is the only filled primary action (inverted ink), Refresh and Close are 28px ghost icon squares, and the mode switch is a recessed track with a raised selected segment; the tab title also uses the Desk One icon. There is no Preview mode and no split toggle (use the official preview tab with the official right-pane split for side-by-side reading). The whole-document annotation entry has been removed; annotations always anchor to selected lines. New tabs start in Annotate (falling back to Edit when the file is outside a linked notebook library); switching modes keeps your editor text and the chosen mode survives a reload. **Revert / Save** are always in the toolbar while editing; Annotate mode keeps refresh.
* **Annotate:** stays in the current conversation and only switches the current revision tab to annotate mode — it no longer creates or switches to a dedicated annotation session. Files outside a linked notebook library cannot enter annotate mode; save or revert pending edits before switching to annotate. A single-line annotation shows **Line N**; only multi-line annotations show a range. While writing an annotation, click **Save** or press Ctrl/Cmd+S in the input to save it; the input grows downward with its content (up to about 40vh). Clicking **Edit** on an existing annotation hides the original card and prefills the text; the heading becomes **Edit annotation** and the primary button becomes **Save changes**, so saving updates the existing annotation instead of adding another. **While any annotation is still pending (including annotations handed to AI and waiting for edits), switching to Edit first opens a guard dialog** that only offers **Cancel** or **Clear all annotations and edit**. Visually **Cancel** is the prominent filled primary button and **Clear all annotations and edit** is the muted secondary button shown in warning red; clearing takes a second click (the first click arms it, changing the label to **Click again to clear annotations** with a stronger red confirm state, and blur or Cancel disarms it), so an inattentive click does not wipe annotations. There is no **Hand to AI and edit** option. An open composer must be saved or cancelled first. The primary annotation button is **Hand to AI** (it only fills the composer; it does not send); handing over does not remove annotations immediately: they stay as **handed to AI, waiting for edits**, the primary button stays **Hand to AI** (clicking it again refills the composer), and they are cleared automatically (with a toast) once a file content change is detected — for example after the AI edits and saves the file. Cancelling the guard or opening the file with **Edit in DSH** no longer drops the annotation file identity, so clicking Edit again still opens the guard.
* **Editor:** the editor is a line-numbered textarea that edits `.md`, `.markdown` and `.txt` files as plain source text; the gutter renders the current line count and scrolls in sync with the editor; long lines wrap normally and each line number still appears once at the start of its logical line. There is no in-tab Markdown preview or split. Edit and Annotate share the same document surface (background, border, corner radius), and document text follows DSH's content font size setting. The editor shows a blue edge when focused, and the annotation canvas uses a blue edge from the same palette. **Save** is explicit: use the Save button, or press Ctrl/Cmd+S while the editor has focus — nothing is written to disk automatically. **Revert** (click twice to confirm) reloads the disk version. A dot on the tab title marks unsaved changes. Saved, loaded-disk, draft-restored and failure notices use the official DSH Toast and no longer stay in the document area; a read-only session shows a Read-only chip in the toolbar.
* **Drafts:** unsaved text is kept only in this browser's `localStorage`, one entry per absolute path under the key prefix `dsh-desk-one.edit-draft.v1:`, and is never written to disk as a draft. Desk One keeps at most 8 drafts with a 2,000,000 UTF-8 byte total limit and a 1 MB single-file limit. Reopening the same path restores the draft; a successful save, Revert or loading the disk version clears it.
* **Saving and conflicts:** saving checks the file version on disk (CAS). If the file changed on disk, saving opens a conflict dialog that offers **Load disk version**, **Overwrite with mine** or **Cancel**; Cancel keeps your edited text and draft. Background changes on disk no longer raise a "saving will confirm" toast. In a read-only session the editor is read-only and says it cannot save to disk; if the path is outside what the session's sandbox allows, the host's rejection message is shown. Nothing is written in either case.
* **Notebook annotation records:** In Desk One's notebook annotations, opening a record and choosing **Open original** switches back to the current conversation and opens the revision tab in annotate mode — even while Desk One's own main panel is showing and the right sidebar is not mounted. Notebook notices now use a floating official Toast instead of an inline line.
* **Continuing work in a new session:** when a new session references (@ mentions) another session that is linked to exactly one unarchived task, the current session is automatically linked to that same task (no new task is created; already-linked sessions, multiple candidates and subagent sessions are not auto-linked).

## In the conversation

* **Save to note:** select text in a conversation and click **Save to note** in the selection capsule. The selection is saved as a note on the Desk One notes wall, the selection is cleared, and a success toast appears; on failure a failure toast appears and the selection stays. Blank selections are ignored, and selections over 20,000 characters are rejected with a toast.
* **Session status:** the Desk One session list, task-card session chips and the session activity popover show the full state: waiting for approval, plan awaiting review, waiting for answer, unread, run failed, running or idle, plus archived / loading / unavailable for sessions that are not active. When full status is not available, they fall back to the existing running flag.
* **Task board in the session panel:** the official session panel has a **Task board** section listing the unarchived tasks linked to the current conversation. The leading glyph shows the lane: a hollow circle for To do, a half-filled circle for Doing and a green check circle for Done; the due date stays at the trailing end. Hovering a row opens the same official-style details card showing the full title, status, due date, group and a body excerpt. Clicking a row opens the Desk One task board; the section hides itself when the conversation has no linked tasks.

## With harness

Desk One is built for you and harness together. The same objects the panel writes are exposed to harness through a bundled skill and **20 agent tools**: ask in the conversation and harness edits the same objects the panel shows.

* **The `desk-one` skill** (on by default, also listed in `/`) teaches the agent when to use a note, a task, a group, a schedule query or a notebook page, and the `list → revision → update` flow. It also keeps the notebook boundary: `desk_page_list` only searches the workspace currently linked in the panel; it never writes files.
* **The 20 tools share the panel's storage and revision checks.** Note, task and group edits carry a revision check, so the agent and the panel cannot silently overwrite each other; a stale write fails with a conflict instead.

| Group | Tools | What harness can do |
| :--- | :--- | :--- |
| Notes (4) | `desk_note_add` · `desk_note_list` · `desk_note_update` · `desk_note_delete` | Create, list, edit (including pin / trash) and delete notes on the wall. |
| Tasks (5) | `desk_task_add` · `desk_task_list` · `desk_task_update` · `desk_task_complete` · `desk_task_archive` | Add, list, edit, complete and archive tasks; archive is Done-only. |
| Groups (6) | `desk_group_add` · `desk_group_list` · `desk_group_update` · `desk_group_move` · `desk_group_archive` · `desk_group_delete` | One-level task groups, including moving a whole group across lanes. |
| Schedule (3) | `desk_schedule_list` · `desk_schedule_sync` · `desk_schedule_connections` | Read the mirror, trigger a sync and inspect connection status; the calendar itself stays read-only. |
| Notebook (1) | `desk_page_list` | Read-only search of the linked notebook's pages. |

That is the **with harness** part: **you say it, harness does it.** Adding a card, tidying the wall, summarizing the week or finding the note you were annotating all start in the conversation.

## Data and privacy

* Your notes, tasks, annotations, schedule and session-list details live in your DSH profile; text you save with **Save to note** is stored there as a note body. The schedule is a read-only mirror: Desk One reads your calendars but never changes them.
* Calendar connection passwords, sign-in tokens and subscription links live in DSH's credential store and never appear in Desk One's data, logs, the UI or exported files.
* Apart from text you explicitly save with **Save to note**, Desk One keeps only session-list details such as title, workspace and running state, plus the session IDs linked to task cards — never the conversation content itself.
* File-edit drafts stay only in this browser's `localStorage` under `dsh-desk-one.edit-draft.v1:<absolute path>`, not in the DSH profile or on disk. They stay in that browser until a successful save, Revert / loading the disk version, eviction under the draft limits, or clearing the browser's site data.

## Known limitations

* The schedule is a **read-only** aggregation: no local event creation, no write-back, and no publishing / exporting your own calendar as an iCalendar feed. Subscribing to public ICS links is supported.
* Schedule sources are owned by their services: re-issuing the WeCom sync password invalidates the old one, iCloud app-specific passwords stop working when the Apple password changes, and Outlook needs re-authorisation when its token expires.
* Task drag is pointer-only; there is no keyboard reorder.
* Session links are display and navigation only: the board never advances a card when a session starts or ends.
* Notes created by agent tools get an automatic wall position until you drag them yourself; saved positions are re-clamped while the window is small and return when there is room.
* Annotations have no new-note form and do not depend on git. File editing covers existing `.md` / `.markdown` / `.txt` files only: no creating, renaming or deleting files, no other extensions, and no autosave to disk.
* Edit drafts are stored only in the browser's localStorage (`dsh-desk-one.edit-draft.v1:<absolute path>`), not in the DSH profile; they stay in that browser across tab close or plugin uninstall until cleared as above. Because drafts are keyed by absolute path, a draft does not follow a moved or renamed file.
* Any pending annotation (not handed to AI yet or handed over and waiting for edits) blocks editing; only clearing all annotations gets past the guard. Handed-over annotations are kept until file content changes, then cleared automatically (every 5 seconds while the revision tab is visible; on the next annotation-tab open when it was hidden). Submitted review records remain historical snapshots and are not renumbered by later edits.
* Release validation on an isolated real Web host (rc.3 and rc.4) covered: the Desk One-icon revision tab; the neutral-surface revision toolbar (Revision mode, Annotate / Edit switch, Revert / Save and close-exit); the official Toast for loaded-disk and saved messages that auto-dismisses; the single-line label **Line 4**; the guard dialog **1 annotation still pending** with only Cancel / Clear all annotations and edit when clicking Edit with pending annotations; after **Hand to AI** the primary button stays **Hand to AI** and clicking Edit still opens the same guard; **Clear all annotations and edit** switches to Edit, clears all annotations and shows the toast **Cleared all annotations**; an open composer blocks the switch with a toast; and reopening an edit-first revision tab with pending annotations automatically returns to Annotate. This round verified: opening **Open original** from a notebook annotation record returns to the current conversation and opens the revision tab in annotate mode (no more **Current conversation unavailable**); the primary annotation button reads **Hand to AI**; after a page reload or opening the file with **Edit in DSH**, clicking Edit → guard dialog → Cancel keeps the annotation view intact and clicking Edit again opens the guard again; an external disk change watched over several polls raises no toast, and a local save still opens the conflict dialog. The earlier lifecycle was also verified: after handing over, annotations remain as **1 annotation handed to AI, waiting for edits**, and clicking again does not add another record; after the file content changes, annotations are cleared automatically with the toast **File changed — submitted annotations were cleared automatically**. Earlier checks covered the session-panel Task board three-state glyphs and HoverCard details, the single revision entry, mode memory across reloads, current-conversation annotations, the editor tab (load, draft recovery and Revert), and the host read/write/CAS path with a temporary file. Desktop visual checks, the right-click entry, Save to note writing, the conflict dialog, read-only/sandbox rejection and richer live session states still need a real-host check before release.

## Development

* Plugin-level check: `npm run verify` inside this directory (typecheck, build, tests, pack check).
* Repository-level check: `npm run verify` at the repository root.
