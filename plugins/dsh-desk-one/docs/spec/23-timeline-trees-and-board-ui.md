# 23 · 会话任务树、活动浮层与任务板视觉（0.4.0-rc.1）

> 状态：已实现（2026-12-27）。对应 `dsh-desk-one` 0.4.0-rc.1。与旧文档中「点 chip 在原位展开」「5px 阈值」「任务卡直接关联任务树」等历史描述冲突时，以本文为准。

## 层级与边界

* Timeline 任务树属于 DSH 会话。Desk One 不新增「手动关联任务树」操作，不保存任务卡与任务树的关系，也不新增关系表、REST 写入或 agent 工具。
* 任务卡仍只保存 `sessionIds`。会话活动浮层按当前 chip 的会话 ID 只读派生该会话下的任务树；同一张卡关联多个会话时，每棵任务树只属于它自己的会话，不跨会话汇总。
* 任务树状态、进度与阻塞数只用于展示和跳转，不自动推进或回退任务卡的 `todo / doing / done`。一张会话可以同时服务多张卡，自动联动会误伤其他卡；已完成但仍有活跃计划的卡片不会被自动恢复。
* Desk One 不创建、编辑、删除或选择任务树节点。树的创建与修改仍由 DSH Timeline 在会话中负责。

## 只读宿主接口

新增 `GET /api/desk-one/sessions/timelines?sessionId=<id>`，挂在既有 `/api/desk-one` 信任栅栏下。返回：

```ts
interface SessionTimelinesResponse {
  status: 'ready' | 'disabled' | 'unavailable'
  activeTreeId: string | null
  trees: Array<{
    id: string
    title: string
    progress: number
    status: 'pending' | 'active' | 'paused' | 'blocked' | 'done'
    blocked: number
    updatedAt: number
  }>
}
```

* Timeline 是可选依赖。宿主通过公开的 Cordis 服务 `ctx.get('timeline')` 判断它是否启用；未启用直接返回 `disabled`，不读会话日志或投影。
* live 会话经 `ctx.timeline.stateOf(session).view` 读取；冷会话先经 `ctx.sessionProjections.getProjectionsFromCache(header, ['timeline'])` 读取缓存，缓存没有 `timeline` 时用既有 `sessionData.open` + `sessions.prepare` + `sessionProjectionCache.write` 回填后读取。全程不接触 Timeline 私有 store，也不直接读取 `session_projcache` 文件。
* 会话不存在返回 404 `UNKNOWN_SESSION`。缺少 timeline 投影、形状不合法或读取抛错时返回 `unavailable` 并记警告，不把读取失败伪装成「没有任务树」。
* 摘要沿用 Timeline 的进度语义：忽略 `retired` 任务，按同层 `timeShare` 相对最大值加权；根状态按「全部完成 → 进行中 → 阻塞 → 暂停 → 待开始」归并。阻塞数是阻塞叶子的数量；父子节点均不是叶子时不重复计数。空树或全部 retired 显示待开始、0%。排序时 `activeTreeId` 对应的树最前，其余按最近任务更新时间倒序，再按标题与 id 稳定排序。
* 响应返回全部树，界面只展示前 8 棵并显示剩余数量，保证计数准确。Desk One 不保存响应内容。

## 会话活动浮层

* 打开方式不变：点击任务卡上的会话 chip，在 body portal 中打开活动浮层。浮层宽度上限 348px，跟随 chip 定位并在视口内翻转 / 夹取，按内容自然高度决定上下侧（下方不够时翻到上方；都放不下时选空间更大的一侧），切换会话 chip 会重新定位，内容超出时自身滚动。
* 顺序为：头部与统计 → 子智能体 → 任务树 → 后台任务 → footer。任务树与子智能体 / 后台任务同级，不放到任务卡卡面，也不设置「主计划」或卡片级进度。
* 任务树区块标题带数量。每行展示标题、分段进度条与百分比、状态文字、阻塞数（大于 0 时）和打开箭头；`activeTreeId` 对应的树带「当前」标记并优先排列。状态文案为待开始 / 进行中 / 已阻塞 / 已暂停 / 已完成，保留文字而不只靠颜色。
* 每行最多显示 8 棵，超出显示「还有 N 棵」。点击树行先切到所属会话，再等待右侧栏挂载并调用公开的 `sidebarRight.openTabIn(sessionId, 'timeline')` 打开 Timeline，带短暂重试。当前没有跨插件精确选择指定 `treeId` 的公开入口，因此非当前树可能仍显示 Timeline 上次选中的树；Desk One 不操作 Timeline 的客户端私有 store。精确选中需要上游提供公开入口。
* 降级：Timeline 未启用时整个区块隐藏（空态文案仍为「没有子智能体或后台任务」）；加载中显示「正在读取任务树…」；读取失败显示行内错误与「重试」，不阻塞其他区块；有树时使用空态文案「没有子智能体、任务树或后台任务」。会话不可用或已归档时，树行保留展示但禁用打开，并提示会话不可用；打开 Timeline 失败时在区块内显示错误。
* 浮层内的内容行使用可聚焦的 `role="button"` 容器而不是原生 `<button>`，因此鼠标拖选标题、子智能体、后台任务或会话选择项时能正常选中文字。选中文字后松开鼠标不会触发跳转或切换会话；真正的跳转仍需在无文本选区的点击或键盘 Enter / Space 上触发。

