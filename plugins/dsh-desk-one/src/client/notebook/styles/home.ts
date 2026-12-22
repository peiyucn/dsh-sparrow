export const NOTEBOOK_HOME_CSS = `/* Vertical page: one content column with an equal-width top band; the search field sits left and
   the white workspace-files button sits right at the same width and height. */
.dsh-desk-notebook-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: var(--dsh-desk-content-max, 1100px);
  min-height: 0;
  margin: 0 auto;
}
/* Top band: search on the left, the fixed-width workspace-files button on the right. Both widths
   are fixed in zh and en (the button is 340px, the search fills the rest of the list width), so
   changing the interface language never shifts this row. */
.dsh-desk-notebook-toprow {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dsh-desk-notebook-toprow .dsh-desk-notebook-search {
  flex: 1 1 auto;
  min-width: 0;
}
.dsh-desk-notebook-filesbtn {
  flex: none;
  width: 340px;
  max-width: 50%;
  height: 32px;
  min-height: 32px;
  padding: 0 12px;
  gap: 0;
  font-size: 12px;
  white-space: nowrap;
  border-radius: var(--dsw-radius-md, 12px);
}
.dsh-desk-notebook-filesbtn-text {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-desk-notebook-filesbtn-icon {
  display: inline-flex;
  flex: none;
  margin: 0 1px;
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-notebook-filesbtn-icon svg {
  display: block;
  width: 15px;
  height: 15px;
}
.dsh-desk-notebook-filesbtn:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-desk-notebook-homehead {
  display: flex;
  flex: 1 1 auto;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}
.dsh-desk-notebook-homehead-title {
  color: var(--dsw-alias-label-primary, #1f2329);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-desk-notebook-homehead-count {
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 12px;
  line-height: 18px;
}
/* The four views now live in the list header, sized to their content rather than the page width. */
.dsh-desk-notebook-cardhead .dsh-desk-notebook-tabs {
  flex: none;
  width: max-content;
  max-width: 100%;
}
.dsh-desk-notebook-cardhead-spacer {
  flex: 1 1 auto;
}

/* Unlinked home: the workspace picker is visible by default, not behind a first click. */
.dsh-desk-notebook-home {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.dsh-desk-notebook-homeempty {
  margin: 0;
  padding: 14px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-notebook-homelist {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-desk-notebook-homerow {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  background: none;
  text-align: left;
  font: inherit;
  color: var(--dsw-alias-label-primary, #1f2329);
  cursor: pointer;
}
.dsh-desk-notebook-homelist li:last-child .dsh-desk-notebook-homerow {
  border-bottom: 0;
}
.dsh-desk-notebook-homerow:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-desk-notebook-homerow-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
}
.dsh-desk-notebook-homeactions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-desk-notebook-homehints {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsh-desk-notebook-homehints .dsh-desk-page-hint {
  margin: 0;
}

/* The header clips its glass layer; let the workspace dropdown paint past the header bottom. */
.dsh-desk-header[data-workspace-menu='open'] {
  overflow: visible;
}

`
