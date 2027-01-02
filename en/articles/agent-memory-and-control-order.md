---
title: "Why Can Trying Harder Lead an Agent into a Dead End?"
description: "An assistant searches ten documents and loses the one it had. Three reproducible experiments show when to rule something out, when a second look pays and what to save before a refresh."
readingBrief:
  takeaways:
    - "Turning “I couldn’t find it” into “it doesn’t exist” can rule out the only source that holds the answer. Record scope, version and grounds for reopening the search."
    - "A second pass helps only if it can reveal what the first pass missed. An incomplete index calls for a different approach."
    - "Swap two operations and replay a failure. If evidence disappears, retain an authorized copy first or support reads by version."
    - "Budget for delivery. With one call left, a supported partial answer may be worth more than one more search."
  appliesTo:
    - "Diagnosing repeated tool calls, missed evidence and lost revisions, or designing handoffs, retries and final responses."
  notFor:
    - "Estimating model or production success rates. The three offline experiments isolate search policy, detection errors and operation order."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Why Can Trying Harder Lead an Agent into a Dead End?

**Control theory, part two** · [Part one asks which choices the model needs at the start](/en/articles/agent-tool-choice-and-control). What choices survive the first action?

> The 8 a.m. report said 1.20 million. Now it says 1.08 million. Which line changed?

The assistant does something sensible. It hits Refresh to make sure it has the latest figures.

There goes its only local copy of the eight o’clock report.

It opens attachments, checks announcements and tries several spellings of the company name. Ten documents later it can say with considerable confidence that the current total is 1.08 million.

The user knew that already.

Imagine the assistant’s local reader still holds the eight o’clock edition and has room for just one copy. Refresh replaces the local copy. The archive is sometimes unavailable. To explain which line changed, we need both sets of line items. The difference of 120,000 alone cannot tell us whether returns went up or someone left out an order.

I’d read this trace backwards. **At what point did the question get harder to answer than it was when the user asked it?**

## 1. What is “already checked” worth?

Hide the morning report in one of ten identical drawers. You have ten dollars. Opening a drawer costs a dollar.

The first drawer is empty. As you close it, you draw a small chalk cross on the front.

How much is that mark worth?

In section 1.5 of their book on cybernetics and scientific methodology, Jin Guantao and Hua Guofan discuss control with memory. Borrowing that idea, let’s compare two searchers. One picks uniformly from all ten drawers every time. The other picks uniformly from the unmarked ones. For now, the report is there, nobody moves it and anyone who opens the right drawer sees it.

![In these sample paths, five checks cover three distinct drawers with repeats and five when checked drawers are excluded.](../../visuals/en/agent-memory-and-control-order/coverage.svg)

*Five dollars each, different amounts of ground covered. Numbers identify drawers. Checking twice costs twice.* [Enlarge](../../visuals/en/agent-memory-and-control-order/coverage.svg)

### Experiment one · Give a random searcher a stick of chalk

Play 100,000 games. First ask how often ten dollars suffices. Then remove the limit and measure mean cost, including games that took more than ten checks.

| Policy | Found within ten checks | Mean checks without a cap | Expected mean |
| --- | ---: | ---: | ---: |
| Draw again from all ten | 65,341 / 100,000 | 9.98409 | 10 |
| Exclude checked drawers | 100,000 / 100,000 | 5.48516 | 5.5 |

The chance of ten consecutive misses for the first searcher is 0.9 multiplied by itself ten times, about 34.87%. The second effectively puts the drawers in random order. The target is equally likely to occupy any position from one to ten. On average the chalk saves $4.50 per game in theory.

The interesting moment comes after five misses. The first searcher still has a one-in-ten chance on the next try. The second has five drawers left and a one-in-five chance. **Those five fruitless checks made the sixth more promising.**

Ten boxes on a piece of paper can hold all the memory that matters here. Put video of all five inspections in the context window and keep drawing from all ten, and you haven’t saved a cent.

## 2. Where does the cross belong?

Back to the report. The assistant finds the eight o’clock email. It contains an “Open report” link and no PDF attachment. Is that worth remembering?

Yes. As long as the message is unchanged, nobody needs to unpack its attachments. But leave a handoff saying “Checked email, old edition unavailable” and the next person may never open it.

