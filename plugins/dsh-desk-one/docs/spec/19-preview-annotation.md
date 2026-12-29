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
- **新建批注与选区按钮始终就地；原有批注按是否有右栏归位**：`InlineAnnotations` 始终挂在 `.dsh-desk-review-rendered` 滚动容器内，用内容坐标定位。选区「批注」浮钮按当前选区实时 Range 用 `measureRangeStartAnchor` 测量首个可见文本片段（`getClientRects()` 的第一个非零矩形），横向上对齐选中文字第一个字符所在的位置，而不是多行选区并集包围盒的最左边界；不再保存选区时的视口 `rect`，随正文原生滚动，不会因为滚轮而与选中文字脱节。批注卡片 / 新建输入框仍用 `measureRangeAnchor` 的选区包围盒定位在下方。**新建批注**的输入框始终出现在当前选区下方（有右栏、列表或跟随时也一样），不进入右栏，也不会因为右栏而重排、额外滚动正文。宽屏有右栏时，**原有批注**的打开卡片 / 编辑输入框只在右栏出现（`showExisting={!wide}` 使 `InlineAnnotations` 不渲染正文里的重复卡片 / 输入框）；窄屏没有右栏时原有批注仍在正文原位弹出卡片 / 输入框。容器 / 正文尺寸变化由 ResizeObserver 重测当前就地显示项，不再保存全量 placements 或 `composerAnchor`；窄屏打开卡片 / 输入框后若超出预览可视区，只在预览容器内按需滚动到完整可见，不会滚动整页。
- **宽屏右侧批注栏（列表 / 跟随）**：
  - `.dsh-desk-review-stage` 的宽度达到 `920px` 时（`useWideLayout` + ResizeObserver），批注区切换为 Word 式双栏：左侧仍是 Markdown 正文，右侧固定 `272px` 宽的「批注」栏（浅色底 + 橙色左竖线）。右栏承载已保存批注的打开 / 定位 / 编辑 / 跟随；点击高亮或右栏条目只在右栏高亮活动组，不再在正文锚点处重复弹出已有卡片。宽屏编辑**原有批注**仍用右栏输入框：列表在列表末尾显示、跟随替换该锚点的卡片。**新建批注**始终用正文选区处的就地输入框（与右栏无关），保存后再归位到右栏列表 / 跟随轨道；窄屏无右栏时原有批注仍沿用原来的就地卡片 / 输入框。低于阈值时自动隐藏右栏；原有批注改回正文就地交互。阈值和宽度为组件常量，不写偏好设置。
  - 栏头有「列表 / 跟随」两个 tab（`role="tablist"`）；选择写入 `localStorage` 的 `dsh-desk-one.review-sidebar-mode.v1`，缺省为列表。旧值 / 非法值折算到列表。
  - **列表**：按锚点分组列出全部批注（行号 + 引用 + 意见 + 编辑 / 删除），无锚点批注也列出并标灰、禁用定位；点击任一条会在正文滚动定位并高亮对应锚点（多批注同锚点一起高亮），当前活动分组橙色描边，不在正文另开卡片。点击「编辑」在右栏（列表末尾）显示输入框并预填原意见；正在写批注（新建或编辑原有）时侧栏的定位按钮禁用，避免丢输入。新建批注输入框不在右栏。
  - **跟随**：侧栏 body 是一块随正文滚动的批注轨道（`.dsh-desk-review-follow-canvas`，高度覆盖文档滚动高度）。每个已解析批注按「锚点当前文档位置 + 侧栏相对正文的顶部偏移」绝对定位；按锚点文档序排列，间距 `8px`，相邻重叠时只向下顺延，不反向压到视口顶部；文档源滚动时侧栏 `scrollTop` 与正文同步，在侧栏上滚轮也会转发给正文，正文滚动时批注卡随锚点自然进出视口，不再出现把所有卡片挤到一屏里、硬塞到底部、重叠或闪烁隐藏的问题。
  - 跟随模式给每个与正文视口相交的锚点画引导线（stage 内一层 `pointer-events: none` 的 SVG）。锚点取高亮范围**最后一行**（可见范围内最靠下、最靠右的行盒）的底部右角，先向下落 3px，再只走横平竖直的直线：沿该行下方的行间空隙横向走到侧栏内侧左缘 2px 的留白通道，沿通道竖直到各批注行的高度，再水平进入批注卡。线条用虚线绘制（`stroke-dasharray: 4 4`），不画曲线或斜线，长竖段在正文栏之外的侧栏通道里，不压住其他文字。同一锚点的多条批注在卡片内逐行显示时，一条主虚线在批注栏区域开始分叉，分别连到每条批注行的左侧；输入框 / 无批注行时退回卡片上半部的单端点。活动卡片 / 输入框的引导线加粗并提亮；只有卡片与锚点当前都在视口内才画，避免长线跨出可见区。引导线只作视觉关联，不写回数据。
  - 跟随卡片展示行号（当前解析行，文档改动后随重映射更新）、引用（两行截断）与意见；`.dsh-desk-review-aside-body` 在跟随模式隐藏滚动条并保持 `overflow-y: auto`，避免双滚动条。未解析批注不进入轨道，栏头下方出现提示条「有 N 条批注无法定位，可切到列表查看」+「列表」按钮。没有可定位批注时显示空态。
  - 跟随轨道承载**原有批注**的编辑输入框：点击「编辑」后替换该锚点的卡片为输入框（hook 在输入框超出侧栏视口时只在预览容器内滚动正文把它完整露出）；保存后恢复卡片并更新。**新建批注**不进入跟随轨道，始终在正文选区处就地输入，保存后按跟随规则出现卡片；因此打开新建输入框不会重排侧栏或为了露出侧栏编辑器而滚动正文。
  - 底部批注 / 改动 / 记录浮层打开时只清空高亮、隐藏引导线，不卸载跟随布局或让侧栏重排；关闭浮层后高亮 / 引导线恢复。
