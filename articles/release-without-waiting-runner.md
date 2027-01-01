---
title: "合上电脑以后，谁去找那条没送到的发布通知？"
description: "让提交应答和完成通知各丢一次。沿同一张发布单，看哪些状态能够查回，哪些等待仍需要一台在线的机器。"
date: 2027-01-01
readingBrief:
  takeaways:
    - "提交应答丢失时，先查请求是否已被受理。"
    - "完成通知只能提醒下游去查原始结果。"
    - "查得到结果和有人会主动来查，是两种能力。"
  appliesTo:
    - "准备让 GitHub Actions 提前退出、由已有服务器继续干活的小团队。"
  notFor:
    - "配置生产凭据、替代宿主管理或承诺某种消息系统恰好执行一次。"
---

# 合上电脑以后，谁去找那条没送到的发布通知？

假设有这样一次值班练习。晚上十点，我从电脑上提交了一次发布。工作流用了十几秒就变绿。我合上电脑，第二天早上发现新版本已经装好，发布单还停在“等待安装”。

把这个场景交给两位同事。第一位说：“我点了一下查询，结果出来了，系统没丢。”第二位问：“你如果再睡两个小时，它会在什么时候自己变绿？”

两个人都发现了重要的事实。第一个人证明结果还在。第二个人想知道，凌晨有没有人会去取它。

## 先拔掉回程的网线

假设请求 41 要把包 A 安装到预发环境。发布程序把请求交给一台服务器。服务器记下 41，开始准备目录。应答在路上丢了。此时发布程序看到的是一次超时。

我会分别在两处让网络断开。一次在服务器保存请求之前，一次在保存之后。发起方的错误可以一模一样，服务器却可能一次都没收到，也可能已经开始工作了。

如果程序每逢超时都新建一张单，第二条请求就有了一个全新的编号。就算服务器能保证每个编号只执行一次，41 和 42 各执行一次，仍然会切两次包。

所以，编号要在第一次提交前就能找回。把已有工单作为起点，记录目标环境、操作和包的摘要。重新连上后，先按原编号查。查到同一件事在进行，就继续等。如果查到同号不同包，停下核对。一次“没有查到”也可能来自过期副本、查错环境或记录已经清理。只有受理方能给出足够证据，才有资格说上次没有受理。

## 再拔掉完成通知

现在保留提交应答。服务器把包 A 装好了，记录了实际选中的版本，正要通知 GitHub 时断网。此时最容易写错的一行程序，是把“发通知”放进“执行安装”的重试循环里。

我会让这两步有不同的结束条件。安装完成后先保存对应请求的结果。通知发送失败时，下次只处理尚未确认送达的消息。若平台已经收到了评论，发送方却没读到应答，先查同一张单上是否已经存在对应的通知。

但评论写着“完成”也不能直接交给下一步。假设同一分钟有人又申请了包 B。迟到的 A 通知能否替 B 放行？拿它去读 41 的记录就能回答。它可以补齐 A 的历史，不能证明 B 已经就绪，更不能证明此刻仍在运行 A。

## 用二十秒做一个没有网络的实验

下面只用 Python 3.11 标准库。把缺失的消息直接从程序中拿掉。提交之后没人接收应答，执行完成后也没有回调。观察者可以断开、重连，再重复查询。

```python
from dataclasses import dataclass, field

@dataclass
class Worker:
    jobs: dict = field(default_factory=dict)
    starts: int = 0

    def submit(self, key, package):
        if key in self.jobs:
            if self.jobs[key][0] != package:
                raise ValueError("same request, different package")
            return
        self.jobs[key] = (package, "running")
        self.starts += 1

    def finish(self, key):
        package, _ = self.jobs[key]
        self.jobs[key] = (package, "done")

def observe(worker, key, expected, reachable=True):
    if not reachable or key not in worker.jobs:
        return "unknown"
    package, state = worker.jobs[key]
    return state if package == expected else "conflict"

w = Worker()
w.submit(41, "A")  # drop the reply
assert observe(w, 41, "A") == "running"
w.finish(41)       # drop the notification
assert observe(w, 41, "A", reachable=False) == "unknown"
assert observe(w, 41, "A") == "done"
assert observe(w, 41, "A") == "done"
assert observe(w, 42, "B") == "unknown"
assert observe(w, 41, "B") == "conflict"
assert w.starts == 1
print("one start, late result recovered")
```

最后一行很容易让人安心。先不要合上电脑，试着删掉 `finish` 之后所有调用 `observe` 的语句。服务器上的工作照样完成，计数照样是 1。哪一行代码会把结果带回你的工单？

没有。刚才扮演后台值班人的，恰好是你手工运行的那几行断言。

这个例子只演示串行条件下的状态判断。进程一退出，字典就没了。真实接收器还需要能跨重启查回的登记、并发下的唯一认领和执行后的现场核对。尤其要演练一种中断，程序已经换包，写结果前却退出。找不到结果时先核对实际选中的包和原操作，不要从空白记录推导“没执行”。

## 谁会在凌晨醒来？

[一次公开安装](https://github.com/hpoenixf/fundlix/actions/runs/53056402344)有个方便之处。上游发行和下游安装同在 GitHub 的一个仓库，平台能用 [workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) 在上游结束后启动下游。接下来仍要核对来源和成功条件。另一台机器在磁盘上写完文件，或者另一个仓库收到通知，都不会凭空产生本仓的这次事件。

我会把现有系统填进这样一张表。每行只拿走一个部件，看还剩谁能往前走。

| 拿走什么 | 能继续的条件 | 缺这项能力会怎样 |
| --- | --- | --- |
| 发起人的电脑 | 原请求已在平台持久登记，后台仍能领取 | 个人脚本退出，工作就停了 |
| 第一次完成通知 | 已有发送方留有待送记录，会再试 | 结果留在服务器上 |
| 所有通知 | 仍有独立的有界查询，或既有机制会复核未完工单 | 只能等人来查 |
| 正在等待的作业 | 服务器领取时不依赖这次运行还活着，且有下游接手 | 连第一步都可能没人领 |

最后一行最容易漏掉。某些接收程序每次领取时，都要确认签发请求的运行仍在进行。提前结束观察者之前，先查清接收程序依赖的是哪一次运行。把那一次关掉，可能正好让授权失效。

## 值不值得省掉最后一台等待的机器

如果已有通知可以稳定唤醒下游，而且丢失时还有原来的后台流程能补查，就让等待作业退出。下一步只做一次短核对。若两样都没有，我宁可让原作业在限定时间里继续观察。超时后，把最后确认到哪一步、何时确认和下一次从哪里查写回原单。

如果团队接受第二天早上由人收取，也可以省掉整夜的等待。只要在交接时明说，机器会完成安装，发布人负责收取和验收。

下次产品经理说“我想合上电脑就走”，我会先请他选一个早晨。他要看到的是机器已经完成了工作，还是一张已经核对结果、写清成败、出错也知道从哪里恢复的单子？两者之间，有时就差那几行被我们从测试里删掉的查询。

延伸阅读：[GitHub Actions 的等待成本](./github-actions-release-costs) · [事务 Outbox](./agent-app-transactional-notification-outbox) · [应用路线图](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.zh-CN.md)。文中的断网实验是教学模型。
