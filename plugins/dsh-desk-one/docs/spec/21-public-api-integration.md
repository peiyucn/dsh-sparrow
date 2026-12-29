# 21 · 官方公开 API 接入：多目录工作区、确认停止归档与后台任务摘要

> 状态（2026-12-24）：**已实现并通过插件 `verify`（源码 / 测试类型检查、构建、client bundle、单测、`npm pack --dry-run`）与最终全量 `pnpm run verify`（Desk One 802 项）。已在使用已安装 `dsh 0.4.0-alpha.1` 的隔离真实宿主 + 无头 Edge 中验收多目录笔记库、确认停止后归档及 Jobs 实时 / 终态摘要；根依赖与 frozen lockfile 安装成功。三项能力只调用 DSH `0.4.0-alpha.1` 公开 API，未新增私有 seam。**
> 跟版补记（2026-12-29）：随 DSH `0.4.1-alpha.1` 对齐依赖与版本门，并为 `createFromPicker` 补上安装目录拒绝时的确认重试；记录见 [`docs/upstream/0.4.1-alpha.1.md`](../../../../docs/upstream/0.4.1-alpha.1.md)。

## 依赖与边界

- 插件 manifest 的 `devDependencies` 增加 `@deepseek-ai/dsh-api-job-controller`、`@deepseek-ai/dsh-api-workspace-controller`、`@deepseek-ai/dsh-client-ui-workspace` 与 `@deepseek-ai/dsh-jobs`（均 `0.4.0-alpha.1`），沿用现有可选客户端集成只进 `devDependencies` 的约定，不增加 peer / 硬 `inject`。`dsh-api-job-controller/client` 转发的 `JobView` 声明引用 `@deepseek-ai/dsh-jobs/view`；发布包不携带对方的开发依赖，缺这个直接类型依赖时类型检查会把 `JobView` 当成未解析的 `any`，因此需要单独声明。
- client 仍通过既有可选注入上下文拿 `workspaces`、`uiWorkspace`、`jobs`；能力缺失时按原降级路径处理。本地验证使用的 `node_modules` 符号链接是未跟踪产物，不写进 manifest。

## 1. 多目录工作区

- **客户端视图**：`src/client/notebook/workspaces.ts` 的 `workspaceViewsFrom` 用官方 `WorkspaceView.defaultEnvironmentId` 与 `EnvironmentView.environmentId` 关联，收集默认环境的全部 `dir` 资源；环境快照尚未到达或没有可用目录时回退到 `workspace.path`（官方主目录投影）。
- **匹配**：`findWorkspaceRootForPath` 在所有工作区的全部根之间做最长前缀匹配，返回 `{ workspace, rootPath }`；Windows 驱动器 / UNC 路径大小写折叠并统一斜杠，根 `/` 可匹配所有 POSIX 绝对路径。`findWorkspaceForPath` 保留为兼容包装。
- **访问**：`createWorkspaceAccess` 同时订阅 `list` 与 `environments`，快照变化立即刷新；`createFromPicker` 用官方 `workspaces.create({ path })`，遇到 `workspace/installation-directory` 拒绝时先询问用户，确认后带 `acceptInstallationDirectory: true` 重试（DSH `0.4.1-alpha.1` 起的安装目录保护）；新增 `editWorkspace(workspaceId)` 调用 `UiWorkspace.editProject(workspaceId)`，导航未提供该入口时返回 `false` 并提示不可用。
- **笔记页**：`useNotebookLibrary` 订阅工作区变化，记录包含笔记库根的 `workspaceRootPath`；工作区菜单显示「编辑工作区…」。从笔记列表打开批注时，绝对路径由笔记库根 + 文件相对路径拼接，批注 path 相对实际命中根，`absolutePath` 直接交给 `review.open`。若目录被移出工作区，笔记库仍保留原路径配置，只失去工作区匹配，不自动改写配置。
- **Host 打开**：`workspaceRootsOf(registry, id)` 读取 `registry.environments.get(defaultEnvironmentId).resources` 的目录；旧注册表没有 `get` 或没有目录资源时回退 `mainDirectory`。`resolveWorkspaceRoot(registry, id, requestedRoot?)` 未传或空白时保持 `workspaceRootOf` 的主目录语义；传入时必须等于该工作区某个资源根（斜杠 / Windows 大小写归一），否则 `DeskError('BAD_BODY', '所选目录不属于该工作区')`。`/notebook/open` 路由的 `NotebookOpenRequest.rootPath` 为可选字符串，非字符串拒绝为 `BAD_BODY`。
- **修订 tab**：`FileEditTab` 三处工作区匹配改用 `findWorkspaceRootForPath`，以命中的 `rootPath` 和相对该根的路径调用 `notebook.open`；`review-bridge` 的无 `absolutePath` 回退也按双快照取主根拼路径。

