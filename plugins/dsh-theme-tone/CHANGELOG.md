# Changelog

English | [简体中文](CHANGELOG.zh-CN.md)

## [0.4.1-alpha.2] - 2027-01-02

### Improved

- Adapted to official dsh 0.4.1-alpha.2 (web and desktop); earlier 0.4.1 alpha releases are no longer supported.

## [0.4.1-alpha.1] - 2026-12-30

### Improved

- Adapted to official dsh 0.4.1-alpha.1 (web and desktop); earlier 0.4.0 releases are no longer supported.

## [0.4.0-rc.1.1] - 2026-12-29

### Improved

- The composer's frosted glass is lighter and more transparent: softer blur and a thinner tint in both light and dark themes let the background and page light show through more, while text stays legible.

## [0.4.0-rc.1] - 2026-12-27

### Improved

- Adapted to official dsh 0.4.0-rc.1 (web and desktop); earlier 0.4.0 alpha releases are no longer supported.

## [0.4.0-alpha.1] - 2026-12-24

### Fixed

- Fixed code previews under a tone picking up the text-preview layout after DSH 0.4.0-alpha.1, which could shift the preview and misalign its scrollbar.

### Improved

- Adapted to official dsh 0.4.0-alpha.1 (web and desktop); DSH 0.3.x is no longer supported.

## [0.3.0-rc.4] - 2026-12-18

No user-perceivable changes.

## [0.3.0-rc.2.1] - 2026-12-15

- Fixed an extra flat panel behind the Timeline report and task detail footer when a tone is active: the action bar now blends with the right sidebar's lighting in both light and dark themes, while its separator, hover and pressed states stay as before.

## [0.3.0-rc.2] - 2026-12-14

- Adapted to official dsh 0.3.0-rc.2 (web and desktop); no user-perceivable changes.

## [0.3.0-rc.1] - 2026-12-13

- Adapted to official dsh 0.3.0-rc.1 (web and desktop); no user-perceivable changes.

## [0.3.0-alpha.1] - 2026-12-12

- Turn navigation now follows official dsh 0.3.0-alpha.1's space-aware visibility; the previous forced-visible override was removed, so
  narrow windows or an open right sidebar can hide it when there is not enough room.
- The seam patches around the composer no longer span the whole chat column: their width is capped at the input
  card and centred, so no hard edge is left over a floating panel's shadow on either side.
- The header of a file preview in the right sidebar no longer loses its glass effect: while a file is loading, and
  during the transition to the file browser that official dsh 0.2.3-alpha.4 introduced, the header now keeps the
  frosted-glass look instead of briefly falling back to the default solid background.
- The trajectory page now uses the same base colour and lighting as the conversation page: the page is no longer a
  lighter ledger panel, and the composer area no longer floats on it.
- On the trajectory page the seat ground now covers the whole seat, so ledger rows scrolling under the composer are
  hidden instead of showing through the gaps between the dock cards and the input card; a 48px fade above the seat
  softens the boundary.
- Adapted to official dsh 0.3.0-alpha.1 (web and desktop).

## [0.2.2-rc.5] - 2026-11-22

- Fixed a macOS desktop issue where enabling a tone could lock the window: it could no longer be dragged, and
  double-clicking the title bar no longer zoomed or maximized it. Windows was unaffected.
- Fixed a startup regression from that fix that could leave the app on “Loading plugins…” until the page was
  scrolled. The main UI now appears normally after startup.
- Adapted to official dsh 0.2.2-rc.5 (web and desktop).

## [0.2.2-rc.3] - 2026-11-15

- Adapted to official dsh 0.2.2-rc.3 (web and desktop): official hover cards (workspace rows and session previews) now follow the theme's surface and label tokens through the official theme channel, so the selected tone keeps its colors on both themes; turn navigation keeps its wider 700px persistence. No other visual changes intended.

## [0.2.2-rc.1] - 2026-11-05

- Adapted to official dsh 0.2.2-rc.1 (web and desktop): no new features; the look stays as before (composer frosted glass, transcript scrolling underneath, footer cover strips blending with the page light, one continuous right-sidebar header).
- Known limitation: inside the VS Code built-in browser (Electron webview, older Chromium) the composer may occasionally flash while the session is thinking or streaming **with a menu open** (model / permission / FIM list); external Edge / Chrome is unaffected.

## [0.2.1-rc.5] - 2026-10-30

- Now adapted to official dsh 0.2.1-rc.5 (web and desktop).
- Reworked the frosted-glass look: the composer is brighter with symmetric edge light and a softer float, and the top bars now carry the same warm page light as the rest of the page.
- Cleaned up the accompanying details: no more see-through or stray bars around the composer and the docked cards, the right sidebar scrollbar starts below its top bar, and the @ / slash suggestion list now fades its items instead of showing an extra bar.

## [0.2.1-rc.3] - 2026-10-24

- Now adapted to official dsh 0.2.1-rc.3 (web and desktop).

## [0.2.1-rc.2.1] - 2026-10-22

- The tone skins no longer draw the noise/grain texture over the background. It is a visible change: surfaces read cleaner, especially over large empty areas in dark mode.
- Scrolling is noticeably smoother — most of all when several conversations are running at once.
- Switching between conversations is smoother too.

## [0.2.1-rc.2] - 2026-10-18

- Now adapted to official dsh 0.2.1-rc.2 (web and desktop).
- The "settings cannot be saved" warning now says the right reason on the new dsh (the old non-loopback wording no longer applies).
- Scrolling and replies that are still generating (thinking) are smoother: streaming text no longer triggers the plugin's full re-measure on every update — it waits for the stream to settle, so long conversations no longer get slower as more content is shown.
- The "model updated" notice card is no longer covered or tinted by the tone layers; it now matches the other floating panels.

## [0.2.0-rc.2] - 2026-10-08

- Now adapted to official dsh 0.2.0-rc.2 (web and desktop).
- Menu and pop-up panels are translucent and blurred like the rest of dsh, instead of an opaque surface.
- The dsh-nav-pin plugin has been merged into this one: with a tone picked, narrow windows keep the turn navigation, and content gets more side margin. Installing dsh-nav-pin separately is no longer needed.
- Scrolling is smoother while the model is replying, including while it is thinking.

## [0.1.5-rc.2] - 2026-09-22

- First release.
- A Tone row under Appearance in Settings → General, with separate light and dark choices.
- Several tone skins: dark offers Space, Ember and Glade; light offers Frost, Sakura and Moss.
