export const APP_MENUS_CSS = `/* Official More launcher: 22×22, 13px ellipsis icon, hover/expanded fill. */
.dsh-desk-tab-more {
  appearance: none;
  box-sizing: border-box;
  display: inline-flex;
  flex: none;
  align-self: flex-start;
  align-items: center;
  justify-content: center;
  width: 22px;
  min-width: 22px;
  height: 22px;
  margin-top: -3px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  line-height: 1;
  cursor: pointer;
}
.dsh-desk-tab-more:hover,
.dsh-desk-tab-more[aria-expanded='true'] {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}
.dsh-desk-tab-more-icon {
  display: block;
  width: 13px;
  height: 13px;
}
/* Floating page menu: official menu surface tokens (theme-tone aware) and elevation. */
.dsh-desk-tabmenu {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: max-content;
  transform-origin: top left;
  min-width: 160px;
  max-width: min(288px, calc(100vw - 24px));
  padding: 4px;
  border: 0;
  border-radius: var(--dsw-radius-lg, 14px);
  background: var(--dsw-menu-surface-fill, var(--dsw-specific-menu, #ffffff));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(12px));
  box-shadow: var(--dsw-elevation-panel, 0 10px 30px -12px rgba(20, 25, 40, 0.45));
  outline: 0.5px solid var(--dsw-alias-border-l1, #e2e5ea);
  outline-offset: -0.5px;
}
.dsh-desk-tabmenu-hint {
  margin: 0;
  padding: 4px 8px 6px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  font-size: 11px;
  line-height: 16px;
}
.dsh-desk-tabmenu-option {
  appearance: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit;
  font-size: 13px;
  line-height: 18px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-tabmenu-option:hover,
.dsh-desk-tabmenu-option:focus-visible {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  outline: none;
}
.dsh-desk-tabmenu-option[data-active='true'] {
  font-weight: 500;
}
.dsh-desk-tabmenu-check {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-desk-tabmenu-check svg {
  display: block;
  width: 12px;
  height: 12px;
}
`
