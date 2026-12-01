# 质感色调（Theme Tone）

简体中文 | [English](README.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

给 DSH 内置的深浅两套主题加上色调皮肤 —— DeepSeek Harness（DSH）Web 插件（dsh-sparrow 合集成员）。

![新建会话页的深色主题](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-theme-tone-dark.png)

## 环境要求

- DSH >=0.2.2-rc.3 <0.2.3
- Node.js ^24.22.3 || >=26.13.1，与 DSH 0.2.3 一致

## 安装

- 在 **插件 → 实验性插件** 开启 **自定义插件索引**，再打开 **插件 → 发现**，添加索引源 `https://dsh.pyai.site/market/index.json`，搜索 **质感色调** 并从卡片安装。
- 安装后重启 DSH；只刷新浏览器不够，客户端 bundle 由宿主启动时读入。

## 用法

打开 **设置 → 常规 → 色调**，为浅色或深色外观选择一款皮肤。每款包含配套配色、环境光与玻璃效果；选择**默认**即恢复官方外观。

## 设置

| 键 | 作用外观 | 默认 |
| :--- | :--- | :--- |
| lightTone | 浅色 | 默认 |
| darkTone | 深色 | 深空 |

## 浅色主题

![新建会话页的浅色主题](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-theme-tone-light.png)

## 已知限制

* 在 **VS Code 内置浏览器（Simple Browser / Electron webview，Chromium 内核较旧）** 里，**思考 / 流式输出期间同时打开菜单**（模型 / 权限 / FIM 列表）时，输入框上方可能偶发闪块；**外部 Edge / Chrome 无此问题**。这是 webview 合成器的已知限制，本版按原观感优先，未做规避。

## 卸载与残留

* 卸载即移除插件加的一切；设置行消失，外观回到官方
* 你的选择仍留在 `$DSH_HOME/settings.yaml` 的 `dsh-theme-tone` 段，但移除后不再生效；想清掉就删该段

**更新日志**：[CHANGELOG.zh-CN.md](https://github.com/peiyucn/dsh-sparrow/blob/main/plugins/dsh-theme-tone/CHANGELOG.zh-CN.md)
