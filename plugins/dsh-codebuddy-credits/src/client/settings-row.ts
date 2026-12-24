function rowHead(root: HTMLElement): Element | null {
  const li = root.closest('li')
  return li?.querySelector(':scope > div:first-child') ?? null
}


function rowActions(root: HTMLElement): Element | null {
  return rowHead(root)?.querySelector(':scope > span:last-child') ?? null
}


export function isRowEditTrigger(root: HTMLElement | null, target: EventTarget | null): boolean {
  if (root === null || target === null || !(target instanceof Node)) return false
  const button = rowActions(root)?.querySelector('button:first-of-type') ?? null
  return button !== null && (button === target || button.contains(target))
}


export function shouldAutoExpandSetup(root: HTMLElement | null): boolean {
  if (root === null) return false
  const head = rowHead(root)
  if (head === null) return false
  return head.querySelector(':scope > span:last-child') === null
}
