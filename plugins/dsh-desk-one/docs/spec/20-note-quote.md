# 20 · 便签引用到对话

> 状态：已实现（2026-12-22）。在便签卡片上增加「引用到对话」，复用官方的 composer 引用节点（`conversation.input.insertQuote`）与 QuotePreview，不自己拼 Markdown blockquote；有当前会话就引用到当前会话，没有当前会话时先新建会话再引用。

## 决策

- **入口**：便签卡片顶栏在颜色点 / 删除按钮旁增加引用图标按钮（`IconQuoteOutlineRegular`，`aria-label` / tooltip 为「引用到对话」/ `Quote to chat`）；沿用便签卡片操作在 hover / `:focus-within` 时出现的规则。移动端 / 窄宽度不需要单独布局。
- **引用内容**：点击时读取便签 textarea 的**当前值**（而不是可能尚未回写的 `note.body`），去掉首尾空白；若 textarea 为空则使用当前可见的 note.title；仍为空返回 `empty` 失败提示。只引用便签正文，不附加标题、创建时间、便签 ID 或 UI 状态；不修改便签。
- **使用官方引用功能**：`src/client/note-quote.ts` 的 `createNoteQuoteBridge()` 通过官方公开面插入引用：
  - 从 `ctx.uiSession.adapter.current` 取得当前主视图绑定的 session id（即使当前主面板是 Desk One 也保持 mainView 绑定；不使用 `sidebarRight.mounted`，它在主面板不是 Conversation 时为 undefined）。
  - 有当前 session 时：从 `ctx.sessions.scope(sessionId)` 取回 Session scope，再取 `scope.get('conversation')`；调用 `conversation.input.for(scope).insertQuote(text)`。官方 insertQuote 会在当前对话 composer 里插入官方 Quote 节点，保留已有草稿 / 光标位置，发送时由官方格式化为 Markdown blockquote；本插件不拼接 `> `、不写自定义草稿格式。
  - 没有当前 session（key 为 undefined）时：先订阅 `uiSession.adapter.current` 的变化，再调用官方的 `uiWorkspace.startSession()`（不传 workspace id，由官方继承当前或最近的 Workspace，打开或复用 blank 对话）；等待 current key 变为新 session id（超时 `SESSION_CREATE_TIMEOUT_MS = 10_000`），再用该 session id 走同一套 `scope.get('conversation')` → `input.for(scope).insertQuote(text)`。不使用 `prompt` 生成普通文本草稿、不自行创建 session、不自动发送。
  - 插入成功后用 `ctx.uiWorkspace.openSession(sessionId)` 回到 / 确认该对话并 `input.focus()`；下一帧再补一次 `input.focus()`，让刚挂载或从全屏切回的 composer 取得焦点。若导航抛错不吞掉已成功进入 composer 的引用。等待新会话时 detach 或服务消失，迟到的 session 变化不会插入引用，返回 `unavailable`。
  - 桥接通过 `ctx.inject(['uiSession', 'sessions', 'uiWorkspace'], ...)` 可选注入（不放进顶层 `inject`），attach 返回清理函数；卸载 / 服务消失后 `quote()` 返回 `unavailable`，不残留闭包或等待订阅。
- **失败反馈**：`quote()` 是异步的，返回 `{ ok: true }` 或 `{ ok: false, reason: 'empty' | 'create-failed' | 'unavailable' }`。空便签提示先写内容；没有当前会话时调用新建，新建抛错或 10 秒内 current 未绑定新 session 返回 `create-failed` 并提示「新建对话失败，请稍后再试」；composer 拒绝插入（如正在提交）或服务缺失返回 `unavailable` 并提示「当前对话暂时不能接收引用」。失败显示在 Desk One 页已有的 `data.actionError` 行，保留便签内容；成功后不显示额外 Toast（已切回 / 落到对话并能看到引用）。不重试、不缓存待发送引用。
- **异步 UI 与去重**：`DeskPanelInjected.quoteNoteToConversation` 返回 `Promise<NoteQuoteResult>`；`DeskOnePage` 的 `quoteNote` 在等待期间用 pending ref 与 `quotingNote` state 防止重复创建会话 / 重复插入，并给便签引用按钮传 `quoteBusy` → `disabled` / `aria-busy`。Promise reject 也按 `unavailable` 提示；等待结束先清 pending，再恢复按钮。
- **不改变既有组件职责**：NotesWall / NoteCard 只多一个 `onQuote(note, text)` 回调与 `quoteBusy` 状态；DeskOnePage 的 `quoteNote` 调用注入的 `quoteNoteToConversation(text)` 并根据结果设置错误文案；`installDeskClient` 的 `DeskPanelInjected` 增加 `quoteNoteToConversation`。宿主路由、存储字段、agent 工具、`desk_note_*` 契约均不变；不新增依赖。

## 涉及文件

- `src/client/note-quote.ts`（新）：`createNoteQuoteBridge`、`NoteQuoteResult`、官方 uiSession / sessions / uiWorkspace 结构适配；无会话时的会话创建等待与超时清理。
- `src/client/index.ts`、`src/client/install.ts`：可选注入 `uiSession` / `sessions` / `uiWorkspace`，创建并接入 note quote bridge，向页面 API 暴露 `quoteNoteToConversation`。
- `src/client/app/DeskOnePage.tsx`：`quoteNote` 异步回调、pending / busy 状态、错误文案映射、向 `NotesWall` 传 `onQuote` 与 `quoteBusy`。
- `src/client/notes/NotesWall.tsx`、`components/NoteCard.tsx`：引用按钮、读取 textarea 当前值、`onQuote` 透传、等待时禁用。
- `src/client/i18n/notes.ts`：`note.quote` / `note.quoteEmpty` / `note.quoteCreateFailed` / `note.quoteUnavailable` 中英文案。
- `test/client/note-quote.test.ts`（新）、`test/structure/note-quote.test.ts`（新）。

## 验收

1. 便签卡片顶栏出现「引用到对话」图标按钮（hover / focus 时显示），有中英文 tooltip 和 aria-label；空便签点击提示先写内容。
2. 编辑便签正文后不先失焦，直接点引用按钮，引用的内容是 textarea 当前最新文字（不是旧的 `note.body`）。
3. 点击后当前对话 composer 通过官方 `insertQuote` 收到引用节点（不是手写 blockquote 或普通文本 prompt）；切回该对话，光标在 composer 中；不自动发送；原草稿 / 已存在的引用保留。
4. 当前主面板是 Desk One 时也能引用到之前选中的主视图对话；没有当前会话时通过官方 `startSession` 新建会话，等 current 绑定到新 session 后把引用插入新 composer，不填普通文本 prompt；创建超时 / 抛错提示新建失败，composer 拒绝时提示暂时不能接收引用的提示，并留在便签页；等待期间重复点击不会创建多个会话。
5. 不写本地存储、不改便签记录，不发起网络请求；服务缺失或插件卸载时桥接安全返回 unavailable，等待中的订阅 / 定时器被清理。
6. `verify` 全绿；单元测试覆盖官方 insertQuote 调用、顺序（insertQuote → openSession → focus）、空文本、当前会话、无会话新建并写入新会话、超时、startSession 抛错、等待中 detach、无 conversation / openSession、拒绝插入、detach；结构测试覆盖按钮、注入接线与异步 busy 状态。
