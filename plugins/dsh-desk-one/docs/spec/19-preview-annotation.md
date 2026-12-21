# 19 · 预览批注（修订模式的唯一批注方式）

> 状态：已实现（2026-12-21）。来源：owner 反馈「表格 / 复杂 Markdown 的源码可读性太差」，讨论后选定：**引用文字为主锚点，行号只作辅助**；随后 owner 确认预览批注已取代源码批注，修订模式只保留「批注（预览）/ 编辑」两档，源码批注视图不再保留。

## 决策

- 修订 tab 仍只有两档：**批注 / 编辑**。批注的唯一形态就是预览批注——渲染后的 Markdown 上选中文字批注；批注不再提供源码视图，也不再有「查看源码 / 返回预览」切换。
- 独立「笔记批注」页同样去掉「Markdown / 代码」视图菜单，只渲染预览批注；`ReviewCodeView`、`AnnotationCard`、`review.viewRender` / `review.viewSource`、`edit.viewSource` / `edit.viewPreview` 等源码视图代码与文案已移除。
- 选区的 `mouseup` 挂在 `ReviewDocumentView` 根容器上，复用现有浮动「批注」按钮、composer、`saveAnnotation` 与「交给 AI 处理」。
- **主锚点是选中的渲染文字**（`quote`）；行号只是辅助：
  - 选中时与保存时都用 `locateQuoteInSource(currentText, quote)` 在源码里查找：先精确匹配，再空白折叠（`\s+`）匹配。
  - 找到 → 回填 `startLine/endLine`（多行引用按起止行）；找不到（跨粗体 / 链接 / 多单元格 / 被格式改写）→ 行号留空，不阻塞保存。
  - `DraftAnnotation.quoteOccurrence` 可选地记录引用在渲染文本流中的出现序号（从 0 开始；旧数据缺省按 0 处理），同一段文字重复出现时仍回到当时选中的那一处；`quote` 不因预览而改存源码原文；给 AI 的 `annotationMessage` 逻辑不变。
- **就地批注**：选中渲染文字后浮动「批注」按钮仍在选中位置出现；点它后输入框（composer）贴在**这次选区**的选中文字下方（不再固定在内容区顶部，也不因同文重复而跳去第一处）；保存后输入框关闭，已保存的批注默认只显示橙色高亮（不自动展开卡片，避免遮挡下文或再选字），按引用文字与出现序号定位在选中的那一处。点击高亮文字打开该处卡片（引用预览 + 意见 + 编辑 / 删除 / 关闭）；点同一处再次收起，点关闭按钮、点其他正文或按 Esc 收起；卡片限高 `min(320px, 60vh)` 并内部滚动，展开时只在预览容器内按需滚到完整可见。定位是 best-effort：引用在预览 DOM 里找不到时，批注仍保留在底部「批注草稿」浮层中。
- **从列表定位**：底部「交给 AI 处理」打开批注草稿浮层后，每条草稿的序号 / 行号 / 引用 / 意见区域本身是定位按钮（`定位到批注位置`）：点击后收起浮层、把预览滚到该批注、打开它的卡片并强化该处高亮；引用在 DOM 中找不到时提示 `review.locateFailed`，不关闭浮层。
- **重复批注**：同一处（规范化 `quote` 相同且 `quoteOccurrence` 相同）视为同一锚点；同一处允许继续新增多条批注。高亮按锚点只画一份（避免叠加变深）；点击高亮或从底部列表定位时，展开一个卡片列出该锚点的全部批注——头部显示「{count} 条批注」与关闭，正文逐条列出意见及编辑 / 删除。新保存一条后仍默认折叠为单份高亮；删除其中一条时，如果同锚点还有其他批注，展开状态切到剩下的那条并继续显示。底部草稿列表逐条保留、可分别定位 / 编辑 / 删除。
- **橙色强调**：批注内容区专属元素使用官方 warning / amber 语义色（`--dsw-alias-state-warn-primary` / `-label` / `-tertiary`，并定义在 `.dsh-desk-review` 的 `--dsh-desk-annotation-*` 上）：高亮、卡片与 composer 左竖线 / 浅色底、卡片链接、「批注」浮钮、草稿列表序号 / 引用竖线 / 定位 hover 均为橙色；深色 / 浅色主题自动切换，diff 的 +绿 / −红和官方蓝色按钮保持原样。按钮文字在 amber 底上用固定深色 `--dsw-static-neutral-1000` 保证对比度。会话列表的批注图标保持官方业务蓝，顶部启动提示保持官方发送按钮 hover 蓝底白字（spec 18），都不跟随橙色。
- **浮层层级**：底部批注 / 改动 / 记录浮层打开时，`.dsh-desk-review[data-overlay] .dsh-desk-review-inline-layer { visibility: hidden }` 隐藏内联高亮与卡片，且 `.dsh-desk-review-layer` 的 `z-index: 20` 压过内联层 / 底栏；避免高亮透过半透明菜单或在菜单上叠出橙色条。
- 实现：`inline-anchor.ts` 把预览容器的文本节点拼成带 `(nodeIndex, offset)` 的字符流，空白折叠后与 `quote` 匹配得到 Range；`quoteOccurrenceForRange` 从实际选区算出出现序号。`InlineAnnotations.tsx` 渲染在 `.dsh-desk-review-rendered` 滚动容器内部（绝对定位的内容坐标），用 `Range.getClientRects()` 取行盒，绘制半透明橙色高亮（`.dsh-desk-review-inline-mark`）并在末尾行下方 6px 放置卡片 / composer；卡片 / 输入框随预览内容原生滚动，左右按容器宽度收边，不再用外层正偏移 transform。`mergeInlineBoxes` 去掉嵌套行内元素（如粗体）让 `Range` 返回的重复矩形，并把同一行里相邻 / 重叠的行盒合并成一段（`BOX_MERGE_GAP_PX = 1`，仍保留换行后的行分段），避免每个行内节点各画一个圆角块造成“分段选中”的观感；mark 的 React key 带行盒序号，否则重复 key 在窗口 / 侧栏重排后会让 React 留下没有 annotation 数据对应的孤儿高亮（删掉批注也清不掉）。
- 输入框挂载时用 `focus({ preventScroll: true })` 聚焦，并仅在预览滚动容器内按需下滚到输入框完整可见；避免因聚焦下方节点让 `overflow: hidden` 的外层 stage 或页面被浏览器自动滚动（此前整篇预览会向上跳走、输入框看起来悬在顶部）。输入框随内容增高时 `ResizeObserver` 继续把它留在预览可视区内。
- 输入框打开期间：点输入框 / 批注卡片 / 浮层以外的位置或按 Esc 不关闭；空内容「取消」一次即关，有内容需二次确认。编辑已有批注时隐藏原批注卡片，输入框出现在原批注位置并预填原意见、标题变「编辑批注 / 保存修改」，保存覆盖原记录并沿用 `createdAt`。
- 批注草稿浮层仍逐条显示行号（有则显示）、引用与意见，并提供「编辑 / 删除」作为找不到预览锚点时的兜底入口。
- 启动提示（spec 18）显示在批注模式内容区顶部；预览内不显示「只读」提示。
- 渲染器仍用官方 `MarkdownText`（不解析 mdast 位置、不改官方组件）；不引入新依赖。

