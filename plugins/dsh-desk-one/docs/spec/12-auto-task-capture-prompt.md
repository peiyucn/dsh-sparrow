# 12 · 会话识别任务：常驻 system prompt + 已有任务补挂

> 状态：**已实现（2026-11-19）；2026-11-22 放宽触发语义；2026-12-17 增加引用会话自动补挂；2026-12-24 补任务状态维护要求与自动刷新，见 `22-task-status-sync.md`。**
> 前置：`10-task-capture.md`（Phase 1：skill + 工具）、PR #9（`desk_task_update` 可给已有任务补挂当前会话）。

## 背景与问题

Phase 1 只有 desk-one skill + 工具，触发依赖模型是否加载 skill，不能保证「新会话第一次输入像任务时一定问一次」。Phase 2 原计划加常驻 system prompt，现按 owner 讨论结果落地：

- **常驻短 system prompt** 负责稳定触发；
- **先问后建**，不静默写任务；
- **先查本会话是否已挂任务**，避免重复；
- **已有任务但没挂会话**时，先问是否补挂到已有任务，不新建重复卡。

## 决策（owner 已确认）

| # | 决策 | 取值 |
| :-- | :--- | :--- |
| 1 | 触发层 | 常驻 system prompt section（不是 dynamic context，也不是仅 skill） |
| 2 | 触发后动作 | 先问后建 / 先问后补挂；**引用会话已关联任务时例外**：自动把当前会话补挂到唯一匹配的任务（见下） |
| 3 | 去重 | `desk_task_list` 增加「当前会话已关联」过滤 |
| 4 | 已有未挂任务 | 先问是否把本会话补挂到已有任务；同意后用 PR #9 的 `desk_task_update` + `link_current_session`，不新建卡 |
| 5 | 版本 | 并入 `0.2.2-rc.5`；发布继续暂缓到 spec / 证据齐全，且 owner 当次确认 |
| 6 | 上限 | 沿用 `MAX_TASK_SESSIONS`（当前 10）；不改成 5 |
| 7 | 触发语义 | 任务性质 = 要求产出 / 修改 / 验证 / 协调 / 接手一个有落地结果的工作；代码 / 文件 / 配置 / 数据 / 文档 / 交付物 / 多步跟进都算 |
| 8 | 触发时点 | 第一条实质性请求；第一句只是上下文时顺延；会话后来明显多步且尚未捕获时可补问一次；每会话最多问一次 |
| 9 | 删除 | 新增 `desk_task_delete`，仅用户明确要求删除时用；带 revision；只删卡片，不删会话 / 分组 |
| 10 | 建卡 / 补挂的泳道 | 按实际进度：已经开始做用 `doing`，尚未开始才用 `todo`；用户同意补挂已有 `todo` 任务且工作已开始时同次带 `status: 'doing'`；不因会话 running / idle 自动改状态 |
| 11 | 稳定化 | 会话里调用 `desk_task_add` / `desk_task_update` 时宿主默认自动关联当前会话，不再依赖模型记得传 `link_current_session: true`；详见 `17-stable-task-session-link.md` |

## 触发规则

- 只看**面向用户的主会话的第一条实质性请求**；第一句只是打招呼 / 上下文时顺延。
- 每个会话最多问一次；会话后来明显进入多步工作且尚未捕获时，允许补问一次。
- 不在 subagent 会话触发。
- 任务性质：要求产出 / 修改 / 验证 / 协调 / 接手一个有落地结果的工作；代码 / 文件 / 配置 / 数据 / 文档修改、交付物、验收、多步跟进都算。
- 不因出现「任务」二字就触发；纯问答、解释、只读且没有后续的请求、Desk One 用法提问不触发。
- 本会话已挂任务 → 不再问。
- 用户拒绝后本会话不再问。
- 用户明确要求建任务 / 补挂 / 删卡时，直接执行，不再问一遍。

## Prompt section

- 注册名：`desk-one:task-capture`（唯一；重复注册会失败）。
- 排序：`order: 9500`（外部贡献可用任意有限 order；位于 deliverable refs `9000` 之后、structured output `9900` 之前，不占用官方命名槽位）。
- 形态：静态文本，每个请求重复；不随会话变化，KV cache 稳定。
- 语言：模型侧英文（与官方 system prompt 一致；用户输入中文不影响触发）。
- 文本草案：

