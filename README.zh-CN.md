# DSH-LHG-Utils（v27.1.3-lhg）

[English](README.md)

**LHG Utils** 为 DeepSeek Harness 提供侧边对话、原文批注、思考强度快捷键、外观切换和 `/recap`。

## 快速切换外观

会话标题栏右侧新增官方线性图标，点开可选择「浅色 / 深色 / 跟随系统」，当前选项打勾。直接共用并同步官方外观设置，由宿主负责保存与跟随系统；无 emoji、不另存配置、不新增快捷键。

## /recap

在主对话输入 `/recap` 并按 Enter，或在原生 `/` 菜单选择它，即会填写并自动发送以下两行。仅打字不会发送；`/recap` 后附其他文字不会作为该命令触发。沿用宿主原生发送和失败处理，不添加全局按键监听或常驻提示词。

```text
1. 对话主线 recap，整理其中信息。
2. 给我对我最重要的信息。
```

## 安装与升级

仓库：[davidLi17/dsh-lhg-utils](https://github.com/davidLi17/dsh-lhg-utils)

本版适配 DeepSeek Harness 0.4.1-alpha.2。安装包为 `@davidli/dsh-lhg-btw`，组件和配置仍使用 `michengai-btw`。使用 GitHub 安装源 `github:davidLi17/dsh-lhg-utils#<commit>`，将 `<commit>` 替换为目标提交。首次引入 Typert 接口后请完全退出并重启 Desktop。

本插件使用官方侧边对话相同的服务名、资源和持久记录。请确保同一配置中只启用一个实现。使用内置批注时也请关闭独立的 `dsh-codex-annotations`。原有批注继续使用同一客户端的 `dsh-codex-annotations:v1:` 数据。

## 独立模块

设置中的 `btw`、`annotations`、`reasoningShortcuts` 分别控制侧边对话、原文批注和思考强度快捷键，默认全部开启。关闭批注保留已有数据。

### 侧边对话

主对话开始一轮后，单独输入 `/side` 或 `/btw`，也可按 Ctrl+Alt+S（Mac 为 ⌥⌘S）、点击右侧栏开始页卡片，或选中文字后点「侧边对话」。命令只支持单独使用，问题写在打开的侧边输入框中。

侧边对话继承当前历史，默认折叠。开始使用后，可从会话面板重开、重命名、复制 ID 或归档。关闭含未发送文字、引用或附件的标签后，可在当前窗口从父会话面板重开。请在退出或刷新前处理附件，附件仅在当前窗口保留。未使用的空白标签仍会自动归档。定稿回复可引用到主对话。两个会话共享工作区，默认只读由系统提示引导，文件修改会互相影响。

### 原文批注

选中助手回复并选择「添加到对话」，可填写评论后保存，或按 Enter 保存。光标回到主输入框，不自动发送；可继续收集多条批注，再从主输入框发送。编号引用与批注胶囊支持原文回跳。

### 思考强度快捷键

主会话输入框聚焦时：

- **Shift + ↑**：提高一个支持的思考等级。
- **Shift + ↓**：降低一个支持的思考等级。

档位完全取自当前模型的原生 `reasoning.efforts`，按数组顺序移动并提交原始 ID，不维护固定通用列表。`Major`、`Ultra`、`Off`、`Minimal` 等仅在模型实际声明时参与。当前档位优先采用会话 `reasoningEffort`；未显式选择时才回退到模型 `defaultEffort`。无法确定有效当前档位时不操作。

最高档和最低档不循环，不提交冗余请求。有效切换保留输入框焦点、草稿和光标位置，并通过原生模型选择器同步显示。连续按键按会话串行处理，等待选择状态确认；模型或选择被外部修改、请求失败或模块释放后，丢弃过期队列，避免旧模型档位作用于新选择。

只影响当前聚焦的主输入框及其所属会话。批注输入框、搜索、设置、终端、菜单展开和输入法组合输入期间均不触发；模型缺少有效档位时保留原生按键行为。实现复用 DSH 固定快捷键注册与会话模型目录，不添加全局自定义键盘监听器，也不替换原生模型选择器。

### Codex 订阅兼容

复用 `dsh-codex-subscription` 接入的 DSH 共享模型目录，包括 `openai-codex` 动态声明的思考档位；无需修改订阅插件源码，也不额外请求 ChatGPT API。切换保留 provider/model，仅调整思考强度，不修改 OAuth 状态、订阅额度、目录刷新、自定义输出详细程度或 Fast/Ultrafast 速度设置。注意宿主行为：DSH 原生 selectModel RPC 还会将所选 provider/model/effort 保存为后续会话的默认选择，且未提供仅当前会话的开关。本快捷键沿用这一原生行为；若不修改宿主，无法保证全局默认不变。发布前仍须使用实际安装的订阅插件完成验收。

## 构建与验证

```sh
npm ci
npm run check
npm run test:compat
```

`npm run check` 包含自动化测试与构建。GitHub 安装直接读取 `lib/index.js` 和 `lib/client.js`，修改源码后必须重新生成并提交 `lib` 产物。

Desktop 和 Web 实机交互需在安装后单独验证。

## 维护、来源与许可证

由 [davidLi17](https://github.com/davidLi17) 整合修改。原 BTW 插件作者为 [MichengAI](https://github.com/MichengAI/dsh-btw)，遵循 [Apache-2.0](LICENSE)。保留的技术身份用于安装升级兼容，不代表工具箱展示名称或当前整合维护者。

原文批注复用自 [dsh-codex-annotations](https://github.com/deepseek-harness-plugins/dsh-codex-annotations) 0.2.14 基线，并选取 0.3.0 的实用修复，更新来源截至提交 `ce3866ab877de7f402f1ee121ed858cd4871c3e7`，源码位于 `src/annotations`，遵循 MIT：**Copyright (c) 2026 deepseekharness-plugin contributors**。完整版权、许可与免责声明保留在 [ANNOTATIONS-LICENSE](ANNOTATIONS-LICENSE)。原作者归属和许可证声明全部保留。

侧边对话移植自 `@deepseek-ai/dsh-client-ui-sidechat@0.4.1-alpha.1`，源码与生成的接口文件位于 `src/sidechat`。Copyright (c) 2026 DeepSeek，见 [MIT 许可证](SIDECHAT-LICENSE)。

### 批注引用（1.2.1）

发送批注时不再短暂闪出内部协议文本。AI 回复中的“注释 N”链接支持悬停预览原文/评论、点击回跳；编号从持久会话历史解析，清空浏览器缓存后仍能恢复。引用说明只附于包含真实批注载荷的模型侧用户文本，不注册全局批注系统提示段。每个这样的文本块附一份 117 字符引导，随正常历史读取保留，不改写持久消息。
