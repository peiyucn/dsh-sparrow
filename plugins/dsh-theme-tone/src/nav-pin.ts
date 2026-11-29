

export const NAV_SELECTOR = '[data-conversation-scroll] nav'


export const HOVER_HIDE_BREAKPOINT_PX = 700


const OPACITY_TRANSITION_MS = 120
const NATIVE_HEIGHT_TRANSITION = 'height 220ms cubic-bezier(0.2, 0.8, 0.2, 1)'


export function buildNavPinCss(): string {
  const nav = NAV_SELECTOR
  return `/* 1) 恒显：压过官方 @container (max-width: 900px) 的 display: none */
${nav} {
  display: block;
}

/* 2) ≤${HOVER_HIDE_BREAKPOINT_PX}px：默认隐身（保留指针命中），hover / 键盘 focus 淡入；只做 opacity */
@container (max-width: ${HOVER_HIDE_BREAKPOINT_PX}px) {
  ${nav} {
    opacity: 0;
    box-sizing: border-box;
    transition: opacity ${OPACITY_TRANSITION_MS}ms ease-out, ${NATIVE_HEIGHT_TRANSITION};
  }

  ${nav}::before {
    content: '';
    position: absolute;
    inset: -8px -16px -8px 0;
  }

  ${nav}:hover,
  ${nav}:focus-within {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  @container (max-width: ${HOVER_HIDE_BREAKPOINT_PX}px) {
    ${nav} {
      transition: none;
    }
  }
}
`
}
