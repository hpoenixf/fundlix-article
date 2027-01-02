---
title: Code Is Cheaper; Why Are Systems Harder to Evolve?
description: A report with an optional chart attachment illustrates spreading dependencies, costs paid by ordinary tasks, and how obsolete mechanisms can actually leave a system.
readingBrief:
  takeaways:
    - "Encapsulation should reduce what callers must know; moving files alone does not reduce complexity."
    - "If an optional chart fails, independently authorized text should remain readable. Legally required attachments are not optional."
    - "Check for waiting, queries or prompt overhead even when the feature is unused. Ordinary tasks should not continually pay for it."
    - "Set exit conditions for replaced code while preserving legitimate history, original task identities and authorization records."
  appliesTo:
    - "Reviewing optional features, encapsulation and retirement of old implementations."
  notFor:
    - "The chart story is illustrative. Simplification does not justify deleting readers or historical files that still have legitimate consumers."
---

# Code Is Cheaper; Why Are Systems Harder to Evolve?

A reporting system already generates a readable body. The next feature is a chart attachment, and an AI quickly writes the rendering function. Connecting it reveals more work: the page must interpret chart states, the save API must recognize rendering errors, scheduled jobs must wait for attachments, and every report gains another check.

Later, replacing the chart library requires changes in all those places. The original function was short. The assumptions built around it have spread throughout the system.

Imagine reviewing this hypothetical design. When would you agree to introduce a queue? When would you insist that a function call is enough?

I'd ask the person proposing a queue to try a subtraction. **Take the queue out. Which user loses what, and under what conditions?** If we can answer, let's actually run that case. We'll try it with this report.

## 1. Who Now Needs to Understand the Chart Renderer?

Adding a few conditions at each entry point can be a reasonable first delivery choice. With one page and one caller, the work is limited and easy to inspect.

Then the system adds scheduled reports and downloads of saved results. Each entry point copies similar rules: wait while a chart is queued, retry on rendering failure, and withhold the report until its attachment is ready.

Moving the rendering code into a new directory does not resolve this. Pages and jobs still understand its internal states. A change to retry policy still requires several coordinated edits.

**Encapsulation should reduce what callers need to know.**

First clarify the product agreement: the report body is independently useful, and the chart is optional. If that is the promise, callers need the body and the attachment result. They need not each interpret every rendering stage. The chart module handles its preparation, failure, and cleanup; the report module presents the results it has received.

If a particular report must contain a legally required chart to be complete, it cannot be treated as optional for convenience. The boundary follows the real promise.

When reviewing an abstraction, ask which unrelated callers would need to learn new rules if this implementation changed. If the list remains long, moving the files was only a start.

## 2. Why Did One Failed Attachment Hide the Entire Report?

Suppose the body is ready, but the renderer cannot use a font. The simplest error path throws upward, and every caller receives “report failed.”

Error handling looks consistent, but the failure now has a wider effect. A user who could have read the body receives nothing.

Under this example's optional-chart agreement, the body should remain readable. The attachment area should explain that the chart is unavailable, and a later retry should target that attachment. A save failure must still be reported accurately: generating text does not establish that it was saved.

There is a firm boundary here. If the body depends on private material without authorization, removing its citation or attachment does not make it publishable. Actual permission and content dependencies still belong to the modules responsible for them.

ETF Agent's publication work exposed a related real problem: a publisher could preserve an independently permitted body while earlier candidate filters or another failure in the same batch could still discard it. Repairing the publication function alone was insufficient. The actual entry path also needed inspection for a second rejection before reaching it. The [publication article](019-agent-answer-publication.md) covers that mechanism.

The practical repair is to trace where “chart failed” becomes “entire report failed,” then confine the refusal to the effect that component owns. Adding a coordinator does not automatically fix the scope of that decision.

### Both renders succeeded. The reader got the wrong chart.

Slow down the chart for the first version of a report. The user notices a mistake in the selected data and saves a correction. The second chart appears quickly. A moment later, the first render finishes and writes to the same attachment location. Refresh the page. New text, old chart.

Every function returned successfully. By the rendering success metric, we got both jobs right.

