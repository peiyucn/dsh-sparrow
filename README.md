# ✨ Desk One

**dsh-sparrow** is a collection of DeepSeek Harness (DSH) plugins; **Desk One** is the core plugin.

[![Version](https://img.shields.io/github/package-json/v/peiyucn/dsh-sparrow?color=007ec6)](https://www.npmjs.com/org/dsh-sparrow) [![CI](https://img.shields.io/github/actions/workflow/status/peiyucn/dsh-sparrow/ci.yml?branch=main&label=ci)](https://github.com/peiyucn/dsh-sparrow/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/peiyucn/dsh-sparrow)](https://github.com/peiyucn/dsh-sparrow/blob/main/LICENSE)

English | [简体中文](README.zh-CN.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

**Desk One (同桌) — one desk for you and harness.**

![Desk One hero](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-desk-one-hero.png)

[Desk One docs](plugins/dsh-desk-one/README.md) · [Plugin market](https://dsh.pyai.site/)

## What it is

* Note review and file editing: Link a workspace as your notebook library, open a page in the right-pane review tab to annotate selected text, or edit `.md` / `.markdown` / `.txt` files with explicit save, browser-local drafts and conflict handling. No git dependency and no new-note form.
* Notes: A free-form sticky canvas with in-place editing, drag, resize, colour, layer order and a trash; **Smash!** clears the wall into the trash after a confirmation.
* Tasks: To do / Doing / Done lanes with colour tags, due dates, pointer dragging, one-level groups and a Done archive. Cards can link DSH sessions with **@**.
* Schedule: WeCom, iCloud and personal Outlook (Microsoft Graph) calendars plus public ICS subscriptions, shown as Start / Today / Upcoming and month / week / list views. It auto-syncs every 5 minutes while visible, and catches up when you return after a minute or the window or network comes back.
* Sessions: Active sessions grouped by workspace, plus archived / stray / trash sections with restore and permanent delete.

## Requirements

* DSH >=0.4.1-alpha.1 <0.4.2-0, covering the 0.4 release line.
* Notes, tasks and session management need no network or account setup. **Schedule aggregation** needs at least one source configured in the panel; public ICS subscriptions are added from the same settings page.

## Install

* Open **Plugins → Add plugin**, enter `@dsh-sparrow/dsh-desk-one`, and follow the install / enable flow.
* Or enable **Custom plugin indexes** under **Plugins → Experimental plugins**, open **Plugins → Discover**, add `https://dsh.pyai.site/market/index.json` as an index source, then search for **Desk One** and install it from the card.
* Restart DSH after installing; a browser refresh alone is not enough for the client bundle.

## With harness

Desk One works with harness. Ask in the conversation and harness works on the same desk: adding notes and tasks, keeping linked tasks current, checking your schedule and finding note pages.

* **Linked-task upkeep:** when a conversation is linked to a task, the assistant keeps that task current as work starts, is blocked, resumes or finishes, and can reopen a completed task for follow-up instead of leaving it stale.
* **One desk, no silent overwrites:** harness and the panel share the same notes and tasks; changes from one side do not silently overwrite the other.

## Data and privacy

* Your notes, tasks, annotation records, the schedule mirror and session list live in your DSH profile. The schedule is a read-only mirror and is never written back.
* Schedule passwords, sign-in tokens and subscription links live in DSH's credential store and never appear in Desk One data, logs, the UI or exported files.
* Desk One keeps session-list details and linked session IDs, never conversation content. File-edit drafts stay in this browser's storage, not in your DSH profile or on disk.

## Known limitations

* The schedule is a **read-only** aggregation: no local event creation, no write-back, and no publishing / exporting your own calendar as an iCalendar feed. Subscribing to public ICS links is supported.
* Task drag is pointer-only; there is no keyboard reorder.
* Session links are display and navigation only: the board never advances a card when a session starts or ends.
* Note review needs a linked notebook library. File editing covers existing `.md` / `.markdown` / `.txt` files only: no creating, renaming or deleting files, no other extensions, and no autosave to disk.

## More from dsh-sparrow

Desk One is the page above. These three tools are separate installs; use the same plugin-manager flow and search for the package name if you want one.

| Plugin | Package | What it does |
| :--- | :--- | :--- |
| [dsh-chat-fim](plugins/dsh-chat-fim/README.md) | `@dsh-sparrow/dsh-chat-fim` | DeepSeek FIM (Beta) suggestions in the chat composer; pause for a card, Tab to adopt. |
| [dsh-codebuddy-credits](plugins/dsh-codebuddy-credits/README.md) | `@dsh-sparrow/dsh-codebuddy-credits` | Company CodeBuddy credits as a DSH LLM provider, with quota and per-turn credit display. |
| [dsh-theme-tone](plugins/dsh-theme-tone/README.md) | `@dsh-sparrow/dsh-theme-tone` | Tone skins above DSH's light / dark themes, plus conversation-area layout tuning. |

## Retired

Retired plugins are removed from the source tree and no longer maintained:

* `dsh-nav-pin` and `dsh-vision-bridge` — deleted 2026-10-27
* `dsh-file-manage` — deleted 2026-10-31
* `dsh-archive-manage` — retired 2026-11-15

## License

MIT
