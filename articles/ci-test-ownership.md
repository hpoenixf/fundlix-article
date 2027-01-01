---
title: "两条 CI 都跑了同一批测试，删一边之前先让它失败一次"
description: "从一条曾经拦住合并的用例出发，用一份清单和几个反例，判断重复回归能删多少、少跑以后谁还会报错。"
date: 2027-01-01
readingBrief:
  takeaways:
    - "比较同一份代码实际跑过的用例，保留重复次数和跳过状态。"
    - "把历史失败带回新分工，验证错误仍会出现在合并决策里。"
    - "区分减少的运行机时间、逐作业费用和开发者等候时间。"
  appliesTo:
    - "同时维护多条 PR 工作流、准备精简测试的小团队。"
  notFor:
    - "只凭用例同名就删除不同平台、不同依赖版本的回归。"
---

# 两条 CI 都跑了同一批测试，删一边之前先让它失败一次

假设你维护一个发包工具。周五，有人给安装程序加了一行导入，本地一切正常。周一，测试机从压缩包启动，第一行就报找不到模块。开发机上有这个文件，打包清单里没有。

好消息是，PR 上两条检查都抓住了这个问题。坏消息是，从检出代码、组装临时目录到启动安装程序，同一件事做了两遍。

现在要删掉其中一遍。你准备拿什么证明，下次漏掉一个文件，合并仍会停下来？

这篇用一个简化的打包项目走一遍。我们把两条工作流叫做“发布资格”和“安装回归”。前者检查能不能交付，后者从交付目录启动程序。

## 先把那个曾经出错的包放回来

一个容易做的优化实验是拿今天的主干跑两遍，改前全绿，改后也全绿。麻烦在于，今天的安装包里已经有那个文件了。即使把负责抓错的测试整个删掉，两边看起来也一样。

我会额外准备一份临时副本。保留安装入口和它的导入语句，只从打包清单里漏掉那个模块。然后从空目录启动组出来的包，别让开发机的源码目录碰巧补上它。

一个最小实验只需要 Python 标准库。下面的代码在临时目录写两份文件。用同一个 Python 解释器分别启动源码目录、少装一个文件的 ZIP、完整 ZIP。启动时忽略用户环境和额外安装的包。

```python
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import sys
import zipfile


def start(entry):
    return subprocess.run([sys.executable, "-I", "-S", str(entry)],
                          capture_output=True, text=True, timeout=8)


with TemporaryDirectory() as root:
    base = Path(root)
    source = base / "src"
    source.mkdir()
    (source / "__main__.py").write_text(
        "from report_writer import render\nprint(render())\n", encoding="utf-8")
    (source / "report_writer.py").write_text(
        "def render():\n    return 'report-ok'\n", encoding="utf-8")
    for step, files in [("源码", None), ("缺件包", ["__main__.py"]),
                        ("完整包", ["__main__.py", "report_writer.py"])]:
        entry = source
        if files is not None:
            entry = base / (step + ".zip")
            with zipfile.ZipFile(entry, "x") as out:
                for name in files:
                    out.write(source / name, name)
        proc = start(entry)
        if step == "缺件包":
            if not proc.returncode or "ModuleNotFoundError: No module named 'report_writer'" not in proc.stderr:
                raise RuntimeError("缺件没有被准确识别")
            print(step, "缺少 report_writer，已拦截")
        else:
            if proc.returncode or proc.stdout.strip() != "report-ok":
                raise RuntimeError(step + "启动失败")
            print(step, proc.stdout.strip())
```

你应该先看见源码打印 `report-ok`，中间捕获一次明确的 `ModuleNotFoundError`，最后完整包重新打印 `report-ok`。这里故意检查了缺失的模块名称。换成磁盘写满之类的错误，实验应该失败。这个脚本验证的是打包故障能被识别，接下来还要检查 CI 会怎么处理它。

把故障带回两条工作流，预期会出现三个结果。

| 输入 | 旧分工 | 新分工 |
| --- | --- | --- |
| 完整包 | 两条检查通过 | 两条检查通过 |
| 少一个模块 | 两边都报告同一个缺件 | 安装回归报告缺件，合并判断停止 |
| 少一个模块，安装回归被取消 | 发布资格仍可能抓到错误 | 发布资格单独变绿也不能放行 |

最值得看的是第三行。过去另一条测试碰巧守住了这道门。删掉重复执行以后，一次取消就足以暴露合并条件里的空白。

这里要分开查两个问题。测试有没有失败？仓库有没有要求这条检查通过才能合并？如果团队平时只看“发布资格”，安装回归就算红得很醒目，也可能被漏过去。确认不了仓库规则时，最多能说“这次合并前人工核过两条结果”。

## 在日志里搜到同一个名字，还差几步

两边都出现了 `test_install`，一个在源码目录里执行，另一个从刚才那个压缩包里执行。前者永远能找到漏打包的模块，后者才会报错。把后者删掉，恰好会删掉最有用的一份证据。

我会先缩小范围，只考虑两边都能回答相同问题的用例。最少要核对四件事。

1. **检出的代码。** 一边是 PR 头，另一边是它与主干合并后的结果，主干刚变过，两次测试就可能看到不同的清单。查实际检出的提交和测试输入。
2. **执行条件。** Python 版本、操作系统、安装方式和可选依赖是否相同？带真实浏览器的一次和无浏览器环境里被跳过的一次，不能互相顶替。
3. **发现方式。** 一边扫描整个目录，另一边明确列了三个方法。明天有人加第四个方法，哪一边会发现它？
4. **触发条件。** 两个工作流这次恰好都启动了。下次只改打包脚本，负责接手的那条还会启动吗？