## 2. 归档时确认停止活动

- **Host**：`WorkspaceRegistry.archiveSession(sessionId)` 无选项调用保持原样；只有请求体 `stopActivity === true` 才转成官方 `{ stopActivity: true }`，`false`、字符串等其它值不绕活动门。官方 `WorkspaceActiveSessionError` 映射为 409 `SESSION_ACTIVE`，`details` 为 `{ sessionId, activity }`；活动由共享纯函数 `parseArchiveActivity` 清洗，只保留非空 `kind` 与条目的字符串 `id` / 可选 `label`，未知 kind 保留。`SessionsError.details` 经 `sendError` 原样输出；官方说明：停止请求发生在归档写之后，恢复会话不会自动继续已停止工作。
- **客户端传输**：`ApiErrorPayload.error.details` 与 `HttpError.details` 透传结构化详情；`sessionsArchiveApi.archive(sessionId, options?)` 仅对 `stopActivity: true` 写入请求体。官方 `workspace/session-active`（`rpcError.code` + `rpcError.details.activity`）与 HTTP `SESSION_ACTIVE`（`code` + `details`）都由 `activeArchiveErrorOf` 转成 `SessionArchiveActiveError`，保留 `sessionId` 与 `activity`；其它错误按原路径处理。`SessionLinkApi.archive`、归档 API、安装层 `archiveKeepingPanel` 均转发同一选项，两条归档路径行为一致。
- **界面**：`SessionsView` 的普通归档捕获 `SessionArchiveActiveError` 后打开官方 `Modal`（`ArchiveStopDialog`），说明会话标题与后果，按 kind 列出将停止的工作（`archiveActivityLines`：`turn`、`subagent`、`job`、`schedule` 有本地化分组文案，未知 kind 显示原始类型与条目）。仅「停止并归档」调用 `archive(id, { stopActivity: true })`；取消 / Esc / 遮罩仅关闭。等待中禁用按钮与关闭，失败会保留确认框并显示错误；成功后把行加入隐藏集合并递增归档区刷新令牌，与普通归档共用收尾。
- **限制**：没有自动确认、批量停止或对所有活跃会话一键停止；Host 返回的未知活动种类用通用文案，不猜测具体生产者语义。`stopActivity` 归档不会释放已加载会话；归档区中仍为 `live` 的行会禁用移入回收站 / 彻底删除并给出 tooltip，需重启 dsh 释放后再做文件级操作。

## 3. 官方后台任务摘要

- `src/client/sessions/jobs.ts` 的 `JobRowInfo` 直接取官方 `JobView` 字段（`id/kind/label/description/status/progress/detail/owner/startedAt/finishedAt/exitCode` 的 `Pick`），`JobsServiceLike` 使用官方 `IJobs` 的 `state` / `watchRows`；`toRow` 显式复制这些字段，不复制 `attached`、`output` 等。官方 job-controller 的 rows 流按契约过滤掉 `attached` 任务，因此本摘要只覆盖官方可见的后台任务，不能展示或区分仍在前台等待的任务。
- **展示**：`SessionActivityPopover` 用 `jobDisplayName`（非空 description → 非空 label → id）作名称；kind 显示为小徽标；进度与终态 detail 可见；状态文案后追加 `jobElapsedMs` + 现有 `formatDuration`：`running/stopping` 用 `now - startedAt`，有 `finishedAt` 时优先用结束时间，非法 / 不一致时间不显示耗时；有 `exitCode` 时显示退出码。未知 job 状态仍回退原始状态文本。整行 `title` 保留说明、原 label（名称不同时）与 detail，便于查看完整内容。运行中耗时按本次渲染时刻计算（随任务快照更新重新渲染），没有独立的秒级定时刷新。
- **能力取舍**：只做只读摘要与点击打开所属会话，不采用 `IJobs.observe`（实时输出订阅、引用计数清理与展示范围与官方任务面板重叠），也不采用 `IJobs.kill`（变更操作需要权限 / 确认设计）；没有终止、detach / 前台切换或输出查看器。官方 `dsh-client-ui-jobs` 未公开可复用的内部展示组件，因此只复用其公开类型 / 服务，不导入内部模块。

