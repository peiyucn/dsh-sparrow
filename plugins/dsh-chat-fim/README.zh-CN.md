# 输入续写（Chat FIM）

简体中文 | [English](README.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

聊天输入框续写联想 —— DeepSeek Harness（DSH）Web 插件（dsh-sparrow 合集成员）。

打字停顿片刻，输入框上方会浮现一张建议卡，给出「接下来可能写的文字」：**Tab** 采用进草稿，**Esc** 丢弃。补全由 DeepSeek FIM 补全（Beta）驱动，续写直接站在你的角度接话。

![续写联想建议卡](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-chat-fim.png)

## 环境要求

- DSH >=0.4.0-alpha.1 <0.4.1-0
- Node.js ^24.22.3 || >=26.13.1，与 DSH 0.4 一致

## 安装

- 在 **插件 → 实验性插件** 开启 **自定义插件索引**，再打开 **插件 → 发现**，添加索引源 `https://dsh.pyai.site/market/index.json`，搜索 **输入续写** 并从卡片安装。
- 安装后重启 DSH；只刷新浏览器不够，客户端 bundle 由宿主启动时读入。

## 使用

在输入框工具行开启「✦ FIM」（默认关闭），打字停顿后按 **Tab** 采纳建议、**Esc** 关闭。旁边的菜单可选高 / 中 / 低灵敏度；续写复用 DSH 中已配置的 DeepSeek API Key。

采纳的文字会作为一个独立的撤销步骤插入。若草稿已变化或输入框已提交锁定，Tab 不会把建议写入；输入法组合期间的 Tab 交给输入法处理。

## 卸载与残留

* 插件不写任何文件、不改 `.dsh` 内部结构，只做网络转发；
* 唯一的持久状态是浏览器 localStorage 键 `dsh-chat-fim:enabled`（开关）与 `dsh-chat-fim:sensitivity`（触发灵敏度）。卸载后这两个键留在浏览器里、无害，介意可在 DevTools 中删除。

**更新日志**：[CHANGELOG.zh-CN.md](https://github.com/peiyucn/dsh-sparrow/blob/main/plugins/dsh-chat-fim/CHANGELOG.zh-CN.md)
