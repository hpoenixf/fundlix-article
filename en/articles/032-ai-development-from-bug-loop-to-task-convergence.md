---
title: "Building Agents with Agents: Why Fixing Bugs Doesn't Complete the Research"
description: "Can a perfectly readable report for the wrong week pass your tests? Use real ETF Agent failures and deliberate counterexamples to define what completing a user task means."
article_type: panorama
readingBrief:
  takeaways:
    - "Identify the result still missing from the user task, then choose the smallest useful check instead of chasing the latest error."
    - "When material never reaches the model, locate the lost source proof rather than weaken access checks."
    - "Point a link to last week’s report or stop the delivery worker. A test that still passes needs work."
    - "Keep run completion, answer persistence, and research success separate. Task completion also needs requirements and independent quality review."
  appliesTo:
    - "Teams using coding agents to build research systems but fixing bugs without delivering the original task."
  notFor:
    - "Proof of overall success-rate or cost gains; full live research is also unnecessary for every local edit."
---

# When an Agent Builds Another Agent, Why Does Fixing Many Bugs Still Leave Real Research Unfinished?

Imagine your agent says, “Your weekly report is ready.” You click the link. The report downloads, every chart renders, and several minutes go by before you notice the date on the cover. It's last week's report.

Generation, storage, and download all passed. Would asking a coding agent to add ten tests for each interface catch the mix-up?

The wrong week is hypothetical. A real ETF Agent study stalled even earlier. On October 14, 2026, after multiple model requests, tool calls, and attempts to publish, the investment study ended in **`partial / research_interrupted`**. Subagents repeatedly lacked required inputs. Some script tasks explained a method without completing the calculation or export. The HTML report never arrived.

Two days later, a focused Python exercise delivered an HTML file that we could retrieve end to end. **Could we now mark the October 14 task as a success?**

## 1. Define What Task Completion Means Before the Bug Loop Takes Over

An intuitive early development loop is to run a real question, inspect the last error, add a compatibility branch or prompt rule, and rerun a regression. That can fix isolated defects. A complex task, however, may end up perpetually fixing the “previous error.”

A research report passes through source reading, calculation, writing, persistence, and delivery. Each stage has its own success signals, yet a downstream stage may not have consumed the result of the one before it.

A tool may have saved data that the model is not eligible to read in its next request. The model may have proposed a complete revision that the persistence system never accepted. A report file may exist but remain inaccessible from the browser or History. More prompt tuning would not necessarily touch any of those failures.

For similar work, we now start with a **minimal acceptance card**. The following is a teaching illustration, not a verbatim restatement of the October 14 task:

| Question to answer | Evidence that can establish it | What does not establish it |
| --- | --- | --- |
| Did evidence reach the research? | Eligible material was actually read and entered the relevant model input | A download existed or a tool returned success |
| Did calculation and file handoff work? | Code executed, the artifact was saved, and its download and reopening matched | The model said, “I generated the report” |
| Did the user task finish? | The original task's required content, delivery, and independent quality conditions were satisfied | A local interface passed or the Run ended normally |

Add the request “Before nine, for me alone, with at most two paid lookups.” A perfect report at 9:01, a copy posted to the team at 8:50 and a key figure obtained on the third paid lookup each fail a different condition. **Check the goal, authority, side effects and agreed resource limits together.** If the request was simply “Keep costs down if you can,” use cost to compare plans that meet the hard requirements.

Pick one row. Which handoff should the change restore, or what should the user gain? Before closing the task, read the original request again. If it asked why a drawdown occurred, a table with the correct drawdown figures still leaves part of the question unanswered.

### Break the outcome on purpose

How do we know the acceptance criteria are specific enough? Start with a known good result in an isolated test environment. Then break one thing the user cares about at a time. These are teaching examples.

| Deliberate change | What still passes | Where to catch it |
| --- | --- | --- |
| Make this week's link return last week's complete report | HTTP 200, readable file, downloaded bytes match storage | Check the body against the period, subject, and cutoff in the original request |
| Keep the cover and filename, replace a drawdown figure | Correct report ID, date, and sections | Recalculate independently using the frozen data and agreed calculation rules |
| Deliver the right file once, then always return the newest edition from history | Initial delivery and both downloads succeed | Generate the next edition, then reopen the original conversation and check the version promised there |

That first mistake is easy to miss. If a test takes the file ID from the download link and uses that ID to fetch the expected file, the wrong report can match perfectly. **At least one check on which report the user wanted must come from outside the link.**

