---
title: "我给 Codex、OpenCode 和 DeepSeek 做了一个共享记忆插件"
description: "在本机存一条代码审查偏好，先交给 Codex，再换 OpenCode 和 DeepSeek Harness。用一次拒绝和一次重复读取，分清哪些内容能复用、哪些权限要重给。"
readingBrief:
  takeaways:
    - "三个工具共用本机加密库。换工具时可以选回同一条记录，新会话仍须单独申请。"
    - "Codex 和 OpenCode 每次批准只读一次。DeepSeek Harness 的标准模式在选中后可多次附带，直到清除或过期。"
    - "要检验分享是否按预期工作，可以先拒绝一次，再读两次。模型能复述原文，并不能证明插件又读了一次。"
  appliesTo:
    - "在可信的个人 Linux x64 电脑上轮换使用编程助手，想按需复用几条低敏偏好的人。"
  notFor:
    - "需要跨设备同步聊天记录、保存机密或让所有会话自动加载个人资料的人。Apple Silicon 仅供用虚构数据预览。"
---

# 我给 Codex、OpenCode 和 DeepSeek 做了一个共享记忆插件

假设你请 Codex 审查一段代码，开头特意交代了一句。

> 每个问题先给一个能复现它的最小输入，再说怎么改。纯排版建议放到最后。

你想换 OpenCode 独立看一遍。刚才那份审查意见，最好别让它看到，免得它顺着已有结论往下写。可你还想要最小输入，也不想再看半屏缩进建议。

这时候，整段对话搬过去太多，开个空白会话又少了一句。

