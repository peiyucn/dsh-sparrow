# Desk One token 用量排查（2026-12-27）

## 结论

本地工作区会话累计到上亿 token 的现象，主因不是 Desk One 额外调用模型，也不是它造成十几万到几十万 token 的单次请求膨胀。它来自 DSH 的「整会话累计 Token 用量」口径：每次模型请求的上下文（含缓存命中的 `cacheReadTokens`）都累加到会话总量；长会话在几十万 token 上下文上运行上千次请求，自然累计到上亿。Desk One 的固定上下文开销真实存在，但在已归档的大会话里估算只占约 **0.8%–1.0%**。

本次未修改 Desk One 的运行时代码，仅更正了 `plugins/dsh-desk-one/docs/spec/12-auto-task-capture-prompt.md` 中错误的 prompt token 成本估算。

## 证据

排查读取 `~/.dsh/sessions` 与 `~/.dsh/.sessions-trash` 的 `session.v4.jsonl.zstd`，并用 `~/.dsh/storages/workspace.json` 的 `archivedSessionIds` 区分归档状态；只做聚合，未导出会话正文或凭据。以下为排查时快照：

| 范围 | 会话数 | 模型请求数 | 累计 `totalTokens` | `cacheReadTokens` | Desk One 估算固定开销 | 占比 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 当前工作区（活跃 + 已归档） | 12 | 8470 | 3,151,561,672 | 3,119,164,736 | 30,722,092 | 0.975% |
| 当前工作区已归档 | 10 | 7336 | 2,911,981,540 | 2,885,871,040 | 26,412,163 | 0.907% |
| 当前工作区活跃 | 2 | 1134 | 239,580,132 | 233,293,696 | 4,309,929 | 1.799% |
| 当前工作区回收站旧会话（另计） | 9 | 3378 | 1,212,759,958 | 1,197,667,332 | 未合计 | — |

- 最大已归档会话：1706 次模型请求，累计 `totalTokens = 742,802,493`；其中 `cacheReadTokens = 738,840,448`（99.47%），未缓存输入 3,043,386、输出 918,659。Desk One 工具在整段会话只被调用 **1 次**；按实际 `request/header` 与 system prompt 事件估算的固定开销合计约 5.97M tokens，占该会话总量 **0.804%**。
- 减少一半 Desk One 固定开销甚至完全去掉该会话里的 Desk One，总量仍然是 7 亿量级；它解释不了用户观察到的“很快飙升到上百兆”。
- Desk One 源码没有后台模型调用：Host 只在 `apply` 注册存储 / 路由 / 20 个 `desk_*` 工具 / skill / 静态 system prompt section；模型启动只来自用户在面板里主动触发 `startWithPrompt` / `startSession`（`src/client/coauthor.ts`、`src/client/note-quote.ts` 与 `src/client/app/DeskOnePage.tsx`）。

## DSH 统计口径

- `packages/llm/token-meter/src/usage-projection.ts:112-147` 将每次 `assistant/message` 的 usage 分桶累加到整会话投影。
- `packages/client/ui-chat/src/client/chat/StatsPills.tsx:219-233` 的整会话 `UsagePill` 显示 `billedInputTokens(usage) + usage.outputTokens`，其中 `billedInputTokens` 包含缓存读取；详情里可分别看到未缓存输入、`cacheReadTokens`、`cacheWriteTokens` 与输出。
- 因此 UI 的累计 Token 是“模型每次请求处理过的 prompt 侧 token 总和（含缓存命中）”，不是累计新增上下文，也不是直接的账单金额口径。

## Desk One 固定开销的口径

- 按 `@deepseek-ai/dsh-token-meter` 的固定密度估算（`CHARS_PER_TOKEN = 4`）：当前首请求 20 个 `desk_*` 工具定义序列化 13,189 字符，约 3,302 tokens；`desk_one:task-capture` 静态 system prompt section 3,125 字符，约 782 tokens；合计约 **4,084 tokens/请求**。
- 该开销不因会话变长而增长；它确实会在每次请求重复发送，并随请求数线性累积，但在长会话的 40–80 万 token 上下文与上千请求面前只占约 0.8%–2.7%。这是后续可单独评估的优化项，不是本次“上亿 token”现象的主因。

## 建议 / 后续

- 判断真实消耗看 `Token 用量` 详情里的未缓存输入、输出与缓存命中比例；整会话累计数字适合看总处理量，不宜等同于新增开销。
- 真正降低上亿累计量应从减少超长会话的请求次数与上下文体积入手（例如在合适节点压缩、拆分任务或新开会话）；仅优化 Desk One 无法解决数量级问题。
- 若后续要降低 Desk One 固定开销，可在不影响本次适配的前提下另立任务评估 20 个工具 schema 的按需暴露或合并，但需 owner 确认默认行为是否变化。
