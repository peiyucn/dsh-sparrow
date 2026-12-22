# 19 · 预览批注（修订模式的唯一批注方式）

> 状态：已实现（2026-12-21）。来源：owner 反馈「表格 / 复杂 Markdown 的源码可读性太差」，讨论后选定：**引用文字为主锚点，行号只作辅助**；随后 owner 确认预览批注已取代源码批注，修订模式只保留「批注（预览）/ 编辑」两档，源码批注视图不再保留。2026-12-21 起高亮与锚点改为文档版本 + 逻辑文本偏移 + CSS Custom Highlight，不再维护全量像素高亮层。

## 决策

- 修订 tab 仍只有两档：**批注 / 编辑**。批注的唯一形态就是预览批注——渲染后的 Markdown 上选中文字批注；批注不再提供源码视图，也不再有「查看源码 / 返回预览」切换。
- 独立「笔记批注」页同样去掉「Markdown / 代码」视图菜单，只渲染预览批注；`ReviewCodeView`、`AnnotationCard`、`review.viewRender` / `review.viewSource`、`edit.viewSource` / `edit.viewPreview` 等源码视图代码与文案已移除。
- 选区的 `mouseup` 挂在 `ReviewDocumentView` 根容器上；文本索引同样基于整个预览容器，frontmatter 与 Markdown 正文都能选字批注，批注浮层自身通过 `[data-review-overlay]` 排除在文本流之外。
- **新锚点是文档版本 + 规范化渲染文本偏移**：
  - `DraftTextAnchor` 为 `{ start, end, documentHash }`，`start/end` 是正文 DOM 文本流（按块边界补空格、空白折叠后）的字符偏移；`documentHash` 是 `textFingerprint(currentText)`。
  - 新建批注保存 `textAnchor`；旧草稿没有 `textAnchor` 时仍按 `quote` + `quoteOccurrence` 的旧规则解析，成功解析后再次编辑保存会升级为 `textAnchor`。
  - **文档版本不一致时不再猜位置**：带 `textAnchor` 且 `documentHash` 不匹配的批注不会回退到首次出现或任意其他出现；它保留在底部列表里，正文不画高亮，点定位提示 `review.locateFailed`。
  - 同一处（解析后指向同一段规范化文本偏移）允许多条批注。渲染时每个锚点只注册一份高亮；点击高亮或从列表定位展开一个卡片，列出该锚点的全部批注，可逐条编辑 / 删除。混用旧草稿与新锚点时按解析后的实际 Range 归组。
  - `quote` 仍是展示与校验字段，不改成源码原文；给 AI 的 `annotationMessage` 逻辑不变。
- **行号只作辅助且不再猜**：`locateQuoteInSource(currentText, quote)` 用空白折叠匹配源码；只有源码中恰好一个匹配时回填 `startLine/endLine`，存在多个匹配或匹配不到时不带行号。避免重复句子永远指向第一处。
- **高亮由浏览器原生维护**：`inline-anchor.ts` 把 `MarkdownText` 包装层里的文本节点建成可查询文本索引；`useReviewAnchors` 把每条批注解析成 DOM `Range`，通过 CSS Custom Highlight API 注册 `::highlight(...)` 样式，橙色的普通态 / 展开态各注册一个 Highlight。不再给全部批注计算和缓存像素矩形、不渲染高亮 DOM 标记、不监听窗口尺寸去同步所有高亮；字体、图片晚加载或容器重排时 Range 自动跟随布局。Markdown 正文 DOM 变化（如代码块语法高亮异步替换文本节点）时通过 MutationObserver 重建索引并重新解析。底部浮层打开时清空高亮注册，关闭后重新注册，不依赖 CSS `visibility: hidden` 隐藏整层。
- **卡片 / 输入框只在打开时测量**：悬浮层仍在 `.dsh-desk-review-rendered` 滚动容器内的内容坐标定位，随正文原生滚动；位置从当前活动的真实 Range 在渲染时测量，打开期间容器 / 正文尺寸变化只重测当前这一处，不再保存全量 placements 或 `composerAnchor`。打开卡片 / 输入框后若超出预览可视区，只在预览容器内按需滚动到完整可见，不会滚动整页。
- **宽屏右侧批注栏**：`.dsh-desk-review-stage` 的宽度达到 `920px` 时（`useWideLayout` + ResizeObserver），批注区切换为 Word 式双栏：左侧仍是 Markdown 正文，右侧固定 `272px` 宽的「批注」栏（浅色底 + 橙色左竖线），按锚点分组列出全部批注（行号 + 引用 + 意见 + 编辑 / 删除）。点击侧栏任一条会在正文滚动定位并高亮对应锚点（多批注同锚点一起高亮）；当前活动分组有橙色描边；无效锚点的批注仍列出但标灰、禁用定位。输入框和选中态的编辑 / 删除卡片也移到侧栏顶部的活动分组内（跟随所属分组），不再浮在正文上遮挡文字；高亮仍由浏览器 CSS Highlight 绘制。宽度低于阈值时自动收起右栏，恢复原有就地卡片 / 输入框。编辑输入框打开期间侧栏的定位按钮禁用，避免丢输入。阈值和宽度为组件常量，不写偏好设置。
- **编辑与无锚点兜底**：
  - 从底部列表点「编辑」会先收起底部浮层，再打开批注橙色输入框并预填原意见；不会再出现列表开着、整层被隐藏导致看不见输入框的情况。
  - 锚点找不到（旧草稿引用失效、文档已变更、直接失败）仍可点列表「编辑」：输入框以预览区顶部的可见兜底浮层出现（`.dsh-desk-review-inline-fallback`），有内容取消仍二次确认；可正常保存 / 取消，不会进入没有输入框却拦住新选区的状态。
  - 保存后输入框关闭只留高亮；点高亮文字打开卡片；点关闭按钮、再点该高亮、点其他正文或按 Esc 收起。编辑已有批注时隐藏原卡片，输入框出现在原批注位置（有锚点时）并预填意见、主按钮变为「保存修改」，保存覆盖原记录并沿用 `createdAt`。
