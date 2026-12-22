# 19 · 预览批注（修订模式的唯一批注方式）

> 状态：已实现（2026-12-22 更新）。来源：owner 反馈「表格 / 复杂 Markdown 的源码可读性太差」，讨论后选定预览批注；随后 owner 反馈重复引用会串位、AI 改稿后未处理批注会丢，以及跟随模式 UI 不可用。本轮定为：**引用 + 行号 + 上下文多信号锚点**，文档改动后只做可信重映射，不做猜测；宽屏侧栏提供可跟随滚动的批注轨道。2026-12-21 起高亮使用文档版本 + 逻辑文本偏移 + CSS Custom Highlight，不再维护全量像素高亮层。

## 决策

- 修订 tab 仍只有两档：**批注 / 编辑**。批注的唯一形态就是预览批注——渲染后的 Markdown 上选中文字批注；批注不再提供源码视图，也不再有「查看源码 / 返回预览」切换。
- 独立「笔记批注」页同样去掉「Markdown / 代码」视图菜单，只渲染预览批注；`ReviewCodeView`、`AnnotationCard`、`review.viewRender` / `review.viewSource`、`edit.viewSource` / `edit.viewPreview` 等源码视图代码与文案已移除。
- 选区的 `mouseup` 挂在 `ReviewDocumentView` 根容器上；文本索引同样基于整个预览容器，frontmatter 与 Markdown 正文都能选字批注，批注浮层自身通过 `[data-review-overlay]` 排除在文本流之外。
- **多信号锚点**：
  - `DraftTextAnchor` 为 `{ start, end, documentHash, before?, after?, startLine?, endLine? }`。`start/end` 是正文 DOM 文本流（按块边界补空格、空白折叠后）的字符偏移；`documentHash` 是 `textFingerprint(currentText)`；`before/after` 是选区前后各 24 个规范化渲染字符；`startLine/endLine` 是选区对应源码的起止行。
  - 新建批注同时保存 `quote`、`textAnchor` 与顶部 `startLine/endLine`。源码行号由 `anchor-source.ts` 计算：先把 Markdown 源码按行去掉标题 / 列表 / 引用 / 强调 / 行内代码 / 链接等标记（围栏代码块保持原文），得到折叠空白并带行号的文本；再把渲染文本中该 `quote` 的所有出现按顺序 / 上下文配对回源码行。因此同一句话在源码中重复出现时也可以带正确行号，不再只认「唯一匹配」。
  - 同一处（解析后指向同一段规范化文本偏移）允许多条批注。渲染时每个锚点只注册一份高亮；点击高亮或从列表定位展开一个卡片，列出该锚点的全部批注，可逐条编辑 / 删除。混用旧草稿与新锚点时按解析后的实际 Range 归组。
  - `quote` 仍是展示与校验字段，不改成源码原文；给 AI 的 `annotationMessage` 逻辑不变。
- **文档改动后按多信号重映射**：
  - `anchorForRange` / `locateAnchor` 先用当前 `documentHash` 与 start/end 校验原文；`anchorMatchesQuote` 防止旧偏移落在别的文字上。
  - `documentHash` 不一致（或同版本的旧偏移校验失败）时，`locateAnchorInSource` 枚举当前渲染文本中 `quote` 的所有出现，用保存的 `before/after` 的公共后缀 / 前缀作为上下文证据，结合保存的源码行号：上下文唯一且明显更优（超出第二名至少 2 个匹配字符、达到上下文阈值）才采用；上下文打平或证据不足时只接受**唯一**与保存行号吻合的候选；全文只剩一处同文引用时直接采用。
  - 引用本身被改掉、找不到候选，或仍有多个同文引用而上下文 / 行号都不足以唯一确认时，保持未定位：不跳回第一处、不静默挪到别的位置、不删批注；列表里标灰禁用定位，跟随模式顶部提示「有 N 条批注无法定位，可切到列表查看」。用户重新定位 / 新建后恢复。
  - 重映射成功会自动写回新的 `textAnchor`（新 `documentHash`、偏移、上下文、行号）与顶部 `startLine/endLine`，下次可直接走精确校验；编辑旧批注时也使用当前解析出的行号与锚点。
  - 文件内容变化后只清理 `submittedAt + submittedHash` 且哈希已过期的**已提交**批注；尚未交给 AI 的待处理批注原样保留并参与上述重映射。修订页可见时每 5 秒刷新检测，不可见时下次打开检测。
  - 没有 `textAnchor` 的旧草稿仍按 `quote` + `quoteOccurrence` 旧规则解析（没有出现序号时取第一处）；成功解析后下次编辑保存会升级为多信号 `textAnchor`。带 `textAnchor` 的批注绝不回退到旧规则的首次出现。
