export function outlineHeadingLevel(tagName: string): number | null {
  const match = /^H([1-6])$/u.exec(tagName.toUpperCase())
  return match === null ? null : Number(match[1])
}


export function outlineActiveIndex(
  tops: readonly number[],
  threshold: number,
  atBottom: boolean,
): number {
  if (tops.length === 0) return -1
  if (atBottom) return tops.length - 1
  let active = 0
  for (let index = 0; index < tops.length; index += 1) {
    const top = tops[index]
    if (top !== undefined && top <= threshold) active = index
    else break
  }
  return active
}


export function outlineDepth(level: number, minimumLevel: number): number {
  return Math.min(4, Math.max(0, level - minimumLevel))
}