```text
Desk One task capture (active, once per session):
A user request has task nature when it asks you to produce, change, verify, coordinate, or take over work with a concrete outcome beyond an explanation. This includes file, code, config, data or document changes; a deliverable or acceptance step; and multi-step work that will need follow-up.

On the first substantive user request that has task nature, ask once before writing. If the first message is only context, evaluate the first substantive request. If the session becomes clearly multi-step later and no capture has been asked, ask once then.

Before asking:
- Do not trigger for pure Q&A, explanations or read-only lookups with no follow-up; do not trigger for subagent sessions or when this session is already linked to a task.
- Call desk_task_list with linked_to_current_session=true. If it returns a task, this session is already linked: do not ask again; follow task status upkeep below.
- If this conversation already created a matching task that is not linked, or the user names an existing task, ask whether to link this session to that task. On consent call desk_task_update with the task's current revision; do not create a duplicate.
- When the user references another session that is linked to exactly one existing task and this session has no task yet, Desk One links this session to that task automatically; do not create a duplicate for that task.
- If several existing tasks could match, ask the user which one; never guess.
- If no existing task matches, ask whether to create one. On consent call desk_task_add with a title taken from the user's own wording, and a one-sentence body. Choose status by actual progress: "doing" when the work has already started, "todo" only when it has not started.
- When the user consents to link this session to an existing task that is still "todo" and the work has already started, pass status "doing" in the same desk_task_update call.
- Desk One links tasks you create or update from this conversation to this session automatically; you do not need to pass link_current_session. Pass link_current_session=false only to opt out.
Never create a task or change a link without the user's explicit consent. If the user declines, do not ask again in this session.

Task status upkeep:
- Keeping a linked task accurate does not need new consent. Set it to "doing" when work actually starts or resumes. Keep it "doing" while work remains or is blocked, and set it to "done" only when the requested outcome is delivered and its required verification has passed.
- If a linked task already marked "done" later needs follow-up or a new problem appears, reopen that same task by setting its status back to "doing" (restore it first if archived); do not leave it "done" or create a duplicate.
- Before your final response, call desk_task_list with linked_to_current_session=true and check the linked task's status, title, and description against what you actually delivered. If they are stale, update the task with its current revision using desk_task_update or desk_task_complete. Leave an accurate linked task unchanged.
```

`Task status upkeep` 是 2026-12-24 对 owner 重复反馈的处理：只捕获不问状态会留下长期 `doing`；现要求模型按实际进展更新，并在最终答复前核对。提示本身不自动推断状态，仍需由模型基于实际结果调用工具；UI 自动刷新见 `22-task-status-sync.md`。

## 工具改动

### `desk_task_list`：当前会话过滤

新增可选参数 `linked_to_current_session: boolean`：

- `true`：只返回 `sessionIds` 包含当前会话 id 的任务；当前会话 id 从 `exec.agent.id` 解析。
- 没有 `exec.agent` 上下文时明确报错，不返回空列表假装「没挂」。
- 与 `status` / `query` / `group_id` / `include_archived` 按 AND 组合。
- 不传时行为不变。

### 已有任务补挂

复用 PR #9 的 `desk_task_update` + `link_current_session: true`；不新增工具、不开放任意 `session_id` 补挂；解绑见 15。

### 删除

新增 `desk_task_delete(id, expected_revision)`：仅用户明确要求删除时使用；只删任务卡，不删关联会话 / 分组。UI 的二次确认删除保持不变。

### 引用会话自动补挂（2026-12-17 追加）

换会话继续原来的工作时，用户常会 `@` 引用上一个会话（DSH 的 session-reference）。Host 半在 `agent/pre-step`（`prepend: true`，`await next()` 后）检查本轮消息中的 `session-reference.references[].sessionId`，以及原始用户消息中 canonical `dsh-session:` mention 的解码结果；随后调用 `linkTasksFromReferences`：

- 若当前会话已关联任何任务（`sessionIds` 含当前 agent id），不做任何改动；不创建新任务。
- 候选 = 未归档、且 `sessionIds` 与任一被引用会话相交的任务。仅当候选**恰好一个**时，用 `store.updateTask(task.id, task.revision, { sessionIds: [...task.sessionIds, currentSessionId] })` 自动补挂当前会话（带乐观并发 revision，保留原有顺序）；零个或多个候选都不猜、不写。
- subagent 会话（`agent.session.header.origin === 'subagent'`）不自动补挂；写入失败只记日志，不阻塞模型步骤。
- 这是对「不静默改关联」的显式例外：owner 要求「换会话继续原工作、甚至 @ 了之前的会话」时自动挂任务板。来源仅限正式会话引用，不扫描正文语义、不跨会话自动搜索；用户仍可在任务卡 UI 解绑。

## 数据与边界

