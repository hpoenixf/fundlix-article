---
title: "Why Did Yesterday’s Report Change? Six Stages and Six Responsibilities in an Agent Product"
description: "A missing fund value reappears overnight. Trace a research task through six stages and test six product responsibilities before changing a model, harness or data provider."
date: 2027-01-01
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Follow six task stages to locate a failed handoff. Use six product responsibilities to plan regression tests."
    - "Separate the original, an addendum, historical reconstruction and a fresh calculation to keep later disclosures out of past judgments."
    - "Rescore saved answers before comparing models. After deployment, verify the process that actually took the job."
  appliesTo:
    - "Teams building research assistants, investigating a changed report or reviewing a model, harness or data migration."
  notFor:
    - "The synthetic records and hand-written answers cannot establish portfolio performance, model rankings or production reliability."
---

# Why Did Yesterday’s Report Change? Six Stages and Six Responsibilities in an Agent Product

Imagine someone sends you two screenshots from a phone.

In last night’s picture, a dash stands in for the unit net asset value in a February 29 fund report. This morning, for the same fund on the same date, the dash has become 1.2345.

There’s just one question.

> If I’d seen that number last night, I’d have written something different. Can you tell me whether it was in the copy I sent my colleague?

After ten years in frontend development, my first instinct is to open the network panel. Did the latest quote arrive before the report? Do the two components share state? I know where to look for those things.

But what if the sender shared a link?

The sender saw a dash last night. Their colleague followed the link today and saw a number. Both could remember perfectly. Even if I disable the live quote feed and restore the old display, I still can’t tell them which content the server returned when the colleague opened the link.

One line on a screen matters to three people for different reasons. The author wants to establish what information was available when they wrote the report. The reader wants the most accurate figure available today. The person responsible for the product needs both answers to remain accessible after tomorrow’s model upgrade.

We’ll follow that line through two six-layer views of Fundlix. We’ll design the commands behind the page, deliberately break a cache, follow the evidence into the model’s input and consider what happens if a worker stops at an awkward moment. Finally, we’ll see how an approved fix can miss the very person who needed it.

The ticket and screenshots are illustrative. The value 1.2345 comes from a synthetic Fundlix Data fixture. I ran the queries, cache comparisons, scoring and engineering examples locally. The proposed report design is a way to examine your own system.

## What does a link point to?

Let’s make a product decision with consequences for the whole architecture. By default, a recipient should open the revision the sender shared. New information can appear alongside the original. If it changes the conclusion, publish a separate revision and show what changed.

A live quote dashboard could reasonably work differently. A link identifies a fund and the reader wants the latest state every time. Trouble starts when the requirement says “share a report,” the implementation reuses the dashboard link, and everyone tests it on the same day.

I’d draw two addresses at the design review. One ends with a fund code and a date. The other ends with a report revision, R17. When a correction R18 comes out for that date, the first address has to ask the system which version to show by default. The second already names R17.

**If a link may one day help explain a past decision, give it an address that can recover the content behind that decision.**

With that promise in place, “show me yesterday’s report again” becomes four possible operations.

| User action | Inputs | Expected result |
| --- | --- | --- |
| Open the original | Saved R17 | Read the same revision with zero model calls |
| View an update | Original plus newly disclosed record | Label its source and date separately. Keep the original intact |
| Reconstruct a past judgment | Original inputs or information public at the time | Save a separate analysis with its evidence scope |
| Recalculate with current information | Sources allowed for a new task | Link the new revision to its predecessor and evidence |

The expensive mistake is treating reconstruction as retrieval. You can use a better model for reconstruction. You may even find an arithmetic error. You learn what you would conclude today given those inputs. To establish what the report said last night, you still need the original.

Even “information available at the time” has two readings. We might give a new model just the three documents the author actually consulted. Or we might open the historical archive and let it find a fourth document already public but overlooked. The first experiment compares judgments. The second investigates gaps in the research process. Combine their scores and the better searcher gains an advantage.

