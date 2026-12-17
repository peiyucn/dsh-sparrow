export const SELECTION_CSS = `
.dsh-desk-selection-action {
  padding: 5px 10px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: var(--dsw-font-xs-13);
  white-space: nowrap;
  cursor: pointer;
}
.dsh-desk-selection-action:focus-visible {
  background: var(--dsw-alias-button-floating-hover);
}
.dsh-desk-selection-action:disabled {
  cursor: default;
  opacity: 0.6;
}
@media (hover: hover) {
  .dsh-desk-selection-action:hover:not(:disabled) {
    background: var(--dsw-alias-button-floating-hover);
  }
}
`