- **宽屏 Markdown 目录栏**：`.dsh-desk-review-stage` 的宽度达到 `1180px` 时，在正文左侧再显示 `200px` 宽的「目录」栏（`ReviewOutline`）；`920–1179px` 只显示右侧批注栏，`< 920px` 两者都隐藏。目录从渲染后的 `.dsh-desk-review-markdown` 读取 `h1`–`h6` 标题（`innerText` 折叠空白），按文档顺序列出并按最小标题级别缩进（最多 4 级）；`MutationObserver` 在标题异步渲染 / 重排后重建，没有标题时不渲染目录栏。正文滚动时按容器上部 56–140px 的阅读线取最后一个越过的标题作为当前章节（滚动到底时取最后一个），当前项带 `data-active` 与 `aria-current="location"`，以官方蓝色浅底 + 左侧竖条高亮；目录列表自身在上 / 下边界自动滚动，保证当前项可见。点击目录项会把对应标题滚动到容器上部约 28–72px 的舒适位置并立即高亮；目录只影响正文滚动，不改变批注锚点 / 高亮 / 跟随轨道的逻辑。
- **编辑与无锚点兜底**：
  - 从底部列表点「编辑」会先收起底部浮层，再打开批注输入框并预填原意见：宽屏有右栏时输入框回到右栏（列表末尾 / 跟随替换该锚点卡片），窄屏仍在正文锚点处就地打开；不会再出现列表开着、整层被隐藏导致看不见输入框的情况。
  - 锚点找不到（旧草稿引用失效、文档改动后无法唯一确认、直接失败）仍可点列表「编辑」：输入框以预览区顶部的可见兜底浮层出现（`.dsh-desk-review-inline-fallback`），有内容取消仍二次确认；可正常保存 / 取消，不会进入没有输入框却拦住新选区的状态。没有锚点时表单不带行号，不再把旧行号当确定位置展示。
  - 保存后输入框关闭只留高亮（有右栏时批注归位到右栏，窄屏保持高亮）；宽屏点高亮文字或从列表定位只在右栏高亮活动组、不在正文另开卡片；窄屏点高亮或定位会在锚点处打开就地卡片；点关闭按钮、再点该高亮、点其他正文或按 Esc 收起。编辑已有批注时宽屏隐藏右栏原卡片 / 输入框替换在右栏（列表末尾或跟随卡片位置），窄屏隐藏原卡片并让输入框出现在原批注位置（有锚点时），都预填意见、主按钮变为「保存修改」，保存覆盖原记录并沿用 `createdAt`。