- **高亮由浏览器原生维护**：`inline-anchor.ts` 把 `MarkdownText` 包装层里的文本节点建成可查询文本索引；`useReviewAnchors` 把每条批注解析成 DOM `Range`，通过 CSS Custom Highlight API 注册 `::highlight(...)` 样式，橙色的普通态 / 展开态各注册一个 Highlight。不再给全部批注计算和缓存像素矩形、不渲染高亮 DOM 标记、不监听窗口尺寸去同步所有高亮；字体、图片晚加载或容器重排时 Range 自动跟随布局。Markdown 正文 DOM 变化（如代码块语法高亮异步替换文本节点）时通过 MutationObserver 重建索引并重新解析。底部浮层打开时清空高亮注册，关闭后重新注册，不依赖 CSS `visibility: hidden` 隐藏整层。
- **卡片 / 输入框 / 选区批注按钮始终就地显示**：不论有没有右栏、右栏是列表还是跟随，`InlineAnnotations` 都渲染在 `.dsh-desk-review-rendered` 滚动容器内的内容坐标里，位置从当前活动的真实 Range 在渲染时用 `measureRangeAnchor` 测量；选区「批注」浮钮也由这一层按当前选区 Range 定位，不再保存选区时的视口 `rect`。三者随正文原生滚动，不会因为滚轮而与选中文字 / 高亮脱节；容器 / 正文尺寸变化由 ResizeObserver 重测当前活动项，不再保存全量 placements 或 `composerAnchor`。打开卡片 / 输入框后若超出预览可视区，只在预览容器内按需滚动到完整可见，不会滚动整页。
- **宽屏右侧批注栏（列表 / 跟随）**：
  - `.dsh-desk-review-stage` 的宽度达到 `920px` 时（`useWideLayout` + ResizeObserver），批注区切换为 Word 式双栏：左侧仍是 Markdown 正文，右侧固定 `272px` 宽的「批注」栏（浅色底 + 橙色左竖线）。右栏只是已保存批注的概览 / 定位 / 跟随视图，**不承载输入框和当前卡片**；无论列表还是跟随模式，选中文字、点高亮、点侧栏的「编辑」都在正文当前位置出现与无右栏时完全一致的就地批注按钮 / 卡片 / 输入框，保存后输入框关闭，批注再按是否有右栏归位到右栏列表 / 跟随轨道（窄屏只留高亮，点高亮再弹就地卡片）。低于阈值时自动隐藏右栏；就地卡片 / 输入框行为不变。阈值和宽度为组件常量，不写偏好设置。
  - 栏头有「列表 / 跟随」两个 tab（`role="tablist"`）；选择写入 `localStorage` 的 `dsh-desk-one.review-sidebar-mode.v1`，缺省为列表。旧值 / 非法值折算到列表。
  - **列表**：按锚点分组列出全部批注（行号 + 引用 + 意见 + 编辑 / 删除），无锚点批注也列出并标灰、禁用定位；点击任一条会在正文滚动定位并高亮对应锚点（多批注同锚点一起高亮），同时按无右栏时的行为在锚点处打开就地卡片；当前活动分组橙色描边。正在写批注时侧栏仍保留已保存卡片并高亮活动组，定位按钮禁用，避免丢输入；输入框本身只在正文中。
  - **跟随**：侧栏 body 是一块随正文滚动的批注轨道（`.dsh-desk-review-follow-canvas`，高度覆盖文档滚动高度）。每个已解析批注按「锚点当前文档位置 + 侧栏相对正文的顶部偏移」绝对定位；按锚点文档序排列，间距 `8px`，相邻重叠时只向下顺延，不反向压到视口顶部；文档源滚动时侧栏 `scrollTop` 与正文同步，在侧栏上滚轮也会转发给正文，正文滚动时批注卡随锚点自然进出视口，不再出现把所有卡片挤到一屏里、硬塞到底部、重叠或闪烁隐藏的问题。
  - 跟随模式给每个与正文视口相交的锚点画引导线（stage 内一层 `pointer-events: none` 的 SVG）。锚点取高亮范围**最后一行**（可见范围内最靠下、最靠右的行盒）的底部右角，先向下落 3px，再只走横平竖直的直线：沿该行下方的行间空隙横向走到侧栏内侧左缘 2px 的留白通道，沿通道竖直到各批注行的高度，再水平进入批注卡。线条用虚线绘制（`stroke-dasharray: 4 4`），不画曲线或斜线，长竖段在正文栏之外的侧栏通道里，不压住其他文字。同一锚点的多条批注在卡片内逐行显示时，一条主虚线在批注栏区域开始分叉，分别连到每条批注行的左侧；输入框 / 无批注行时退回卡片上半部的单端点。活动卡片 / 输入框的引导线加粗并提亮；只有卡片与锚点当前都在视口内才画，避免长线跨出可见区。引导线只作视觉关联，不写回数据。
  - 跟随卡片展示行号（当前解析行，文档改动后随重映射更新）、引用（两行截断）与意见；`.dsh-desk-review-aside-body` 在跟随模式隐藏滚动条并保持 `overflow-y: auto`，避免双滚动条。未解析批注不进入轨道，栏头下方出现提示条「有 N 条批注无法定位，可切到列表查看」+「列表」按钮。没有可定位批注时显示空态。
  - 跟随轨道不承载输入框：新建 / 编辑批注始终使用正文中的就地输入框（与无右栏一致），不会为露出侧栏输入框而滚动正文、把卡片替换成编辑器或让轨道重排；正在编辑的批注在侧栏保留原卡片并显示为活动组。保存后关闭就地输入框，新 / 修改的批注按列表 / 跟随规则出现在右栏。
  - 底部批注 / 改动 / 记录浮层打开时只清空高亮、隐藏引导线，不卸载跟随布局或让侧栏重排；关闭浮层后高亮 / 引导线恢复。
