# 04 · Sessions（Agent 会话）

## 背景与目标

DeskOne 的定位是"人与 agent 共享的工作台"，会话是工作台里的核心对象。归档管理插件
（`dsh-archive-manage`）已经承担了会话归档、回收站、还原 / 彻底删除、备份等能力；长期目标
是把它并入 DeskOne，用一个 **Sessions（Agent 会话）** 标签页统一呈现：

- 活跃会话：按工作区分组，子代理会话嵌套在父会话下；活跃/归档共用 `src/tree.ts` 的 `nestTree` 与 `SessionTreeRow`，父子规则与行渲染只有一套实现；
- 归档会话：按父子关系展示；
- 回收站与备份：由归档能力迁移后接入；
- 所有会话操作与任务 / 便签共用同一套按钮语言。

## 分阶段

### Phase 1：只读目录（已交付）

- 新增 `会话 / Sessions` 标签页；
- 数据来自客户端 `sessions.list` / `workspaces.list` 可选服务，不新增 host 路由、不读写会话文件；
- 活跃会话：排除归档集成员，先按 `parentId` 组父子树，再按根会话的 `cwd` / 工作区分组；组内运行中优先、再按更新时间；**同时排除归档 / 回收站面板已经展示的 id**（官方会话列表在移入回收站后会短暂保留该行，不排除就会「跑回」活跃列表，直到刷新才消失）；
- 归档会话：只取归档集成员，按 `parentId` 组成树；父不在归档集时提升为根，环路降级不丢条目；
- 点击活跃会话打开；归档 / 不可用行只读并显示状态；
- 宿主缺少会话服务时显示降级提示，不报错。

### Phase 2：迁移归档 host 能力（第二阶段 A1，已实现 2026-11-09）

> 状态：host 能力已迁入 `src/host/sessions/**`，路由挂 `/api/desk-one/sessions/*`；本阶段无用户可见 UI。归档插件并存期间两边共用同一份回收站目录与官方状态，幂等。真实会话数据的破坏性验收留给 Phase 3（owner 真机、临时会话）。

把归档插件的以下能力抽成 `src/host/sessions/` 内部模块（独立目录 + 独立测试，沿用能力门与信任围栏），路由挂到 `/api/desk-one/sessions/*`；**先能力对等，再改 UI**。

| 模块 | 职责 |
| :--- | :--- |
| `archive.ts` | 纯逻辑的聚合出口：配置归一、sidecar v1/v2 解析、归档树 / 父子对齐 / 子树 id、header 事实缓存、LRU / 预算 / 有界并发、掩码与强确认（实现分别落在 `archive-config` / `session-tree` / `facts-store`，`archive.ts` 只做再导出） |
| `compat.ts` | 会话格式门：`SESSION_FORMAT_VERSION` 支持集合 + 宿主 header.version 真值门 |
| `gates.ts` | 宿主能力门：会话格式门、sessions / agents / workspaceRegistry / sessionPersistence / sessionQuery / storageDomain 与公开 `deleteSession` / `canDeleteSessions` 自检（不含私有写方法） |
| `headers.ts` | `sessionPersistence.list()` 公开快照（headers / sizes / location）+ TTL 单飞缓存 |
| `projection.ts` | 投影缓存公共读（`getProjectionsFromCache`）、展示事实 / 空白判定、暖缓存回填；不直读缓存域也不删行，遗留孤儿投影行不做带外清扫（官方无公开淘汰 / 删行接口） |
| `projection-seed.ts` | 还原 / 启动修复：`sessionData.open` + `sessions.prepare` + `sessionProjectionCache.write` 回填 → 补发带 cached 块的 `api-session/added` |
| `titles.ts` | 标题三档（live 投影 → 冷投影行 → 有界日志折叠）+ 子会话标签三档 |
| `archive-set.ts` | 归档 / 取消归档、回收站移入（公开 `unarchiveSession`）、还原（公开 `archiveSession`）、父子归档对齐、幽灵 id 清理全部走官方公开 `archiveSession` / `unarchiveSession`；另有工作区记账与 added 事件补发 |
| `delete.ts` | 彻底删除委托官方公开 `workspaceRegistry.deleteSession`：按官方返回的删除集合生成响应，并把官方失败映射为 `UNKNOWN_SESSION` / `DELETE_ORIGIN` / `BACKEND_UNSUPPORTED` / `SESSION_LIVE` / `IO_ERROR` |
| `trash-stop.ts` | 活跃会话移入回收站前的活动读取（公开 `workspace/session-activity` waterfall）、停止释放（公开 `workspace/session-stop` parallel，root + 子会话 / 侧边对话后代）与 `SESSION_ACTIVE` 冲突错误 |
| `trash.ts` | 回收站清单 / 位置 / 还原 / 删除（sidecar 磁盘格式 **`dsh-archive-manage.json` 不变**）；彻底删除条目后派发公开 `workspace/session-deleted` 通知官方所有者清理（含投影缓存 / 定时任务 / worktree / session-controller） |
| `session-files.ts` | 会话目录定位、占用守卫、任意深度子会话整树移入回收站 / 回滚 |
| `views.ts` | `/list` 归档树、`/strays` 游离会话 DTO |
| `routes.ts` | 12 条方法路由表（`createSessionRoutes` 装配为 `DeskRouteEntry[]`，表本身是文件内 `ROUTE_TABLE`），复用 desk-one 现有 trust / http / router |
| `startup.ts` | 启动清扫：幽灵归档 id、父子归档对齐、暖缓存回填；30s 延迟兜底 + 首次列表补跑（**不在 apply 抢官方扫盘**），不再直读投影缓存表 |
| `install.ts` | 组合 sessions 装配（门 → 缓存 → 清扫 → 路由依赖），可单测 |