- **橙色强调**：批注内容区使用 `--dsh-desk-annotation-accent` / `-ink` / `-soft`（来自官方 warning / amber 语义 token）：原生高亮、卡片与 composer 左竖线 / 暖色底、卡片链接、「批注」浮钮、底部草稿列表序号 / 引用竖线 / 定位 hover 均为橙色；深色 / 浅色主题自动切换。会话列表批注图标与启动提示保持官方蓝色，diff 红绿保持原样。修订工具栏的「批注 / 编辑」切换采用统一颜色语义：**批注 = 橙色**（选中态指示底用官方 warning tertiary，图标用 warn primary，文字用 warn label），**编辑 = 蓝色**（选中态指示底用官方 business tertiary，图标和文字用 business primary）；切换条根节点带 `dsh-desk-edit-modes-${view}` 状态类，未选中的一项保持中性灰，深浅主题跟随官方 token 自动切换。
- **浮层层级**：内联批注层 `z-index: 10` 压在官方代码块吸顶顶栏（sticky banner `z-index: 6`）之上，避免选区「批注」按钮、新建批注输入框与原有批注卡片被代码块顶栏遮挡；底部批注 / 改动 / 记录浮层打开时，Registry 中清空高亮，底部浮层 `z-index: 20` 压过内联层 / 底栏。内联浮层不再在 `[data-overlay]` 时被整体隐藏。
- 启动提示（spec 18）显示在批注模式内容区顶部；预览内不显示「只读」提示。
- 不引入新依赖；渲染器仍用官方 `MarkdownText`（不解析 mdast 位置、不改官方组件）。

## 涉及文件

