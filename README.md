# deslop

Deslop 是一个 Codex 文风插件，源自 [yb3712590/deslop](https://github.com/yb3712590/deslop)。

插件让面向读者的文字简明、完整，使用自然标点，省去例行报账。解释代码时，它要求说明首次提及的文件或函数负责什么；报告缺陷时，它要求说明有证据支持的具体后果。规则仅适用于进度更新、最终回复、审查意见、交接文档和结构化输出中的自然语言说明。

## 工作方式

- `SessionStart` 注入[会话文风规则](plugins/deslop/prompts/session.md)。
- `UserPromptSubmit` 追加[简短提醒](plugins/deslop/prompts/turn.md)，并处理 `/deslop` 命令。
- `SubagentStart` 注入[子代理文风规则](plugins/deslop/prompts/subagent.md)。

## 安装与更新

前置条件：设备已安装 `codex` CLI 与 Node.js（`>= 20`，支持 macOS / Linux / Windows）。

### 在任意设备上直接从 GitHub 安装（免克隆推荐）

```bash
codex plugin marketplace add antonchen/deslop
codex plugin add deslop@deslop
```

更新已安装的插件：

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