What if the link contains a version number?

We can rule out this email as a source of attachments. It may still be our best source of a version ID. **We put a cross on the whole drawer after feeling around just the left half.**

| Observation | Work we can skip | Reason to look again |
| --- | --- | --- |
| Complete attachment list for this message, zero items | Listing those attachments again | Inspect links in the body for a version ID |
| Archive lookup timed out | An immediate burst of identical calls | Retry the same version when the wait expires |
| Index complete only through 07:55 | Repeated searches of that snapshot for the 08:00 edition | Wait for coverage or consult the original record |
| Current account lacks access | Further restricted operations under that identity | Explain the gap and recheck if legitimate authorization changes |

I’d start with one extra line in the tool record and see if it helps at handoff.

> Message M17. All attachments listed, count 0. Body links unread. The user wants the differences between the eight o’clock edition and the current one.

That line describes what happened and what remains worth trying. Test [context compaction](/en/articles/agent-context-governance-principles) by asking the next assistant where it would look, before and after compaction. If it starts asking the user to upload a file, see which words went missing.

DNS offers a useful precedent. A negative answer about a name and a negative answer about a particular record type have different scopes. Resolvers can also remember a resolution failure briefly to avoid hammering an unresponsive server. Read [RFC 2308, section 5](https://www.rfc-editor.org/rfc/rfc2308.html#section-5) alongside [RFC 9520, sections 2 and 3](https://www.rfc-editor.org/rfc/rfc9520.html#section-2). A reason to defer the next attempt gives us no grounds to declare the object absent.

This is what I mean by **memory of negative findings**. It preserves a scoped judgment such as “this message contains no attachments.” Even “I couldn’t find it” can prevent the next worker from blindly repeating a search. Ruling a candidate out takes more. Did we follow every page of results? Could this account see the full set?

Try to finish one sentence. “If it were there, I’d have seen it because …” If you can’t, keep the observation and leave the question open.

## 3. Why ten extra calls can buy nothing

Slip a sheet of paper over the report. You open the right drawer on the first try, overlook the report and draw a cross.

An assistant that follows its notes faithfully now has nine drawers left. The list shrinks steadily as the progress bar fills. At the end it can present a beautiful checklist. Ten ticks out of ten.

The report is still in the first drawer.

### Experiment two · Price a second chance

Give each visit to the correct drawer a chance of missing the report. Wrong drawers never produce a false hit. Allow twenty checks per game. All four policies face the same random ranking at each step and share the same sequence of detection outcomes by visit number to the target.

- **Redraw** from all ten each time.
- **Exclude** each checked drawer permanently. Stop after a pass and leave the balance unspent.
- **Recent four** keeps the last four checks off limits. The drawer opened first becomes eligible again on check six.
- **Two passes** clears all marks after a failed sweep and tries a fresh random order once.

Each row represents 100,000 games. These are the percentages found within twenty checks, initially with independent misses.

| Miss probability per visit | Redraw | Exclude | Recent four | Two passes |
| ---: | ---: | ---: | ---: | ---: |
| 0% | 87.796% | 100% | 96.723% | 100% |
| 5% | 86.304% | 94.874% | 95.367% | 99.765% |
| 10% | 84.770% | 89.961% | 93.859% | 99.048% |
| 20% | 80.989% | 79.895% | 89.955% | 96.087% |
| 40% | 70.932% | 60.041% | 78.443% | 84.237% |

![With twenty checks and miss probability rising to 40%, permanent exclusion falls behind redrawing, while two passes still clear 80%.](../../visuals/en/agent-memory-and-control-order/search.svg)

*Experiment one had a ten-check cutoff. Only policies that allow a return can use the extra ten checks here.* [Enlarge](../../visuals/en/agent-memory-and-control-order/search.svg)

Look at the 20% row. By check ten, permanent exclusion had found 79,895 reports. Redrawing had found only 56,770. Give them ten more checks and redrawing reaches 80,989, overtaking exclusion. The exclusion score hasn’t moved by a single report.

Should we go back? A second sweep recovered 16,192 additional reports for 128,430 additional checks across 100,000 games. That’s roughly eight checks per extra report. If each opening takes half a minute or spends a costly remote call, the user may care about the price.

### Are we looking under the same piece of paper twice?

What does a 20% miss rate mean? Do we occasionally overlook a visible report? Or is the report hidden behind a false bottom in one game in five, invisible to the same inspection every time?

Freeze the outcome of the first target visit and reuse it on every subsequent visit. Keep everything else fixed.

![Both first passes find 79,895 reports. Rechecking recovers 16,192 with independent misses and zero with persistent obstruction.](../../visuals/en/agent-memory-and-control-order/recheck.svg)

*Identical first-pass results, a difference of 16,192 recoveries. Each band represents 100,000 games.* [Enlarge](../../visuals/en/agent-memory-and-control-order/recheck.svg)

With independent misses, the chance of missing twice is 20% times 20%, giving 96% expected success. With persistent obstruction, two passes spend 839,698 checks to retrieve the original 79,895 reports. The extra 201,050 checks recover nothing.

That’s a reason to inspect the search results in a trace. An agent tries “daily report,” then “morning bulletin,” then a translation. Each query is different. Each response says the index covers records through 07:55. The eight o’clock file hasn’t arrived. Even three models voting together can’t supply those line items.

A transient read failure might warrant a delayed retry within budget. A converter that consistently returns an empty page for a scan calls for inspecting the authorized original. **Before going back, say what the second look could reveal that the first one couldn’t.**

## 4. Read first or refresh first?

The drawers have been unusually kind to us. Opening one never makes the contents of another disappear.

Refresh changes that assumption.

Shrink the report to two totals in units of ten thousand. Edition v1 totals 120. Edition v2 totals 108. Reading v1 copies it into the current task. Refresh returns v2 and overwrites the only cached copy of v1. It leaves any copy already saved in the task untouched. The cold archive is the only fallback.

### Experiment three · Swap two operations

Each side has four calls. Reading v1, refreshing, retrieving an archived copy and comparing each cost one call, including failed attempts. Comparison requires both editions. A timeout permits another try if a call remains. This calculation is read-only, so retrying it can’t cause a duplicate write.

Start with the revealing case. The archive works but the first comparison times out.

![Reading first leaves a fourth call to retry comparison. Refreshing first spends that spare call on the archive and hits the limit at the timeout.](../../visuals/en/agent-memory-and-control-order/order.svg)

*At their first comparison both sides have exactly the same numbers. Only one can afford the next call.* [Enlarge](../../visuals/en/agent-memory-and-control-order/order.svg)

Flip both switches, archive availability and need for a retry, in every combination. Each cell records actual calls and the outcome.

| Archive | Comparison | Read then refresh | Refresh then read |
| --- | --- | --- | --- |
| Unavailable | Works first time | 3 calls, 1 spare | 3 calls, v1 missing |
| Unavailable | First call times out | 4 calls, difference computed | 3 calls, v1 missing |
| Available | Works first time | 3 calls, 1 spare | 4 calls, difference computed |
| Available | First call times out | 4 calls, difference computed | 4 calls, no retry left |

Reading first solves four cases. Refreshing first solves one. We assigned no probabilities to those cases, so **this says nothing about production success moving from 25% to 100%**. The lab compares totals and gets −12. The user’s question about the line item is still open.

Change one thing. Keep both editions in the cache and request v1 by ID. Run both orders again. Both solve all four cases, with identical spare capacity in each case.

That counterexample matters. A permanent instruction to “always read before refreshing” adds maintenance work when tools already support versioned reads. With a single slot, read first or have the refresh return a usable reference to the old edition. Actually open that reference in a test. Saving a link that always points to the latest edition won’t preserve yesterday’s content.

### Which set of possibilities got smaller?

Checking the email eliminates a **candidate answer** to “where is the old edition?” With time to spare we can still follow the link, query the archive and compare editions. Refresh can eliminate a **way of reaching the goal**. The tool menu looks identical afterwards. The button for reading the old edition is still there.

Order matters because reading first spends one call to preserve evidence we might lose. Refreshing first can also be the better choice. If the user changes the question to “what’s the current total?” and we have one call left, spend it on refresh. **What matters about a path is what it can still do for the user.**

## 5. Two calls left. Keep looking?

Suppose the assistant retrieves the old breakdown, 80 and 40. The new one reads 80 and 28. Stable item IDs match the rows and both editions use the same units of ten thousand. It can now say the second item fell by 120,000 and the first stayed flat. Explaining why takes a correction notice or other evidence.

Try a harder case. Only the old total survived. There is no version ID in the email. Two calls remain and one must produce the response. Where should the other go?

If the user asks how much changed, the two reliable totals suffice. If they ask which item changed, the archive is worth a call if it might have the breakdown. If it explicitly retains only totals, leave that call unused. Report the edition times and the difference, explain which breakdown is missing and ask for the original export.

![The totals establish a difference. Locating it requires old line items. Explaining the cause requires further evidence.](../../visuals/en/agent-memory-and-control-order/evidence.svg)

*Identify the claim the user needs to check before deciding whether the evidence suffices.* [Enlarge](../../visuals/en/agent-memory-and-control-order/evidence.svg)

Sometimes the last discretionary call belongs elsewhere. Suppose sending the report just timed out. Sending again could deliver two copies. [Check the receipt](/en/articles/019-agent-answer-publication) using the original request ID and retain an unknown outcome if no reliable confirmation exists. Opening a drawer twice is harmless. Sending twice deserves its own decision.

Give the harness that controls tool calls a small calculation. Subtract the time required to verify, compose and deliver from the remaining time. Can we afford another attempt? Repeat for cost and rounds. Time is an estimate, so replay slow requests. If the last round also times out, can the user still get the verified material and an account of what remains unfinished?

Try crossing one sentence out of the handoff. Remove “refresh overwrites the old copy” and the next person might destroy the only evidence. Remove “the second line fell by 120,000” after recording both pairs of figures and the next person can still subtract. What makes a detail worth keeping is partly [what someone can still do with it](/en/articles/agent-control-theory).

## 6. Hand it to a colleague

Cut a real trace in half. Hide the conversation and give a colleague only the summary intended for the next turn.

> Checked email and archive. Old edition unavailable. Continue searching.

I’d have to start over. How about this one?

> Compare the eight o’clock line items with the current ones. The old edition is local. Refresh overwrites it. Message M17 has no attachments but links to v1. The first archive lookup timed out. Four calls left, reserve one for the answer.

I’d save v1 first. The timeout can wait.

This is what [keeping meaningful choices](/en/principles#choice) means on the second and third turns. A tool menu can include every necessary option and still lose the right one to an overconfident summary or a poorly timed action.

For regression tests, make two copies of the message and two versions of the reader. One message lacks attachments but has a version ID. The other has neither. One reader overwrites on refresh. The other supports versioned reads. Then slow down the archive once. Check whether the assistant returns to a promising source, skips unnecessary detours and admits when the evidence is gone.

If existing tool records answer these questions, use them. A separate long-term memory system can wait until there’s a real need to reuse findings across tasks. Apply the [smallest sufficient mechanism](/en/articles/code-cheaper-systems-harder-to-evolve) test then.

The original trace began with a refresh. I’m more interested in the second before the click.

**Do we still have the eight o’clock copy?**

### Run it yourself

Download the <a :href="withBase('/labs/control-memory/run.py')" download="run.py">standard-library script</a> and <a :href="withBase('/labs/control-memory/results.json')" download="results.json">raw counts and traces</a> into one directory. These commands use Python 3.12.16. No network or model is involved.

```bash
python3 run.py > replay.json
diff -u results.json replay.json
```

The seed is 20261231. The first two experiments share 100,000 games with drawer 0 as the fixed target. Each step independently shuffles the drawers. Each policy takes the first eligible drawer. In the output, `hits10` and `hits20` count games won within ten and twenty checks. The `checks20` total includes unsuccessful games. Experiment three enumerates two cache policies, two orders and four environments for sixteen traces. Try five calls with the command below. Which case can you rescue? Which two would still fail with any number of calls?

```bash
python3 -c "import run; print(run.compare(('refresh','read'), True, True, budget=5))"
```

---

[Agent architecture](/en/panorama) 13/24 · [← Tools and choices](/en/articles/agent-tool-choice-and-control) · [Context →](/en/articles/agent-context-governance-principles)
