# ✨ Desk One

**dsh-sparrow** 是一个 DeepSeek Harness（DSH）插件合集，其中 **Desk One（同桌）** 是核心插件。

[![Version](https://img.shields.io/github/package-json/v/peiyucn/dsh-sparrow?color=007ec6)](https://www.npmjs.com/org/dsh-sparrow) [![CI](https://img.shields.io/github/actions/workflow/status/peiyucn/dsh-sparrow/ci.yml?branch=main&label=ci)](https://github.com/peiyucn/dsh-sparrow/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/peiyucn/dsh-sparrow)](https://github.com/peiyucn/dsh-sparrow/blob/main/LICENSE)

简体中文 | [English](README.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

**同桌（Desk One）—— 和 harness 共用的一张办公桌。**

![Desk One 主视觉](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-desk-one-hero.png)

[Desk One 文档](plugins/dsh-desk-one/README.zh-CN.md) · [插件市场](https://dsh.pyai.site/)

## 它是什么

* 笔记批注与文件编辑：把一个已注册的 DSH 工作区链接为笔记库，浏览其中的 Markdown / 文本文件，选中文字做批注——精确行号、按会话的本轮基线，批注默认留在当前会话。`.md` / `.markdown` / `.txt` 文件还可以在右栏 tab 里编辑，支持显式保存、浏览器本地草稿与冲突处理。不依赖 git，也没有新建笔记表单。
* 便签墙：自由摆放的贴纸画布，支持就地编辑、拖动、改大小、换颜色、调层级和垃圾桶；**Smash!** 二次确认后把整墙清进垃圾桶。
* 任务板：待办 / 进行中 / 完成三个泳道，支持颜色、按天截止、指针拖拽、一层分组与完成列存档；卡片可用 **@** 关联 DSH 会话，点关联会话可查看其子智能体、Timeline 任务树与后台任务。
* 日程聚合：企业微信、iCloud 与 Outlook 个人（Microsoft Graph）日历，以及公开 ICS 订阅，汇总成「开始 / 今日 / 近期」+ 月历 / 周历 / 列表。
* 会话管理：活跃会话按工作区分组，另有归档 / 游离 / 回收站分区，可还原或彻底删除。

## 环境要求

* DSH >=0.4.1-alpha.1 <0.4.2-0，覆盖 0.4 系列。
* Node.js ^24.22.3 || >=26.13.1，与 DSH 0.4 一致。
* 便签、任务板与会话管理不需要联网或账号配置；**日程聚合**需要先在面板里连接至少一个来源（企业微信 CalDAV 同步密码、iCloud App 专用密码，或 Outlook 个人账号的 Microsoft 登录），公开 ICS 订阅也在同一设置页添加。

## 安装

* 打开 **插件 → 添加插件**，输入 `@dsh-sparrow/dsh-desk-one`，按安装 / 启用流程操作。
* 或先在 **插件 → 实验性插件** 开启 **自定义插件索引**，再打开 **插件 → 发现**，添加索引源 `https://dsh.pyai.site/market/index.json`，搜索 **同桌** 并从卡片安装。
* 安装后重启 DSH；只刷新浏览器不够，客户端 bundle 由宿主启动时读入。

## 与 harness 一起

同桌是为「你」和 harness 两边一起用设计的。面板写入的同一套对象，也通过随包 skill 和 **20 个 agent 工具** 暴露给 harness：在对话里说一声，harness 改的就是面板里看到的那些对象。

* **`desk-one` skill**（默认开启，`/` 里也能找到）教 agent 什么时候用便签、任务、分组、日程查询或笔记页，以及 `list → revision → update` 流程；同时守住笔记边界：`desk_page_list` 只检索面板当前链接的工作区，不写文件。
* **关联任务状态维护**：对话关联到任务后，助手会随实际进展持续维护同一任务：开始、受阻、恢复或完成工作时更新状态；已完成任务出现后续修改时，可恢复同一任务，不留下过时卡片。状态依据实际进展与你的操作更新，不会仅因会话处于活跃状态而改变。
* **20 个工具与面板共用同一套存储和 revision 校验。** 便签、任务、分组的编辑都带 revision 校验，agent 和面板不会静默互相覆盖；版本落后会直接报冲突。

| 分组 | 工具 | harness 能做什么 |
| :--- | :--- | :--- |
| 便签（4） | `desk_note_add` · `desk_note_list` · `desk_note_update` · `desk_note_delete` | 新建、列出、编辑（含置顶 / 垃圾桶）与删除。 |
| 任务（6） | `desk_task_add` · `desk_task_list` · `desk_task_update` · `desk_task_complete` · `desk_task_archive` · `desk_task_delete` | 新建、列出、编辑、完成与存档；只有完成列能存档；仅在你明确要求时删除。 |
| 分组（6） | `desk_group_add` · `desk_group_list` · `desk_group_update` · `desk_group_move` · `desk_group_archive` · `desk_group_delete` | 一层任务分组，含整组跨列移动。 |
| 日程（3） | `desk_schedule_list` · `desk_schedule_sync` · `desk_schedule_connections` | 读取镜像、触发同步、查看连接状态；外部日历始终只读。 |
| 笔记（1） | `desk_page_list` | 只读检索当前链接的笔记库。 |

这就是「与 harness 一起」的部分：**你说，它做。** 加一张卡、整理便签墙、汇总本周，或找出你正在批注的那篇笔记，都可以直接在对话里说。

## 数据与隐私

* 便签、任务、日程镜像、批注记录与会话索引行都保存在 profile 级 `desk_one` DSH 存储域；日程只是只读镜像，不会回写。
* 日程凭据（同步密码 / OAuth refresh token / 订阅链接）只保存在官方凭据库（`ctx.credentials`）；记录里只留引用名，不写日志、HTML 或导出文件。
* 面板只调用插件自己的 host 路由 `/api/desk-one`（会话在 `/api/desk-one/sessions/*`，日程在 `/api/desk-one/schedule/*`，批注在 `/api/desk-one/notebook/*`）；客户端不直接接触存储。
* 会话索引只存外键元数据、不复制对话内容；会话关联只存不透明 id。
* Timeline 启用时，任务树标题、状态与进度只在需要时读取所属会话的 Timeline 投影用于展示，Desk One 不保存它们。

## 已知限制

* 日程是**只读**聚合：不支持本地新建事件、写回外部日历或把自己日历发布 / 导出为 iCalendar 订阅源；订阅外部公开 ICS 已支持。
* 日程来源受各自服务约束：企业微信重新获取同步密码会作废旧密码；iCloud App 专用密码在改 Apple 主密码后失效；Outlook 令牌失效后需要重新授权。
* 任务拖拽只支持指针操作，不支持键盘排序。
* 会话关联目前只做展示与跳转：会话开始 / 结束时不会自动推进卡片状态。
* Agent 工具创建的便签只有自动摆放的坐标，拖一次之后坐标才归你；窗口变小时保存的坐标会临时夹在可见区内，空间恢复后回到原位。
* 笔记批注需要链接笔记库。文件编辑只覆盖已存在的 `.md` / `.markdown` / `.txt` 文件：不支持新建、重命名或删除文件，不支持其他扩展名，也不会自动保存到磁盘。

## 开发

* 单插件检查：在本目录跑 `npm run verify`（类型检查、构建、测试、打包检查）。
* 仓库级检查：在仓库根跑 `npm run verify`。

## 同桌之外

同桌就是上面这一页。下面三个工具是独立插件，需要哪个就按同样的方式在插件管理器里搜索包名安装。

| 插件 | 包名 | 是什么 |
| :--- | :--- | :--- |
| [dsh-chat-fim](plugins/dsh-chat-fim/README.zh-CN.md) | `@dsh-sparrow/dsh-chat-fim` | DeepSeek FIM（Beta）输入框续写联想；停顿出卡，Tab 采纳。 |
| [dsh-codebuddy-credits](plugins/dsh-codebuddy-credits/README.zh-CN.md) | `@dsh-sparrow/dsh-codebuddy-credits` | 把公司 CodeBuddy 额度接成 DSH LLM provider，显示额度与每轮积分。 |
| [dsh-theme-tone](plugins/dsh-theme-tone/README.zh-CN.md) | `@dsh-sparrow/dsh-theme-tone` | 在 DSH 明暗主题上加色调皮肤，并优化对话区布局。 |

## 已退役

退役插件会从源码树删除，也不再维护：

* `dsh-nav-pin` 与 `dsh-vision-bridge`——2026-10-27 删除
* `dsh-file-manage`——2026-10-31 删除
* `dsh-archive-manage`——2026-11-15 退役

## License

MIT
