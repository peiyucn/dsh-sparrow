export interface ArchiveActivityItem {
  readonly id: string
  readonly label?: string
}

export interface ArchiveActivity {
  readonly kind: string
  readonly items?: readonly ArchiveActivityItem[]
}

export function parseArchiveActivity(value: unknown): readonly ArchiveActivity[] {
  if (!Array.isArray(value)) return []
  const activities: ArchiveActivity[] = []
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue
    const entry = raw as { readonly kind?: unknown; readonly items?: unknown }
    if (typeof entry.kind !== 'string' || entry.kind.trim() === '') continue
    if (!Array.isArray(entry.items)) {
      activities.push({ kind: entry.kind })
      continue
    }
    const items: ArchiveActivityItem[] = []
    for (const rawItem of entry.items) {
      if (typeof rawItem !== 'object' || rawItem === null) continue
      const item = rawItem as { readonly id?: unknown; readonly label?: unknown }
      if (typeof item.id !== 'string') continue
      items.push({
        id: item.id,
        ...typeof item.label === 'string' ? { label: item.label } : {},
      })
    }
    activities.push({ kind: entry.kind, items })
  }
  return activities
}

export function archiveActivityKindsText(activity: readonly ArchiveActivity[]): string {
  return activity.map(entry => entry.kind === '' ? 'activity' : entry.kind).join('、')
}
