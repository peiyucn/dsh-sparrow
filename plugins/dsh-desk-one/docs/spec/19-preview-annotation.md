# 19 · 预览视图批注

> 状态：已实现（2026-12-21）。来源：owner 反馈「表格 / 复杂 Markdown 的源码可读性太差」，讨论后选定：**引用文字为主锚点，行号只作辅助**。

## 决策

- 预览（Markdown 渲染视图）也可直接在渲染文字上选中批注：选区 `mouseup` 挂在 `ReviewDocumentView` 根容器上，复用现有浮动「批注」按钮、composer、`saveAnnotation` 与「交给 AI 处理」。
- **主锚点是选中的渲染文字**（`quote`）；行号只是辅助：
  - 选中时与保存时都用 `locateQuoteInSource(currentText, quote)` 在源码里查找：先精确匹配，再空白折叠（`\s+`）匹配。
  - 找到 → 回填 `startLine/endLine`（多行引用按起止行）；找不到（跨粗体 / 链接 / 多单元格 / 被格式改写）→ 行号留空，不阻塞保存。
  - 数据模型不变（`DraftAnnotation.startLine/endLine` 本来就可选）；`quote` 不因预览而改存源码原文。
- 预览中选区没有行号时：浮动按钮照常出现；composer 的标题显示「选中文字」而不是「第 0 行」；提交消息沿用 `annotationMessage` —— 无行号时不输出「行号：」行，只给引用文字 + 意见；有行号时照旧带行号。
- composer 在预览模式或没有行号时固定显示在内容区顶部（header / 提示条之后、滚动区之前），不随预览滚走；源码视图且能定位到行时仍在对应行后。
- 批注列表 / 浮层继续显示全部批注；有行号的预览批注在源码视图同样按行内卡片出现。预览内的批注文字高亮本轮未做（下一步可做 best-effort）。
- 预览视图不再显示「渲染视图只读」提示；启动提示（spec 18）在源码与预览视图都显示。
- 渲染器仍用官方 `MarkdownText`（不解析 mdast 位置、不改官方组件）；不引入新依赖。

## 涉及文件

- `src/client/notebook/review/format.ts`：`locateQuoteInSource`、`selectedRangeOf` 支持无行号。
- `src/client/notebook/review/types.ts`：`SelectionTarget` 行号可选。
- `src/client/notebook/review/hooks/useReviewInteraction.ts`：`renderRef`、预览选区处理、保存时回填行号。
- `src/client/notebook/review/ReviewTab.tsx` / `components/ReviewDocumentView.tsx`：预览选区挂接、预览 composer 位置。
- `components/ReviewComposer.tsx` / `components/AnnotationCard.tsx`：无行号显示「选中文字」。
- `src/client/i18n/review.ts`、`review-styles.ts`、spec 07/16/18、README 中英。
- `test/client/review-format.test.ts`、`test/structure/revision-toolbar.test.ts`。

## 验收

1. 预览视图选中渲染文字 → 出现浮动「批注」→ 可保存 → 底部计数与「批注草稿」浮层可见。
2. 选中的文字能在源码里匹配 → 保存后带 startLine/endLine（预览 composer / 源码视图行号卡片可体现）。
3. 匹配不到 → 保存成功且无行号；提交给 AI 的文本里只有引用 + 意见。
4. 源码视图的选择 / 行号 / 行内卡片行为不变。
5. 无行号时 composer 不显示「第 0 行」，改显示「选中文字」。
6. verify 全绿。

## 非目标

- 不把行号当主锚点（行号只在能回填时附带）。
- 不做渲染文字与源码字符级的精确位置映射。
- 本轮不做预览内批注高亮 / 悬浮气泡定位（后续可用 quote 在渲染 DOM 里做 best-effort 高亮）。
- 不改批注数据结构、不改提交协议。
