

export const NOTES_CSS = `




.dsh-desk-wall {
  position: relative;
  width: 100%;
  max-width: 100%;
  z-index: 0; 
  flex: 1;
  min-height: 0;
  
  overflow-x: hidden;
  overflow-y: auto;
}

.dsh-desk-wall::-webkit-scrollbar-track {
  
  margin: calc(var(--dsh-desk-header-h) + 2px) 2px 2px;
  background: transparent;
}
.dsh-desk-wall-canvas {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100% - var(--dsh-desk-header-h));
  margin-top: var(--dsh-desk-header-h);
}
.dsh-desk-wall-tip {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 0;
  padding: 0 16px;
  text-align: center;
  pointer-events: none;
  user-select: none;
}
.dsh-desk-wall-tip-main {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: 0.04em;
  color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 26%, transparent);
}
.dsh-desk-wall-tip-sub {
  font-size: 11px;
  font-weight: 400;
  line-height: 16px;
  letter-spacing: 0.02em;
  color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2329) 16%, transparent);
}
.dsh-desk-wall-ask {
  appearance: none;
  margin-top: 2px;
  padding: 2px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-state-business-primary, #4176e6);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}
.dsh-desk-wall-ask:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 10%, transparent);
}
.dsh-desk-wall-hint {
  position: absolute;
  left: 50%;
  top: 38%;
  transform: translate(-50%, -50%);
  margin: 0;
  padding: 0 16px;
  text-align: center;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
  pointer-events: none;
}

.dsh-desk-note {
  position: absolute;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 8px 12px 12px;
  border: 1px solid rgba(55, 53, 47, 0.08);
  border-radius: 2px;
  background-color: var(--dsh-desk-color-default-paper);
  color: #37352f;
  box-shadow: 0 1px 1px rgba(24, 28, 40, 0.05), 0 6px 16px -10px rgba(24, 28, 40, 0.28);
  cursor: grab;
  user-select: none;
  touch-action: none;
  transition: box-shadow 0.14s ease;
}
.dsh-desk-note:hover {
  box-shadow: 0 2px 4px rgba(24, 28, 40, 0.07), 0 14px 26px -16px rgba(24, 28, 40, 0.4);
}
.dsh-desk-note:active {
  cursor: grabbing;
}

.dsh-desk-note[data-dragging='true'] {
  transform: rotate(-1.4deg);
  box-shadow: 0 10px 26px -12px rgba(24, 28, 40, 0.45);
  cursor: grabbing;
  z-index: 100000;
}

.dsh-desk-note[data-color='default'] { background-color: var(--dsh-desk-color-default-paper); }
.dsh-desk-note[data-color='yellow'] { background-color: var(--dsh-desk-color-yellow-paper); }
.dsh-desk-note[data-color='green'] { background-color: var(--dsh-desk-color-green-paper); }
.dsh-desk-note[data-color='blue'] { background-color: var(--dsh-desk-color-blue-paper); }
.dsh-desk-note[data-color='pink'] { background-color: var(--dsh-desk-color-pink-paper); }
.dsh-desk-note-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  margin-bottom: 2px;
}

.dsh-desk-note-grip {
  flex: none;
  display: grid;
  grid-template-columns: repeat(2, 2px);
  grid-template-rows: repeat(3, 2px);
  gap: 2px;
  color: rgba(55, 53, 47, 0.26);
  cursor: grab;
  transition: color 0.12s ease;
}
.dsh-desk-note-grip i {
  display: block;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: currentColor;
}
.dsh-desk-note:hover .dsh-desk-note-grip {
  color: rgba(55, 53, 47, 0.5);
}
.dsh-desk-note:active .dsh-desk-note-grip {
  cursor: grabbing;
}
.dsh-desk-note-colors {
  display: flex;
  gap: 5px;
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.12s ease;
}
.dsh-desk-note:hover .dsh-desk-note-colors,
.dsh-desk-note:focus-within .dsh-desk-note-colors {
  opacity: 1;
}

.dsh-desk-dot {
  appearance: none;
  width: 12px;
  height: 12px;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.dsh-desk-dot:hover {
  transform: scale(1.12);
}
.dsh-desk-dot[data-color='default'] { background: var(--dsh-desk-color-default-accent); }
.dsh-desk-dot[data-color='yellow'] { background: var(--dsh-desk-color-yellow-accent); }
.dsh-desk-dot[data-color='green'] { background: var(--dsh-desk-color-green-accent); }
.dsh-desk-dot[data-color='blue'] { background: var(--dsh-desk-color-blue-accent); }
.dsh-desk-dot[data-color='pink'] { background: var(--dsh-desk-color-pink-accent); }
.dsh-desk-dot[data-active='true'] {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.9), 0 0 0 3px rgba(55, 53, 47, 0.55);
}

.dsh-desk-note-action {
  color: rgba(55, 53, 47, 0.55);
  opacity: 0;
  transition: opacity 0.12s ease, background 0.12s ease, color 0.12s ease;
}
.dsh-desk-note:hover .dsh-desk-note-action,
.dsh-desk-note:focus-within .dsh-desk-note-action {
  opacity: 1;
}
.dsh-desk-note-action:hover {
  background: rgba(55, 53, 47, 0.08);
  color: rgba(55, 53, 47, 0.92);
}
.dsh-desk-note-created {
  flex: none;
  align-self: flex-start;
  margin-top: 2px;
  color: rgba(55, 53, 47, 0.34);
  font-size: 10px;
  line-height: 14px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.2px;
  cursor: default;
  user-select: none;
}
.dsh-desk-note-body {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 0;
  border: none;
  outline: none;
  resize: none;
  overflow: auto;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 14px;
  line-height: 21px;
  cursor: text;
}
.dsh-desk-note-body::placeholder {
  color: rgba(55, 53, 47, 0.3);
}

.dsh-desk-note-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 26px;
  height: 26px;
  cursor: nwse-resize;
  touch-action: none;
}
.dsh-desk-note-resize::after {
  content: '';
  position: absolute;
  right: 6px;
  bottom: 6px;
  width: 8px;
  height: 8px;
  border-right: 1.5px solid rgba(55, 53, 47, 0.32);
  border-bottom: 1.5px solid rgba(55, 53, 47, 0.32);
  border-bottom-right-radius: 1px;
  opacity: 0;
  transition: opacity 0.12s ease, border-color 0.12s ease;
}
.dsh-desk-note:hover .dsh-desk-note-resize::after,
.dsh-desk-note:focus-within .dsh-desk-note-resize::after {
  opacity: 1;
}
.dsh-desk-note-resize:hover::after {
  border-color: rgba(55, 53, 47, 0.6);
}

@keyframes dsh-desk-smash-out {
  from { opacity: 1; transform: translateY(0) rotate(0deg) scale(1); }
  to { opacity: 0; transform: translateY(-16px) rotate(-4deg) scale(0.94); }
}
.dsh-desk-note-smashing {
  animation: dsh-desk-smash-out 260ms ease-in forwards;
  pointer-events: none;
}

.dsh-desk-trash {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: auto;
  
  padding-bottom: 88px;
}
.dsh-desk-trash-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-desk-trash-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 2px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e2e5ea);
}
.dsh-desk-trash-dot {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--dsh-desk-color-default-accent);
}
.dsh-desk-trash-dot[data-color='default'] { background: var(--dsh-desk-color-default-accent); }
.dsh-desk-trash-dot[data-color='yellow'] { background: var(--dsh-desk-color-yellow-accent); }
.dsh-desk-trash-dot[data-color='green'] { background: var(--dsh-desk-color-green-accent); }
.dsh-desk-trash-dot[data-color='blue'] { background: var(--dsh-desk-color-blue-accent); }
.dsh-desk-trash-dot[data-color='pink'] { background: var(--dsh-desk-color-pink-accent); }
.dsh-desk-trash-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}
.dsh-desk-trash-meta {
  flex: none;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #8a919f);
}

`
