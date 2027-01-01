# Desk One (同桌)

**dsh-sparrow** is a collection of DeepSeek Harness (DSH) plugins; **Desk One** is the core plugin.

English | [简体中文](README.zh-CN.md)

**One desk for you and harness.**

![Desk One hero](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-desk-one-hero.png)

[Plugin market](https://dsh.pyai.site/)

## What it is

Desk One is one shared desk for you and harness: a notes wall, task board, calendar aggregation, note review and session management.

## Requirements

* DSH >=0.4.1-alpha.2 <0.4.2-0 (plugin version 0.4.1-alpha.2)
* Notes, tasks, note review and sessions need no account; Schedule needs at least one configured source.

## Install

* Open **Plugins → Add plugin**, enter `@dsh-sparrow/dsh-desk-one`, and follow the install / enable flow.
* Or enable **Custom plugin indexes** under **Plugins → Experimental plugins**, add `https://dsh.pyai.site/market/index.json` under **Plugins → Discover**, then install **Desk One** from the card.
* Restart DSH after installing; a browser refresh alone is not enough.

## Using Desk One

* **Note review:** open a `.md`, `.markdown` or `.txt` file in preview and click the Desk One button (**Enter review mode**), or right-click the file. The right-pane review tab starts in Annotate by default (Edit outside a linked notebook library); select text to annotate. In Edit, **Split** shows a live Markdown preview. Save and Revert are explicit, drafts stay in this browser, and save conflicts offer disk / mine / cancel.
* **Note review list:** file rows show the suffix badge, modification time (to the minute), and the original frontmatter date. Opening a review record can jump back to the original file.
* **Notes:** a free-form sticky canvas with in-place edit, drag, resize, colour, layer order and trash; **Smash!** clears the wall after confirmation.
* **Tasks:** To do / Doing / Done lanes, colour tags, due dates, pointer dragging, one-level groups and a Done archive. Cards link DSH sessions; the session panel shows a compact **Task board** for the current conversation.
* **Schedule:** WeCom, iCloud and personal Outlook (Microsoft Graph) calendars plus public ICS subscriptions, shown as Start / Today / Upcoming and month / week / list views. While visible, it syncs every 5 minutes, auto-syncs when you return after 1 minute, and catches up on focus, visibility or network recovery.
* **Sessions:** active sessions grouped by workspace, with archived / stray / trash sections; unused blank New Session drafts are hidden from active sessions and task linking; move any session to trash (running work stops first) or delete it permanently (official DSH cleanup), then restore from trash.
* **In the conversation:** **Save to note** saves selected text to the notes wall; **Quote to chat** inserts a note into the composer without sending. Task cards and session lists show live session status.
* **With harness:** just ask in the conversation; harness can add or update the same notes and tasks, check the schedule and search note pages. Linked tasks are kept current as work progresses, and edits from harness and the panel cannot silently overwrite each other.

## Data and privacy

* Notes, tasks, annotation records, the schedule mirror and session list live in your DSH profile. The schedule is a read-only mirror.
* Schedule passwords, tokens and subscription links live in the DSH credential store, not in Desk One data, logs, UI or exports.
* Desk One keeps session list details and linked session IDs, never conversation content. Timeline task details are shown only when needed.
* File-edit drafts stay in this browser's storage, not in your DSH profile or on disk.

## Known limitations

* The schedule is read-only: no local events, write-back or exporting your own ICS feed.
* Note review needs a linked notebook library; file editing covers existing `.md`, `.markdown` and `.txt` files only, with no create / rename / delete and no autosave.
* Pending annotations block switching to Edit until cleared; annotations that cannot be re-anchored uniquely stay in the list.
* Task and group reordering is pointer-only; session links are display and navigation only and do not advance cards by themselves.
