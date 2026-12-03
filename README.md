# deslop

让 Codex 中的 GPT 模型（尤其是 `gpt-6.2-astra`、`gpt-6.2-sol`、`gpt-6.1` 系列）**既保持简练，又说完整、自然的人话**。

`deslop` 只管**面向人的自然语言行文**（`commentary` 进度说明、`final` 最终回复、代码审查意见、交接文档、以及结构化产物中的自然语言说明字段），**完全不改动**代码风格、工程规则、`AGENTS.md` 或 Codex 内置的 `model_instructions_file`。

## 为什么 Codex 里的 GPT 经常“不说人话”？

结合 `codex-cli 0.173.0` 内置 `base_instructions` 与 GPT-6.2 的实际表现，生硬晦涩来自四股力量的叠加：

1. **思维链电报腔外泄（缺主谓宾）**：GPT-6.2 默认篇幅大幅压缩（Astra 约 `-40%`、Sol 约 `-34%`），极易把内部推理笔记直接输出成省略主语、施事与动作对象的“法条缩写腔”（例如：`“只有盐重且缺少组成规格时，停在盐重。”`）。
2. **内置标点禁令把句子挤碎**：Codex 内置 `## Writing style` 明确禁止正文中出现分号，并禁止用冒号引出解释或列表标签后的说明（`Do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels`），导致中文技术表达被迫堆叠生硬的定语或断成碎句。
3. **内置末尾报账指令制造废话**：Codex 内置 `## Final answer` 强制要求在最终回复重复所有未经明确指示的细小决定，导致结尾常多出 `“未修改 X、未提交 Git、其余文件保持不变”` 等流水账，挤占真正用于把话说清楚的篇幅。
4. **`AGENTS.md` 位于 `user` 消息层且长程衰减**：Codex 把 `AGENTS.md` 放在会话开头的 `user` 消息中，优先级低于 `developer` 指令；叠加多轮工具调用后，静态文风要求很容易被推理草稿覆盖。

## 设计取舍（对比 `ponytail` 与 `gpt-with-taste`）

- **参考 `ponytail` 的轻量插件挂载，但去掉代码极简副作用**：通过标准 Codex 插件生命周期钩子注入，不替换 `model_instructions_file`（避免每次 Codex 升级内置工具协议时失效），也不要求“少写代码 / 压短解释”。
- **吸收 `gpt-with-taste` 的轮次锚点思路，但剥离 27KB 全家桶规则**：不在插件里接管研发流程、子代理编排或视觉规范，只保留三段聚焦“主谓宾完整 + 恢复自然标点 + 去末尾流水账”的轻量文风规则：
  - **`SessionStart`**（覆盖 `startup / resume / clear / compact / fork`）：注入常驻文风规范（[`session.md`](plugins/deslop/prompts/session.md)），保持前缀缓存稳定。
  - **`UserPromptSubmit`**：每轮追加约 70 tokens 的短锚点（[`turn.md`](plugins/deslop/prompts/turn.md)），抵消多轮工具调用后的指令衰减，并支持聊天内 `/deslop` 开关。
  - **`SubagentStart`**：向子代理注入文风规范（[`subagent.md`](plugins/deslop/prompts/subagent.md)），确保子代理产出的审查意见与结构化文本字段同样主谓宾完整。

## 安装与更新

前置条件：设备已安装 `codex` CLI 与 Node.js（`>= 20`，支持 macOS / Linux / Windows）。

### 在任意设备上直接从 GitHub 安装（免克隆推荐）

```bash
codex plugin marketplace add yb3712590/deslop
codex plugin add deslop@deslop
```

后续远端有更新时，在新设备执行：

```bash
codex plugin marketplace upgrade deslop
codex plugin remove deslop@deslop && codex plugin add deslop@deslop
```

### 从本地克隆目录安装或调试

```bash
npm run install:codex
```

（若修改了本地 `plugins/deslop/prompts/*.md`，再次运行 `npm run install:codex` 即可刷新本机 Codex 插件缓存。）

### 信任钩子（首次安装必做）

1. 在 Codex CLI 输入 `/hooks`（或在 Codex Desktop 打开 **Settings → Hooks**，重启桌面端后可见）。
2. 核对并信任 `deslop@deslop` 注册的 3 个钩子（`SessionStart`、`UserPromptSubmit`、`SubagentStart`）。
3. **新开一个会话**即可生效。

## 会话内开关

在任意 Codex 对话中直接发送：

| 命令 | 作用 |
| --- | --- |
| `/deslop` 或 `/deslop status` | 查看当前会话与全局默认开关状态 |
| `/deslop off` | 仅在当前会话关闭 `deslop`（便于对比原生输出） |
| `/deslop on` | 在当前会话开启并立即注入文风规则 |
| `/deslop default on` / `/deslop default off` | 修改新会话的默认开启状态（默认 `on`） |

## 卸载

```bash
npm run uninstall:codex
```

（等价于执行 `codex plugin remove deslop@deslop` 与 `codex plugin marketplace remove deslop`。）
