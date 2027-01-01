---
title: "Two CI Jobs Run the Same Tests. Break the Build Before Dropping One Copy"
description: "Use a missing module, a test inventory and a few negative controls to check whether a leaner CI setup still catches the same failures."
date: 2027-01-01
readingBrief:
  takeaways:
    - "Compare actual executions on the same inputs, including duplicate discoveries and skips."
    - "Reintroduce a known failure and follow it all the way to the merge decision."
    - "Runner time, rounded minutes and the developer’s wait can change independently."
  appliesTo:
    - "Small teams maintaining overlapping pull request workflows."
  notFor:
    - "Dropping coverage across distinct platforms or dependencies just because test names match."
---

# Two CI Jobs Run the Same Tests. Break the Build Before Dropping One Copy

On Friday someone adds an import to an installer. It works on a developer’s machine. On Monday a test machine starts the packaged program and immediately reports a missing module. The file was in the checkout and absent from the package list.

Two PR checks caught the mistake. Both checked out the code, assembled a temporary directory and launched the installer.

Now you want to drop one copy. How do you know the next missing file will still stop the merge?

Let’s call the two workflows Release Readiness and Installation Tests. One checks whether we can ship. The other starts the program from the files we intend to ship. We’ll use a small synthetic package.

## Bring the broken package back

Running the current branch before and after the change can give you two green runs. The missing file has already been restored. Deleting the test altogether could give you the very same result.

Make a temporary copy. Keep the entry point and its import intact. Leave the module out of the package list. Start it away from the source tree so the checkout cannot supply the missing file.

This Python standard library example writes two files in a temporary directory. The same interpreter starts the source directory, a ZIP missing one module and the complete ZIP. It ignores user environment settings and site packages.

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
    for step, files in [("source", None), ("incomplete", ["__main__.py"]),
                        ("complete", ["__main__.py", "report_writer.py"])]:
        entry = source
        if files is not None:
            entry = base / (step + ".zip")
            with zipfile.ZipFile(entry, "x") as out:
                for name in files:
                    out.write(source / name, name)
        proc = start(entry)
        if step == "incomplete":
            if not proc.returncode or "ModuleNotFoundError: No module named 'report_writer'" not in proc.stderr:
                raise RuntimeError("unexpected error for incomplete bundle")
            print(step, "missing report_writer, caught")
        else:
            if proc.returncode or proc.stdout.strip() != "report-ok":
                raise RuntimeError(step + " failed to start")
            print(step, proc.stdout.strip())
```

The source should print `report-ok`. The middle case must produce a specific `ModuleNotFoundError`. The complete ZIP prints `report-ok` again. Check the missing module’s name. A full disk or some unrelated error should fail the exercise. We have now established that the fixture detects a packaging fault. How does CI handle it?

| Input | Previous assignment | New assignment |
| --- | --- | --- |
| Complete package | Both checks pass | Both checks pass |
| One missing module | Both report the same missing file | Installation Tests reports it and the merge stops |
| Missing module and Installation Tests cancelled | Release Readiness might still catch it | Green Release Readiness alone cannot authorize the merge |

The third row matters most. A redundant test may have been covering a gap in the merge decision all along. One cancellation exposes it.

Did the test fail? Does the repository actually require that check to pass? If everyone just watches Release Readiness, a red installation job can be overlooked. Without evidence of the repository rules, you can only say that a reviewer checked both results for this particular merge.

## The name matches. What else has to match?

Two logs mention `test_install`. One test starts in a checkout. The other starts from the archive above. Only the second can catch this missing file. Delete that one and you have removed the very signal you needed.

Before considering a pair interchangeable, I check four things.

1. **Revision.** The PR head and the proposed merge can have different package lists after the base branch moves. Check what actually ran.
2. **Environment.** Compare Python, OS, installation method and optional dependencies. A skipped browser test cannot replace a real browser run.
3. **Discovery.** One job scans a directory. The other names three methods. What happens when someone adds a fourth?
4. **Triggers.** Both workflows started this time. Will the one taking over run if the next change touches only the packager?

[GitHub’s path filters](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax-for-github-actions#git-diff-comparisons) consider a limited number of changed files. Keep the original tests when the list is incomplete, a rename produces inconsistent counts or the receiving workflow itself changes. Replicating a scheduler to save one test run is an expensive bargain.

## A name appears twice on the list

Assume four cases satisfy those conditions. Release Readiness keeps only the binding check. Installation Tests should take the remaining three.

```python
from collections import Counter

# Assume both sides have the same revision, environment and arguments.
before = ["binding", "rollback", "export_json", "export_md"]
after = ["binding"]
other = ["rollback", "export_json", "export_json", "export_md"]
moved = Counter(before) - Counter(after)
missing = moved - Counter(other)
repeated = {k: other.count(k) for k in moved if other.count(k) > 1}
print("missing", dict(missing))
print("repeated", repeated)
print("still shared", dict(Counter(after) & Counter(other)))
```

The missing and still-shared lists are empty. Yet `export_json` appears twice on the receiving side. A set difference would hide that information.

Inspect discovery first. A Python module might import a test class directly, allowing the loader to find it twice. Two runs might also use distinct parameters that a log formatter dropped. In that case, fix the identifiers before removing any work.

Remove the duplicate entry and have `export_md` skip because a dependency is unavailable. Its name still appears. The code above cannot tell you whether it ran. Preserve success, failure, skip and absence separately. An unavailable dependency and a deliberately unsupported platform call for different decisions.

Append this block to the previous one. Pass only the results for the four required cases. Assume the platform independently established input equality and the receiving job’s conclusion. At merge time verify the original job’s final status as well.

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

Change `skipped` in the last loop to `passed`. The assertion should fail. The exercise distinguishes a record from a passing result. In a real project, define where optional cases apply instead of treating every skip as success.

## Give new tests a default home

Nobody wants to maintain two long lists of exclusions. Keep the original discovery process. Transfer a whole module only if the peer runs the whole module unconditionally. When it names two methods, transfer just those two. A new third method remains where it was discovered. Without a definite owner, retain the test.

At job start you can predict what the other workflow should do. You cannot know its final result yet. **Assign tests at the start and decide whether to merge at the end.** Check both native results for the same change. A missing run, cancellation, stale revision or two conflicting results cannot be resolved by trusting a summary printed at startup.

[GitHub’s required-check guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/troubleshooting-required-status-checks) explains why filtering out an entire workflow and skipping one job inside a workflow can have different consequences. Identify the workflow, job and revision.

## Save 75 seconds of work. How soon can I merge?

Suppose two standard runners start together. Release Readiness takes 175 seconds, Installation Tests 267. Remove 75 seconds from the first job and hold everything else fixed.

| | Release Readiness | Installation Tests | Both finished | Rounded per job |
| --- | ---: | ---: | ---: | ---: |
| Before | 175 s | 267 s | 267 s | 3 + 5 minutes |
| After | 100 s | 267 s | 267 s | 2 + 5 minutes |

The machine did 75 seconds less work. The estimate dropped one rounded minute. The developer waited just as long. To bring the merge forward, look inside the 267-second job.

That’s one reason to keep two jobs. Put the remaining work in series on a single runner and 100 plus 267 becomes 367 seconds. You have one fewer runner and a developer waiting an extra 100 seconds.

Back to Friday’s missing file. The review I want to see removes that file from a practice package, shows the installation check naming it and shows the merge stopping. Put the file back and both checks pass. Next time someone changes the package list, they will know exactly which test stands in the way.