One constraint is missing. **Each chart belongs to the revision that produced it.** If reports already have revision IDs, pass one into the render job, store the files separately by revision and fetch the chart for the revision being read. If you also keep a pointer to the current attachment, check the revision when updating it. A database check offers little protection if both renders overwrite the same file.

![Revision 1 saves first and finishes last, overwriting revision 2 if they share a file.](../../visuals/en/code-cheaper-systems-harder-to-evolve/late-chart.svg)

*Look up each attachment by report revision. Reversing completion order should leave both reports unchanged.* [Enlarge](../../visuals/en/code-cheaper-systems-harder-to-evolve/late-chart.svg)

To test this, finish the renders in reverse order. Open the page and download the report. Both should show the new chart. If the older revision is retained and the reader is still authorized, it should still show the old chart. How much would another queue help with this bug?

## 3. An Optional Feature Can Cost Something Even When Unused

Imagine that every report creates a rendering job before checking whether the user wants a chart. Skipping the render later does not undo job registration, status queries, or added dependencies.

An agent can pay a similar cost through prompts and tool definitions: a capability may never be called while its instructions still enter every model request.

Distinguish three cases when assessing optional functionality:

| Case | What to inspect |
| --- | --- |
| The feature has not been connected | The original ordinary-report path |
| The feature exists but this task does not use it | Added jobs, queries, context, or waiting |
| The task actually uses the feature | Its result and additional cost |

In the teaching system, only a report requesting charts might enter the rendering path. Plain-text reports can retain their existing route. Comparable observations are needed to establish a latency reduction; a new switch alone does not prove it.

Likewise, saving input space does not justify silently dropping tools already admitted for the current request or omitting necessary protections. Removing irrelevant overhead and reducing promised capability are separate decisions.

### What would justify a queue?

Take a hypothetical batch of 1,000 reports. Only 40 request a chart. Creating a render job for every report writes 1,000 job records. Checking the option first writes 40, saving 960 registrations. It still renders 40 charts. A 96% reduction in registrations says nothing yet about the time a reader waits.

![One design registers all 1,000 jobs, the other only 40. Both render 40 charts.](../../visuals/en/code-cheaper-systems-harder-to-evolve/optional-work.svg)

*Colored tiles show registrations. Measure wait time separately for reports with and without charts.* [Enlarge](../../visuals/en/code-cheaper-systems-harder-to-evolve/optional-work.svg)

Now ask why even those 40 jobs need a queue. If a chart is cheap, its caller can wait and a retry is harmless, a direct call on request may suffice. Change the promise to “close the page now and your chart will be waiting when you return.” Terminate the process after the report has been saved but before rendering starts. Who now knows a chart is owed?

| What survives a restart? | Smallest change worth testing | How could we disprove it? |
| --- | --- | --- |
| The report already records a pending chart and a worker can resume it | Reuse that record and worker | Interrupt right after saving, then verify that the chart appears once |
| Only the text survives | Persist the intent with the report and provide a recovery path | Interrupt between saving and dispatch, then check for a lost request |
| Recovery works but a burst of charts blocks ordinary reports | Bound rendering concurrency, considering a separate queue if needed | Replay the burst and measure ordinary delivery time and chart backlog separately |

Two different problems can lead to a request for a queue. Surviving a restart requires a durable record of the chart request. Keeping charts from slowing down ordinary reports requires control over the resources they share. Even with separate queues, text reports will wait if renderers can exhaust a shared pool of database connections.

Where can we stop? Save the chart request with the report and let the existing worker pick it up. Slow rendering down deliberately and find out where ordinary reports wait. If they're waiting for database connections, cap the number renderers can hold at once. Replay the same workload. If ordinary reports recover, check whether the last chart still meets its deadline. If both promises hold, there's a good reason to stop here. If the chart backlog keeps growing, moving the wait elsewhere won't create processing capacity.

