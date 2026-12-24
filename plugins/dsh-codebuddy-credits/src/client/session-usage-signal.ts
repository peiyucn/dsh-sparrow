export interface SessionUsageChatSnapshot {
  readonly nodes: {
    values(): readonly unknown[]
  }
}


export function sessionUsageSignal(snapshot: SessionUsageChatSnapshot): readonly unknown[] {
  return snapshot.nodes.values()
}
