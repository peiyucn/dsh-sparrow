# CodeBuddy 额度（CodeBuddy Credits）

简体中文 | [English](README.md) | [GitHub](https://github.com/peiyucn/dsh-sparrow)

把**公司发的 CodeBuddy 额度**接成 DeepSeek Harness（DSH）的 LLM provider——
企业发放的 WorkBuddy/CodeBuddy 积分，在 DSH 里直接用。只用 API Key：
CodeBuddy 提供积分对应的模型推理，工具、权限与上下文都由 DSH 负责。

插件在 DSH 模型选择器里加一个 `CodeBuddy Credits` provider。

![会话页额度入口与面板](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-codebuddy-credits.png)

## 环境要求

- DSH >=0.3.0-alpha.1 <0.3.1-0
- Node.js ^24.22.3 || >=26.13.1，与 DSH 0.3 一致

## 安装

- 在 **插件 → 实验性插件** 开启 **自定义插件索引**，再打开 **插件 → 发现**，添加索引源 `https://dsh.pyai.site/market/index.json`，搜索 **CodeBuddy 额度** 并从卡片安装。
- 安装后重启 DSH；只刷新浏览器不够，客户端 bundle 由宿主启动时读入。

## 获取 API Key

1. 登录 CodeBuddy 平台：<https://copilot.tencent.com/profile/>（企业控制台：
   API 管理 → 访问密钥；国际版 <https://www.codebuddy.ai/profile/keys>）。
2. 创建密钥。企业密钥按账号签发，模型可用范围跟随账号权限。

## 使用

打开 **设置 → 模型**，在 **CodeBuddy Credits** 行粘贴 API Key 并保存，即可在 DSH 模型选择器中选用模型。CodeBuddy 的模型在模型选择器列表和输入框下方的当前模型里都会在名称前显示 CodeBuddy 图标；输入框下方名称后还会显示该模型的倍率与上下文容量两个小标签，便于区分同名的其它供应商模型。会话头部可查看额度与用量；Key 保存在 DSH 凭据库中。

## 截图

![设置 → 模型页的 CodeBuddy Credits 配置卡](https://raw.githubusercontent.com/peiyucn/dsh-sparrow/main/resources/dsh-codebuddy-credits-settings.png)

## 如实说明

- Key 是官方签发、认证方式是官方 IAM 文档明示的，但**对话接口本身没有公开的稳定性
  承诺**——本插件是第三方适配器，不是官方产品。
- 通过 Key 发起的请求会进入账号用量记录（企业用量控制台连提示词文本都可见）。
- 上游可能拒绝本插件的请求（报「未授权渠道」）。「自适应 API 拦截」默认开启，会尝试
  自动恢复；全部尝试失败时请求报错，需升级插件才能恢复。
- 该机制有代价：每次最多额外发 3 个请求，均会记入账号请求日志；恢复后的第一次回复
  会稍慢；该状态只在本次运行内有效，重启后可能再次尝试。
- 最坏情况下恢复会轻微改变模型行为（回答风格或工具使用习惯可能不同）；本机会话历史、
  用户消息与代码块不受影响。可在设置卡关掉「自适应 API 拦截」，改为直接报错。

## License

[MIT](./LICENSE)

## 更新日志

[CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)
