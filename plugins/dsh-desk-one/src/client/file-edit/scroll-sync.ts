export function scrollProgress(scrollTop: number, scrollHeight: number, clientHeight: number): number {
  const range = scrollHeight - clientHeight
  if (!Number.isFinite(range) || range <= 0 || !Number.isFinite(scrollTop)) return 0
  return Math.min(1, Math.max(0, scrollTop / range))
}

export function scrollTopForProgress(progress: number, scrollHeight: number, clientHeight: number): number {
  const range = scrollHeight - clientHeight
  if (!Number.isFinite(range) || range <= 0) return 0
  const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
  return Math.round(range * clamped)
}
