# 17 · 任务会话自动关联（稳定化）

> 状态：已实现（2026-12-21）。来源：owner 反馈「任务板挂会话总不是很稳定」，要求「需要更稳定」。

## 背景

任务捕获 / 补挂的主路径依赖模型按 prompt 在 `desk_task_add` / `desk_task_update` 上显式传 `link_current_session: true`。模型偶尔漏传参数，任务建了但当前会话没挂上；「每会话只问一次」也不存在宿主侧状态。原「引用旧会话 + 唯一候选」的自动补挂只在正式会话引用时生效。

## 决策

- **宿主确定性保证**：工具调用带 `exec.agent` 上下文（来自一个会话）时，`desk_task_add` 与 `desk_task_update` 默认把当前会话（`exec.agent.id`）加入 `sessionIds`；不再依赖模型是否记得传 `link_current_session: true`。
- `link_current_session` 保留为覆盖开关：不传 / `true` → 关联（`true` 且无 `exec.agent` 仍明确报错）；`false` → 本次不自动挂，也不改 `sessionIds`。无 `exec.agent` 且没传时，`desk_task_add` 建卡不关联、`desk_task_update` 不改 `sessionIds`（原行为）。
- 显式解绑当前会话（`unlink_current_session: true`，或 `unlink_session_ids` 包含当前会话）优先，不会被自动挂回；`link_current_session: true` + `unlink_current_session: true` 仍报错；`link_current_session: true` + `unlink_session_ids` 含当前会话仍报错。
- 自动挂时若卡片已有 `MAX_TASK_SESSIONS`（10）个会话：跳过自动挂，其余更新照常成功，summary 提示「未关联本会话（已达 10 个会话上限）」；显式 `link_current_session: true` 仍按原规则报错、不落库。
- `desk_task_list`、`desk_task_complete`、`desk_task_archive`、`desk_task_delete` 的会话行为不变。
- 原有「引用旧会话 + 唯一候选」宿主自动补挂保留（见 12）。

## 行为

- 会话中调用 `desk_task_add`（不传 `link_current_session`）→ 新任务 `sessionIds` 含当前会话 id。
- 会话中调用 `desk_task_update`（不传 `link_current_session`）→ 当前会话追加进 `sessionIds`（已存在不重复）。
- 会话中 `desk_task_update` 显式解绑当前会话 → 结果不含当前会话，不会被重新挂回。
- `link_current_session: false` → 不自动挂；其它更新字段正常生效。
- 没有 `exec.agent` 上下文：默认不自动挂；显式 `link_current_session: true` 仍报「没有会话上下文」。
- 自动挂达到 10 个会话 → 跳过并提示；不因为自动挂被跳过而让标题 / 状态等更新失败。

## 边界

- 任务卡 UI 的 × 解绑仍可用，但只是当下改掉 `sessionIds`；同一会话之后若再次通过任务工具更新该任务，会被自动挂回。模型可传 `link_current_session: false` 跳过这一次自动挂。
- 自动关联合并在原有 `desk_task_update` 的 patch 里，仍然带 `expected_revision` 乐观锁。

## 涉及文件

- `src/host/tasks/tools.ts`
- `src/host/prompt.ts` / `src/host/skill.ts`（说明宿主自动关联，不再要求模型必须传 `link_current_session=true`）
- `docs/spec/10-task-capture.md` / `docs/spec/11-task-session-link.md` / `docs/spec/12-auto-task-capture-prompt.md`
- `test/host/tasks/tools.test.ts` / `test/host/prompt.test.ts`

## 验收

1. 会话中 `desk_task_add` 不传 `link_current_session`，`sessionIds` 仍包含当前会话。
2. 会话中 `desk_task_update` 不传 `link_current_session`，当前会话被补挂且不重复。
3. 显式解绑当前会话（两种解绑方式）后不会自动挂回。
4. `link_current_session: false` 跳过；无 `exec.agent` 的默认调用不关联、不报错。
5. 自动挂达到上限时更新照常成功并提示；显式 `link_current_session: true` 达到上限仍报错。
6. 插件 verify 通过。

## 非目标

- 不在没有调用任务工具、也没有任何会话引用的会话里凭正文语义猜测任务。
- 不自动创建任务卡。
- 不改变 `desk_task_list` / `complete` / `archive` / `delete` 的语义。
- 不开放任意 session id 的补挂。