- `src/client/notebook/review/anchor-source.ts`（新）：Markdown 源码行号归一化、渲染文本出现枚举、上下文 / 行号配对、`chooseRemappedOccurrence` 多信号选择、`makeTextAnchor`。
- `src/client/notebook/review/inline-anchor.ts`：`createReviewTextIndex`、`anchorMatchesQuote`、`measureRangeAnchor`、`anchorForRange(..., source?)`、`locateAnchorInSource`、`lineOfRange`。
- `src/client/notebook/review/hooks/useReviewAnchors.ts`：构建文本索引、按当前文档解析 / 重映射、写回升级锚点、按解析结果归组、注册 / 清理 CSS Highlights、点击命中。
- `src/client/notebook/review/hooks/useReviewInteraction.ts`：选区提取带行号 / 上下文的 `textAnchor`、保存时保留锚点、重映射后写回、列表定位 / 删除按解析后的 group、列表编辑先关浮层。
- `src/client/notebook/review/hooks/useReviewDocument.ts`、`src/client/notebook/review/submitted.ts`：文件内容变化时只清理已提交批注（`unsubmittedAnnotations`），保留未提交批注。
- `src/client/notebook/review/hooks/useReviewSidebarLayout.ts`（新）：`stackFollowItems`、`followLeaderPath`、`computeFollowLayout`、`useReviewFollowLayout`；文档坐标跟随轨道、滚动同步、引导线，以及宽屏原有批注编辑输入框替换卡片与可见性调整（新建批注不进入侧栏）。
- `src/client/notebook/review/components/ReviewSidebar.tsx`、`ReviewLeaders.tsx`、`sidebar-groups.ts`、`sidebar-mode.ts`：列表 / 跟随两态侧栏、锚点分组、已有批注编辑输入框、引导线 SVG、`localStorage` 模式记忆。
- `src/client/notebook/review/components/InlineAnnotations.tsx`：始终渲染选区「批注」浮钮与新建输入框；原有批注的打开卡片 / 编辑输入框由 `showExisting` 控制（仅窄屏渲染）；按活动 Range 在内容坐标测量，无锚点 composer 走可见 fallback。
- `src/client/notebook/review/components/ReviewDocumentView.tsx`：用 `.dsh-desk-review-markdown` 包住 `MarkdownText`。
- `src/client/notebook/review/outline.ts`、`hooks/useReviewOutline.ts`、`components/ReviewOutline.tsx`（新）：h1–h6 提取、当前章节计算、目录跟随滚动、点击跳转。
- `src/client/notebook/review/hooks/useWideLayout.ts`：新增 `OUTLINE_SIDEBAR_MIN_PX = 1180`、`OUTLINE_SIDEBAR_WIDTH_PX = 200`、`isWideOutlineLayout`。
- `src/client/notebook/review/ReviewTab.tsx`、`types.ts`、`format.ts`、`review-styles.ts`：传递新锚点 / Range / openGroup / selectionRange，始终渲染 InlineAnnotations 并传 `showExisting={!wide}`，只把已有批注的编辑输入框传给右栏（新建批注始终就地）；接入宽屏侧栏与跟随引导线，移除像素 mark 样式并加无锚点兜底。
- `src/notebook-contract.ts`：`DraftAnnotation.textAnchor?: DraftTextAnchor`；`DraftTextAnchor` 新增可选 `before/after/startLine/endLine`；`quoteOccurrence` 保留给旧数据读取。
- `test/client/review-anchor-source.test.ts`（新）、`review-outline.test.ts`（新）、`review-inline-anchor.test.ts`、`review-format.test.ts`、`review-submitted.test.ts`、`review-sidebar.test.ts`、`review-edit-mode.test.ts`、`test/structure/revision-toolbar.test.ts`。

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
10. 宽屏列表 / 跟随模式：新建批注始终在正文选区处就地输入，不进入右栏、不重排轨道、不因右栏额外滚动正文，保存后关闭输入框并归位到右栏；点击右栏条目 / 高亮只高亮右栏活动组，不在正文重复出现原有卡片；编辑原有批注时输入框在右栏（列表末尾 / 跟随替换卡片）而不在正文；窄屏无右栏时原有批注的卡片 / 输入框仍在正文原位。未定位批注提示可切到列表。底部批注 / 改动 / 记录浮层打开时侧栏不重排，只隐藏引导线 / 高亮；关闭后恢复。
11. 批注强调色在深浅主题使用 warning 橙色 token，diff 红绿与官方蓝色按钮不受影响；操作按钮同高对齐。
12. 选中文字后出现的「批注」浮钮定位在 `.dsh-desk-review-rendered` 的内容坐标里，随正文滚轮与选中文字一起移动，不再停在某个视口位置；点击后打开就地输入框。
13. 宽度达到 `1180px` 时左侧显示 Markdown 目录栏（和右侧批注栏并存），`920–1179px` 只显示右侧批注栏，低于 `920px` 两者都不显示。目录按文档顺序完整列出当前标题并按 h1–h6 层级缩进；正文滚动时只高亮当前章节，目录列表自身滚动以保持当前项可见；点击目录项把对应标题滚到正文上部约 28–72px 并立即高亮。没有标题的文档不显示空目录。
14. `verify` 全绿（typecheck / build / test / package），并已在浏览器验证重复引用新增、文档插入行后自动重映射、引用被改掉后保留未定位提示、跟随模式滚动 / 引导线、选区浮钮随滚动、列表 / 跟随两种模式下的就地新建与编辑以及保存后归位、目录当前章节跟随与点击跳转。

## 非目标

- 不把行号单独当主锚点；行号与引用、上下文一起校验，任何单独信号都不足以在多个候选间乱猜。
- 不做渲染文字与源码字符级的精确位置映射；行号映射是去 Markdown 标记后的规范化映射，围栏代码块保持原文，表格 / 链接等复杂结构可能无法得到行号但不会因此错位。
- 不做引用文本被改掉后的模糊重映射（例如整句重写）；此时保留未定位并提示用户，不用近似匹配猜测。
- KaTeX 公式等会把同一内容渲染成多套文本节点（MathML + 视觉 HTML）并改变 `Selection.toString()` 的拼接结果；跨公式 / 公式内选区当前可能无法解析为文本锚点，需要后续单独映射，不在本轮自动验证通过范围内。
- 宽屏侧栏的显示阈值 `920px`、宽度 `272px` 目前是固定常量，尚无手动折叠 / 展开按钮或拖拽调宽。
- 不改提交协议与 `annotationMessage` 规则；`quoteOccurrence` 只保留读取旧数据。
- 不保留源码批注模式或源码只读查看入口；不新增依赖。
- 宽屏有右栏时不在正文里同时重复显示原有批注的打开卡片或编辑输入框；只有新建批注始终使用正文就地输入框。