## 涉及文件

- `src/client/notebook/review/format.ts`：`locateQuoteInSource`、`lineRangeText`；已删除 `annotationsByLine` / `selectedRangeOf`。
- `src/client/notebook/review/types.ts`：`SelectionTarget` / `ComposeTarget` 带 `quoteOccurrence`，行号可选。
- `src/client/notebook/review/hooks/useReviewInteraction.ts`：`renderRef`、预览选区处理、记录选区出现序号、`openAnnotationId` 折叠卡片状态、点击文字命中切换、`locateAnnotation` 列表定位、保存时回填行号与 `quoteOccurrence`；删去 `view` / `menuOpen` / `codeRef` / `annotationsByLine` / `selectedRange`。
- `src/client/notebook/review/ReviewTab.tsx` / `components/ReviewDocumentView.tsx`：只渲染预览、把 `InlineAnnotations` 作为预览滚动容器的子节点挂接选区与就地 composer 位置；`components/ReviewCodeView.tsx`、`components/AnnotationCard.tsx` 已删除。
- `components/ReviewHeader.tsx`：独立页只保留路径 / 复制 / 刷新，没有视图菜单。
- `components/InlineAnnotations.tsx`、`inline-anchor.ts`：按出现序号定位、预览内高亮、就地批注卡片与就地 composer；编辑/删除在浮层内不触发外层选区。
- `components/ReviewDocumentView.tsx`：通过 `onRootChange` 把已挂载容器暴露给 InlineAnnotations。
- `components/ReviewLayers.tsx`、`components/ReviewComposer.tsx`：草稿列表的行号 + 编辑 / 删除 + 整条定位按钮；无行号显示「选中文字」。
- `src/client/file-edit/FileEditTab.tsx`：从编辑进入批注直接落到预览批注；不再传 `view` / `sourceReadOnly`。
- `src/client/i18n/review.ts`、`editor.ts`、`review-styles.ts`、spec 07/16/18、README 中英。
- `test/client/review-format.test.ts`、`test/client/review-edit-mode.test.ts`、`test/structure/revision-toolbar.test.ts`。

## 验收

1. 修订 tab 批注模式 / 独立笔记批注页只显示渲染后的 Markdown；选中文字 → 浮动「批注」→ 写意见 → 保存，底部计数与「批注草稿」浮层可见。
2. 选中的文字能在源码里匹配 → 保存后带 `startLine/endLine`；匹配不到 → 保存成功且无行号；提交给 AI 的文本里只有引用 + 意见（有行号时照旧带行号）。
3. 无行号时 composer 显示「选中文字」，有行号显示第 N 行 / 范围。
4. 批注草稿浮层可编辑 / 删除草稿，编辑覆盖原记录并沿用 `createdAt`。
5. 原有未清理批注切编辑守卫、草稿、交给 AI 后自动清理等行为不变。
6. 同一段文字多次出现时，选中的那一处打开/保存/编辑/滚动后仍是同一处；打开输入框不引起整篇预览跳走；输入框与卡片不超出预览宽度。
7. 保存后默认只显示橙色高亮；点击高亮文字打开卡片，关闭按钮 / 再次点击 / 点其他正文 / Esc 可以收起；点击底部批注列表任一条会滚动到该处并打开卡片。
8. 同一处可继续新增重复批注；高亮只画一份，点击展开的卡片列出全部批注并可逐条编辑 / 删除；底部浮层打开时不出现高亮穿透菜单。
9. 批注强调色在深浅主题使用 warning 橙色 token，diff 红绿与官方蓝色按钮不受影响；代码里不再出现源码批注视图 / 视图切换 / 行模式辅助；verify 全绿。

## 非目标

- 不把行号当主锚点（行号只在能回填时附带）。
- 不做渲染文字与源码字符级的精确位置映射。
- 预览内高亮 / 就地卡片按引用文字 + 出现序号在渲染 DOM 中 best-effort 定位；源文本在源码里被修改后可能导致渲染文字对不上或出现序号变化（已提交批注仍按原规则随文件变化自动清理）。
- 不改提交协议与源码行号回填规则；`quoteOccurrence` 是可选字段，旧批注仍可读写。
- 不保留源码批注模式或源码只读查看入口。