Try it. Suppose the user asks for this week's return and maximum drawdown. Write down two synthetic series in time order, each rebased to 100.

| Period | Four observations | Return | Largest decline from a previous peak |
| --- | --- | ---: | ---: |
| Last week | 100 → 120 → 90 → 99 | −1% | (120 − 90) ÷ 120 = 25% |
| This week | 100 → 90 → 120 → 99 | −1% | (120 − 99) ÷ 120 = 17.5% |

![Both weeks start at 100 and end at 99. The peak of 120 precedes 90 only last week, when maximum drawdown was 25%. This week it was 17.5%.](../../visuals/en/032-ai-development-from-bug-loop-to-task-convergence/drawdown-order.svg)

*Move 90 ahead of 120 and the 25% drawdown disappears, even though both extremes stay the same.* [Enlarge diagram](../../visuals/en/032-ai-development-from-bug-loop-to-task-convergence/drawdown-order.svg)

Put last week's analysis into this week's template. The filename, date, return, even the high and low all check out. Order makes the difference. This week 90 came **before** 120, and the decline from 100 to 90 was only 10%. Compute 17.5% from the series specified by the original request, then read the figure in the downloaded file. Don't let the report choose the test's input.

Restore the correct body and the test should pass again. If the bad version failed only because the template wouldn't open, the check has yet to demonstrate that it can tell the weeks apart.