- **编辑与无锚点兜底**：
  - 从底部列表点「编辑」会先收起底部浮层，再在正文当前锚点处打开就地批注输入框并预填原意见（有右栏时也一样）；不会再出现列表开着、整层被隐藏导致看不见输入框的情况。
  - 锚点找不到（旧草稿引用失效、文档改动后无法唯一确认、直接失败）仍可点列表「编辑」：输入框以预览区顶部的可见兜底浮层出现（`.dsh-desk-review-inline-fallback`），有内容取消仍二次确认；可正常保存 / 取消，不会进入没有输入框却拦住新选区的状态。没有锚点时表单不带行号，不再把旧行号当确定位置展示。
  - 保存后输入框关闭只留高亮（有右栏时批注归位到右栏，窄屏保持高亮）；点高亮文字或从列表定位都会在锚点处打开就地卡片；点关闭按钮、再点该高亮、点其他正文或按 Esc 收起。编辑已有批注时隐藏原卡片，输入框出现在原批注位置（有锚点时）并预填意见、主按钮变为「保存修改」，保存覆盖原记录并沿用 `createdAt`。
- **橙色强调**：批注内容区使用 `--dsh-desk-annotation-accent` / `-ink` / `-soft`（来自官方 warning / amber 语义 token）：原生高亮、卡片与 composer 左竖线 / 暖色底、卡片链接、「批注」浮钮、底部草稿列表序号 / 引用竖线 / 定位 hover 均为橙色；深色 / 浅色主题自动切换。会话列表批注图标与启动提示保持官方蓝色，diff 红绿保持原样。
- **底部浮层层级**：底部批注 / 改动 / 记录浮层打开时，Registry 中清空高亮；底部浮层 `z-index: 20` 压过内联浮层 / 底栏。内联浮层不再在 `[data-overlay]` 时被整体隐藏。
- 启动提示（spec 18）显示在批注模式内容区顶部；预览内不显示「只读」提示。
- 不引入新依赖；渲染器仍用官方 `MarkdownText`（不解析 mdast 位置、不改官方组件）。