**路由（全部在 `/api/desk-one/sessions/` 前缀下，信任栅栏由 desk-one router 统一执行）**

| 方法 | 路径 | 作用 |
| :--- | :--- | :--- |
| GET | `list` | 归档树 + 事实（turns/tokens/size/live/孤儿） |
| GET | `strays` | 游离会话（持久化有 ∧ 未归档 ∧ 未挂工作区） |
| GET | `trash` | 回收站清单（sidecar + 旧格式） |
| GET | `trash-dir` | 回收站路径（home 掩码为 `~`） |
| POST | `unarchive` | 取消归档（委托官方 `unarchiveSession`：幂等、不碰文件；官方先派发 `session-unarchiving` 再移除） |
| POST | `archive` | 归档（委托官方 `archiveSession`：活动门 / 摘 pin / 官方后续动作由官方负责；子会话由父子对齐异步补齐） |
| POST | `delete` | 彻底删除（委托官方 `workspaceRegistry.deleteSession`；任意会话（活跃 / 归档 / 游离，含 live）均可；普通会话逐字标题强校验，UI 第二次点击时自动提交行标题；空白游离会话 `confirm:true`） |
| POST | `trash` | 移入回收站（任意已存在会话，含活跃会话；文件级；`confirm:true`；有进行中活动且未确认 `stopActivity:true` 时 409 `SESSION_ACTIVE`；先经 `workspace/session-stop` 释放 live 会话再搬运；仍被占用 409 `SESSION_LIVE`；后端不支持 501） |
| POST | `restore` | 单个还原（live 守卫、`TARGET_EXISTS` 不覆盖） |
| POST | `trash-restore-all` | 全部还原（响应后后台回填） |
| POST | `trash-delete` | 单个回收站条目彻底删除 |
| POST | `trash-delete-all` | 全部彻底删除 |

**Phase 2 数据与边界**