我做的 [Fundlix Pass](https://github.com/hpoenixf/fundlix-pass) 可以把这句话单独存在本机。以后用哪个助手，就在终端里选一次，看看这次准备发给谁。标题里的 DeepSeek 指 **DeepSeek Harness（DSH Web）**，不包括 DeepSeek 官网和手机应用。这是我做的开源插件，和三家产品的官方记忆功能各自独立。

## 先看换工具时会发生什么

把上面的审查偏好存好，再随手存一条无关的测试记录，比如“演示项目的代号叫纸鸢”。让两个助手看同一段代码，各自开启空白会话。我们只打算给它们第一条。

| 你做的事 | 应当看到的结果 |
| --- | --- |
| 在 Codex 申请，去终端选审查偏好并批准 | Codex 可以查到已批准。此时尚未把偏好附在模型请求里 |
| 在 OpenCode 新会话直接调用 `pass_read` | 提示当前会话没有申请。即使两个工具由同一个人启动，也要另行申请 |
| 回到 Codex 读一次，再用同一个码读第二次 | 第一次把选中的文字加入当前回合，第二次被拦下 |
| 在 OpenCode 重新申请，去终端选回同一条偏好 | 不必重写偏好，也不用复制 Codex 的回答 |

这就是我想共享的范围。库里保存一份原文，**每次分享都得说清楚哪条记录、哪个会话**。两个助手的后续回答可以完全不同。

想先看一遍申请、选择和撤销，可以打开[网页演示](https://fundlix.net/pass/demo/)。演示用的是虚构记录。下面再动手接入本机工具。

## 用 Codex 试一遍

下面以 Linux x64、Node.js 24.24.0、Codex CLI 0.180.0 为例。需要已可用的 Codex、`keyutils`、`util-linux`、systemd 口令工具和 tmux。请用可信的单用户测试环境，先试虚构内容。实际使用 Codex 可能调用你配置的模型。

在终端里先运行这一行，进入一个有独立会话密钥环的 Bash。Linux 用这个密钥环暂存申请和授权。

```bash
keyctl session - bash --noprofile --norc
```

接着在新 Bash 中安装。以下步骤固定使用 [1.2.2 版](https://github.com/hpoenixf/fundlix-pass/releases/tag/dsh-v1.2.2)。

```bash
umask 077
export FUNDLIX_PASS_PRIVATE=1
export FUNDLIX_PASS_NODE="$(node -p 'process.execPath')"
export PASS_BUILD="$(mktemp -d "$HOME/pass-plugins.XXXXXXXX")"
npm install --prefix "$PASS_BUILD" --ignore-scripts --save-exact @fundlix/pass-plugins@1.2.2
export PATH="$PASS_BUILD/node_modules/.bin:$PATH"
export PASS_PLUGINS="$PASS_BUILD/node_modules/@fundlix/pass-plugins"
fundlix-pass-memory doctor
```

如果密钥环不可用，先停在本地存取这一步。`doctor` 能看见密钥环也不保证有写权限，待会儿还要拿到申请码。

首次建库运行 `fundlix-pass-memory init`，**已有库就跳过**。在终端输入独立口令，再运行两次 `fundlix-pass-memory add`，分别输入开头的审查偏好和纸鸢那句话。输入时不回显。运行 `fundlix-pass-memory list`，应当看到两条记录的编号和开头。口令和正文都别写进命令行。

装好 Codex 插件，再从这个 Bash 启动一个新的 tmux 服务。

```bash
codex plugin marketplace add "$PASS_PLUGINS"
codex plugin add pass@fundlix
tmux -L "pass-$$" new-session
```

按 Ctrl+B，松开，再按 %，把窗口分成左右两栏。这样做有个实际原因。另开一个终端，哪怕登录的是同一个用户，也可能找不到刚才的申请。两个分栏从同一会话启动，就能用同一个密钥环。

在一栏启动 `codex`，核对并启用插件的 `UserPromptSubmit` 钩子，关闭子代理委派。在聊天里只发 `pass request`。正常情况下，这一回合会被插件拦下，显示一条类似 `fundlix-pass-memory share CODE` 的命令，其中 `CODE` 是实际的 32 位请求码。

有些无界面客户端会省略这条回执。可以从 `codex exec --json` 输出的 `thread.started` 事件取出准确的线程 ID，在同一密钥环的另一栏运行 `fundlix-pass-memory pending-codex THREAD_ID`，把 `THREAD_ID` 换成实际值。它只查该线程最近一条仍待批准的申请。两个会话可以同名，别凭标题猜，也别拿另一个窗口里的请求码代替。

切到另一栏，**亲自运行显示的命令**。申请有效期三分钟。输入库口令，选审查偏好，核对完整请求码、工具名、会话指纹和原文。如果显示的内容是“纸鸢”，就在这里取消。只有确认愿意把屏幕上这段文字交给当前模型，才输入 `SHARE`。

回到原会话，把下面的 `CODE` 换成刚才的码，每次单独发一行。

```text
pass status CODE
pass read CODE
pass read CODE
```

批准后有五分钟可以读取。第一次读会用掉授权。Codex 会把这段文字用 JSON 包装后作为开发者上下文交给模型，只分享你信任的文字。第二次读应被拦下。想在读取前反悔，就发 `pass clear CODE`。如果偏好太长，终端也会提醒你改选短记录，Codex 限制的是连同 JSON 包装在内的 1500 个 UTF-8 字节。

## OpenCode 和 DSH 各多了一步

OpenCode 2.0.6 和 Codex 共用刚才安装的包。在有上述环境变量的分栏里，用下面的命令启动独立客户端。

```bash
OPENCODE_CONFIG_CONTENT="$(node -p 'JSON.stringify({plugins:[process.env.PASS_PLUGINS+"/opencode"]})')" opencode --standalone
```

在新会话里先试一次 `pass_read`，再请它调用 `pass_request`。拿新的命令去终端批准同一条记录。接下来调用 `pass_read` 时，你会遇到两次询问。

第一次是 OpenCode 问能不能打开提问工具。选择“仅允许一次”。第二次才问能不能把记忆交给当前会话和模型。**先试着拒绝第二次。** 这次没有交付原文，回到 `pass_status` 却可能仍显示已批准。终端里的授权还有效。如果你想彻底取消，执行 `pass_clear`。如果只是想再试一次，就在有效期内重新读取，两次都选“仅允许一次”。

[DSH Web 的安装步骤](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/integrations/dsh/README.md)用另一个包 `@fundlix/dsh-pass`。在同一台机器、同一用户和同一主目录下，运行 `fundlix-dsh-memory list` 就能核对刚才那两条记录，不要再初始化。

在 DSH 标准模式里发 `/pass request`，去启动 DSH 的终端批准，再回原会话发 `/pass select`。接下来多轮都可以附带这条偏好，直到五分钟授权到期或你发出 `/pass clear`。点“隐藏”只会收起提示。换成 chat 或 minimal 模式，即使显示已授权，也可能根本没附带那段话。

## 怎么知道第二条记录没跟着出去

直接问模型“你知道纸鸢吗”，很难判断。它本来就知道这个词，也可能从聊天历史里找到它。反过来，模型没提某段文字，也不能说明它没收到。

所以我在[宿主测试](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/integrations/live_opencode_v2.py)里把 OpenCode 接到本机的模拟模型服务，直接检查它送出的请求。用两条虚构记录，拒绝时两条都没出现，允许一次后只出现选中的那条，再读就没有可用申请。DSH 的[实机检查](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/docs/mac-desktop.md)看的是送往模型前组装的上下文，没用真实模型打分。

这也解释了为什么读过一次以后，助手还可能记得你的偏好。**撤销能阻止下一次从库里读取，已经发出去的消息仍可能留在历史、日志和服务商那里。** 不要存密码、个人档案和财务资料。当前正式支持 Linux x64。[Apple Silicon 源码预览](https://github.com/hpoenixf/fundlix-pass/issues/93)只用临时主目录和虚构记录练习。

如果你只想让整个团队遵守同一条审查规范，把它写进仓库的 [AGENTS.md](https://agents.md/) 更方便。只有当你希望某句话跟着自己走，换到另一个项目、另一个助手时还能决定要不要说，我才建议把它单独存下来。
