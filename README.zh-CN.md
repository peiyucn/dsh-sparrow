# ✨ Desk One

**dsh-sparrow** 是一个 DeepSeek Harness（DSH）插件合集，其中 **Desk One（同桌）** 是核心插件。

[![Version](https://img.shields.io/github/package-json/v/peiyucn/dsh-sparrow?color=007ec6)](https://www.npmjs.com/org/dsh-sparrow) [![CI](https://img.shields.io/github/actions/workflow/status/peiyucn/dsh-sparrow/ci.yml?branch=main&label=ci)](https://github.com/peiyucn/dsh-sparrow/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/peiyucn/dsh-sparrow)](https://github.com/peiyucn/dsh-sparrow/blob/main/LICENSE)

简体中文 | [English](README.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

**同桌（Desk One）—— 和 harness 共用的一张办公桌。**

![Desk One 主视觉](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-desk-one-hero.png)

[Desk One 文档](plugins/dsh-desk-one/README.zh-CN.md) · [插件市场](https://dsh.pyai.site/)

## 它是什么

* 笔记审阅与文件编辑：把一个工作区链接为笔记库，在右栏审阅 tab 里选中文字批注，或编辑 `.md` / `.markdown` / `.txt` 文件；保存与还原显式操作，支持浏览器本地草稿和冲突处理。不依赖 git，也没有新建笔记表单。
* 便签墙：自由摆放的贴纸画布，支持就地编辑、拖动、改大小、换颜色、调层级和垃圾桶；**Smash!** 二次确认后把整墙清进垃圾桶。
* 任务板：待办 / 进行中 / 完成三个泳道，支持颜色、截止日期、指针拖拽、一层分组与完成列存档；卡片可用 **@** 关联 DSH 会话。
* 日程聚合：企业微信、iCloud 与 Outlook 个人（Microsoft Graph）日历，以及公开 ICS 订阅，汇总成「开始 / 今日 / 近期」与月历 / 周历 / 列表。页面可见时每 5 分钟自动同步；切回日程超过 1 分钟，或窗口 / 网络恢复时也会补同步。
* 会话管理：活跃会话按工作区分组，另有归档 / 游离 / 回收站分区，可还原或彻底删除。

## 环境要求

* DSH >=0.4.1-alpha.2 <0.4.2-0，覆盖 0.4 系列。
* 便签、任务板与会话管理不需要联网或账号配置；**日程聚合**需要先在面板里连接至少一个来源，公开 ICS 订阅也在同一设置页添加。

## 安装

* 打开 **插件 → 添加插件**，输入 `@dsh-sparrow/dsh-desk-one`，按安装 / 启用流程操作。
* 或先在 **插件 → 实验性插件** 开启 **自定义插件索引**，再打开 **插件 → 发现**，添加索引源 `https://dsh.pyai.site/market/index.json`，搜索 **同桌** 并从卡片安装。
* 安装后重启 DSH；只刷新浏览器不够，客户端 bundle 由宿主启动时读入。

## 与 harness 一起

同桌可以和 harness 一起用。直接在对话里说，harness 就会在同一个办公桌上帮你新增便签和任务、跟进关联任务、查看日程、检索笔记页。

* **关联任务状态维护**：对话关联到任务后，助手会随实际进展持续维护同一任务：开始、受阻、恢复或完成工作时更新状态；已完成任务出现后续修改时，可恢复同一任务，不留下过时卡片。
* **同一张桌子，不会静默覆盖**：harness 和面板共用同一套便签与任务，一边的修改不会悄悄覆盖另一边。

## 数据与隐私

* 你的便签、任务、批注记录、日程镜像与会话列表保存在 DSH profile 中。日程只是只读镜像，不会回写。
* 日程密码、登录令牌与订阅链接只保存在 DSH 凭据库，不会出现在 Desk One 数据、日志、界面或导出文件里。
* Desk One 只保存会话列表信息与关联的会话 ID，不保存对话内容；文件编辑草稿只存在当前浏览器的存储里，不在 DSH profile 或磁盘里。

## 已知限制

* 日程是**只读**聚合：不支持本地新建事件、写回外部日历或把自己的日历发布 / 导出为 iCalendar 订阅源；订阅外部公开 ICS 已支持。
* 任务拖拽只支持指针操作，不支持键盘排序。
* 会话关联目前只做展示与跳转：会话开始 / 结束时不会自动推进卡片状态。
* 笔记审阅需要链接笔记库。文件编辑只覆盖已存在的 `.md` / `.markdown` / `.txt` 文件：不支持新建、重命名或删除文件，不支持其他扩展名，也不会自动保存到磁盘。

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