## 涉及文件

- `src/client/notebook/review/anchor-source.ts`（新）：Markdown 源码行号归一化、渲染文本出现枚举、上下文 / 行号配对、`chooseRemappedOccurrence` 多信号选择、`makeTextAnchor`。
- `src/client/notebook/review/inline-anchor.ts`：`createReviewTextIndex`、`anchorMatchesQuote`、`measureRangeAnchor`、`anchorForRange(..., source?)`、`locateAnchorInSource`、`lineOfRange`。
- `src/client/notebook/review/hooks/useReviewAnchors.ts`：构建文本索引、按当前文档解析 / 重映射、写回升级锚点、按解析结果归组、注册 / 清理 CSS Highlights、点击命中。
- `src/client/notebook/review/hooks/useReviewInteraction.ts`：选区提取带行号 / 上下文的 `textAnchor`、保存时保留锚点、重映射后写回、列表定位 / 删除按解析后的 group、列表编辑先关浮层。
- `src/client/notebook/review/hooks/useReviewDocument.ts`、`src/client/notebook/review/submitted.ts`：文件内容变化时只清理已提交批注（`unsubmittedAnnotations`），保留未提交批注。
- `src/client/notebook/review/hooks/useReviewSidebarLayout.ts`（新）：`stackFollowItems`、`followLeaderPath`、`computeFollowLayout`、`useReviewFollowLayout`；文档坐标跟随轨道、滚动同步、引导线（不承载输入框）。
- `src/client/notebook/review/components/ReviewSidebar.tsx`、`ReviewLeaders.tsx`、`sidebar-groups.ts`、`sidebar-mode.ts`：列表 / 跟随两态侧栏、锚点分组、引导线 SVG、`localStorage` 模式记忆。
- `src/client/notebook/review/components/InlineAnnotations.tsx`：所有宽度都渲染当前打开的卡片 / 输入框 / 选区「批注」浮钮，按活动 Range 在内容坐标测量；无锚点 composer 走可见 fallback。
- `src/client/notebook/review/components/ReviewDocumentView.tsx`：用 `.dsh-desk-review-markdown` 包住 `MarkdownText`。
- `src/client/notebook/review/ReviewTab.tsx`、`types.ts`、`format.ts`、`review-styles.ts`：传递新锚点 / Range / openGroup / selectionRange，始终渲染 InlineAnnotations，右栏只接收分组 / 定位 / 编辑 / 删除回调；接入宽屏侧栏与跟随引导线，移除像素 mark 样式并加无锚点兜底。
- `src/notebook-contract.ts`：`DraftAnnotation.textAnchor?: DraftTextAnchor`；`DraftTextAnchor` 新增可选 `before/after/startLine/endLine`；`quoteOccurrence` 保留给旧数据读取。
- `test/client/review-anchor-source.test.ts`（新）、`review-inline-anchor.test.ts`、`review-format.test.ts`、`review-submitted.test.ts`、`review-sidebar.test.ts`、`review-edit-mode.test.ts`、`test/structure/revision-toolbar.test.ts`。

## 验收