| 项 | 决定 |
|---|---|
| 存储 | 不新增表、不写 `desk_one` 域；归档集在官方 workspace 域，回收站在磁盘 `trashRoot`；投影行与清理全部由官方 session projection cache 管理 |
| 私有 seam | 当前无。① WorkspaceRegistry 私有写通道已移除：回收站移入 / 还原 / 父子对齐 / 幽灵清理改走公开 `archiveSession` / `unarchiveSession`（移入触发官方 `workspace/session-unarchiving`，还原触发 `workspace/session-archived`）；② 投影缓存直删 / 启动清扫已移除：回收站条目彻底删除派发公开 `workspace/session-deleted` 由官方缓存监听清理；官方无公开淘汰 / 删行接口，遗留孤儿投影行不做带外清扫 |
| 官方删除 | 彻底删除走公开 seam `workspaceRegistry.deleteSession`（DSH 0.4.1-alpha.2 起）：官方停并释放 live agent、取得写锁、删除 root + 子代理 + 侧边对话、清理定时任务 / 投影缓存 / 工作区记账 / 归档与置顶，并派发 `workspace/session-deleted`；本插件只保留标题确认与错误映射，不再自己删文件或清投影 |
| 活跃会话回收 | 移入回收站复用两条公开事件：`workspace/session-activity` 读取活动族，`workspace/session-stop` 请各 provider 停止工作并释放 live Agent（session-controller 释放后关闭写句柄）；不新增私有 seam。活动定时任务会按官方停止语义被删除，停止后的工作不会自动继续 |
| 配置 | `apply(ctx, config)` 增加 `trashRoot`（默认 `$DSH_HOME/.sessions-trash`）；改过归档插件 `trashRoot` 的用户需把同一路径填到 desk-one |
| 依赖 | `package.json` 的 sessions / agents / workspace / session-persistence / session-query / projection-cache 等官方包 peer + dev 统一精确 `0.3.0-alpha.1`，并进 `inject`（与归档插件同口径）。`session-query` 冷观测需组合挂载 `session-data-persisted` 提供 `ctx.sessionData`；标准 base / web 组合已带，缺失时标题、子会话标签与暖缓存降级、不崩 |
| 备份定义 | 本插件没有独立「导出 / 打包」能力；spec 中的「备份」= 回收站（可逆移出 + sidecar 记账）。真正的导出/备份是新增功能，须另立项 |
| 启动时机 | 扫描延迟 + 首次列表兜底；timer 在 `ctx.effect` 清理 |
| 并发期 | 与归档插件并存时两边都扫描、共用默认回收站；Phase 2 无 UI，写路由仅供验证，界面操作留在 Phase 3 |

**Phase 2 验收**

- `GET /api/desk-one/sessions/list` 与归档插件 `/list` 数据一致（真实数据抽样）；
- 归档 / 取消归档 / 移入回收站 / 还原 / 彻底删除在临时会话上行为与归档插件一致；
- 子会话整树、游离会话、未释放会话、旧格式回收站、`trashRoot`、投影行保留 / 回填 均有测试覆盖；
- 插件 `npm run verify` 与根 `pnpm run check` 全绿；Phase 1 只读视图不回归。

### Phase 3：管理 UI 与退役（第二阶段 A2，UI 已实现 2026-11-09）

> 状态：Sessions 页已接入归档管理 UI（归档区 / 游离会话 / 回收站，取消归档、移入回收站、还原、全部还原、彻底删除、路径复制、会话名称 / 会话 id 复制、子会话树折叠、两次点击确认）。**仓库侧退役已完成（2026-11-15）**：源码树、`RETIRED_PLUGINS`、README / AGENTS / SECURITY 引用与市场索引均已移除；按决策 8，npm `deprecate` 与市场索引下架确认仍待 owner 在 Desk One 首发验证后执行。

