# Changelog

English | [简体中文](CHANGELOG.zh-CN.md)

## [0.4.1-alpha.2] - 2027-01-02

### Improved

- Adapted to official dsh 0.4.1-alpha.2 (web and desktop); earlier 0.4.1 alpha releases are no longer supported.

## [0.4.1-alpha.1] - 2026-12-30

### Improved

- Adapted to official dsh 0.4.1-alpha.1 (web and desktop); earlier 0.4.0 releases are no longer supported.

## [0.4.0-rc.1] - 2026-12-27

### Improved

- Adapted to official dsh 0.4.0-rc.1 (web and desktop); earlier 0.4.0 alpha releases are no longer supported.

## [0.4.0-alpha.1] - 2026-12-24

### Improved

- Adapted to official dsh 0.4.0-alpha.1 (web and desktop); DSH 0.3.x is no longer supported.
- Accepting a suggestion with Tab now inserts the text as its own undo step without overwriting later edits or reference chips. Tab leaves the suggestion unapplied if the draft has changed or the input is locked for submission, and during IME composition it is left to the input method.
- Requests to the plugin API now follow DSH's standard access control: trusted hosts, local-network access and sign-in follow your DSH host settings and sign-in policy.

## [0.3.0-rc.4] - 2026-12-18

No user-perceivable changes.

## [0.3.0-rc.2] - 2026-12-14

- Adapted to official dsh 0.3.0-rc.2 (web and desktop); no user-perceivable changes.

## [0.3.0-rc.1] - 2026-12-13

- Adapted to official dsh 0.3.0-rc.1 (web and desktop); no user-perceivable changes.

## [0.3.0-alpha.1] - 2026-12-12

- Fixed the suggestion ring occasionally drawing around another conversation's composer when several conversations
  share the screen: the ring is now measured on its own conversation's composer, including embedded occurrences
  such as side chats, review chats and subagent chats.
- Adapted to official dsh 0.3.0-alpha.1 (web and desktop); the current model selection now reads through the official projection API, so the deprecated call is gone.

## [0.2.2-rc.5] - 2026-11-22

- Adapted to official dsh 0.2.2-rc.5 (web and desktop); no user-perceivable changes.

## [0.2.2-rc.3] - 2026-11-15

- The rotating highlight shown while FIM is thinking now hugs the composer border, with no gaps at the corners.
- The 🐦 dsh-sparrow brand line at the bottom of the suggestion card is removed.
- Now adapted to official dsh 0.2.2-rc.3 (web and desktop); no user-perceivable changes.

## [0.2.2-rc.1] - 2026-11-05

- Now adapted to official dsh 0.2.2-rc.1 (web and desktop).

## [0.2.1-rc.5] - 2026-10-30

- Now adapted to official dsh 0.2.1-rc.5 (web and desktop).

## [0.2.1-rc.3] - 2026-10-24

- Now adapted to official dsh 0.2.1-rc.3 (web and desktop).

## [0.2.1-rc.2] - 2026-10-18

- Now adapted to official dsh 0.2.1-rc.2 (web and desktop).
- Suggestions work again on LAN deployments: requests from a non-loopback address are no longer rejected.

## [0.2.0-rc.2] - 2026-10-08

- Now adapted to official dsh 0.2.0-rc.2 (web and desktop).

## [0.1.5-rc.2.1] - 2026-09-22

- Fixed the suggestion switch ignoring the selected model right after DSH starts.

## [0.1.5-rc.2] - 2026-09-10

- Version-line alignment with official dsh 0.1.5-rc.2.
- The suggestion switch and the candidate menu are visible again on dsh 0.1.5.
- Suggestions stay responsive in very long sessions.
- Suggestions now follow the current main model, and default to deepseek-flash.

## [0.1.2-rc.1.1] - 2026-09-09

- A suggestion is now shown only in the session it belongs to.
- On a dsh version this plugin does not support, it turns itself off and leaves dsh working.
- The suggestion card now blurs together with the background when a dialog opens.
- No suggestion request is sent for a session this plugin does not recognize.

## [0.1.2-rc.1] - 2026-09-05

- Version-line alignment with official dsh 0.1.2-rc.1 (stability line).
- The FIM switch now follows the selected model as soon as you switch models.
- Clicking the suggestion card no longer steals focus from the input box, so Tab still works.
- Other websites can no longer send suggestion requests on your behalf.
- Tab adoption now also works when the draft contains files or prompts mentioned with @.
- A small 🐦 dsh-sparrow brand line sits in the bottom-left corner of the suggestion card.

## [0.1.0] - 2026-09-02

- First stable release.

## 0.1.0-alpha.3 (2026-09-02 · pre-release)

- Fixed a gap around the composer card while a suggestion is shown.

## 0.1.0-alpha.2 (2026-09-01 · pre-release)

- Version-line alignment 0.1.0-alpha.2; no functional change.

## 0.1.0-alpha.1 (2026-09-01 · pre-release)

- First release.
- Suggests what you may type next after a pause. **Tab** adopts, **Esc** dismisses.
- Suggestions follow the main model, and the card shows the model and temperature used.
- The switch is labelled **FIM** in both Chinese and English.
- **Three trigger sensitivity levels** (high / medium / low) control when a suggestion is triggered; your choice is remembered.
- The completion language follows your draft, and a suggestion stops at the first sentence end.
- Suggestions that only repeat the conversation are dropped.
- The switch is off by default and its state is remembered; it stays hidden while the main model is not a DeepSeek model.
- Uses the DeepSeek API key configured in dsh, never sends it to the browser, and also works on the new-session page.
