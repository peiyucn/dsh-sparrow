export const NOTEBOOK_WORKSPACES_CSS = `/* Header workspace selector + menu. */
.dsh-desk-notebook-workspaceselect {
  position: relative;
}
.dsh-desk-notebook-workspacebtn {
  max-width: 260px;
}
.dsh-desk-notebook-workspacelabel {
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-notebook-workspacename {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.dsh-desk-notebook-workspacecaret {
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-notebook-workspacemenu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 30;
  width: min(300px, calc(100vw - 64px));
  max-height: 340px;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
}
.dsh-desk-notebook-workspaceitem {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  background: none;
  text-align: left;
  font: inherit;
  color: var(--dsw-alias-label-primary, #1f2329);
  cursor: pointer;
}
.dsh-desk-notebook-workspaceitem:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-desk-notebook-workspaceitem[data-current='true'] {
  background: var(--dsw-alias-interactive-bg-active, rgba(0, 0, 0, 0.08));
}
.dsh-desk-notebook-workspaceitem-title {
  font-size: 13px;
  line-height: 18px;
}
.dsh-desk-notebook-workspaceempty {
  margin: 4px 8px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}
.dsh-desk-notebook-workspacesep {
  height: 1px;
  margin: 6px 4px;
  background: var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-desk-notebook-workspaceaction {
  display: block;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  background: none;
  text-align: left;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer;
}
.dsh-desk-notebook-workspaceaction:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}


/* Narrow panel: the search takes a full row and the files button drops below it. */
@container (max-width: 760px) {
  .dsh-desk-notebook-toprow {
    flex-wrap: wrap;
  }
  .dsh-desk-notebook-toprow .dsh-desk-notebook-search {
    flex: 1 1 100%;
  }
  .dsh-desk-notebook-filesbtn {
    width: 100%;
    max-width: 100%;
  }
}
`
