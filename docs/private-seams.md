# DSH 插件私有 seam 特例

> 只登记**当前仍欠官方的债**。公开服务 / 槽位 / 事件 / data 属性的正常使用不记；历史查 git log。
> 新增条目须 owner 认可，官方补齐公开能力后删条目。
> 跟版复核：dsh `0.4.1-alpha.2`（2027-01-01，tag `361c7c02`）；上次明细见 `0.4.0-alpha.1`（2026-12-24，tag `e018ed8b`）。明细见 [`0.2.3-alpha.3.md`](upstream/0.2.3-alpha.3.md)、[`0.2.3-alpha.4.md`](upstream/0.2.3-alpha.4.md)、[`0.3.0-alpha.1.md`](upstream/0.3.0-alpha.1.md)、[`0.4.0-alpha.1.md`](upstream/0.4.0-alpha.1.md) 与 [`0.4.1-alpha.2.md`](upstream/0.4.1-alpha.2.md)。

## A. 私有 seam（官方无公开能力）

2026-12-12 0.3.0-alpha.1 复核：`session_projcache` 域版本仍为 7、表 `sessions` 与 `{ identity, rows: { key: { ver, seq, val } } }` 记录形状未变；官方删除了 `cachedSnapshot` / `coldSnapshot`，新增 `sessionProjections.getProjectionsFromCache` / `getProjections` 与 `checkpointRowsForHeader`。`WorkspaceRegistry` 的 `enqueueOperation` / `requireState` / `setState` 与归档方法均未变。

2026-12-24 0.4.0-alpha.1 复核：`session_projcache` 域版本仍为 7，`sessions` 表与 `checkpointRecord` 的 `{ identity, rows: { key: { ver, seq, val } } }` 形状未变（`packages/session/session-projection-cache/src/spec.ts`）。`WorkspaceRegistry` 的 `enqueueOperation` / `requireState` / `setState` 与归档方法仍在，`WorkspaceDomainState` 升到版本 3（`environments` 表；v2 可迁移），`archivedSessionIds` / `pinnedSessionIds` 仍保留；普通读取不再用已删除的 `workspace.path`，改走公开的 `environments.mainDirectory(defaultEnvironmentId)`。设置行、插件卡、菜单分组、`[data-queue-dock]` 与 `.timeline-dock*` 的 DOM/CSS 锚点仍能在新源码找到；本轮隔离宿主实际加载了四个客户端入口与样式，但未在真实菜单 / 时间线状态复验全部视觉效果。

2027-01-01 0.4.1-alpha.2 复核：`session_projcache` 域版本仍为 7、`sessions` 表与记录形状未变；`WorkspaceDomainState` 仍为版本 3；`WorkspaceRegistry` 的 `enqueueOperation` / `requireState` / `setState` 与归档方法仍在。官方新增公开 `deleteSession(sessionId, options?)`（含 `precondition`）与 `canDeleteSessions` getter；官方经 `workspace/session-deleted` 清理归档 / 置顶 / 工作区记账、投影缓存与定时任务，并由 session-controller 发 `api-session/removed`。Desk One 彻底删除改走公开 `deleteSession`，私有写通道仅保留回收站移入 / 还原 / 父子对齐 / 幽灵 id 清扫；`[data-queue-dock]`、`.timeline-dock*`、`data-textpreview-*`、`data-code-viewer` 等 DOM 锚点在 0.4.1-alpha.2 源码仍在。

2027-01-02 活跃会话移入回收站复核：Desk One 复用公开事件 `workspace/session-activity`（读取活动族）与 `workspace/session-stop`（停止并释放 live Agent）后再走文件级回收站；未新增或扩大私有 seam。

1. **`dsh-desk-one` — WorkspaceRegistry 私有写通道**
   `src/host/sessions/archive-set.ts` 的 `mutateArchivedSet`（`enqueueOperation` + `requireState` +
   `setState`）；守卫 `gates.ts` 的 `assertRegistryMutationApi`。
   只用于官方 API 无法表达的静默维护：回收站移入（移出归档集但不触发 `session-unarchiving`）、
   回收站还原（加回但不触发 `session-archived`）、父子归档对齐、幽灵 id 清扫。用户归档 / 取消归档走官方
   `archiveSession` / `unarchiveSession`；彻底删除走官方公开 `deleteSession`（不再走私有写通道）。
   缺失该私有面 → 插件自停用（只停本插件）。

2. **`dsh-desk-one` — 官方投影缓存删行 / 清扫**
   展示事实（turns / tokens / lastPromptAt / blank）与冷标题改走公开的
   `ctx.sessionProjections.getProjectionsFromCache`；启动暖缓存改走公开的
   `ctx.sessionData.open` + `ctx.sessions.prepare` + `ctx.sessionProjectionCache.write`。
   只有「回收站条目彻底删除后失效对应行」与「启动清扫陈旧行」仍直接操作 `session_projcache` 表
   （回收站会话的行必须保留），官方没有删行 / 清扫 API。官方 `deleteSession` 的投影缓存清理由官方
   `workspace/session-deleted` 监听负责，本插件不再代劳。域与表名取公开的 `projectionCacheDomainSpec`
   （解析不到才回退字面量）。读取失败按「无数据」降级，失效失败重试一次 + 启动清扫兜底。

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