The request to [skip today's push notification in the architecture overview](/en/articles/agent-architecture-uncertainty-and-complexity) is harder. A quiet phone could mean the mute worked or the delivery worker stopped. Schedule a second, unrelated notification on the same test channel. After the retry window closes, verify that the first item was skipped because of the mute, no attempt reached the channel for it, and the other notification got through. Advance the clock a day to check that delivery resumes. Stop the worker and rerun the test. It should fail.

The user asked for **this edition** of the report, or to skip **this one** notification. Remove those qualifiers and the tests get cheaper. They also lose the part we were most likely to get wrong.

## 2. Why Were Only 21 of 93 Stored Result Groups Visible?

The October 14 study left an especially useful counterexample. We independently reconciled stored tool results against their source projection into subsequent requests: **93 groups were stored, but only 21 entered the visible projection**. Nine later numeric result groups and three available catalog groups were excluded.

Subtracting 21 from 93 gives 72. Were all 72 omissions? The next request might have needed only a subset. Look for material that it actually required, was authorized to use, and never received. Inspect its source proof before judging whether the model had a chance to use it.

The defect lay in the producer. Cumulative Run-level source proof had incorrectly reused the narrower dependency merger designed for a single Publication. The latter permitted eight dependencies, while Run proof should have supported **64 dependencies and 24 KiB**. Mixing these capacities could discard the ninth valid relationship and those that followed.

The right repair was to the proof producer, not to weaken the consumer's rejection of unknown sources or foreign Run identities. Focused regressions covered retention of eligible dependencies, rejection of overflow, tampered sources, and identity isolation.

We had established meaningful **attribution progress**: why some legitimate information could not enter the next research request, and what behavior the bounded fix restored.

Yet that original natural research run did not automatically generate or deliver the missing HTML. **Repairing the evidence-producing stage did not amount to replaying and completing the original task.**

## 3. What Does Evidence of a Working Handoff Look Like?

On October 16, a separate Python exercise provided a different, positive example.

A real subagent initially read the wrong field and raised `KeyError`. It switched to the actual `nav` field and completed the requested calculation. The first HTML-generation attempt then raised `NameError`; a later attempt corrected string concatenation and exported the file.

This time the evidence did not stop at a passing test or at the model claiming to have written a file. The HTML was exported through the original analysis workspace; the Host retained its file type and content identity; an authenticated HTTP download matched the stored record; Main actually used the download path returned by the child task; and reopening History resolved the same file identity.

Independent arithmetic also checked returns and drawdown in a synthetic case. Together, these observations support a specific conclusion: **the focused path for Python correction, file creation, and cross-agent handoff actually worked.**

But it was not a continuation of the October 14 natural-language task. Nor did it certify every index-allocation study, independent variation, PDF appearance, or investment conclusion. Later natural-question attempts still encountered Python proposals rejected before execution, failed HTML exports, and successful computations whose source relationships were subsequently lost.

If you picked up the October 14 investigation, a useful next step would be to trace the inputs missing from that task. The October 16 exercise already demonstrated a file handoff. Exporting another test file would tell us little about whether the October 14 script could get the data it needed.

## 4. If We Have Success-Rate Figures, Why Can't We Calculate Research Success?

By October 31, 2026, we had a larger—and still carefully scoped—baseline from real engineering evaluation. Of 120 planned specialist-research Runs, **59 had ended**: **42 with `completed` and 17 with `failed`**. Among those 59, **48 had visible answer bodies with confirmed persistence**. The other 61 Runs had not been executed.

With their actual denominators, the normal Runtime terminal rate was **42/59 = 71.2%**, and the confirmed visible-body persistence rate was **48/59 = 81.4%**. Both are meaningful engineering observations. Neither is a financial-research task success rate. Some failed Runs still retained legitimate answer text; a normally completed Run could omit a required analysis or make an unsupported claim.

How many Runs both completed normally and saved text? At most 42. For the minimum, suppose all 17 failures were among the 48 that saved text. That still leaves **48 − 17 = 31** normal completions with text. Conversely, at least **48 − 42 = 6** failed Runs saved text.

![Of 59 runs, 42 completed and 17 failed. The 48 with saved text could split 31 and 17 or 42 and 6 between those groups.](../../visuals/en/032-ai-development-from-bug-loop-to-task-convergence/saved-answer-bounds.svg)

*Both arrangements fit the totals. Match individual run IDs to find the actual overlap.* [Enlarge diagram](../../visuals/en/032-ai-development-from-bug-loop-to-task-convergence/saved-answer-bounds.svg)

The overlap between two engineering signals lies between 31 and 42. **Even if none of those reports met the research requirements, the totals would still add up.** Matching records by Run ID gives the exact overlap. Measuring task success requires reviewing the actual results against the original questions, deliverables, source versions, and independent quality criteria. Keep reviewed, unreviewed, and indeterminate cases visible. These records alone cannot establish research success, fact or citation accuracy, or improvement attributable to a fix.

This also explains the limit of a recent synthetic reference-answer exercise. Independent arithmetic review of reference figures and a repaired report reader did not produce a quality verdict on a genuine model answer. **A correct reference, a working review mechanism, and good performance by the evaluated agent are three different claims.**

## 5. How Do We Spend Verification Effort on the Decisive Questions?

We did not conclude that every change must trigger another complete, real-model research run. Live evaluation costs money, and model version, source date, and permission conditions may change. Uncontrolled reruns can be expensive without being comparable.

A more useful practice is to leave three questions with each coding-agent task.

**What exactly is this change meant to establish?** A repair to cumulative source dependencies can have a proposition as narrow as: “The ninth eligible dependency is preserved; unauthorized ones are still rejected.” Test that deterministically first. Do not label a whole financial report delivered merely because the local check passes.

**Which real handoff could this change affect?** If it touches a mandatory path from script output to file, from historical material to a new model request, or from a saved report to the browser, add an appropriate integration check when permissions and budgets allow. Only after the actual material can be independently reopened is there a basis for discussing a higher-level outcome.

**When do we continue, and when do we stop?** Repair the behavior where responsibility actually resides, within a bounded scope. Once the evidence excludes a suspected stage, stop adding the same kind of patch. A predefined variant can test similar cases. Closing the original task requires delivering what the user requested and checking it against the original quality criteria. Otherwise record `partial`, failure, or `unassessed` instead of endlessly adding prompts and review loops.

When deciding whether to keep a test, I ask what judgment I'd change if it failed tomorrow. If the answer is “I'd have to look into it,” write down the next check too.


<span id="we-spent-an-entire-evening-on-a-weekly-report—why-was-the-first-deliverable-still-missing"></span>
<span id="_1-we-only-wanted-the-agent-to-write-a-weekly-review"></span>
<span id="_2-an-evening-later-we-were-still-building-the-periphery"></span>
<span id="_3-the-turning-point-was-redefining-the-first-result"></span>
<span id="_4-html-revealed-that-some-capabilities-did-not-belong-to-weekly-reviews"></span>
<span id="_5-what-did-the-three-phases-actually-deliver"></span>
<span id="_6-after-the-split-delivery-became-something-we-could-demonstrate"></span>
<span id="_7-how-we-tried-to-prevent-the-next-oversized-spec"></span>
<span id="first-define-the-first-deliverable-during-design"></span>
<span id="second-design-broadly-but-do-not-implement-every-phase-early"></span>
<span id="third-give-each-phase-a-real-task-queue-and-acceptance-boundary"></span>
<span id="fourth-review-whether-a-new-mechanism-is-needed-at-all"></span>
<span id="fifth-verify-the-real-delivery-path-and-stop-when-the-question-is-answered"></span>
<span id="when-should-this-approach-be-used"></span>
<span id="_8-what-changed-in-our-idea-of-a-complete-design"></span>
<span id="further-reading"></span>

## Weekly report case: one downloadable report matters more than another framework

An earlier weekly-report project in a private research system had a comprehensive plan. We spent an evening on historical comparisons, subscriptions, theses, and templates. The ordinary command still couldn't deliver one retrievable report. A separate check later made the problem vivid. The saved records contained links. Five authenticated download attempts returned five 404s.

If we had ten minutes with one user tomorrow, what would we want them to accomplish first? We moved “get this week's report through the ordinary entry point” ahead of the work that depended on it.

| Phase | What the user gains | What to verify separately |
| --- | --- | --- |
| 1 | Retrieve this edition | Generate, save, and download matching content with authorization through the ordinary path, preserving source, access, and file protections |
| 2 | Compare with earlier editions | Find the right historical material and compare within the agreed scope |
| 3 | Receive reports by subscription | Check that behavior across periods follows the subscription terms |

Other research tasks also delivered HTML and files produced by Python. We reused the existing publication record (Publication) and file store (Artifact), unified authorized downloads, and left research methods to the weekly-report Skill. That saved us a dedicated weekly-report router. Requirements, task dependencies, and the order of acceptance checks all changed with the plan.

On October 20 the phase-one check used the normal command line, then retrieved matching saved content through an authenticated download. **We finally had a working example for the kind of handoff that had returned five 404s.** Later phases had separate, scoped Runtime checks. Analytical accuracy and whether users would still value the subscription after several months remained open questions.

[Fixed original edition and full phase table](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-weekly-review-staged-delivery.md). This is a reusable design lesson from a prior delivery failure, not a claim that older private infrastructure is part of current public Fundlix.

## 6. How Do Spec, Evidence, History, and Skill Reduce Repeated Work?

Coding agents make documentation cheap to produce, too. Creating a fresh bundle of Specs, History entries, and Skills for every failure can make the next agent spend more time figuring out which document still applies.

We keep distinct purposes. **Spec** describes intended behavior and how it will be accepted. **Evidence** fixes the version, actual execution outcome, and failures. **History** preserves turning points that changed our engineering judgment. **Skill** records methods that remain useful in a later task, rather than a fragile assertion about what the current main branch must look like.

The long-lived lesson is not how many checks a particular patch passed. It is when to inspect the proof producer after source eligibility disappears, why a reported file must be downloaded and reopened, and why a reviewed reference does not certify the evaluated task.

The existing articles on [Spec and Evidence](026-agent-spec-evidence-workflow.md) and [on-demand engineering knowledge](027-agent-context-document-history.md) explain those systems in full. This article does not need to become another documentation-framework tutorial.

## 7. Before We Announce Engineering Progress Again

Looking back, I now record three different results.

**Attribution progress** identifies where a missing effect actually belongs and corrects an unsupported earlier explanation. **Capability progress** produces checkable positive and negative cases for a necessary behavior in a real or controlled setting. **Product progress** means the user's original task yielded an artifact that meets its delivery and quality requirements.

All three matter, but none can stand in for the others. A report manually completed by a developer is not an autonomous Agent success; a historical failed Run is not retroactively successful because a later patch passed. Without matched pre/post samples and independent quality review, we cannot infer an overall success-rate improvement or a decrease in engineering cost.

Back to October 16. We could download the file from that Python exercise. The October 14 task still lacked a report. Even if we delivered it today, “eventually fulfilled” and “delivered on time” would be different outcomes, especially for time-sensitive research.

That's [Method A · Define success by the user’s task](/en/principles#outcome). Once we know how to judge a single report, a new question arises. If a new version delivers more acceptable reports, how much of the gain can we attribute to the change? See [how to compare versions on the same tasks](/en/articles/local-improvement-is-not-system-progress).

Next time a coding agent works on weekly reports, try a more specific request than “add a download test.” **Have the link return a perfectly good report for last week. Tell me which test fails.**

---

[Agent architecture](/en/panorama) 23/24 · [← Testing and evolution](/en/articles/agent-evaluation-and-evolution) · [Controlled comparison →](/en/articles/local-improvement-is-not-system-progress)