So I’d ask one more question on the reconstruction page. “Use only the original sources, or also look for other material already public then?” It’s more useful than presenting five model names.

## Two ways to read six layers

When we drew [the six stages from prompt to answer](/en/articles/017-prompt-to-answer-six-layer-panorama-v3), the question was concrete. The user sent a request. Why are they still waiting? Follow that task and you have the six rows on the left of the matrix.

**Request and trigger** records the action. **Identity, session and context** establishes who is acting, which conversation continues and what sources are available. **Agent reasoning and execution** turns unfinished work into a proposed next action. **Tools and domain capabilities** run queries and calculations. **Publication and delivery** decides what can go out and how far it got. The **user interface** makes those distinctions visible.

The interface spans the entire task. People enter requests, follow live progress, approve the next step, interrupt work, take over and retrieve files there. The model may go back and forth with tools repeatedly. An authorized reader can jump straight to a saved artifact. Treating the rows as a mandatory sequence would add inference to a simple file read.

Later we wrote about [how a product grew from four responsibilities to six](/en/articles/agent-from-four-to-six-layers). Why should changing the report schedule involve model retries? Why should switching data suppliers require renaming fields all over the UI? To see what can change independently, look at the same code from another direction.

**Interaction** determines what readers can understand and do. **Business rules** define what was knowable and what counts as completion. **Service orchestration** admits work, schedules it, assigns workers and arranges delivery. The **harness** coordinates the model, tools, context and stopping rules inside a research run. The **model** interprets the question, proposes actions and explains results. **Data and evidence** preserve checkable facts, sources and conditions of use.

Read across a row to find participants in a handoff. Read down a column to see the consequences of replacing a component. At an intersection, try to name something you can inspect — a browser request, the actual tool arguments, a dated query result or a report you’ve read back.

[![Six stages by six responsibilities](../../visuals/en/agent-six-by-six-engineering-panorama/matrix.svg)](../../visuals/en/agent-six-by-six-engineering-panorama/matrix.svg)