## 4. 会话智能体预设（2026-12-29）

- **背景**：DSH `0.4.1-alpha.1` 会话模式简化为 Agent / Chat；Chat 预设只放行 `web_search` / `web_fetch`，不含 `desk_*` 工具与文件编辑工具（官方 `web-app/presets/chat.patch.yml`）。Desk One 的预填提示词依赖 `desk_*`，批注流程依赖文件编辑，不能静默落到 Chat 预设。
- **行为**：`coauthor.start` 的「和我说」提示、批注页 / 显式新会话的新建批注会话，以及 `openFilesBrowser` 打开工作区文件的新会话，创建时显式传 `agentPreset: 'ptc'`（`src/constants.ts` 的 `DESK_AGENT_PRESET`）；使用官方 `StartSessionOptions.agentPreset` 与 `UiWorkspace.openWorkspace(workspaceId, beforeOpen, { agentPreset })` 公开参数。笔记页列表点文件走 `review.open(..., { mode: 'reuse' })`，按既有语义复用已有批注会话或新建，不占用当前会话；新建时同样带 `ptc`。`note-quote` 只是引用当前对话 / 新建会话，不依赖工具，继续不传预设、尊重用户默认。
- **复用边界**：复用已有批注会话只切过去，不改其预设；带预设新建时，官方 `startSession` 只复用列出相同预设的空白会话，不匹配时另建。`ptc` 是官方默认智能体预设 ID，后续若官方改名需同步调整 `DESK_AGENT_PRESET`。

## 验证记录与未验证边界

- 单测覆盖：工作区双快照关联、多根 / 跨工作区最长匹配、Windows 大小写、官方编辑 / 创建入口调用；Host `workspaceRootsOf` / `resolveWorkspaceRoot`、旧注册表回退、`/notebook/open` 可选根成功与非法根 / 非字符串拒绝；Host 归档普通门、非布尔绕过拒绝、仅 `true` 停止并归档、`details` 保留；客户端 HTTP details、归档 API 选项与结构化错误、官方 bridge 的 RPC 错误解析与选项转发、活动解析清洗与中英展示格式化；jobs 官方形状映射、不复制 attached / output、快照订阅与 detach、名称与耗时纯函数；`coauthor` 与 `review-bridge` 新建会话 / 打开工作区文件时携带 `agentPreset: 'ptc'`，`note-quote` 不传预设。
- 插件 `verify` 已通过源码 typecheck、build（含 esbuild client bundle 注册 id 校验）、测试 typecheck、全部 `node:test` 与 `npm pack --dry-run`；合集最终全量 `pnpm run verify` 通过。
- **真实宿主验收（2026-12-24）**：在已安装 `dsh 0.4.0-alpha.1` 的隔离宿主 + 无头 Edge 中，真实主 / 副目录工作区打开笔记列表、官方预览与批注；从副目录笔记列表打开文件并保存批注后，列表计数与统一 `noteFile` 身份一致（见 `07-notebook.md`）。普通归档 / 取消归档走真实界面；带活动任务时，官方 `workspace/archiveSession` 先拒绝，弹窗列出 `后台任务（1）`；取消后 registry 无归档且 Job 仍 running；确认后带 `stopActivity: true` 的官方 RPC 返回 200，`archivedSessionIds` 含该会话，Job 为 `settled/killed` 且有 `finishedAt`，摘要显示“已停止”、耗时与 detail。未使用网络响应桩。
- **测试夹具边界**：活动任务由隔离宿主的临时测试 overlay 仅调用公开 `ctx.agents.get` / `ctx.jobs.start` 注册为归属该会话的真实 bash Job；任务板、官方归档准入 / 停止、Jobs 流与摘要 UI 均为真实产品代码。它不是真实模型 turn；临时 overlay、证据与隔离 profile 均未进入仓库，也未修改真实 profile。
- **未验证**：未点击官方 `editProject` 对话框，未验证真实 turn / subagent / schedule 的停止 provider、失败重试或恢复后不续跑，也未检查窄屏 / Windows 布局。旧版产生的重复 `noteFile` / 孤儿草稿不会自动迁移；本轮修复只防止今后新打开产生重复身份。