- Sessions 页接入归档 / 取消归档、移入回收站 / 还原 / 彻底删除、归档区与回收站并列展示、子会话树折叠与计数、游离会话、未释放分组、两次点击确认、回收站路径复制、加载更多；**子会话行只读**（归档 / 回收站 / 彻底删除始终以父会话为单位），归档 / 游离 / 回收站三个分区统一按 10 行分页「加载更多」；
- 分区排序：归档 / 游离按会话最近活动时间倒序（`lastActiveAt`，缺失回退 `createdAt`；归档树根与父下子会话都按此序）；回收站没有会话活动时间，按移入时间 `archivedAt` 倒序（最近在前）。
- 行内时间显示到分钟：活跃行 `年/月/日 时:分`；归档 / 游离 `月日 时:分`；回收站 `月日 时:分`（移入时间）。
- 活跃行提供**轻归档**（走官方 `uiWorkspace.archiveSession`，不碰文件）、**移入回收站**与**彻底删除**（活跃 / 归档 / 游离行都可操作）；普通归档不传 `stopActivity`，被官方活动门拒绝时保留结构化活动明细并弹出停止确认，只有用户确认「停止并归档」才以 `{ stopActivity: true }` 请求官方停止并归档（见 `21-public-api-integration.md`）。0.4.1-alpha.2 起 `workspace/session-stop` 的 session-controller 监听会释放它持有的 Agent（关闭写句柄），因此确认停止并归档后会话也会变为非 live；未确认停止的轻归档在会话空闲、官方直接归档成功时仍可能保留 live 会话。**移入回收站仍是文件级操作**，但不再要求已归档或游离：活跃行（父行）也提供移入回收站，活跃 / 归档 / 游离的 live 会话会先停止释放再搬运，详见「活跃会话移入回收站」一节。**彻底删除**自 0.4.1-alpha.2 起委托官方 `deleteSession`，对活跃 / 归档 / 游离会话（含 `live`）统一可用：官方停止并释放 live Agent、清理子代理 / 侧边对话 / 定时任务，超时或仍被其他进程占用时拒绝且不删除任何内容；归档 / 游离 DTO 的 `deleteSupported` 为 false 时按钮禁用并提示“后端不支持彻底删除”，活跃行没有该 DTO，直接点击会由路由返回 501 `BACKEND_UNSUPPORTED`。
- **空白新会话草稿**：官方点击「新会话」会创建挂在当前工作区的 `blank` 会话，官方侧栏只显示当前选中的空白行。Desk One 会话桥读取公开 `SessionSummary.blank`，过滤 `blank: true` 的草稿，因此未使用的新会话不会出现在活跃会话列表与任务卡会话选择中；不删除任何会话，草稿仍作为官方新会话复用目标。未挂工作区的空白会话仍保留在「游离会话」（空白标记，可清理）。
- 归档当前打开的会话（包括活跃列表只剩它的场景）后，会话进入归档区，界面仍停留在原 DeskOne 面板（含固定的 Sessions 面板），不跳回官方首页；官方客户端清空主面板后由 DeskOne 找回发起归档的面板。
- 四个分区共用 `.dsh-desk-tree-row` 与图标行操作（24×24）：活跃区绿色柔和描边、其余灰色；父子用嵌套 `.dsh-desk-tree-children` 分组（不是逐行画线）；操作只挂在父行，子会话完全跟随；**每行右侧另有「复制会话名称」「复制会话 ID」两个图标按钮**（写入剪贴板，成功 / 失败都在按钮内反馈），行只读时也可用。
- 与活跃会话共用操作语言与二次确认；外部事件用官方 `Modal` 原语；
- 功能对等并通过真实数据验证（owner 真机）后退役 `dsh-archive-manage`：
  - **agent（已完成 2026-11-15）**：README / CHANGELOG / AGENTS 项目概况、SECURITY 支持清单、`RETIRED_PLUGINS`、删除插件目录、市场索引重生成、发布说明（含迁移指引）；
  - **owner（待执行）**：npm deprecate（不得 unpublish）、市场索引最终下架确认；
  - 原计划「退役不早于 Desk One 首发且经 owner 真机验证的版本」；实际仓库侧退役已于 2026-11-15 提前执行（owner 决策），npm 侧仍在首发验证后执行；旧包在 npm 仍可临时重装兜底。

## Phase 1 数据与边界（已实现，保留）

| 项 | 来源 |
|---|---|
| 会话列表 / 标题 / running / parentId | `ctx.sessions.list` 客户端快照（经 bridge） |
| 归档集 | `ctx.workspaces.list.archivedSessionIds` |
| 工作区分组 | `workspaces.list.items` 的 `title` / `sessionIds`；不在任何工作区的会话回退到 `cwd` 最后一段路径，仍没有则归入未记录工作区 |
| 打开会话 | `uiWorkspace.openSession`，仅可用会话生效 |

**Phase 1 非目标**：归档 / 取消归档、回收站、永久删除、备份、跨工作区移动、agent 工具；Phase 2/3 逐项补齐。

## 官方会话删除接入（0.4.1-alpha.2，2027-01-01）

