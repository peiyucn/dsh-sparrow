export const NOTEBOOK_SHELL_CSS = `
/* --- fixed page shell ---------------------------------------------------- */
.dsh-desk-notebookview {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  container-type: inline-size;
  padding: calc(var(--dsh-desk-header-h) + 16px) var(--dsh-desk-content-inline) 16px;
}
.dsh-desk-notebook-error {
  box-sizing: border-box;
  flex: none;
  width: 100%;
  max-width: min(1100px, 100%);
  margin: 0 auto 10px;
  padding: 8px 12px;
  border-radius: var(--dsw-radius-md, 12px);
  font-size: 13px;
  line-height: 20px;
}
.dsh-desk-notebook-error {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #c62828) 8%, transparent);
  color: var(--dsw-alias-state-error-primary, #c62828);
}
.dsh-desk-notebook-search {
  flex: 1 1 260px;
  min-width: 0;
}
.dsh-desk-notebook-tabs {
  flex: 0 1 420px;
  min-width: 0;
}
/* Official SegmentedTabs pills center their label and allow wrapping; English filter labels are
   longer than zh, so a two-line pill used to break the toolbar row. Keep every tab label on one
   line and ellipsize on a very narrow panel instead. */
.dsh-desk-notebook-tabs [role='tab'] {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

`