- **橙色强调**：批注内容区使用 `--dsh-desk-annotation-accent` / `-ink` / `-soft`（来自官方 warning / amber 语义 token）：原生高亮、卡片与 composer 左竖线 / 暖色底、卡片链接、「批注」浮钮、底部草稿列表序号 / 引用竖线 / 定位 hover 均为橙色；深色 / 浅色主题自动切换。会话列表批注图标与启动提示保持官方蓝色，diff 红绿保持原样。
- **底部浮层层级**：底部批注 / 改动 / 记录浮层打开时，Registry 中清空高亮；底部浮层 `z-index: 20` 压过内联浮层 / 底栏。内联浮层不再在 `[data-overlay]` 时被整体隐藏。
- 启动提示（spec 18）显示在批注模式内容区顶部；预览内不显示「只读」提示。
- 不引入新依赖；渲染器仍用官方 `MarkdownText`（不解析 mdast 位置、不改官方组件）。

## 涉及文件

- `src/client/notebook/review/inline-anchor.ts`：`createReviewTextIndex`、`anchorMatchesQuote`、`measureRangeAnchor`；`locateQuote` 仅用于无 `textAnchor` 的旧草稿回退。
- `src/client/notebook/review/hooks/useReviewAnchors.ts`（新）：构建文本索引、按 `documentHash` 解析 Range、按解析结果归组、注册 / 清理 CSS Highlights、点击命中。
- `src/notebook-contract.ts`：`DraftAnnotation.textAnchor?: DraftTextAnchor`；`quoteOccurrence` 保留给旧数据读取。
- `src/client/notebook/review/hooks/useReviewInteraction.ts`：选区提取 `textAnchor`、列表定位 / 删除按解析后的 group、列表编辑先关浮层、移除 `composerAnchor` 与 `window.resize` 重算。
- `src/client/notebook/review/components/InlineAnnotations.tsx`：只渲染当前打开的卡片 / 输入框，按活动 Range 测量；无锚点 composer 走可见 fallback。
- `src/client/notebook/review/components/ReviewDocumentView.tsx`：用 `.dsh-desk-review-markdown` 包住 `MarkdownText`。
- `src/client/notebook/review/ReviewTab.tsx`、`types.ts`、`format.ts`、`review-styles.ts`：传递新锚点 / Range / openGroup，移除像素 mark 样式并加无锚点兜底。
- `test/client/review-inline-anchor.test.ts`、`review-format.test.ts`、`review-edit-mode.test.ts`、`test/structure/revision-toolbar.test.ts`。

## 验收

1. 修订 tab 批注模式 / 独立笔记批注页只显示渲染后的 Markdown；选中正文 → 浮动「批注」→ 写意见 → 保存，底部计数与「批注草稿」浮层可见。
2. 新批注保存 `textAnchor`（start/end/documentHash）；无 `textAnchor` 的旧草稿仍能按 quote + occurrence 显示 / 定位。带锚点但 `documentHash` 不匹配时不画高亮、不静默跳到别处，列表定位提示找不到。
3. 源码唯一匹配时回填行号；源码多次匹配或匹配不到时不带行号。composer 无行号显示「选中文字」。
4. 批注草稿浮层可编辑 / 删除草稿，编辑覆盖原记录并沿用 `createdAt`；从列表点编辑会收起列表并立即看到输入框。
5. 找不到预览锚点的草稿仍能从列表编辑：显示可见的兜底输入框，可取消 / 保存，取消后可以继续选新文字批注。
6. 同一段文字多次出现时，新选区按规范化文本偏移定位；保存 / 点击 / 列表定位都在同一处；容器宽度变化或正文晚加载重排后，原生高亮自动跟随，编辑器打开时位置随容器尺寸更新。
7. 保存后默认只显示橙色高亮；点击高亮文字打开卡片，关闭按钮 / 再次点击 / 点其他正文 / Esc 可以收起；点击底部批注列表任一条会滚动到该处并打开卡片。
8. 同一处可继续新增重复批注；高亮只注册一份，展开卡片列出全部批注并可逐条编辑 / 删除；底部浮层打开时不出现高亮穿透菜单。
9. 批注强调色在深浅主题使用 warning 橙色 token，diff 红绿与官方蓝色按钮不受影响；操作按钮同高对齐；verify 全绿。

## 非目标

- 不把行号当主锚点（行号只在唯一匹配时附带）。
- 不做渲染文字与源码字符级的精确位置映射。
- 不自动跟随文档内容修改：`documentHash` 变化后已有 `textAnchor` 失效，只在列表中保留，等待用户重新定位 / 新建。
- KaTeX 公式等会把同一内容渲染成多套文本节点（MathML + 视觉 HTML）并改变 `Selection.toString()` 的拼接结果；跨公式 / 公式内选区当前可能无法解析为文本锚点，需要后续单独映射，不在本轮自动验证通过范围内。
- 宽屏侧栏的显示阈值 `920px`、宽度 `272px` 目前是固定常量，尚无手动折叠 / 展开按钮或拖拽调宽。
- 不改提交协议与 `annotationMessage` 规则；`quoteOccurrence` 只保留读取旧数据。
- 不保留源码批注模式或源码只读查看入口。
