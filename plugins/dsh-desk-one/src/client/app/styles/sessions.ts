export const APP_SESSIONS_CSS = `/* Sessions view: read-only active catalog (grouped by workspace) + archived tree. */
.dsh-desk-sessionsview {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: calc(var(--dsh-desk-header-h) + 16px) var(--dsh-desk-content-inline) 16px;
}
/* Same content cap as the notebook page, so both lists sit on one width. */
.dsh-desk-sessionsview > * {
  box-sizing: border-box;
  width: 100%;
  max-width: min(1100px, 100%);
  margin-left: auto;
  margin-right: auto;
}

.dsh-desk-sessionsview::-webkit-scrollbar-track {
  margin: calc(var(--dsh-desk-header-h) + 2px) 2px 2px;
  background: transparent;
}
/* Shared in-panel sub-page header: the back button is always in the top-bar actions slot,
   so only title + optional count live here. Keeps trash / archive / sources aligned. */
.dsh-desk-subpage-head {
  flex: none;
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.dsh-desk-subpage-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dsh-desk-subpage-count {
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-subpage-action { margin-left: auto; display: flex; align-items: center; gap: 6px; }
.dsh-desk-subpage-loadmore {
  margin: 6px auto;
  display: block;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
/* Layout only; the section frame/border/tint lives in sessions/styles.ts so active vs neutral
   sections render from one rule set instead of overlapping rules in two stylesheets. */
.dsh-desk-session-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dsh-desk-session-section-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.dsh-desk-session-section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-desk-session-section-count {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-session-section-note {
  margin: -2px 0 0;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
/* Static in-panel hint (sessions / task archive). Never reuse the notes-wall hint here: that one is
   absolutely centred over the wall canvas, so in an unpositioned page it floats over the list. */
.dsh-desk-page-hint {
  margin: 4px 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-session-group {
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-sm, 8px);
  overflow: hidden;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}
.dsh-desk-session-group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  background: transparent;
}
.dsh-desk-session-group-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dsh-desk-session-group-count {
  flex: none;
  margin-left: auto;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-session-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-desk-session-tag {
  flex: none;
  padding: 0 5px;
  border: 1px solid var(--dsw-alias-border-l2, #cfd4dc);
  border-radius: 999px;
  font-size: 10px;
  line-height: 14px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
/* Confirming labels are narrower than the default label; reserving the width keeps the
   preceding "back to wall" button from shifting when the confirm state toggles. */
.dsh-desk-action[data-stable-width='true'] {
  min-width: 96px;
}
`
