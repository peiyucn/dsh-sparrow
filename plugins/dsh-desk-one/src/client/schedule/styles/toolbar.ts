export const SCHEDULE_TOOLBAR_CSS = `
.dsh-desk-schedule-toolbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px;
  width: 100%; max-width: min(1100px, 100%); margin: 0 auto;
  padding-bottom: 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea);
}
.dsh-desk-schedule-nav { display: flex; align-items: center; gap: 6px; }
.dsh-desk-schedule-range {
  font-size: 14px; font-weight: 600; width: 168px; flex: none;
  display: inline-flex; align-items: center; justify-content: center; height: 24px; line-height: 24px;
  text-align: center;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dsh-desk-schedule-viewtabs { display: flex; gap: 2px; padding: 2px; border-radius: 8px; background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-viewtab {
  border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit; font-size: 12px; padding: 4px 10px; border-radius: 6px; cursor: pointer;
}
.dsh-desk-schedule-viewtab[data-active='true'] { background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-primary, #1f2329); box-shadow: 0 1px 2px rgba(0,0,0,.08); }
.dsh-desk-schedule-actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.dsh-desk-schedule-synced { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8a919f); white-space: nowrap; }
.dsh-desk-schedule-synced[data-syncing='true'] { color: var(--dsw-alias-label-secondary, #6b7280); }
.dsh-desk-schedule-chip {
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l3, #e2e5ea); background: transparent; color: inherit;
  font: inherit; font-size: 12px; height: 24px; padding: 0 8px; border-radius: 6px; cursor: pointer;
  display: inline-flex; align-items: center; gap: 4px; text-decoration: none;
}
.dsh-desk-schedule-chip:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-chip:disabled { opacity: .55; cursor: default; }
.dsh-desk-schedule-icon {
  border: 0; background: transparent; color: inherit; font-size: 16px; line-height: 1;
  display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; padding: 0; border-radius: 6px; cursor: pointer;
}
.dsh-desk-schedule-icon svg { display: block; }
.dsh-desk-schedule-icon:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }
.dsh-desk-schedule-error { flex-basis: 100%; margin: 0; font-size: 12px; color: #c2410c; }
.dsh-desk-schedule-hint { margin: 8px 0; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a919f); }
.dsh-desk-graph-login { display: inline-flex; align-items: center; gap: 6px; }
.dsh-desk-schedule-link { border: 0; background: transparent; color: var(--dsw-alias-brand-primary-new-colorprimary-new-color, #4176e6); font: inherit; font-size: 12px; cursor: pointer; padding: 0; }
.dsh-desk-schedule-empty {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280); font-size: 13px;
}
.dsh-desk-schedule-empty p { margin: 0; }

`