- 不新增存储字段；复用任务 `sessionIds`。
- 不因会话 running / idle 自动改任务状态；建卡 / 补挂时按实际进度选择 `doing` / `todo`，之后由模型按实际进展手动维护（见 `22-task-status-sync.md`）。不自动改截止日期、分组、颜色。
- 不按正文语义跨会话自动搜索 / 猜测任务；只按本轮消息的正式会话引用与已有关联自动补挂唯一候选。
- 不静默创建任务；宿主只在「引用会话唯一候选自动补挂」与「会话中调用 `desk_task_add` / `desk_task_update` 自动关联当前会话」两种确定性场景改关联（后者见 17）；读 `desk_task_list` 可以发生在询问之前。
- 与 `10-task-capture.md` 的触发语义保持一致；本次放宽只改触发边界，不改变先问后建。
- system prompt 服务是可选的：宿主没有 `systemPrompt` 服务时退化为 skill-only，不影响插件启动。
- 需要为 desk-one 增加 `@deepseek-ai/dsh-system-prompt` 的 peer/devDependency（rc.4 版本线）。

## 涉及文件

- `plugins/dsh-desk-one/package.json`：`@deepseek-ai/dsh-system-prompt` peer/devDependency。
- `plugins/dsh-desk-one/src/host.ts` / `src/index.ts`：可选的 `ctx.inject(['systemPrompt'], ...)` 注册与清理。
- `plugins/dsh-desk-one/src/host/tasks/tools.ts`：`desk_task_list` 的 `linked_to_current_session`；复用 update 的 `link_current_session`（PR #9）。
- `plugins/dsh-desk-one/src/host/skill.ts`：补「已有任务未挂会话时先问补挂」的 agent 指南，与 prompt 不重复冲突。
- `plugins/dsh-desk-one/test/host/tasks/tools.test.ts`：过滤、缺上下文、组合查询、原行为不变。
- `plugins/dsh-desk-one/src/host/task-reference-link.ts` / `test/host/task-reference-link.test.ts`：引用提取、唯一候选判定、自动补挂、subagent 跳过。
- `plugins/dsh-desk-one/test/structure/...`：prompt section 注册与文本关键句的守卫。
- `plugins/dsh-desk-one/docs/spec/10-task-capture.md`：Phase 2 状态改为已决策并指向本文。
- `AGENTS.md`：只在实现后补一句 phase 2 已启用（如需要）。

## 验收

1. 新会话第一条实质性请求「帮我改一下这个页面」→ 只问一次；同意后按实际进度建卡（已经开始做用 `doing`，尚未开始用 `todo`），任务卡出现本会话 chip；无重复。
2. 同一会话后续轮次 → 不再主动问；只有会话后来明显多步且尚未捕获时允许补问一次。
3. 「解释一下这个报错」「任务板怎么用？」→ 不问。
4. 本会话已挂任务 → 不问。
5. 本会话里已建过任务但未挂会话 → 问「补挂到已有任务」；同意后用 `desk_task_update` 补挂，不新建卡。
6. 存在多个候选任务 → 问用户选哪个，不猜。
7. 用户拒绝 → 本会话不再问。
8. subagent 会话 → 不问。
9. `desk_task_list` 无 `exec.agent` 上下文且传 `linked_to_current_session` → 明确报错。
10. 不传 `linked_to_current_session` 时 `desk_task_list` 行为不变；不传 `link_current_session` 时 `desk_task_update` 行为不变。
11. 宿主没有 `systemPrompt` 服务时插件正常启动，skill 仍可用。
12. 全仓 `npm run verify` 通过；结构守卫覆盖 prompt section 的名称/排序/关键规则。

**不满足即不算完成：** 任何路径静默建卡；未经用户同意向无关任务写会话关联；对已挂会话重复问；对纯问答触发；缺 `exec.agent` 时假装查询成功。

## 非目标

- 静默自动建卡；任务工具调用与会话引用之外的自动挂会话。
- 自动补截止日期、状态、分组、颜色。
- 跨会话自动搜索并匹配已有任务。
- 任意 `session_id` 的补挂 / 解绑工具。
- 把任务上限从 10 改成 5（另开迁移任务）。
- UI 新入口；任务卡 chip 渲染沿用现有实现。

## 证据与发布

- 结构测试 + 工具单测；真实会话行为需要 owner 或 agent 在重启后的 DSH 中按验收 1–8 手工跑一遍，记录对话。
- 固定上下文成本（2026-12-27 按官方 token-meter 的固定密度口径实测更正）：这段 3,125 字符常驻 section 约 +782 tokens/请求，20 个 `desk_*` 工具定义（13,189 字符）约 +3,302 tokens/请求；合计约 +4,084 tokens/请求，且随每次模型请求重复携带。此前「< 200 tokens/请求」的估算错误，已更正；KV cache 不因该 section 每次变化而失效。
- 并入 rc5；`latest` + `next` 都发；发布前仍走 E17 owner 当次确认。