1. 修订 tab 批注模式 / 独立笔记批注页只显示渲染后的 Markdown；选中正文 → 浮动「批注」→ 写意见 → 保存，底部计数与「批注草稿」浮层可见。
2. 新批注保存 `textAnchor`（start/end/documentHash/before/after/startLine/endLine）与顶部 `startLine/endLine`；重复引用的两处可以带各自正确的源码行号与上下文，不因为源码里重复出现而不带行号。
3. 同一句重复引用时，渲染文本偏移 + 保存的上下文 + 行号能够定位到原选区；前面的文字增删 / 文档前面插入若干行 / 其他位置被 AI 修改后，只要引用仍在且上下文或行号能唯一确认，批注自动跟随新位置并回写新锚点，不串到相邻的相同引用。
4. 引用本身被 AI 改掉、引用仍在但上下文与行号都不足以唯一确认时，不猜位置：批注保留，不画高亮，列表标灰禁用，跟随模式提示可切列表；用户手动编辑 / 重建后恢复。
5. 文件内容变化后，已交给 AI 且提交哈希过期的批注被清理；尚未提交的待处理批注不被清掉，仍按第 3 / 4 条处理。
6. 没有 `textAnchor` 的旧草稿仍能按 quote + occurrence 显示 / 定位；带 `textAnchor` 但偏移校验失败的旧数据不会静默跳回第一处，只在上下文 / 行号足以唯一确认时重映射。
7. 批注草稿浮层可编辑 / 删除草稿，编辑覆盖原记录并沿用 `createdAt`；从列表点编辑会收起列表并立即看到输入框。找不到预览锚点的草稿仍能从列表编辑：显示可见的兜底输入框，可取消 / 保存。
8. 同一处可继续新增重复批注；高亮只注册一份，展开卡片列出全部批注并可逐条编辑 / 删除；底部浮层打开时不出现高亮穿透菜单。
9. 宽屏 `>= 920px` 时右侧批注栏可用：列表 / 跟随 tab 可切换且记住选择；列表可定位，当前组高亮；跟随模式下批注卡与正文同步滚动、按锚点文档位置排列且不重叠；引导线从高亮最后一行底部出发，只用横平竖直的虚线直线，经侧栏内侧的留白通道进入，同一锚点多条批注在批注栏内分叉到各批注行；只在锚点与卡片均可见时绘制，活动侧栏组与引导线同步；窄屏自动隐藏右栏，就地弹窗行为一致。
10. 宽屏列表 / 跟随两种模式下，新建和编辑都用正文当前选中 / 高亮位置的就地输入框，与无右栏时一致：输入框 / 卡片不进入右栏、不因右栏存在而重排滚动正文；输入框过长只在正文视口内滚动到可见；保存后输入框关闭，新 / 修改的批注出现在右栏（窄屏只留高亮）。未定位批注提示可切到列表。底部批注 / 改动 / 记录浮层打开时侧栏不重排，只隐藏引导线 / 高亮；关闭后恢复。
11. 批注强调色在深浅主题使用 warning 橙色 token，diff 红绿与官方蓝色按钮不受影响；操作按钮同高对齐。
12. 选中文字后出现的「批注」浮钮定位在 `.dsh-desk-review-rendered` 的内容坐标里，随正文滚轮与选中文字一起移动，不再停在某个视口位置；点击后打开就地输入框。
13. `verify` 全绿（typecheck / build / test / package），并已在浏览器验证重复引用新增、文档插入行后自动重映射、引用被改掉后保留未定位提示、跟随模式滚动 / 引导线、选区浮钮随滚动、列表 / 跟随两种模式下的就地新建与编辑以及保存后归位。

## 非目标

- 不把行号单独当主锚点；行号与引用、上下文一起校验，任何单独信号都不足以在多个候选间乱猜。
- 不做渲染文字与源码字符级的精确位置映射；行号映射是去 Markdown 标记后的规范化映射，围栏代码块保持原文，表格 / 链接等复杂结构可能无法得到行号但不会因此错位。
- 不做引用文本被改掉后的模糊重映射（例如整句重写）；此时保留未定位并提示用户，不用近似匹配猜测。
- KaTeX 公式等会把同一内容渲染成多套文本节点（MathML + 视觉 HTML）并改变 `Selection.toString()` 的拼接结果；跨公式 / 公式内选区当前可能无法解析为文本锚点，需要后续单独映射，不在本轮自动验证通过范围内。
- 宽屏侧栏的显示阈值 `920px`、宽度 `272px` 目前是固定常量，尚无手动折叠 / 展开按钮或拖拽调宽。
- 不改提交协议与 `annotationMessage` 规则；`quoteOccurrence` 只保留读取旧数据。
- 不保留源码批注模式或源码只读查看入口；不新增依赖。
