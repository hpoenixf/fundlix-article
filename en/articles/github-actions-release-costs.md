---
title: "I Ran Out of GitHub Actions Minutes and Rethought the Release Pipeline"
description: "Installation took 18 seconds. Its observer ran for 786. Align the jobs to find the dependency, the delay after installation and the time you might actually save."
date: 2026-12-22
readingBrief:
  takeaways:
    - "Find the last prerequisite to finish and the next one in line."
    - "Compute runner time, elapsed time and rounded job minutes separately."
    - "Before handing off a wait, identify who can continue if a notification goes missing."
  appliesTo:
    - "Small teams with public builds, a private release process and one server."
  notFor:
    - "Projecting a monthly invoice from a single release or adopting a blanket test waiver."
---

# I Ran Out of GitHub Actions Minutes and Rethought the Release Pipeline

How long does it take someone without private repository access to download a Fundlix release, verify it, install it and run an example?

A clean Linux machine took **18 seconds** in the [public 2.3.2 installation run](https://github.com/hpoenixf/fundlix/actions/runs/53056402344/job/164290632830). The job waiting for that result took **13 minutes and 6 seconds**.

The waiting job’s name might have sent me straight to downloads, decompression and dependencies. Doubling installation speed could save at most nine seconds. Where did the other twelve minutes go?

The first time I ran out of Actions minutes in a private repository, one installation check never even got to start. Back then I looked for machines that could clock out early. This time I wanted to know which task could finish sooner and actually bring the release forward.

## Put both repositories on one clock

All times here are UTC on December 31, 2026. The links lead to the public jobs. The two observer timestamps come from my timing notes. Replace them with your own when repeating the exercise.

| Time | What happened |
| --- | --- |
| 23:23:33 | The [full PostgreSQL suite](https://github.com/hpoenixf/fundlix/actions/runs/53054840483/job/164285739665) started |
| 23:24:10 | The parallel [Memory suite](https://github.com/hpoenixf/fundlix/actions/runs/53054840483/job/164285739642) finished |
| 23:24:13 | The observer waiting for publication and installation started |
| 23:35:54 | The PostgreSQL suite finished |
| 23:35:56 to 23:36:20 | [Publication](https://github.com/hpoenixf/fundlix/actions/runs/53054840483/job/164290461178) took 24 seconds |
| 23:36:24 to 23:36:42 | Anonymous installation took 18 seconds |
| 23:37:19 | The observer finished |

Subtracting the first timestamp from the last would include 40 seconds of database tests before the observer started. Restrict the calculation to the observer’s 786 seconds.

| Interval inside the observation | Seconds | What the timestamps establish |
| --- | ---: | --- |
| Through the end of PostgreSQL tests | 701 | The package had yet to ship |
| End of tests to start of installation | 30 | Publication took 24 seconds, with gaps on either side |
| Installation | 18 | This is the anonymous user path |
| Installation end to observer exit | 37 | A public result existed. What was the observer doing? |

The four intervals add up to 786 seconds. **For nearly nine tenths of that time, the release was still waiting for database tests.**

The final 37 seconds can include discovery, retrieval, verification and shutdown. You cannot count all of it as polling. I would add one timestamp, the first moment the observer saw the successful receipt. That separates a result nobody has noticed from one already under review.

## Which number could we save, 741, 701 or 704?

PostgreSQL took 741 seconds and overlapped observation by 701. Look at the [release workflow at that revision](https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/.github/workflows/release.yml). Several checks run in parallel. If this same candidate already had an eligible full-suite result and we could reuse it, what would publication still have to wait for?

Memory was the last of the remaining prerequisites. It ended at 23:24:10, **704 seconds** before PostgreSQL finished. Under that assumption, this is how much earlier the prerequisites could have been satisfied.

The three-second difference between 701 and 704 is in the table. The observer started three seconds after Memory finished. One interval starts when observation begins. The other starts when every other prerequisite has cleared.

Hold the observer start fixed and move the rest of the schedule forward without changing queueing, publication, installation, discovery or verification costs. Subtract 704 from 786 and you get **82 seconds**, or 2 rounded minutes instead of 14. That is a counterfactual. A queue, another runner or an earlier authorization still waiting to expire could change it.

One change could let the waiting machine exit early. Another could bring the upstream result forward. Both touch the same 701 seconds. Adding their savings can claim more time than we waited.

Here is the calculation in Python 3.11. All events fall within one UTC day. Keep full dates across midnight rather than comparing clock strings.

```python
from datetime import datetime

def t(hms):
    return datetime.fromisoformat("2026-12-31T" + hms + "+00:00")

def seconds(a, b):
    return int((t(b) - t(a)).total_seconds())

watch = ("23:24:13", "23:37:19")
pg = ("23:23:33", "23:35:54")
memory_end = "23:24:10"
install = ("23:36:24", "23:36:42")
common = max(0, seconds(max(pg[0], watch[0]), min(pg[1], watch[1])))
tail = seconds(install[1], watch[1])
lead = seconds(memory_end, pg[1])
estimate = seconds(*watch) - lead
print("overlap, publication gap, install, tail", common,
      seconds(pg[1], install[0]), seconds(*install), tail)
print("observed seconds, estimate with scheduling fixed", seconds(*watch), estimate)
```

### Can this run actually be omitted?

My first choice is reuse. Find a qualifying run for the same candidate in the original workflow. Check revision, inputs, provenance, attempt and required steps. A green result for a different candidate does not transfer automatically.

A second option is an explicit decision to accept less evidence for this release. Report a waiver separately from a pass. The default remains reuse or execution. Even where policy lets the requester waive the full suite, existing failures and work in progress still need attention. Keep same-package database, migration, runtime health and rollback checks.

“No SQL files changed” is a useful prompt for review. Move connection release from query completion to the end of an asynchronous task and no SQL file needs to change. Users still lose access to their reports when the pool fills up.

See the [package verification decision table](./test-the-artifact-you-ship). An earlier staging run offered another option. Keep every check and combine two handoffs.

## Which part of those 284 seconds needed GitHub?

I broke down one staging run for v2.0.8. A runner is the machine GitHub assigns to a job.

| Step on the runner | Elapsed time |
| --- | ---: |
| Wait for the host to check two database revisions and the credentials loaded by the services | 114 seconds |
| Request installation and handoff, then confirm the web and worker processes | 160 seconds |
| All other steps combined | 10 seconds |
| **Total** | **284 seconds** |

Those first two steps took 274 seconds. The host was doing real work during part of that time. The GitHub log alone couldn't tell me how much of it went into waiting for pickup, switching packages or checking that the services had come back.

A more useful question was who could decide whether to proceed the instant the checks passed.

The server knows the current database revisions and the configuration its processes have loaded. It can tell whether another deployment holds the lock. Sending the result back to GitHub and waiting for permission to continue cost another round trip. The state we had just checked could change before the second instruction arrived.

I put the maintenance check and staging handoff in one request. GitHub verifies the operator, environment and candidate, records the request and exits. The existing program on Tencent Cloud pulls it, takes the deployment lock and checks the live system. A failed check stops the handoff. After a switch, the host verifies the archive digest for both processes, checks that the service is reachable and confirms a single scheduling lease. That lease keeps two workers from claiming the same scheduled work.

The change saved a round trip and removed a tricky decision about how long to trust a previous check.

## An 11-second job and a 191-second wait for news

On December 22, 2026, I took a real Fundlix 2.1.0 candidate through staging. These timestamps all belong to the same request, in Beijing time.

| Time | Event | What I could establish |
| --- | --- | --- |
| 15:52:01 | Request submitted | There was an original issue to follow |
| 15:52:11 | Runner started | GitHub was processing the request |
| 15:52:22 | Job exited successfully | Registration had succeeded. Deployment was still pending |
| 15:53:58 | Host claimed the request | The server had taken responsibility for this operation |
| 15:54:03 | Live checks passed | Database revisions and credentials allowed the handoff |
| 15:55:11 | Host completed the handoff | The running build and service state were ready to verify |
| 15:55:12 | Notification arrived on the original issue | I knew which receipt to check |

The 191 seconds break down into **10 for startup, 11 for registration, 96 before pickup, 73 on the host and one for notification**. At 15:52:22 the green check could support exactly one claim. Registration had worked.

The host posts back to the original issue, so the operator can stop refreshing a workflow page. Before taking another action, I still check the host receipt against the request. The environment, candidate commit, archive digest and request ID all have to match.

If the comment is late, I look up the original request. The network could have failed just after the switch and before the notification. Clicking Deploy again would leave me with a harder question. Which of the two requests put the machine in its current state?

The earlier job occupied a runner for 284 seconds. The new one used 11. Rounding each private Linux job up to a whole minute gives **five minutes and one minute**, respectively. The two runs used different candidates under different conditions. Measuring the effect on typical user wait time will take more observations from submission through notification.

## Two short jobs can cost more

I reviewed 644 workflow run records and found 363 jobs that actually executed. Adding the seconds first gave me 206.85 minutes. Rounding each job up to a whole minute before adding gave me **492 minutes**.

The order of operations accounts for the 285.15-minute difference. Imagine an 11-second registration job and a seven-second collection job. Billed separately, they consume two minutes. If the wait between them lasts only 20 seconds, one job could do the whole thing in 38 seconds and use a single minute.

That's why I haven't given every slow operation its own pair of registration and collection jobs. Staging reports completion on the original issue. The evaluation preflight already needs a recent observation, so it can read the receipt once as part of that job. If a night has passed, the system may have changed. A fresh read-only check is enough to find out whether the package is still running.

A separate observation of a ten-question live evaluation shows what changes when registration, waiting and collection are separated. It is not the 191-second deployment above.

<span id="can-github-actions-exit-while-a-live-evaluation-is-running"></span>

## Live evaluation: a separate timing sample for registration and collection

### Put three clocks on one scale

Set the start of the Fundlix v2.0.8 registration job to zero. The job exited at 14 seconds. Staging recorded its result at 121 seconds. Retrieval started at 182 seconds and took 15 seconds.

![The two runner intervals total 29 seconds. The elapsed time from registration job start to retrieval job end was 197 seconds.](../../visuals/async-eval-without-idle-runners/en-1.svg)

The operator waited 3 minutes and 17 seconds. The two jobs occupied runners for a combined 29 seconds. The 168-second gap included host work and a further 61 seconds during which the result was ready but nobody had requested it.

This observation cannot establish a 168-second speedup. Two short jobs have separate startup costs and may be rounded separately for billing. Preflight, inference, hosting and publication have their own costs. To evaluate the change I would track runner occupancy alongside the time a user spent waiting.

### Leave the second job something it can verify

Consider a simplified example. Request 41 selected package A and question set P. Registration fixed a run for each question. A later package B might carry the same version number. A lookup for the latest result by version can return a genuine report for the wrong build.

The record must identify who approved execution, exactly what they selected and the unique request. Start retrieval from that record. Check the source, package and question set, then match each original response to its assigned run. Only then does a total mean anything.

![Two reads can exit cleanly. The first sees pending work. Only the second creates the terminal archive for the original request.](../../visuals/async-eval-without-idle-runners/en-2.svg)

The first reader contacts the service successfully, gets a pending response and exits normally. The next reader succeeds too, this time writing a final record. An operator checks the record again. Picking the latest green job selects the reread. Picking the first selects the pending observation.

**Which read created this particular archive?** Find the change that introduced the record, then check the receipt for the job that made it. Conflicting writers or a missing piece of required evidence leave the publisher without a basis to proceed. Searching deeper in history cannot recreate a receipt that was never saved.

### What can we retry after losing the connection?

| Observation | First move | Condition for proceeding |
| --- | --- | --- |
| Connection dropped during submission | Look for the original registration | Consider submission only after confirming it was never accepted |
| Host is still working | Read the same request later | A verifiable terminal result arrives |
| Nine originals for ten questions | Preserve the nine and trace the missing run | Resolve the original attempt without splicing in a replacement |
| Perfect score for a different build | Set it aside and trace the request | Both the original package and question set match |

The third row makes a good drill. Disconnect the reader while the executor continues. When the network recovers, see whether the system looks up the old request or submits another batch. Fixed synthetic answers suffice to test that recovery decision. They carry no weight in a live quality score.

### Could the server wake the next job?

Try a missing-message exercise. Let the host finish, drop every notification and close the requester’s laptop. [Who will check that ticket again](./release-without-waiting-runner)? If nobody does, all we have shortened is the machine’s shift.

There is a useful comparison in the [anonymous installation after publication](https://github.com/hpoenixf/fundlix/actions/runs/50986352166). GitHub emits a [workflow_run event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) for the upstream run. It knows which workflow ended and its conclusion. The downstream job still checks the repository, event and successful outcome, then resolves the exact version from the upstream commit.

An external host writing a result file does not generate that GitHub event. A narrowly authorized notification channel can wake a reader. An authorized operator can also initiate a single read, which is what happened here. A future notification need only identify the request worth checking. The reader would still obtain the score from its trusted source.

If a report has to arrive within a minute, those 61 seconds deserve attention. If releases happen once a day and someone already needs to inspect the result, a single read may be enough. Put all three clocks on the table before deciding.

Continue with [From 8/10 to 10/10: Why One Release Keeps Both Scores](/en/articles/fundlix-eval-release-evidence-panorama#from-8-10-to-10-10-why-one-release-keeps-both-scores).

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.

[Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/async-eval-without-idle-runners.md)

## The longest tests stayed on GitHub

The [public v2.0.8 release workflow](https://github.com/hpoenixf/fundlix/actions/runs/50984690982) ran 15 jobs for a combined 1,870 seconds. Several ran in parallel. Only 10 minutes and 53 seconds elapsed between the workflow's start and its final update.

How much would moving 31 minutes and 10 seconds of computing to my existing server save in GitHub execution charges? For the standard Linux runners used by that public repository, **$0**. I would also have to isolate changes from outside contributors and keep tests from competing with the live service for CPU, memory and disk.

I now assign the work according to what each step needs.

- **Work anyone can reproduce with public materials stays in the public repository.** After publication, [a clean Linux runner](https://github.com/hpoenixf/fundlix/actions/runs/50986352166) identifies the version from the upstream commit, downloads it anonymously, verifies the digest and runs synthetic cases. With no private credentials, it gets closer to a first-time user's experience.
- **Short decisions that require authorization stay in the private repository.** I switched eight runner declarations across six workflows to `ubuntu-slim`. I checked dependencies and time limits before comparing rates. Rounding still matters for a job that takes a few seconds.
- **Work that needs live state goes to the existing managed program.** It accepts predefined operations and candidate identifiers. A public pull request cannot send it arbitrary commands. I didn't install a general-purpose runner on the production server.

[GitHub's billing guide](https://docs.github.com/en/billing/concepts/product-billing/github-actions) distinguishes standard public runners, larger runners and private repository usage. Free execution still comes with [job duration and concurrency limits](https://docs.github.com/en/actions/reference/limits). Check which rules apply before moving the work.

## How did an eleven-minute install watch turn into 25 billed minutes?

In [v2.4.1](https://github.com/hpoenixf/fundlix/releases/tag/v2.4.1), I found another long job labeled “install.” This time I looked for the job waiting for it to finish. That runner had started 27 seconds earlier.

| Same evening, UTC+8 | Start | End | Occupied | Rounded private minutes |
| --- | --- | --- | ---: | ---: |
| [Public PostgreSQL regression](https://github.com/hpoenixf/fundlix/actions/runs/53292796662) | 19:46:41 | 19:57:52 | 671 s | Excluded |
| Watch for and verify the install receipt | 19:47:33 | 19:59:08 | 695 s | 12 |
| Wait to take over the next step | 19:47:06 | 19:59:27 | 741 s | 13 |

Draw the last two intervals. The shorter one fits entirely inside the longer one. From the first private runner starting to the last one exiting, 12 minutes and 21 seconds elapsed. Billing rounds each job up separately. At $0.006 per minute, those 12 + 13 minutes were worth about $0.15.

The install watch overlapped the database regression for 619 seconds, or 89% of its duration. There was no published package to install yet. Once the release appeared at 19:58:24, the [anonymous install receipt](https://github.com/hpoenixf/fundlix/actions/runs/53294113329) took just 23 seconds to arrive. A faster installer would barely touch those first ten minutes.

### A cost estimate we can test

Including preparation, 124 private jobs added up to 207 rounded minutes. Applying the two runner rates in effect at the time gave an estimate of $0.982. The 67 handoff jobs accounted for $0.504. That figure includes $0.414 for 24 jobs that waited and reserved the next step.

At per-second rates the same work would have cost about $0.686. The $0.296 rounding difference is already spread across the jobs. Adding it to the $0.504 would count some costs twice. These estimates exclude model calls and take no free minutes into account.

Try changing the last row. Suppose the successor wakes only after its predecessor finishes and can verify the original receipt, recheck authorization and complete the handoff within one minute. That row drops from 13 minutes to one, saving $0.072. **The user might save zero seconds.** Queueing the new job could even make the wait longer.

I would test two failures against retained records first. If the completion message disappears, can we recover the outcome from the original request? If it arrives twice, does the next step still run once? [Exercise notification failures offline](./release-without-waiting-runner), then measure both handoff delay and rounded minutes on the next ordinary release before claiming savings.

## How much of the two dollars did I save?

Two dollars was the historical monthly ceiling for additional charges, not a claim about current pricing or account limits. Pricing the historical sample at the applicable overage rates gave roughly $2.93 before included minutes. Subtracting one number from the other tells me nothing about savings. In a month when I would have stayed within my allowance anyway, using four fewer minutes saves no cash at all.

I also found a tempting 760 seconds in v2.0.7. The private publication job ran for 813 seconds, overlapping the [public release](https://github.com/hpoenixf/fundlix/actions/runs/50943112215) for 760 of them. Overlap alone can't establish idle time. I'd want to locate the final action that required the private job, see when it exited and count any follow-up verification jobs.

When I open a slow job now, I look for the last moment it had a decision to make. If everything after that is waiting for another machine to say “done,” I check whether that machine can leave a result someone else can verify.

Back to those 786 seconds. I would look first for a qualifying result on that candidate. Then I’d find out how much of the last 37 seconds went into discovering the installation receipt. I’d leave the machine that installed the package in 18 seconds alone.

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) describes planned work. The times above come from individual runs.

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · [Who Ships Fundlix After I Close My Laptop?](/en/articles/fundlix-operations-panorama)