This is the [smallest sufficient mechanism](/en/principles#sufficiency) in practice. Remove a proposed part, name the first user promise that can now fail and construct the interruption that exposes it. If the existing worker already passes, a second queue needs a different justification. If no record survives, adding retries in memory will never recover the missing intent.

### What if the cheaper design misses its deadline?

Suppose someone proposes scanning saved reports every five minutes for pending charts. The report already stores the request, so a scan would save a separate queue. Save a request one second after a scan. Under a two-minute delivery promise, it will already be late before the renderer even starts.

Try waking the existing worker on save and keeping the scan for recovery. Now drop that wake-up on purpose. If the deadline also holds during a lost notification, a five-minute recovery interval still fails. Check whether a shorter scan meets the deadline under load, including time to render, and measure its effect on ordinary reports. A reliable handoff starts to earn its keep if frequent scans cost too much.

The [software design question](/en/articles/agent-software-design) is who needs to know about the scan. If the page, the scheduler and the export job each set a timer to compensate, removing the queue has spread its job across three callers.

## 4. Replacement Is Finished When the Old Burden Can Leave

Now replace the old chart library. One tempting upgrade adds a wrapper that tries the new renderer and falls back to the old one. Both result formats remain, and the page understands both sets of states.

This can be a necessary transition. Without exit conditions, however, it becomes permanent maintenance of two implementations and their compatibility rules.

Record the conditions in the existing migration task: the new renderer covers chart types still in use; new jobs no longer call the old library; retained historical files remain readable; and no in-flight jobs depend on the old format. Once these conditions hold, remove the old wiring, dependency, and states used only by the retired library.

How can you tell whether the last caller has gone? Remove the old library in a test environment. Open a historical report produced by the old renderer, then download it. The page might serve a saved image while the download path quietly renders the chart again to build a document. Only the second action exposes the dependency. If users were promised the original file, retaining and serving that file may suffice. If they can request a different page size, test whether the new library can lay out the old data.

The existing retention and deletion agreements still decide what happens to saved images. Deleting a renderer does not justify deleting files users remain entitled to read.

A recent engineering retirement brought out a related, less obvious distinction. We removed an obsolete Agent business identity from admission and retired wrappers without live callers. **Rejecting new tasks for an old identity** does not permit silently renaming already admitted tasks, mapping them onto a different agent, or deleting their original authorization facts. New requests should use the active entry point; historical Runs still need read-only evidence of their original identity and exact version. Otherwise a new implementation can appear to have performed work it never actually did. The distinction has been exercised in bounded engineering checks, not certified as a complete real-model recovery of every historical task.

A replacement therefore needs three separate checks: **Can new work still enter the retired path? Does any live caller still depend on the old code? Can prior tasks and files be read under their original contract?** The first two can justify removing current wiring, while the third may require preserving historical facts and a narrow reading path. Preserving history does not necessarily mean keeping the retired executor.

Inspect current guides and tests too. If they still require the old library or its internal state names, the next developer or Coding Agent may recreate the retired mechanism. History can explain the original choice; current instructions should guide the current implementation.

## 5. Unloading, Replacing, and Deleting Solve Different Problems

[DeepSeek Harness's architecture documentation](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md) describes composing models, tools, and an agent loop through Cordis plugins. Its [lifecycle documentation](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cordis-tutorial/02-lifecycle-and-effects.md) explains that framework-managed registrations unwind when a plugin unloads, while other resources need explicit cleanup effects.

The useful lesson is to consider how a capability leaves. It does not require turning every system into plugins. For the chart example, ask three separate questions:

- **Can it clean up when disabled?** Are timers, listeners, or temporary resources still active?
- **Can it be replaced in isolation?** Can callers retain a stable result agreement?
- **Can it be removed after retirement?** Can obsolete branches, dependencies, and requirements leave?

The answers need not match. Clearing a timer cannot recall a file already sent. Replacing code cannot erase an actual operation record. Without a real replacement need, there is little reason to build a complex hot-swapping framework in advance.

### Can we apply the same subtraction test to prompts, Skills and workflows?

Suppose the chart finally arrives on time. The user opens it and reads “Q3 growth of 20%.” Look back at [the underlying earnings figures](/en/articles/what-engineers-add-to-capable-models). The first nine months grew 20%. Profit for the third quarter alone fell 10%.

Three proposals come up in review. Add a prompt, write an earnings Skill or require a verification workflow for every chart. Before voting, open the rendering request. Did it contain a bare `20%` or a full row with dates and a definition of the measure?

If it got only a number, pass the period through first. For a standard chart, the report fields may be enough to generate the title in code. That branch can skip the model entirely. Consider the remaining cases where a model has room to interpret the figures.

| Candidate | When to introduce it | When to try removing it |
| --- | --- | --- |
| Standing prompt | Across reports with clear dates, captions repeatedly omit the period. Try “Make it clear which two periods the caption compares.” | Code supplies standard captions, or free-form captions still cover the periods on unseen cases without the reminder. |
| On-demand Skill | Analysts often need to reconcile cumulative growth with a quarterly decline, and the model repeatedly mixes denominators. Provide the reconciliation method and when it applies. | Skip it for ordinary charts. If complex analyses also hold up independently, disable the method and revisit the cases most prone to error. |
| Fixed workflow | External delivery requires a designated reviewer to see this chart revision. Approval may come tomorrow. The system must remember who, which revision and what to resume. | If the existing publication process can verify attachment versions and resume delivery, retire the chart-specific workflow and keep the review obligation. |

How do we keep the new mechanism from learning only the meeting example? Leave “Q3 fell 10%” out of the prompt. Keep the evaluation chart and its answer out of the Skill’s examples. Use a company held back from development where quarterly profit rises and cumulative profit falls. Add a question asking only about the cumulative figure. Isolate answers from earlier conversations too. **The system should know how to verify the periods without needing to remember the verdict on this case.**

Try one last removal test. Disable the chart-specific workflow. Have the reviewer approve the first revision, replace the attachment with a second revision and try sending it through the ordinary publication path. If the second chart can borrow the first approval, we removed more than duplicate orchestration. Restore the version check at the point that actually sends the attachment and try again. The promise is that the reviewer saw the chart about to go out. The user probably doesn’t care how many workflows we maintain.

An old rule can outlive the code that required it. Suppose refreshing a report used to replace its attachment, so the assistant learned to save a copy first. Storage now supports versioned reads. Start a test with a refresh, then open yesterday’s chart by its ID. Include expired links and accounts without historical access. If only one group can retrieve old charts, retire the workaround only for that group. [Reversing the operations](/en/articles/agent-memory-and-control-order) tells us whom the rule still protects.

## 6. Bring Five Principles into an Ordinary Review

We summarized these choices as five cautions. Each becomes a concrete review question:

| Principle | Check in the chart example |
| --- | --- |
| Do not add mechanisms merely because they are easy to build | Explain why a local change to the existing report module is insufficient |
| Do not spread complexity | Check whether pages and scheduled jobs still interpret renderer internals |
| Do not broaden a local veto | Check whether an optional attachment failure hides an independently usable body |
| Do not make ordinary tasks pay continuously | Check for jobs or waiting even when charts are not requested |
| Do not introduce capabilities without an exit | Identify which dependencies and requirements disappear after replacement |

These five rows do not need five new checkers. Rules also cost something to maintain. Use the existing design and code review.

A task to add chart attachments can state: establish the delivery relationship between body and attachment; keep rendering states inside the chart module; verify the page's behavior when an attachment fails; compare the plain-report path; and, when replacing an old library, identify live callers and exit conditions.

That gives a developer somewhere to begin and a reviewer a way to assess whether dependencies actually shrink.

**As code becomes faster to produce, ask whether the new capability makes the next change easier.** Clear entry points, accurately scoped failures, and a way for obsolete burdens to leave give a system room to keep evolving.

## Further Reading and Discussion

- [Publication: Why Answers Need an Independent Publishing System](019-agent-answer-publication.md): the mechanisms behind bodies, attachments, and publication facts.
- [Local Improvements Are Not System Progress](local-improvement-is-not-system-progress.md): check benefits and additional costs.
- [Docs, code, and tests evolving together](docs-code-tests-evolve-together.md#do-not-discard-the-old-tests-as-a-group): remove obsolete requirements from routine regression runs.
- [Architecture Principles](/en/principles): see [the smallest sufficient mechanism](/en/principles#sufficiency), [independent evolution](/en/principles#evolution), [feature choices](/en/principles#method-1), and [knowledge retirement](/en/principles#method-6).

More articles are available in the [reading catalog](/en/catalog) and [public GitHub collection](https://github.com/hpoenixf/fundlix-article). Consider a Star or share a counterexample if these ideas help your work.

---

[Agent architecture](/en/panorama) 19/24 · [← Evolution](/en/articles/agent-independent-evolution-panorama) · [Two views of six →](/en/articles/agent-six-by-six-engineering-panorama)
