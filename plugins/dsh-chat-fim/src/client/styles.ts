

import { MENU_MAX_HEIGHT, MENU_Z_INDEX, POPOVER_Z_INDEX, RING_THICKNESS, RING_Z_INDEX, STYLE_ATTR, STYLE_SELECTOR } from '../constants.js'

const PREFIX = 'dsh-chat-fim'


const RING_ANGLE = `--${PREFIX}-angle`
const RING_SPIN = `${PREFIX}-ring-spin`


export const CHAT_FIM_CLASS = Object.freeze({
  switch: `${PREFIX}-switch`,
  switchIcon: `${PREFIX}-switch-icon`,
  switchLabel: `${PREFIX}-switch-label`,
  switchOn: `${PREFIX}-switch-on`,
  switchOff: `${PREFIX}-switch-off`,
  switchPicker: `${PREFIX}-switch-picker`,
  switchArrow: `${PREFIX}-switch-arrow`,
  switchArrowOpen: `${PREFIX}-switch-arrow-open`,
  ring: `${PREFIX}-ring`,
  anchor: `${PREFIX}-anchor`,
  menuAnchor: `${PREFIX}-menu-anchor`,
  menu: `${PREFIX}-menu`,
  menuRow: `${PREFIX}-menu-row`,
  menuText: `${PREFIX}-menu-text`,
  menuTrailing: `${PREFIX}-menu-trailing`,
  menuHint: `${PREFIX}-menu-hint`,
  menuKbd: `${PREFIX}-menu-kbd`,
  menuFooter: `${PREFIX}-menu-footer`,
  menuUsage: `${PREFIX}-menu-usage`,
  error: `${PREFIX}-error`,
  sensitivityPopover: `${PREFIX}-sensitivity-popover`,
  sensitivityOption: `${PREFIX}-sensitivity-option`,
  sensitivityOptionCheck: `${PREFIX}-sensitivity-option-check`,
  sensitivityOptionRule: `${PREFIX}-sensitivity-option-rule`,
  dots: `${PREFIX}-dots`,
  dot: `${PREFIX}-dot`,
  dotOn: `${PREFIX}-dot-on`,
})


export function buildChatFimCss(): string {
  const cls = CHAT_FIM_CLASS
  return `

.${cls.switch} {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  height: 28px;
  padding: 0 4px 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.${cls.switch}:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
}
.${cls.switchIcon} {
  display: inline-flex;
  flex: 0 0 auto;
  color: var(--dsw-alias-label-caption);
}
.${cls.switchLabel} {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.${cls.switchOn} {
  color: var(--dsw-alias-button-info-fill, #4d6bfe);
}
.${cls.switchOn} .${cls.switchIcon} {
  color: var(--dsw-alias-button-info-fill, #4d6bfe);
}

.${cls.switchOff} .${cls.switchLabel} {
  color: var(--dsw-alias-label-tertiary, #9aa0a6);
}

.${cls.switchPicker} {
  display: inline-flex;
  align-items: center;
  align-self: stretch;
  gap: 3px;
  margin: 0 -4px 0 -4px;
  padding: 0 9px 0 6px;
  cursor: pointer;
}
.${cls.switchOn} .${cls.switchPicker} {
  color: var(--dsw-alias-button-info-fill, #4d6bfe);
}

.${cls.switchArrow} {
  display: inline-flex;
  align-items: center;
  flex: none;
  color: var(--dsw-alias-label-caption);
  transition: transform 120ms ease;
}
.${cls.switchOn} .${cls.switchArrow} {
  color: var(--dsw-alias-button-info-fill, #4d6bfe);
}
.${cls.switchArrowOpen} {
  transform: rotate(180deg);
}

@container (max-width: 460px) {
  .${cls.switch} .${cls.switchLabel} {
    display: none;
  }
  .${cls.switch} {
    padding: 0 6px;
  }
  .${cls.switchPicker} {
    margin: 0 -6px 0 -4px;
    padding: 0 11px 0 9px;
  }
}
@property ${RING_ANGLE} { syntax: '<angle>'; initial-value: 0deg; inherits: false; }

.${cls.ring} {
  position: fixed;
  z-index: ${RING_Z_INDEX};
  pointer-events: none;
  box-sizing: border-box;
  padding: ${RING_THICKNESS}px;
  
  border-radius: calc(var(--dsw-radius-panel, 28px) + ${RING_THICKNESS}px);
  background: conic-gradient(
    from var(${RING_ANGLE}),
    transparent 0deg,
    transparent 300deg,
    color-mix(in srgb, var(--dsw-alias-button-info-fill, #4d6bfe) 85%, transparent) 340deg,
    color-mix(in srgb, var(--dsw-alias-button-info-fill, #4d6bfe) 30%, transparent) 355deg,
    transparent 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  animation: ${RING_SPIN} 1.6s linear infinite;
}
@keyframes ${RING_SPIN} {
  to { ${RING_ANGLE}: 360deg; }
}

.${cls.menuAnchor} {
  position: absolute;
  inset: 0 0 auto;
  height: 0;
}

.${cls.menu} {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: ${MENU_Z_INDEX};
  box-sizing: border-box;
  max-height: ${MENU_MAX_HEIGHT}px;
  overflow: hidden;
  padding: 4px;
  display: flex;
  flex-direction: column;
  border: 0;
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent);
}

.${cls.menuRow} {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 34px;
  padding: 6px 8px;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  text-align: left;
}
.${cls.menuRow}:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.${cls.menuText} {
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-width: 0;
}

.${cls.menuTrailing} {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  
  padding-left: 24px;
}
.${cls.menuHint} {
  color: var(--dsw-alias-label-caption);
  font-size: 10px;
  line-height: 16px;
  white-space: nowrap;
}

.${cls.menuKbd} {
  padding: 0 4px;
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-caption);
  font-family: inherit;
  font-size: 10px;
  line-height: 16px;
}

.${cls.menuFooter} {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 3px;
  padding: 3px 4px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}

.${cls.sensitivityPopover} {
  position: fixed;
  z-index: ${POPOVER_Z_INDEX};
  display: flex;
  flex-direction: column;
  min-width: 240px;
  padding: 4px;
  border: 0;
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent);
}
.${cls.menuUsage} {
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.${cls.sensitivityOption} {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 34px;
  padding: 6px 8px;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.${cls.sensitivityOption}:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.${cls.sensitivityOptionCheck} {
  width: 14px;
  flex: none;
  font-size: 12px;
}
.${cls.sensitivityOptionRule} {
  margin-left: auto;
  color: var(--dsw-alias-label-caption);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.${cls.dots} {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.${cls.dot} {
  width: 3px;
  height: 3px;
  border-radius: 0;
  background: color-mix(in srgb, currentColor 30%, transparent);
}
.${cls.dotOn} {
  background: currentColor;
}

.${cls.anchor} {
  display: none;
}

.${cls.error} {
  color: var(--dsw-alias-state-warn-primary, #d9822b);
  font-size: 12px;
}
`
}


export function ensureChatFimStyles(): HTMLStyleElement {
  const css = buildChatFimCss()
  const existing = document.querySelector<HTMLStyleElement>(STYLE_SELECTOR)
  if (existing !== null) {
    if (existing.textContent !== css) existing.textContent = css
    return existing
  }
  const style = document.createElement('style')
  style.setAttribute(STYLE_ATTR, '')
  style.textContent = css
  document.head.appendChild(style)
  return style
}
