export const APP_SHELL_CSS = `

/* Panel shell. The header is a fixed official-conversation-size overlay; every feature view
   offsets its first line below it. The central column supplies no base font size, so the root
   declares 14px explicitly. */
.dsh-desk-page {
  --dsh-desk-header-h: calc(76px + var(--dsh-desk-frame-top, 0px));
  /* Shared content column: header inset, task lanes, schedule/notebook/sessions all use it. */
  --dsh-desk-content-max: 1100px;
  --dsh-desk-content-gutter: 28px;
  --dsh-desk-content-inline: max(var(--dsh-desk-content-gutter), calc((100% - var(--dsh-desk-content-max)) / 2));
  /* Desktop window chrome: the Windows frame already reserves its caption row, while macOS
     overlays the window strip over the page. Official plugin pages add the frame clearance only
     on darwin; doing it unconditionally leaves a blank caption-height band on Windows desktop. */
  --dsh-desk-frame-top: 0px;
  /* One five-color palette shared by every surface in the panel: the paper token is the note
     surface, the accent token is the same hue used for dots, swatches and task-card rails. */
  --dsh-desk-color-default-paper: #f5f3ee;
  --dsh-desk-color-default-accent: #7d7a74;
  --dsh-desk-color-yellow-paper: #ffeb9c;
  --dsh-desk-color-yellow-accent: #c9971f;
  --dsh-desk-color-green-paper: #cdf0c2;
  --dsh-desk-color-green-accent: #4e9b3e;
  --dsh-desk-color-blue-paper: #cbe4ff;
  --dsh-desk-color-blue-accent: #3f7fc4;
  --dsh-desk-color-pink-paper: #ffd6e8;
  --dsh-desk-color-pink-accent: #c9508a;
  /* The official light theme scrollbar token is #e5e5e5: nearly invisible on a white page.
     Rebinding the two thumb variables here covers every scroll region in the panel (WebKit uses
     the pseudo-element rules; the Firefox fallback re-resolves the same variables per element). */
  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 26%, transparent);
  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 40%, transparent);
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 14px;
}
/* macOS desktop draws the window chrome over the page; only there does the header need to make
   room for the 48px strip. Windows already has the caption row outside the main panel. */
html[data-platform='darwin'] .dsh-desk-page {
  --dsh-desk-frame-top: var(--dsh-frame-top-clearance, 0px);
}
/* Fixed 76px conversation-style header (plus the macOS window strip). Plain by default;
   theme-tone supplies the glass only when it is active (see the conditional ::before material below). */
.dsh-desk-header {
  box-sizing: border-box;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
  height: var(--dsh-desk-header-h);
  padding: calc(8px + var(--dsh-desk-frame-top, 0px)) var(--dsh-desk-content-inline) 0;
  /* Plain official topbar: solid theme surface, no blur. The glass comes only when the
     theme-tone plugin is active (see the conditional rule below). */
  background-color: var(--dsw-alias-bg-base, #ffffff);
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
  overflow: hidden;
}
/* theme-tone active (not "plain"): reuse its official conversation-header glass recipe, so
   DeskOne and the host topbar adapt together instead of DeskOne choosing an effect. */
body:not([data-dsh-theme-tone-plain]):has(> .dsh-theme-tone) .dsh-desk-header {
  background-color: transparent;
  isolation: isolate;
}
body:not([data-dsh-theme-tone-plain]):has(> .dsh-theme-tone) .dsh-desk-header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-color: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 54%, transparent);
  backdrop-filter: blur(24px) saturate(170%) brightness(1.04);
  -webkit-backdrop-filter: blur(24px) saturate(170%) brightness(1.04);
  background-image:
    radial-gradient(ellipse 80vw 45vh at 50% -10vh, color-mix(in srgb, var(--dsh-theme-tone-top, transparent) 85%, transparent), transparent var(--dsh-theme-tone-top-stop, 62%)),
    radial-gradient(ellipse 38vw 58vh at 0% -6vh, color-mix(in srgb, var(--dsh-theme-tone-left, transparent) 85%, transparent), transparent 68%);
  background-size: 100vw 100vh, 100vw 100vh;
  background-position: 0 0, 0 0;
  background-repeat: no-repeat, no-repeat;
  background-attachment: fixed, fixed;
}

.dsh-desk-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 32px;
  min-width: 0;
}
.dsh-desk-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 0 1 auto;
}
.dsh-desk-info-wrap {
  display: inline-flex;
  flex: none;
  align-items: center;
}
.dsh-desk-info-button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-caption, #8a919f);
  cursor: pointer;
}
.dsh-desk-info-button:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-info-button svg {
  display: block;
  width: 16px;
  height: 16px;
}
/* Brand lockup + "和我说": one split control. The left half is the unchanged inverted badge; the
   right half uses the same ink as a hairline frame with no fill (the inverse treatment). The whole
   lockup opens the tab-aware prompt menu. */
.dsh-desk-brand-heading {
  display: inline-flex;
  flex: none;
  align-items: center;
  margin: 0;
  padding: 0;
  font: inherit;
}
.dsh-desk-brand-ask {
  appearance: none;
  display: inline-flex;
  align-items: stretch;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-brand-ask:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);
  outline-offset: 2px;
}
.dsh-desk-brand-ask-logo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px 0 6px;
  border-radius: 6px 0 0 6px;
  background: var(--dsw-alias-label-primary, #1f2329);
  color: var(--dsw-alias-label-primary-inverted, #ffffff);
  font-size: 13px;
  font-weight: 600;
  line-height: 24px;
  /* Logo-only casing: the badge always renders uppercase; the i18n text keeps its casing. */
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.dsh-desk-brand-ask-logo svg {
  display: block;
}
.dsh-desk-brand-ask-action {
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-label-primary, #1f2329);
  border-left: 0;
  border-radius: 0 6px 6px 0;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
  line-height: 23px;
}
.dsh-desk-brand-ask:hover .dsh-desk-brand-ask-action {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-desk-intro-tooltip {
  box-sizing: border-box;
  max-width: 300px;
  padding: 8px 10px;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-menu-surface-fill, var(--dsw-specific-menu, #ffffff));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  box-shadow: var(--dsw-elevation-panel, 0 10px 30px -12px rgba(20, 25, 40, 0.4));
  outline: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  outline-offset: -0.5px;
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 12px;
  line-height: 18px;
}
.dsh-desk-intro-lead {
  margin: 0;
}
.dsh-desk-intro-usage {
  margin: 6px 0 0;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-intro-examples {
  margin: 4px 0 0;
  padding-left: 14px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-intro-examples li + li {
  margin-top: 2px;
}
.dsh-desk-intro {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 12px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-desk-header-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

/* Official two-level tab row: outer gap 20px (viewTabs ↔ More), inner text gap 32px. */
.dsh-desk-tabs {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  min-width: 0;
  min-height: 25px;
  margin-top: 10px;
  padding: 0;
  overflow: visible;
}
.dsh-desk-viewtabs {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 32px;
  min-width: 0;
}
.dsh-desk-tab {
  appearance: none;
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 5px;
  /* Official tab geometry: 35px box raised 10px into the row margin; 10px top / 9px bottom
     padding leaves the 16px text line, and the 2px bar sits 1px over the header rule. */
  min-height: 35px;
  margin: -10px -10px 0;
  padding: 10px 10px 9px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 160ms ease;
}
.dsh-desk-tab:hover {
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-tab::after {
  content: '';
  position: absolute;
  right: 10px;
  bottom: -1px;
  left: 10px;
  height: 2px;
  border-radius: 2px;
  background: transparent;
}
.dsh-desk-tab[data-active='true'] {
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-tab[data-active='true']::after {
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-tab svg {
  width: 14px;
  height: 14px;
  flex: none;
}
/* Quiet row-end shortcut: same 35px tab box / text baseline as the tabs, flush to the content
   right edge, so it reads as tab-row utility rather than a toolbar action. */
.dsh-desk-shortcut {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: 35px;
  margin: -10px 0 0 auto;
  padding: 10px 0 9px 12px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 160ms ease;
}
.dsh-desk-shortcut svg {
  width: 14px;
  height: 14px;
  flex: none;
}
.dsh-desk-shortcut:hover {
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-shortcut[data-pinned='true'] {
  color: var(--dsw-alias-label-primary, #1f2329);
}

/* Content fills the page; each view offsets its own content below the header. */
.dsh-desk-body {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  min-height: 0;
}
/* Notes wall is full-bleed: it uses the whole page width, only the header keeps its insets. */
.dsh-desk-notesview {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  width: 100%;
  padding-inline: var(--dsh-desk-content-inline);
}
.dsh-desk-trash-host {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: calc(var(--dsh-desk-header-h) + 14px) 0 0;
}
`
