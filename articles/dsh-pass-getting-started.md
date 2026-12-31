---
title: "给 DeepSeek Harness 一个由你管理的记忆库：认识 Fundlix DSH Pass"
description: "从一条普通的编程偏好开始，了解怎样在本机保存加密记忆、授权指定 DSH 会话使用、停止分享，以及备份和恢复。"
readingBrief:
  takeaways:
    - "文字记忆可以在本机保存、查找和编辑，不必启动 DSH 或调用模型。"
    - "分享默认关闭；确认一条记录后，指定会话才可在有限时间内携带它。"
    - "撤销能停止未来的上下文组装，但不能收回此前已发送的内容。"
    - "记忆库可以独立备份和恢复；已有库升级时无需重新初始化。"
  appliesTo:
    - "希望在可信 Linux 本机管理低敏文字记忆，并在 DeepSeek Harness 中按需复用的用户。"
  notFor:
    - "未经独立安全审计，不应用于密码、金融档案或其他高敏资料；不提供跨 Agent 自动同步。"
---

# 给 DeepSeek Harness 一个由你管理的记忆库：认识 Fundlix DSH Pass

新开一个 AI 对话，你可能又要交代一次自己的工作习惯：

> 请用简体中文回答，代码示例优先使用 TypeScript。

这些信息不复杂，却值得长期保留。不过，保存下来是一回事，把它们交给每一个 AI 会话又是另一回事。如果还有一些只供自己参考的文字记录，显然不希望助手每次回答问题时都读取它们。

Fundlix DSH Pass 想解决的就是这个问题：**记忆由自己保存，哪些内容可以交给 AI，也由自己决定。** 它是 Fundlix Pass 为 DeepSeek Harness（DSH）开发的独立开源插件，并非 DeepSeek 官方产品。本文以已发布的 [1.0.2](https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.0.2) 为例。

## 一、先认识三种入口

| 入口 | 适合做什么 | 保存方式 |
| --- | --- | --- |
| 加密记忆库 | 管理本机低敏文字记录 | 本机加密文件 |
| 明文便签 | 记录愿意公开的工作偏好 | 本机明文文件 |
| 演示模式 | 了解插件怎么工作 | 虚构记录和公开可推导的演示密钥 |

三者不要混用。如果只是保存几条公开的代码风格约定，普通明文便签就可能足够。想体验先保存、后选择的分享过程，可以使用加密记忆库。私人记忆方向目前仍是受限试用阶段，建议只放可以重新创建的低敏文字，不导入密码、密钥、真实金融资料或他人隐私。

## 二、在没有 AI 的情况下先记一条

加密库可以独立使用，不需要 DSH 账号、模型账号或 API Key。

以可信、单用户的 Linux 环境和 Node.js 24.24.0 为例，先按[固定版本安装指南](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)安装并检查环境。安装时需要联网，日常本机读写不需要。新用户在已安装的终端中依次执行：

```bash
fundlix-dsh-memory doctor
fundlix-dsh-memory init
fundlix-dsh-memory add
fundlix-dsh-memory list
```

已有库跳过 init。第一次初始化时设置独立的长口令；添加记录时，我们输入一条虚构、可以公开的示例：“代码示例优先使用 TypeScript。”添加成功后得到记录 ID。之后可以查找、查看和编辑这条文字。**保存成功并不意味着 DSH 已经读取了它。**

## 三、只把这一条交给当前会话

按[接入 DSH 的指南](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)在独立配置下启动本机 DSH Web。经过验证的宿主是 DSH Web 0.4.0-rc.2，分享需要同一个可用的 Linux 会话密钥环。

在 standard 预设的空白会话里：

1. 输入 `/pass request` 得到本次申请码。
2. 回到启动宿主的终端，按指南用记录 ID 和申请码请求分享。核对完整原文，确实同意披露才确认。
3. 返回原会话，输入 `/pass select`，用 `/pass status` 查看授权状态和截止时间。

申请码有效期为三分钟，终端确认后的授权有效五分钟。在 1.0.2 中，即使是尚未向模型发送消息的空白会话，也能在输入框上方看到申请提示；这一操作不需要调用模型。

授权既针对一条记录，也针对一个具体会话。用户并没有因为同意这一次分享，就打开整个记忆库。

## 四、再开一个会话，会发生什么？

用两个会话来验证比单纯问 AI 是否记得自己的偏好更有价值：

| 操作 | 预期行为 |
| --- | --- |
| 在 A 申请、确认并选择记录 | A 后续组装的可选用户上下文可以附带该记录 |
| 新建 B，不进行授权 | B 不会自动获得刚才的分享权限 |
| 在 A 执行 `/pass clear` | 停止 A 后续附带该记录 |
| 在终端撤销相应授权 | 停止该授权未来的使用 |

[1.0.2 正式发布验收](https://github.com/hpoenixf/fundlix-pass/actions/runs/52963852170)使用实际 DSH Web、Chrome 和虚构资料，检查了空白会话申请、终端授权、选择、撤销以及会话隔离。没有真实模型调用，因此授权状态不是模型已收到或采纳这条偏好的证明。

**撤销不是删除历史。** 已发送的原文可能留在会话记录、缓存或服务商记录中，Pass 无法把它收回来。隐藏界面提示也不等于撤销授权。

## 五、记忆库也需要备份

本机保存不等于不会丢。重新安装系统或磁盘损坏，都可能让资料无法找回。

Pass 支持创建加密备份，检查备份能否解密。使用与库口令不同的备份口令，备份另存到自己控制的独立介质。按[恢复指南](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)在空白环境中核对恢复内容，保留原库。如果只在原磁盘留一份副本，仍无法防范整个磁盘损坏。

## 六、现在适合谁使用？

目前适合愿意尝试本机低敏文字记忆管理的 Linux 用户。项目尚未经过独立安全审计，不承诺在不可信宿主、共享主机或恶意同权限进程中隔离资料，也没有自动抽取对话、跨设备同步或 Codex、Claude 和 DSH 之间的自动记忆迁移。

真正值得关注的不是 AI 可以记住多少信息，而是当你打开新的会话时，仍然知道它有权使用什么。

- [GitHub 开源项目](https://github.com/hpoenixf/fundlix-pass)
- [npm 1.0.2](https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.0.2)
- [完整安装与使用指南](https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.0.2/integrations/dsh/README.md)
- 深入理解实现：[DSH Pass 技术栈与架构](./dsh-pass-architecture.md)