- **委托范围**：`POST /api/desk-one/sessions/delete` 对**任意会话（活跃 / 归档 / 游离，含 live）**的彻底删除调用官方公开 `ctx.workspaceRegistry.deleteSession(sessionId)`；宿主校验保留逐字标题（空白游离仍可用 `confirm`）与会话格式门，不再要求已归档或游离。回收站移入 / 还原 / 回收站条目彻底删除仍走本插件文件级能力，不改成官方删除。
- **官方负责**：停止并释放删除集合的 live Agent（`workspace/session-stop`，最多等待 `deleteReleaseTimeoutMs`）、取得写锁 / 删除预留、按 root + `origin` 为 `subagent` / `side` 的后代整树删除存储历史、清理归档 / 置顶 / 工作区记账、派发 `workspace/session-deleted`（由官方 session-controller 发出 `api-session/removed`，投影缓存与定时任务等所有者各自清理）。删除集合只计算一次，运行中新产生的子会话不纳入。
- **响应**：`subagentIds` 取官方返回集合中 root 之外的 id（包含侧边对话）；`workspaceIds` 为删除前从工作区记账读到的归属。成功后本插件主动失效 header 缓存。
- **错误映射**：`WorkspaceUnknownSessionError` → 404 `UNKNOWN_SESSION`；`WorkspaceSessionDeleteOriginError` → 409 `DELETE_ORIGIN`（子会话只能随创建它的会话一起删除）；`WorkspaceSessionDeleteUnsupportedError` → 501 `BACKEND_UNSUPPORTED`；`WorkspaceSessionReleaseTimeoutError` / `SessionAlreadyOwnedError` → 409 `SESSION_LIVE`（均未删除任何内容）；`WorkspaceSessionDeleteFailedError` → 500 `IO_ERROR`（消息列出仍未删除的会话 id）；其他错误原样抛出。
- **UI**：归档 / 游离 DTO 新增 `deleteSupported`（取公开 `workspaceRegistry.canDeleteSessions`）。活跃行（父行）也提供彻底删除，向 `/delete` 提交 `{ sessionId, confirmTitle: 行标题 }`（两步确认，第二次点击自动提交行标题；空白活跃会话的客户端标题与会话 id 回退一致）；活跃行无 `deleteSupported`，后端不支持时由路由返回 501 显示在活跃区错误条。移入回收站按文件级后端能力禁用（不再因 live 禁用，见下节）。i18n 新增 `sessions.archive.deleteUnsupported`。
- **能力门**：`src/host/sessions/gates.ts` 新增 `workspaceRegistry.deleteSession` 与 `workspaceRegistry.canDeleteSessions` 检查。
- **测试**：`test/host/sessions/delete.test.ts` 覆盖成功响应与全部错误映射；`test/host/sessions/route.test.ts` 覆盖活跃（冷 / live）会话彻底删除与标题确认、委托调用、文件不由本插件删除、无 JSONL 目录仍可删除、归档 / 游离 live 删除、失败透传；`test/client/sessions-archive-api.test.ts` 覆盖活跃删除请求体；`test/client/session-file-actions.test.ts` 与 `test/structure/session-live-actions.test.ts` 覆盖可用性与活跃行删除接线。
- **未验证**：本仓库内只以假 `workspaceRegistry` 验证委托边界；真实宿主下的整树删除与 `workspace/session-deleted` 后自动清理需在隔离宿主冒烟中确认（结果见 `docs/upstream/0.4.1-alpha.2.md`）。

## 活跃会话移入回收站（2026-01-02）

