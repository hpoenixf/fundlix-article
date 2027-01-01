---
title: "The Homepage Loads. Why Make the Browser Score Six Cases?"
description: "Follow a static scoring tool from two look-alike ZIPs to the files a reader actually downloads. Try a six-case check without calling a model."
date: 2027-01-01
readingBrief:
  takeaways:
    - "Check where the archive came from and what files it contains separately."
    - "Give the CLI the browser’s frozen selection to compare the two exports."
    - "Keep the last accepted version when a newly selected one fails validation."
  appliesTo:
    - "Developers shipping calculators, reports and evaluation tools that run in a browser."
  notFor:
    - "Measuring a model’s ability with six sample answers."
---

# The Homepage Loads. Why Make the Browser Score Six Cases?

You have just updated a scoring tool. The page looks right, all six questions appear and the Score button produces a table. You download the JSON and send it to a colleague. “Why is this exactly the file you sent last time?”

What would another refresh tell you?

Here is a useful failure to introduce in a test copy. Connect the download button to a fixed, older result. Everything through the score table can work. The last file will be wrong, and it can still be perfectly valid JSON.

The [Fundlix Eval browser workbench](https://github.com/hpoenixf/fundlix-eval/blob/42b1b95ce434d5f6741f8fd05ab8f97f1f17a261/workbench/README.md) makes a handy exercise. The questions, sample answers and scorer are public. You can run it locally without a model key. The reader leaves with three files.

## Two archives that look alike

Two successful builds of commit `42b1b95c` produced workbench archives with the same name and even the same length.

| Build source | ZIP bytes | First 12 characters of GitHub’s SHA-256 |
| --- | ---: | --- |
| [Main branch push](https://github.com/hpoenixf/fundlix-eval/actions/runs/53091333869) | 74,065 | `59f29522389b` |
| [v0.9.0 tag push](https://github.com/hpoenixf/fundlix-eval/actions/runs/53091507241) | 74,065 | `a2ff5c4f6314` |

If the delivery agreement calls for a main build, use the branch event, commit, workflow, attempt and artifact ID to select the first archive. “Latest file with this name on this commit” would pick the second. A rerun could change that answer again.

Did the page change? Comparing the two public samples entry by entry gave the same twelve static files, totaling 345,247 bytes, and the same checksum list. ZIPs can carry metadata such as timestamps. The digests alone do not tell us which field differed here.

Keep both records. The ZIP identifies the download whose origin you want to establish. The paths, lengths and digests of the extracted assets tell you whether the browser will get different scripts. **One website can have two distinct packaging histories.**

## How many files belong in this directory?

An older build had nine files. The new build had twelve. Change a check from nine to twelve and the new archive might pass. Now the installer checks the directory still serving the old site against those twelve entries. Three files are missing.

What broke in a version that was working yesterday?

The installer used the wrong inventory. Suppose `style.css` becomes `theme.css`. The count stays the same. Counting alone would also accept an extra note in place of a missing script. Checking only the new names can disqualify an intact old directory just when you need to roll back.

The workbench’s [build code](https://github.com/hpoenixf/fundlix-eval/blob/42b1b95ce434d5f6741f8fd05ab8f97f1f17a261/workbench/build.mjs) lists the allowed public assets. The [packager](https://github.com/hpoenixf/fundlix-eval/blob/42b1b95ce434d5f6741f8fd05ab8f97f1f17a261/workbench/artifact.mjs) adds the comparison page, verifies the directory and produces `SHA256SUMS`. The reviewed build defines the public set. Adding a file and its checksum to an archive cannot grant permission to publish it.

Keep the inventory for each version. Check A against its own record and B against B’s. Confirm the live entry still selects the expected A before switching. Stop on an extra file, duplicate path, symlink or digest mismatch. A rollback to A uses A’s inventory.

### Can you roll back after renaming a stylesheet?

Try this in memory with Python 3.11 or later. Freeze three synthetic inventories before treating the directories as potentially faulty inputs. Move from A to B and back. B and C differ only in the stylesheet name and its reference in the homepage.

```python
from hashlib import sha256

def manifest(files):
    return {name: sha256(body).hexdigest() for name, body in files.items()}

def valid(files, expected):
    return manifest(files) == expected

a = {f"chunk-{i}.mjs": bytes([i]) for i in range(7)}
a.update({"index.html": b'<link rel="stylesheet" href="style.css">',
          "style.css": b"body { color: teal }"})
b = {**a, **{f"extra-{i}.mjs": bytes([i]) for i in range(3)}}
c = dict(b)
c["theme.css"] = c.pop("style.css")
c["index.html"] = c["index.html"].replace(b"style.css", b"theme.css")
ma, mb, mc = map(manifest, (a, b, c))

assert [len(a), len(b), len(c)] == [9, 12, 12]
for current, old, target, new in [(a, ma, b, mb), (b, mb, a, ma),
                                  (b, mb, c, mc), (c, mc, b, mb)]:
    assert valid(current, old) and valid(target, new)
    assert not valid(current, new)
assert not valid({**b, "notes.txt": b"draft"}, mb)
assert not valid({**c, "theme.css": b""}, mc)
print("9 -> 12 -> 9, rename and rollback: OK")
```

The last assertion inside the loop is the revealing one. Even two intact directories fail when you check the current directory against the target’s inventory. A real installer also needs a trusted source for the expected inventory and separate checks for unsafe paths, duplicate members and file types. A Python dictionary can silently overwrite a duplicate key.

## A login prompt on the first visit

Imagine mounting the workbench under an existing application. The first anonymous visit returns 401. Someone suggests signing the test browser in. That can make the test green while ordinary visitors still cannot use the tool.

Try a local routing experiment with a static directory and a stand-in application that always returns 401. Vary only the order of handlers or directory contents, and count requests received by the application.

| Local setup | Homepage | Requests to the application |
| --- | ---: | ---: |
| Static route absent, default application handles request | 401 | 1 |
| Files present, application gets the request first | 401 | 1 |
| Static route wins, empty directory | 404 | 0 |
| Static route wins, complete workbench | 200 | 0 |

The first two responses look the same. You could upload the files ten times in the second setup and nothing would change. What handled the request?

[The local comparison](./fundlix-operations-panorama#why-two-401s-can-require-different-fixes) works for other static tools too. A live application can produce its own 404. A login page can return 200. Request every listed resource and check status, media type and bytes, especially for `.mjs`. A catch-all route can return a full HTML homepage with a 200 for a missing JavaScript module.

## Give the command line the first file the browser downloaded

Use Node.js 22 or newer, Git and Python 3 in a fresh practice directory. The build and scoring output directories must not exist yet.

```sh
git clone https://github.com/hpoenixf/fundlix-eval.git
cd fundlix-eval
git switch --detach 42b1b95ce434d5f6741f8fd05ab8f97f1f17a261
node workbench/artifact.mjs public-demo
python3 -m http.server 8080 --bind 127.0.0.1 --directory public-demo
```

Open `http://127.0.0.1:8080/`. Choose the six starter cases (the first preset), keep all six and set the seed to `trial-1`. Freeze the selection and download `selection.json`. Choose the local file option for answers, load `examples/answers.json` from the checkout, score it and download `result.json` and `result.md`. Place the three files in a new `browser-out` directory at the repository root. Check for numeric suffixes your browser may have added.

Open a second terminal at that same root. Use the browser’s actual selection.

```sh
node bin/fundlix-eval.mjs evaluate examples/cases.json examples/answers.json cli-out browser-out/selection.json
cmp browser-out/result.json cli-out/result.json
cmp browser-out/result.md cli-out/result.md
```

Both comparisons exited with zero in the local exercise. Each pair matched byte for byte. The expected mix is **one pass, one failure, one red-line block and three unscored cases**. Six green ticks would be a reason to check which answers you loaded.

Drawing a second sample in the CLI could introduce a difference before scoring even starts. Sharing the selection eliminates one variable. Both paths also share scoring code and could agree on the same wrong answer. Check the expected distribution and reasons for each case independently.

## Deliberately ship the wrong download in a test copy

In one isolated copy, make scoring throw an exception. In a second, display the right table but download a different, well-formed JSON result. Generate a matching inventory for each test copy and serve them locally. Both can pass their respective HTTP checks. The browser gets no result from the first and a parseable file that disagrees with the CLI from the second.

If both cases pass, the test ends too early. A subtler bug would always serve the exact six-case fixture. One fixed example would miss it. Use a second public input with known, different results and export twice to expose stale state.

Suppose A passed all checks. B has just taken over and scoring fails. The system needs to remember two things at once. B is serving traffic. A last passed acceptance. Updating both records at the switch would make the rollback button point right back at the broken version.

I stopped timing the local exercise after the second `cmp`. A public deployment still needs resource and scoring checks through its actual HTTPS entry. For the reader, opening the homepage is the start of the job. The job ends when the reader can take the right results away.
