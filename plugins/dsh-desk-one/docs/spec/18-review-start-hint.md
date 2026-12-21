# 18 · 批注模式启动提示

> 状态：已实现（2026-12-21）。来源：owner 反馈「批注模式现在一点提示都没有了……不知道的用户可能很难开始」，并选定方案 A：只在源码区上方挂一条提示，点「知道了」后不再出现。

## 决策

- 位置：`NoteReviewTab` 的源码视图顶部、header / error / notice 之后，源码滚动区之前；新增 `.dsh-desk-review-start-hint` 轻提示条。
- 文案：`选中正文文字，点「批注」写下意见，再点「交给 AI 处理」` + 「知道了」按钮；中英都走 i18n（`review.startHint` / `review.startHintDismiss`）。
- 显示条件：未点「知道了」、页面有正文（`data.page !== null`）、当前是源码视图（`review.view === 'source'`）。不按批注数量自动隐藏——没点「知道了」就一直挂着。
- 关闭：点「知道了」→ 在 `localStorage` 的 `dsh-desk-one.review-start-hint.v1` 写入 `1`，组件立刻隐藏；对整个浏览器生效，不分文件 / 会话。存储不可用时保持显示，不抛错。
- 样式：取官方输入框发送按钮 hover 时的蓝色——`--dsw-alias-button-info-hover` 实心蓝底（浅色 deepseek-400 / 深色 deepseek-500）+ `--dsw-alias-label-on-color` 白色文字（on-color ink，深浅主题都是白色），无边框，12px / 500 字重；`margin: 8px 0 10px`、`padding: 8px 10px 8px 12px` 与工具栏 / 正文拉开间距；右侧「知道了」同为白字，悬停加白色 16% 底并带白色 focus-visible 焦点环。不遮挡代码、不挡选区、不使用浮层或动画。

## 涉及文件

- `src/client/notebook/review/start-hint.ts`：读写本地记忆。
- `src/client/notebook/review/ReviewTab.tsx`：挂载提示条与「知道了」。
- `src/client/notebook/review-styles.ts`：提示条样式。
- `src/client/i18n/review.ts`：中英文案。
- `test/client/review-start-hint.test.ts`、`test/structure/revision-toolbar.test.ts`。
- `docs/spec/18-review-start-hint.md`、README 中英。

## 验收

1. 进入批注模式（源码视图）且未点过「知道了」→ 源码区上方显示提示条。
2. 点「知道了」→ 立即隐藏；刷新 / 重开应用 / 换文件后不再出现。
3. 不点「知道了」→ 一直显示，即使已有批注也不自动消失。
4. 渲染（Markdown）视图不显示提示；页面不可用 / 未加载时不显示。
5. localStorage 不可用时仍显示提示，点「知道了」不报错。

## 非目标

- 不改变选区 → 批注的交互本身。
- 不做逐文件「首次」提示、不做引导气泡 / coach mark、不做动画。