- **范围**：活跃行（父行）新增「移入回收站」两步确认按钮；`POST /api/desk-one/sessions/trash` 不再要求已归档或游离，任意仍有 header 的会话都可移入回收站。子会话（`origin: subagent` 且父仍存在）作为根请求时以 409 `BAD_BODY` 拒绝；孤儿/游离根沿用原规则。回收站 sidecar 磁盘格式与还原流程不变；还原仍把条目加回归档集（之后可取消归档回工作区）。
- **活动门**：先用公开 `ctx.waterfall('workspace/session-activity', { sessionId }, …)` 读取官方活动族（回合 / 子智能体 / 后台任务 / 定时任务）。有活动且请求未带 `stopActivity: true` 时返回 409 `SESSION_ACTIVE` 与 `details: { sessionId, activity }`，客户端弹出「停止并移入回收站？」官方 `Modal`，按种类列出将被停止的工作；取消不发送第二次请求。
- **停止与释放**：确认 `stopActivity: true`，或活动为空但 root / 子孙仍有 live 会话或 Agent 时，按 header 树计算 root + 全部 `origin` 为 `subagent` / `side` 的后代（含 live 会话 header），调用公开 `ctx.parallel('workspace/session-stop', { sessionIds })`。session-controller 释放其持有的 Agent（关闭写句柄），各 provider 取消回合、释放托管子代理、杀后台任务、删除该会话的活动定时任务；监听器失败只记 warn。随后刷新 header 缓存，再用 `ensureSessionNotLive` 与 `listSubagentTargets` 校验 root 与全部子会话均已非 live（否则 409 `SESSION_LIVE`，不搬任何文件），通过后按原文件级流程移动。
- **冷会话路径**：无活动且无 live 的冷会话不经 stop，直接按原文件级流程移动。
- **归档集公开路径**：移入回收站对归档 id 逐个调用公开 `unarchiveSession`（触发官方 `workspace/session-unarchiving`）；还原调用公开 `archiveSession`（触发 `workspace/session-archived`；若官方活动门拒绝则记告警，文件保持已还原但会话留在未归档状态）；父子归档对齐 / 幽灵 id 清理同样用公开 `archiveSession` / `unarchiveSession`；回收站条目彻底删除派发公开 `workspace/session-deleted`，由官方缓存与各所有者清理。
- **副作用与边界**：停止语义与官方「停止并归档」一致——被停止的工作不会自动继续，活动定时任务会被官方 provider 删除。活动为空且 live 的空闲会话在两步确认后直接停止释放并搬运，不再弹出活动清单弹窗。停止后到搬文件之间存在与既有文件级回收站相同的窗口（无官方删除的写锁预留）；跨进程占用仍由 `SESSION_LIVE` 检查兜底，未做写预留。
- **UI / i18n**：活跃行新增「移入回收站」与「彻底删除」；归档 / 游离 / 活跃三处移入回收站只在文件级后端不支持时禁用，归档可用性不变；彻底删除在活跃 / 归档 / 游离行都走官方 `deleteSession`（活跃 / live 由官方停止释放并清理）。`ArchiveStopDialog` 增加 `mode: 'archive' | 'trash'`，新增 `sessions.trashStop.*` 中英双语文案，移除已无用的 `sessions.archive.liveFileHint`。
- **测试**：`test/host/sessions/trash-stop.test.ts` 覆盖后代集合 / 活动错误 / live 检查 / waterfall 调用 / stop 派发告警；`test/host/sessions/route.test.ts` 覆盖活跃冷会话、活跃 live 会话（含子会话）、活动门与 `stopActivity:true` 重试、子会话根拒绝；`test/client/sessions-archive-api.test.ts`、`test/client/session-file-actions.test.ts` 与 `test/structure/session-live-actions.test.ts` 覆盖请求体、错误映射、可用性与弹窗接线。
- **未验证**：真实宿主的活跃运行中回合 / 子智能体 / 后台任务 / 定时任务停止确认路径未逐一制造；隔离宿主冒烟验证 idle live 活跃会话的 stop 释放 + 移入回收站与活跃 live 会话彻底删除（结果见 `docs/upstream/0.4.1-alpha.2.md`）。

## 验收（Phase 1 保留）

- `会话` 标签出现，活跃会话按工作区分组、running 优先；
- 归档会话显示父子缩进树，只读；
- 归档 / 不可用会话不可点击打开；
- 宿主缺会话服务时降级提示，不抛错；
- `verify` 全绿，catalog 纯函数有单测。

## 官方活动门与确认停止（2026-12-24）

- 普通归档与取消归档的公开路径保持原样；活跃会话被 `WorkspaceActiveSessionError` 拒绝后，Host 返回 409 `SESSION_ACTIVE` 与 `details: { sessionId, activity }`，客户端 `HttpError` 透传 `details`，`archiveApi` 和官方 `uiWorkspace.archiveSession` 两条入口统一转成 `SessionArchiveActiveError`。
- Sessions 页收到该错误时弹出官方 `Modal`，按种类列出回合 / 子智能体 / 后台任务 / 定时任务条目，未知种类保留原始 kind；取消、Esc、遮罩只关闭弹窗，不发送第二次请求。确认按钮只调用 `archive(id, { stopActivity: true })`，Host 仅在布尔值明确为 `true` 时把它传给官方 `archiveSession`；成功后隐藏行并刷新归档区，失败保留弹窗并显示错误。
- 详细契约、限制和未验证边界见 `21-public-api-integration.md`。