最后一点容易被忽视。GitHub 的[路径过滤规则](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax-for-github-actions#git-diff-comparisons)对参与匹配的变更文件数量有限制。遇到文件列表不全、改名后数量对不上、测试工作流自身被修改，我会让原检查继续跑。为了省一次回归，再自己实现一遍工作流调度器，维护起来很不划算。

## 一张名单里有两个同名的人

先拿四项用例做个小实验。假设前面的执行条件已经核过。发布资格原先跑四项，现在只跑绑定检查，其余三项准备交给安装回归。

```python
from collections import Counter

# 教学样本。假设两边已经确认是同一代码、环境与参数。
before = ["binding", "rollback", "export_json", "export_md"]
after = ["binding"]
other = ["rollback", "export_json", "export_json", "export_md"]
moved = Counter(before) - Counter(after)
missing = moved - Counter(other)
repeated = {k: other.count(k) for k in moved if other.count(k) > 1}
print("未找到", dict(missing))
print("重复出现", repeated)
print("两边仍重复", dict(Counter(after) & Counter(other)))
```

运行结果里，“未找到”和“两边仍重复”都是空的。但 `export_json` 在接手的一边出现了两次。改用集合做差，这条信息就没了。

碰到这种情况，我会先查测试发现过程。例如 Python 测试文件把另一个模块里的测试类直接导入了自己的名字空间，发现器有机会再捡到同一个类。还有一种可能，两次执行的参数根本不同，只是日志格式省掉了参数。这时候该补全用例标识，不能把其中一次当成浪费。

删掉多余的那条记录，让 `export_md` 因缺少依赖而跳过，名字仍留在日志里。光靠上面的程序仍然看不出哪一项真的执行过。它只认名字。要判断覆盖，还得保留每条记录的运行结果，把成功、失败、跳过和缺失分开。尤其要查跳过的原因，依赖没装，与这个平台本来就不支持，是两个不同的决定。

把下面这段接在上面的名单实验之后。只取这四项必跑用例的实际结果。这里把“输入是否一致”和“接手作业是否成功”作为已从平台独立核过的条件。实际合并时还得核对原作业的最终状态。

```python
def accepted(local, peer, same_inputs, job):
    if not same_inputs or job != "success":
        return False
    records = local + peer
    counts = Counter(name for name, _ in records)
    return (counts == Counter(before)
            and all(result == "passed" for _, result in records))

left = [("binding", "passed")]
right = [(name, "passed") for name in before[1:]]
assert accepted(left, right, True, "success")
assert not accepted(left, right[:-1], True, "success")
assert not accepted(left, right + right[:1], True, "success")
assert not accepted(left, right, False, "success")
assert not accepted(left, right, True, "cancelled")
assert not accepted(left, right, True, "failure")
assert not accepted(left, [], True, "success")
for state in ("skipped", "failed"):
    assert not accepted(left, [(before[1], state)] + right[1:], True, "success")
```

试着把最后一个循环里的 `skipped` 换成 `passed`。断言会失败，说明这份练习确实区分了有记录和已通过。实际项目若有可选用例，应单列其适用环境，别把所有跳过都解释为成功。

## 让新增的测试默认有地方跑

如果要手工维护一张两边相互排除的长名单，几周后大概就没人敢碰它了。我更愿意保留一条简单的默认规则。

原来按目录发现的检查照旧发现。另一边无条件整模块执行，才考虑移交整模块。如果它只点名执行两个方法，就只移交这两个。新加的第三个方法仍留在原地。找不到明确接手者的，原地执行。

还有一个容易误会的地方。程序在作业开始时只能预判另一边是否应该执行，无法在那一刻保证对方最终成功。**分配测试发生在开头，确认这次 PR 能不能合并发生在结尾。** 后者要看同一次变更的两条原生结果。找不到、取消、旧提交，或者同名的两份结果互相矛盾，都不能靠一份提前生成的摘要替代。

[GitHub 对必需检查的说明](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/troubleshooting-required-status-checks)还提醒了另一个差别。整个工作流被路径过滤掉，与工作流内某个作业因条件不满足而跳过，平台可能给出不同的状态。排查时要看具体的工作流、作业和提交。

## 少跑 75 秒，开发者能提前多久合并？

最后做一道算术题。假设两台标准执行机同时开工，发布资格跑 175 秒，安装回归跑 267 秒。其余条件不变，把发布资格里的 75 秒重复工作拿掉。

| | 发布资格 | 安装回归 | 两条都结束 | 逐作业向上取整 |
| --- | ---: | ---: | ---: | ---: |
| 调整前 | 175 秒 | 267 秒 | 267 秒 | 3 + 5 分钟 |
| 调整后 | 100 秒 | 267 秒 | 267 秒 | 2 + 5 分钟 |

机器少忙了 75 秒，按这个口径少算一分钟。开发者等到最后一条绿色检查的时间，一秒也没变。想让人早点合并，接下来得看那 267 秒里，哪一步决定了结束时间。

这也是我会保留两条检查的一个理由。如果合成一个作业以后按顺序执行，100 加 267 就变成了 367 秒。少了一台执行机，开发者多等了 100 秒。

回到周五漏打包的那个文件。改完以后，我最想在评审里看到的，是有人把它从练习包里拿走一次，安装回归准确指出缺了什么，合并判断停下来。再把文件放回去，两条检查通过。将来又有人动清单，下一位维护者得知道，究竟是哪条测试会拦住他。