## 拖拽与浮层交互

* 卡片与分组拖拽阈值为 8px。`pointerdown` 只登记手势，不修改全局文字选择；指针真正越过阈值并创建幽灵后才调用 `lockSelection()`，pointerup / cancel / Escape 时恢复。
* 输入框、textarea、按钮、select、链接、`contenteditable`、`role="button"` 与 `[data-no-drag]` 不启动卡片或分组拖拽。
* 会话活动浮层、会话选择器与颜色浮层的根节点在 `onPointerDown` 阻止 React 事件继续冒泡到任务卡，避免在浮层内选中文字或点击空白时触发卡片拖拽。portal 只改变 DOM 位置，不会自动截断 React 事件树，因此阻止冒泡必须放在每个浮层根节点上。
* 单击任务卡或拖拽阈值内的微小移动不会创建幽灵、不会设置 `data-dragging`，也不会锁定 `document.body` 的文字选择。

## 视觉

* 三泳道分别用中性 / 业务蓝 / 成功绿作为标题强调色，列头增加计数胶囊；泳道、卡片、分组、浮层都增加基于 DSH token 的边框、分层底色与阴影，浅色和深色主题统一使用 `--dsw-alias-*`、`--dsw-elevation-*` 与 `--dsw-menu-backdrop-filter`，不写死主题色。
* 任务卡有更清晰的边框 / 层级阴影和悬停反馈，左侧颜色条与泳道标题颜色语义保持不变；会话 chip、`@` 入口与操作行保留原有状态含义，并补充 focus-visible 轮廓。
* 会话活动浮层、会话选择器与颜色浮层使用更明显的边框、分层表面、投影与背景模糊；浮层内按钮 / 内容行均有可见 focus 样式。弱动态偏好下停用浮层入场动画与进度条过渡；会话运行中的旋转环沿用既有决策，不随 `prefers-reduced-motion` 停转。
* 任务卡颜色表达人的分类，任务树状态只出现在浮层与 Timeline 中，二者不共用一套状态色语义。

## 实现与测试

* 宿主：`src/host/sessions/timelines.ts`（摘要计算与只读读取）、`src/host/sessions/routes.ts`、`src/host/sessions/constants.ts`。
* 客户端：`src/client/sessions/timeline.ts`（读取与打开桥接）、`src/client/tasks/components/SessionActivityPopover.tsx`、`TaskCardSessionPicker.tsx`、`TaskColorMenu.tsx`、`taskDrag.ts`、`useTaskBoardDrag.ts`、`src/client/tasks/components/taskCardUtils.ts` 与相关样式文件。
* 自动测试：`test/host/sessions/timelines.test.ts` 覆盖加权进度、状态优先级、retired / 不可达分支、排序、禁用 / live / 冷缓存 / 回填 / 失败 / 404 与路由校验；摘要算法另用 800 棵随机任务树与官方 `measureAll(..., true)` 逐项对照，进度、状态与阻塞叶子数全部一致。`test/client/timeline-link.test.ts` 覆盖编码加载、切会话后打开 Timeline 的重试与降级；`test/client/task-board-ui.test.ts` 覆盖 8px 阈值与视觉契约；`test/structure/task-popover-interaction.test.ts` 覆盖三个浮层的 pointerdown 隔离与延迟锁定文字选择。
* 真实宿主验收：在隔离 DSH_HOME 的 rc.1 Web 宿主中，使用真实任务卡与会话数据验证 3 棵树 / 12 棵树（展示 8 棵 + 「还有 4 棵」）、当前树优先、任务树标题与子智能体行鼠标拖选、无选区点击打开所属会话与 Timeline、会话选择项文字选择、点击浮层空白不拖动、单击 / 4px 移动不触发拖拽、越过阈值跨泳道拖动并恢复、Timeline disabled / 读取失败 / 重试恢复、会话归档后「打开会话」与树行均禁用并提示会话不可用、以及深浅主题下的浮层与任务板视觉。该会话后台任务数为 0，后台任务行的文字拖选沿用同一实现但未在真实宿主单独验证。