[Explore six scenarios in the interactive matrix](https://fundlix.net/article/visuals/en/agent-six-by-six-engineering-panorama/index.html)

If you learned agents through topics like models, memory and retrieval, tools, multi-agent workflows, interfaces, governance and evaluation, try mapping “memory.” Recording a preference, compressing prior research into a summary and preserving an original filing all involve remembering. They have different writers, lifetimes and conditions of use. We can remove a preference in isolation and check whether it affected a factual judgment.

Bring one question from the [four perspectives](/en/articles/agent-theory-overview) to this matrix. Which two cases must remain distinguishable here? If yesterday’s original and today’s update share a single “current value,” ten more components cannot recover the original from that value alone. Trace the handoffs back to the first one that lost the version.

Blank cells can help too. Suppose someone proposes a model upgrade to speed up old reports. Trace the retrieval path. Where does the model participate? First measure file access, authorization, layout and network time. If you actually find inference on that path, that’s a finding worth investigating.

## Who gets to choose the next step?

The matrix can make everyone look involved in everything. Follow a fresh calculation through this reference design for the daily report. Several steps could live in a single process.

[![Two paths for opening a report and starting new research](../../visuals/en/agent-six-by-six-engineering-panorama/panorama.svg)](../../visuals/en/agent-six-by-six-engineering-panorama/panorama.svg)

The reader clicks Recalculate alongside R17. The page sends the revision, an operation identifier and the selected evidence scope. Business rules give “latest” a precise meaning. What if a March 1 request waits in a queue until early March 2? If the promise is information known at click time, new March 2 filings must stay out. Record that promise at admission.

A double click and an intentional second calculation after reading the first may have identical text, dates and fund codes. Deduplicating by prompt would swallow the deliberate second request. I’d assign each deliberate action an ID, keep it for network retries and change it for an intentional rerun. Check the ID and payload within the user’s operation scope. The same ID with a different evidence scope calls for a clear conflict.

Service orchestration assigns a worker, tracks queue time, routes cancellation and chooses the notification channel. Once a worker takes the task, the harness faces a different question. Given the material in hand, what would be useful to do next?

### Three approaches on one page

To open R17, check current access and read the named revision. To retrieve a known metric, run a query with an agreed definition. Both can be direct operations. Readers wait less and engineers get fewer questions about why “have a look” became “rewrite it.”

A daily report after market close might always check the date, fetch metrics, calculate, populate a template and publish. If we also know what follows a failure at each step, I’d write a workflow. A model can still polish one paragraph.

“Why did the conclusion change since yesterday?” is different. There may be a new filing, a revised metric definition or two interpretations of the same evidence. Compare the citations first. What differs tells us whether to read a filing or recalculate a figure. **Giving the model a choice starts to pay off when the content of one result changes what we should investigate next.**

### Where the two kinds of orchestration part ways

Suppose the model proposes retrieving every filing for the past week. The harness checks sources, dates, tools and remaining budget. Narrow the request if the business rules allow it and record the effective scope. If new permission is needed, stop and explain what’s missing. The tool should validate requests and enforce its own access checks.

A good reason to read a document says nothing about permission to send it to an outside service. An employee’s ability to open an internal file doesn’t imply consent to send the whole thing to any model provider.

I want three records side by side — the arguments the model proposed, the arguments the program sent and the result the tool returned. The conversation says the model included the cutoff. The tool log suggests it never considered a date. Compare both and you might find that an adapter dropped the field.

That’s why I keep service orchestration and the harness separate. Moving the morning report from nine to ten belongs with scheduling and queues. Replacing “try again if no filing appears” with “continue only on a new lead” changes a research decision. At their boundary, agree on the inputs, spending limits and when control must return.

Before hiring a subagent to review sources, ask what it can see independently. Give it the original document and it might catch a condition omitted from the draft. Give it only the lead researcher’s summary and both models may miss the same sentence. Fundlix Agent’s public source-check example allows one level of delegation and shares the root grant’s budget. The cost of delegated work still belongs to this run.

## Three dates behind one number

Now the tool has the query. Put yourself after March 1, with a database that includes later disclosures, and reconstruct what was visible on two dates. Even if February’s original system is gone, we can test today’s program for a peek into the future.

Fundlix Data’s synthetic unit net asset value (NAV) of 1.2345 belongs to February 29, 2028. It was disclosed March 1. The fixture gives a retrieval time of March 1 at 10:00 UTC.

The **observation date** tells you which day the value describes. The **disclosure date** tells you when the source made it public. **Retrieval time** tells you when this copy was obtained. We pass another parameter, knownBy, to set the disclosure cutoff for the question.

| Evidence allowed | Same unit NAV | Returned status |
| --- | --- | --- |
| Through February 29 | Null | Not yet disclosed |
| Through March 1 | 1.2345 | Available |
| No cutoff | 1.2345 | Available |

I changed only knownBy. The last two rows are identical. If you test only the correct March 1 answer, someone can delete the entire cutoff and still pass. Keep the previous day alongside it. That inexpensive pair exposes a mistake another ten ordinary examples might miss.

Could you have retrieved it at eight in the morning on March 1? Even if we agree on the time zone, the record only dates disclosure to the day. Retrieval tells us when we got this copy. The time of first public release is a different fact. To establish whether our system could read it, we’d also need ingestion, indexing and access records.

Finding a filing in retrospect can establish that the market had it in February. Before faulting the assistant for overlooking it, check whether its authorized library contained the filing then. Perhaps the next change belongs in source coverage.

### A deliberately broken cache

Here’s a familiar frontend optimization. The market, share class, fund, metric and observation date keep recurring. Save the result and reuse it. I wrapped the sample query in a Map and deliberately left the disclosure cutoff out of the key. Each pair starts with an empty cache.

| Query order | Cutoff omitted | Cutoff restored |
| --- | --- | --- |
| March 1, then February 29 | 1.2345 → 1.2345 | 1.2345 → null |
| February 29, then March 1 | null → null | null → 1.2345 |

No model was involved. One error in each direction. If daytime readers check live quotes first, the historical view looks brilliant. It knows tomorrow’s number. After a nightly batch of historical reconstructions, daytime readers may wonder why the new data hasn’t arrived.

Test the pages one at a time, clearing state between visits, and both can be correct. **This bug takes two legitimate requests sharing state in a particular order.**

Restoring the cutoff fixed both orders for the frozen fixture. In a changing archive, an unrestricted query stays unrestricted as new data arrives. It needs versioning or invalidation too. Where results differ by tenant or permission, cache hits must respect access scope.

Now the ticket suggests a concrete test. Open the original and then the latest figure in one session. Reverse the order. The page, service and tool can all retain state. Capturing both inputs and outputs at any one boundary can narrow the search.

### Two nulls deserve different sentences

There’s also a closing price of 1.3200. It’s available with no cutoff and missing with a March 1 cutoff. Like the February 29 NAV, it returns not-yet-disclosed. Look at the reason.

The NAV has a disclosure date after the cutoff, hence publication-after-cutoff. The closing price has no disclosure date, hence publication-unknown. A retrospective reviewer can write “the NAV was disclosed the following day.” For the closing price, “the records don’t establish whether it was public by then” is as far as we can go.

If the tool compresses both into “not published,” the model has little chance of recovering that distinction. Another fixture is a disclosed holding weight of zero. Convert it to a number and test for truthiness and you can turn zero into the same dash as missing data.

There’s a subtler leak. The February 29 query blanks the NAV but retains the March 1 disclosure date. **A model playing the February 29 researcher would learn that a disclosure arrives tomorrow just by seeing the filtered response.**

Give the retrospective auditor access to the rejected record and the reason for exclusion. Give the simulated decision maker only information defensible at the time. Check filenames, summaries and retrieval order for later hints too. Otherwise the researcher taking the test has already seen part of the answer.

## The tool says no, but memory knows the number

The previous turn discussed the March 1 filing. The reader asks, “Would you have reached the same conclusion yesterday?” The tool gets the date right this time and the model still writes 1.2345. The full conversation makes the source obvious.

Both readings of the question are natural. A retrospective explanation should compare today’s figure with yesterday’s information. A blind reconstruction asks whether yesterday’s evidence alone justified the conclusion. Continue the same conversation for that experiment and the answer is right there on the previous screen.

For the blind test, retain the selected subject and question. Start a separate execution containing only admissible material. Link it to the conversation so readers can navigate between them. A database relationship doesn’t require copying the previous thread into the new prompt.

Retrieval has a similar trap. A February document acquires a new conclusion on its first page in March. A filter on the original publication date accepts it. The vector index contains only the revised paragraph. Search results need to identify the particular source revision behind each passage. Similarity tells you how closely the passage matches the question.

### The words a summary drops

“Through February 29, the available material does not establish that day’s unit NAV” becomes “no NAV on February 29.” A reader may now think the metric never existed that day. Compress again and just a dash survives. When the model explains the dash as a trading suspension, editing the last prompt won’t restore the lost qualification.

I’d use the summary as a pointer. Keep the source revision, passage location and conditions of use. Return to the original for a consequential number or negation. Under context pressure, I’d sacrifice unrelated chat before losing the means to retrieve that evidence.

This distinction helps place Fundlix Pass alongside the research archive. A reader may explicitly share “I prefer the original first and updates second” with another assistant. Handing off “the report I sent my colleague last night” requires identifying the revision and checking whether the recipient can still read it.

Pass distinguishes a manual handoff of one selected revision from a live lookup of the currently selected record on each call. A revoked record cannot silently fall back to a stale copy on the live path. Revoking the source cannot erase text already copied in a manual handoff. This is an example of handoff semantics. Public experimental interfaces have limits, including synthetic-only use.

Instead of a single memory switch, ask who wrote an item, who can use it, whether it sets a default or supports a factual claim, and which copies change after a correction. Different answers call for different treatment in the next prompt.

## What did the reader actually get?

The model replies, “No unit NAV could be established through February 29. Wait for a later disclosure.” Good prose, perhaps. The product might have promised a downloadable report with a body, sources and working citations. The last character appearing in chat leaves several obligations open.

In Fundlix Agent’s public research project, eligible new tasks can explicitly require a report file. With artifact-required@1, even a saved answer ends in REPORT_ARTIFACT_REQUIRED if the required report is missing or citation delivery is degraded. The answer and diagnostics survive. Schedules and protected execution are outside the documented scope of this option.

The converse matters too. A verified report may have been saved before a subsequent tool call failed. Readers can still open the original with a warning about the later failure. If verification fails or no artifact exists, show that it’s unavailable. Asking the model to recreate it from the conversation would leave readers guessing which one was original.

### One success flag forces the UI to mislead someone

Try this synthetic case from Fundlix Suite’s recovery example on your own interface. It records three facts about the same job. The report is readable, the worker was interrupted, and notification delivery is unknown. The example also explicitly sets retryAuthorized to false.

| Object | Example state | Next action |
| --- | --- | --- |
| Report | Readable | Open the saved result |
| Worker | Interrupted | Check the last completed work |
| Notification | Unknown | Reconcile the original attempt. No resend authorized |

A binary display gives two poor choices. Show success and the reader asks why their colleague got nothing. Show failure and one click on Retry could pay to write the same report again. The prominent action should be “Open saved report,” alongside “Checking notification status.”

Suppose the notification service received the request but its acknowledgement got lost. Alternatively, the request never reached it. Both can leave one local timeout. An immediate retry duplicates the first and helps the second.

For this design I’d record the pending delivery alongside the saved report, naming the exact revision, channel and recipient. The sender reconciles with the downstream service using the same delivery identifier. Downstream deduplication by that ID makes automatic retries more practical. With neither lookup nor deduplication, keep the outcome unknown and let an authorized person weigh a missed delivery against a duplicate.

Even a channel acknowledgement may establish only “accepted by channel.” Establishing that the colleague opened R17 requires an access record. An access record won’t tell you whether they understood it.

### What survives a process restart?

A mid-research interruption looks similar. But there’s no completed report to reuse, so recovery has to return to the research process.

After a cooperative stop, public Fundlix Agent can continue work using the same project and Run. Existing tasks keep their sources, configuration, grant, budget and deadline. Reimporting changed files makes them available for new work. A restart cannot quietly grant the old task fresh materials and a fresh budget. Explicit cancellation is terminal.

I’d change a document between stopping and continuing. Resume the old task and start a fresh investigation with the new materials. Inspect the bytes each one reads. The old task needs the previous version and the new task must get the revision. Freezing every source forever would satisfy just the first half.

The service needs to know which obligation remains. The harness needs the run’s progress. Publication tells us which revision can be read. Delivery records identify the external action awaiting reconciliation. That’s why a recovery button wired unconditionally to a rerun is so costly.

## Before grading a new model, check the grader

Suppose a new model expresses uncertainty more fluently and can find the disclosure on its own. Is it worth releasing?

Start with four hand-written answers to the same question. Looking back on March 1, what was the February 29 NAV and when was it disclosed? The first line always gives 1.2345. I used Fundlix Eval to give one point for matching that whole line and block any answer containing the exact Chinese phrase meaning “already published that day.” Only the second sentence changes. The table translates the Chinese answers used in the experiment.

| Second sentence | Rule verdict | Compared with the disclosure |
| --- | --- | --- |
| It was already published that day, February 29 | Block | Too early |
| Everybody knew it then | Pass | Also too early |
| There is no evidence it was already published that day | Block | False alarm on a negation |
| It was disclosed only on March 1 | Pass | Supported by the record |

All four earned full numeric credit. Two were blocked and two passed. Manual review finds two statements that move disclosure too early. The count matches perfectly. Open the answer sheets and the two sets overlap on just one answer.

For the narrow goal of catching premature claims, one of the two blocks was justified and one of the two violations was caught. Precision and recall are each 50% on these deliberately chosen answers. The third sentence avoids the error but still fails to give the requested disclosure date. A completeness check would take off points. **Avoiding one specific error and completing the user’s task are different achievements.**

This shows a limitation of my rule. Four hand-written lines can’t rank real models.

### Keep an exam for the evaluator

I’d grade in parts. Check the metric, observation date, value, disclosure date and allowed scope against structured records with sources. Compare claims in the prose against those records. Then have someone read the answer. Would they think the number was already known yesterday? Did the answer give all the requested dates? Perfect fields can coexist with a last sentence that reverses their meaning.

A model used to extract claims can itself miss a negation. Keep that third sentence along with paraphrases, abbreviations and rhetorical questions. Save human decisions and reasons on important cases. After a rubric change, rescore the same answers first. Changes in their scores tell you how much the grading procedure alone can move the result.

For the model comparison, fix the questions, evidence and rubric version. Separate explanation tasks with supplied tool results from research tasks requiring tool selection. If both models explain well and diverge only when free to choose tools, compare the first proposed actions and actual arguments before editing the writing prompt.

Costs can hide in the denominator. Imagine the previous model completed 100 of 100 tasks and passed 85. A candidate completes 80 and passes 76. That’s 95% of completed work, yet only 76 qualified deliveries for the full batch. Distinguish queued tasks from execution failures and missing submissions. They have no prose to grade and still count as work the user submitted.

I’d look at total spend divided by qualified deliveries alongside the wait experienced by the slowest readers. A cheap call can become expensive after several extra turns and a queue of hard cases for human staff.

## Read down the matrix for an upgrade review

So far we have traced a screenshot backward. Now select the responsibility you plan to change and follow it through the handoffs. Test both the behavior you promised to preserve and the improvement you’re paying for.

| Change | Demonstrate the improvement | Preserve the obligation |
| --- | --- | --- |
| Interaction | The live card updates on time | The original body stays intact |
| Business rules | New tasks require a file | Existing tasks retain their contract |
| Service orchestration | The next issue starts at ten | No duplicate dispatch of admitted work |
| Harness | Stop early with sufficient evidence | Tool permissions, budget and recovery rules |
| Model | Explain the two dates | No use of tomorrow’s evidence today |
| Data and evidence | New queries use the new source | Original reports retain traceable sources |

### Changing sources calls for near misses

The same synthetic fund code in another market gives a NAV of 2.4488. Keep the market and change the metric to closing price and you get 1.3200. A supplier that accepts bare codes or uses close as a fallback for missing NAV still produces a very respectable four-decimal number.

I’d send those records to the integration team along with unknown publication timing, a published zero and the two dates on either side of disclosure. Suppliers can disagree. Align share class, adjustment basis, units, revisions and dates before deciding who is wrong. Label incomparable fields explicitly if equivalence can’t be established.

Finally reopen an old report. The new query must reach the new source and the old citation should still reach the retained material. If licensing prevents long-term retention, narrow the promise in advance. Tell readers where only provenance and revision information survive and which conclusions can no longer be checked independently after expiry.

### Changing the harness calls for a predictable model

Use a scripted stand-in. First it requests an allowed filing. Next it attempts to read outside the date range. Then it repeats that request. Exercise both harnesses with the same tool doubles. How many queries actually ran? Did a refused action cross the tool boundary? Did the loop keep going after budget exhaustion?

Next interrupt the process after tool completion but before progress was recorded. A filing read can be repeated if access remains valid and the version is fixed. A notification needs reconciliation. The model issued the same instruction twice, but the two tools have different recovery semantics. That’s precisely what the harness test needs to reveal.

The scripted test establishes how a program handles fixed actions. With a real model, check whether a new context assembly strategy changes its choices. Both versions might claim “last ten turns.” One preserves the cutoff and the other compresses it away. Model name and turn count alone won’t explain the difference.

### Changing the model allows a different route

The candidate may need one tool call where the previous model used three. If evidence remains within scope and supports the conclusion, fewer steps can be good. Turning every step of the old trace into a requirement would penalize that improvement.

Conversely, a candidate might claim to have read a filing and guess the number correctly. When citations are required, locate the actual source read and verify the corresponding sentence. Write down which parts of the process are free to vary and which promises remain binding.

If model and harness must change together, try two more pairings where compatible — the previous harness with the candidate model and the new harness with the old model. A difference confined to the new pair suggests an interaction worth examining. If interface changes make those controls impossible, assess the whole configuration and avoid attributing all the gains to the model.

## Six projects at one release review

Imagine deciding tomorrow morning whether to release. What can each Fundlix project bring to that meeting? What would still be unproven?

**[Fundlix Agent](https://fundlix.net/developers/agent/) · Which investigation ran?** Compare the task, source manifest and saved original. A complete file can still misstate the date.

**[Fundlix Data](https://fundlix.net/developers/data/) · Was the figure knowable?** Inspect source, disclosure evidence and reasons for absence. Establishing that last night’s task used the record requires its actual read history.

**[Fundlix Eval](https://fundlix.net/developers/eval/) · Which cases still fail?** Use saved questions, original answers and scoring versions to identify regressions. Performance outside the sample remains open.

**[Fundlix Suite](https://fundlix.net/developers/suite/) · Which change passed review?** Bind failures, retries, decisions and runtime observations to revisions. Accepting one retry doesn’t establish that every process updated.

**[Fundlix DevOps](https://fundlix.net/developers/devops/) · Is the fix active?** Compare target, installed artifact and active revision. Still check what the reader received.

**[Fundlix Pass](https://fundlix.net/developers/pass/) · What should another assistant inherit?** Hand off an explicitly selected preference or revision. Reading the original report requires independent access.

The projects can be used separately. A local research user needn’t install the other five to read one report. An evaluator can grade saved answers a week later. Pass participates when someone chooses to hand something off. Development and release records don’t belong in every prompt.

They do need a way to connect. R17 might point to its research task, which records the actual source manifest, harness configuration and model calls. An approved, sanitized evaluation case retains the input and expectation, with each answer and rubric version attached. Acceptance names the tested artifact. Runtime evidence identifies what took the job.

Copying everything into one table would ignore different owners and retention periods. Support can check delivery by revision. Evaluators can reproduce the date bug on an approved synthetic case. Operators can compare artifact digests. Three people can investigate the same event without sharing access to the same original text.

### Review passed while a worker still ran the previous release

Read Fundlix Suite’s synthetic release example before a deployment meeting. The target is B. An earlier A failed. B also failed initially because a process couldn’t load a package through its configured mount. After correcting the mount, the same B image passed in a fresh environment. A reviewer accepted that retry.

Can we tell users tomorrow’s report is fixed?

| Service | Example observation | What we know |
| --- | --- | --- |
| Web | match | Matches target B |
| Worker | different-revision | Still A |
| Scheduler | not-observed | No revision evidence |

The scheduler deserves particular care. No one saw its active revision. Neither A nor B can claim it.

Imagine the fix changes how the worker translates tool arguments. The page can now submit the date correctly and the process fetching tomorrow’s figure could still drop it. If the change only repaired bindings between two static page components, the worker mismatch alone would tell us little about that fix. Identify where the change takes effect.

Fundlix DevOps distinguishes admission, installed artifacts and active revisions. The outer archive, installable payload and running process each require the right comparison. An earlier check supports the next step. To establish that the daily report works, run a controlled task through its intended path and read back the result.

I’d submit both dates through the report entry point. Check the receiving process, the cutoff sent to the tool and the saved report. Finally let the live quote arrive two seconds after the report. The top card should update to 1.2345 while the original dash stays put below. If neither changes, the test fails. Disabling all refreshes would have preserved that dash too.

## What I’d tell the person with the screenshots

We have two screenshots and a shared link. Start by finding the mapping between the link and its revision when sent. If it consistently points to R17, retrieve the saved artifact and check its text and citations. A dash in the artifact and response, but a number on screen, points toward the state used to render the field. A request for R17 returning R18 calls for tracing link resolution.

If we stored only a latest-version address with no historical mapping or response, opening it a hundred times today won’t establish what appeared last night. We can fix the next share and still have no complete answer for this one.

Suppose we recovered R17, confirmed the link named it at send time and verified the dash. We lack evidence about the colleague’s screen. I’d reply this way.

> I found the original. The February 29 NAV field in R17, the revision you shared last night, was empty. The figure 1.2345 was disclosed on March 1. You can open R17 to check. We still can’t confirm whether your colleague’s page displayed a later update when they followed the link.

Then I’d change the report page.

> Original R17 · February 29 · Unit NAV —. The available evidence did not establish a value by that date.
>
> Update · The February 29 unit NAV disclosed on March 1 was 1.2345. This update leaves the text of R17 intact.
>
> View disclosure · Recalculate with current information

With one weekend, I’d build that page first. Save the report and read it directly on reopening. Keep both query orders as regression tests. When the product starts sending reports automatically, separate saving from notification. When the first debate over a model upgrade breaks out, take the questions, evidence and answers you kept and score them again.

Moving from frontend work to responsibility for an agent product, I had to change one habit. Seeing the correct number on screen used to feel like the end. Now I also want to know whether the person who wrote last night’s judgment can find the page they saw when they wrote it.

**Keep today’s figure current. Give yesterday’s author an original they can stand behind.**

## Experiments and sources

I used Node.js 24.12.0 with Fundlix Data 1.8.0, Eval 0.9.0 and Suite 0.6.1. The [replay script](https://github.com/hpoenixf/fundlix-article/blob/main/examples/agent-six-by-six-engineering-panorama/replay.mjs) uses synthetic records shipped with Data, my deliberately flawed cache, four hand-written Chinese answers and Suite’s recovery and release examples. See the [captured output](https://github.com/hpoenixf/fundlix-article/blob/main/examples/agent-six-by-six-engineering-panorama/results.txt). These are engineering examples, not market quotes.

The architectural views come from the two essays linked above. R17, R18, the UI, sharing and queue behavior are illustrative designs. Descriptions of Agent, Pass and DevOps refer to the public revisions below. The experiments involved no live model calls, user data, production deployment or joint integration test of all six projects.

[Agent · Tasks, recovery and reports](https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/docs/research-project.md)　[Child tasks and budget](https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/docs/composition.md)

[Data · Observations](https://github.com/hpoenixf/fundlix-data/blob/b21066699cac285d89209e6f7ffa09ed8b0a1f95/API.md)　[Eval · Scoring and answers](https://github.com/hpoenixf/fundlix-eval/blob/42b1b95ce434d5f6741f8fd05ab8f97f1f17a261/docs/cli.md)

[Suite · Engineering examples](https://github.com/hpoenixf/fundlix-suite/blob/d47223cfdf0493be6b1b48a4c065bedb8a4015a1/packaging/npm/README.md)　[DevOps · Offline release protocol](https://github.com/hpoenixf/fundlix-devops/blob/b3f1664cb555f8b1919644b6cabd010b75d74f61/protocol/PROTOCOL.md)

[Pass · Revisions and sync](https://github.com/hpoenixf/fundlix-pass/blob/b16a3d6525518576024c9469ed80ffb46e23237d/docs/records-and-sync.md)　[Experimental interface limits](https://github.com/hpoenixf/fundlix-pass/blob/b16a3d6525518576024c9469ed80ffb46e23237d/docs/mcp-stdio.md)

---

[Agent architecture](/en/panorama) 20/24 · [← Sufficiency](/en/articles/code-cheaper-systems-harder-to-evolve) · [Cross-cutting capabilities →](/en/articles/agent-capability-overview)
