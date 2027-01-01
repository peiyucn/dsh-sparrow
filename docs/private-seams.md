# DSH 插件私有 seam 特例

> 只登记**当前仍欠官方的债**。公开服务 / 槽位 / 事件 / data 属性的正常使用不记；历史查 git log。
> 新增条目须 owner 认可，官方补齐公开能力后删条目。
> 跟版复核：dsh `0.4.1-alpha.2`（2027-01-01，tag `361c7c02`）；上次明细见 `0.4.0-alpha.1`（2026-12-24，tag `e018ed8b`）。明细见 [`0.2.3-alpha.3.md`](upstream/0.2.3-alpha.3.md)、[`0.2.3-alpha.4.md`](upstream/0.2.3-alpha.4.md)、[`0.3.0-alpha.1.md`](upstream/0.3.0-alpha.1.md)、[`0.4.0-alpha.1.md`](upstream/0.4.0-alpha.1.md) 与 [`0.4.1-alpha.2.md`](upstream/0.4.1-alpha.2.md)。

## A. 私有 seam（官方无公开能力）

截至 2027-01-02，当前无登记的私有 seam。

- **WorkspaceRegistry 私有写通道已移除**：回收站移入 / 还原 / 父子归档对齐 / 幽灵 id 清扫改用公开 `workspaceRegistry.archiveSession` / `unarchiveSession`（移入回收站触发官方 `workspace/session-unarchiving`，还原触发 `workspace/session-archived`；父子对齐与幽灵清理走同样的公开调用，失败只告警）。`assertRegistryMutationApi` / `RegistryMutationSurface` 已删除。
- **投影缓存直删 / 启动清扫已移除**：回收站条目彻底删除改派发公开 `workspace/session-deleted` 事件，由官方 `session-projection-cache` 监听删除记录（同时触发 session-controller / schedule / worktree 等官方所有者清理）。官方缓存没有公开删行 / 淘汰接口，因此启动时不再直读缓存表清扫遗留孤儿行；使用中的读取仍走公开 `ctx.sessionProjections.getProjectionsFromCache` 与 `sessionData.open` + `sessions.prepare` + `sessionProjectionCache.write`。

## B. 刻意改官方默认外观（均不带官方默认门）

1. **`dsh-theme-tone` — HoverCard 材料修正**：`src/tones.ts` 的 token 覆盖层（公开
   `ctx.theme.overrideTokens`）把官方「深底白字」的 `--dsw-alias-hovercard-*` 全局换成主题抬升面 +
   官方 label 阶梯，让悬停卡跟随主题。
2. **`dsh-theme-tone` — 其他浮层材料修正**：`src/surfaces.ts` 停靠卡（todo / goal / queue）换不透明
   抬升面；菜单分组标题补不透明底；输入框触发菜单的官方色块提示改成列表内容渐隐。

## C. 静默失效风险（官方改名 / 改结构即失效，没有门能拦）

1. **`dsh-codebuddy-credits` 设置行 DOM seam**：`src/client/settings-row.ts` + `CodeBuddyProviderCard.tsx`
   在捕获阶段拦截官方行头的「编辑」按钮（阻断官方编辑器、展开本插件编辑器）。官方改行头结构即静默降级：
   拦截不到 → 本卡不再展开（官方编辑器按原行为打开），Key 的保存 / 清空不受影响。保存成功提示已由
   `CodeBuddyProviderCard.tsx` 在自己的 `settings.models.provider-card` JSX 中渲染，不再往官方 section 插 DOM。
2. **`dsh-theme-tone` 时间线 dock 材质与衔接 seam**：`src/surfaces.ts` 按实验插件 timeline 的全局类名
   `.timeline-dock-bar` 给新停靠栏补不透明材质；`src/glass.ts` 的补缝带照 goal 的层级挂在父层
   `.timeline-dock`（挂在条本身会盖住下半截，实测双层观感）。队列卡上接时间线 dock 时，官方队列卡靠
   `margin-bottom: calc(0 - gap - 3px)` 与「下一块」拼成一体，故 `src/surfaces.ts` 用
   `[data-slot-item]:has([data-queue-dock]) + [data-slot-item]:has(.timeline-dock)` 把时间线 dock 的顶边圆角
   压平，才与队列卡的方底对齐。依赖三类官方/实验插件 DOM：`[data-slot-item]` 列表项包装、队列卡
   `[data-queue-dock]`、时间线 `.timeline-dock`。任一处改名即静默失效：停靠栏退回官方菜单玻璃 / 圆角接缝
   重现，不崩。
