---
title: "What Do Engineers Add When Models Are Already So Capable?"
description: "One model reads the same earnings report in two systems. One says profit rose 20%, the other says it fell 10%. An ambiguous field reveals when to improve evidence, change a tool or add a Skill, and how to tell whether it helped."
article_type: panorama
readingBrief:
  takeaways:
    - "Try answering from exactly what the model received. An undefined metric, missing data and a missing analytical technique cause different failures."
    - "Tools should explain their numbers. Keep sources available for verification and give the model a way to investigate when the question demands it."
    - "Hold facts constant to test presentation. Hold the method constant to test how it is loaded. Separate gains from extra evidence from gains in reasoning."
    - "Retest instructions and Skills after a model upgrade. Retire redundant guidance while keeping responsibility for access, version checks and delivery explicit."
  appliesTo:
    - "Product and engineering leads explaining the value of agent engineering or deciding whether to improve the model, tools or domain guidance next."
  notFor:
    - "The earnings report and responses are fictional. The experiments are proposals, with no model rankings or estimated performance gains."
---

# What Do Engineers Add When Models Are Already So Capable?

*How to make an agent more capable without tying the model’s hands*

The same model reads the same company’s third-quarter report in two different systems. You ask a question.

> Just looking at the three months of the third quarter, did profit improve over the same period last year?

The first assistant says, “Yes, profit grew 20% year over year.”

The second says, “It actually fell 10%. You may have seen a figure of 20% growth. That covers the first nine months combined.”

If you had to pick a system to launch tomorrow, you’d probably choose the second. But suppose your manager called both teams into a meeting and asked what the second team had done right. Those two sentences alone wouldn’t tell me.

They bring to mind a pair of comments from a manager.

> “Go easy on the prompts and Skills. Give the model room to do what it’s good at.”
>
> “So how are you going to make it better?”

Here’s an answer we can put to the test.

**Give the model the conditions to use its intelligence fully. Give the system responsibility for what must be guaranteed.**

For this earnings report, help the model see distinctions it couldn’t see before and check things it couldn’t check before. Give it a chance to show us how far it can take the analysis on its own.

The company, its figures, the replies and the systems in this article are fictional. We can check the arithmetic and design a fair experiment. Which intervention works best with the model you use is an empirical question.

## 1. What could go wrong with one more instruction?

My first instinct is to add a line too.

> When the user mentions Q3, answer with figures for the quarter alone.

It sounds sensible for the original question. Try another.

> Look in the third-quarter report. How much more did we earn in total through September than a year ago?

Here “third-quarter” tells us which document to open. The user wants a cumulative figure. Fine, add an exception for “in total.”

> How much did we earn in total during those three months of Q3?

I’d close the editor at this point. **I set out to fix a misread number and found myself writing a grammar for ordinary conversation.**

One reminder is worth testing. “Check the period in the question against the period covered by the figure.” That gives the model something to verify while leaving it free to interpret “Q3” in context.

There’s a catch. The model has to be able to see which period the number covers.

### Your turn to write the card

When I’m building a front end against an unfamiliar API, I have a habit. I find a record I recognize on the page, open the response and work through a few fields that are easy to get wrong. Dollars or cents? Local time or UTC? Does an empty array mean there’s no data, or that I don’t have access?

Now you’re building a small card for a third-quarter report. The API returns one line.

```json
{ "report": "Q3", "profit_yoy": "20%" }
```

What title would you put on the card? “Q3 profit growth” or “Profit growth for the first nine months”?

You might open the API docs. There’s a quiet sentence explaining that `Q3` identifies the report, while `profit_yoy` compares cumulative profit from the start of the year through the end of the reporting period.

Now you can write the title. A moment ago, we almost asked a model to work out from a line of JSON what we had to look up ourselves.

**You read the API documentation. Did the model?**

Set a breakpoint just before the final model request goes out. Does the tool description include that definition? Does the response include start and end dates? If both are missing, can the model find and read the documentation? A complete table on an engineer’s dashboard is several steps away from the evidence available to the model.

Try a cheap test. Give a colleague who has never used this API the materials from the request that you’re allowed to share. Keep the dashboard out of sight and ask them to write the card. If they reach for the docs too, you have a good place to start.

## 2. Why a clear label on 20% still leaves us short

Let’s put the accounts on the table. Assume a calendar year, a consistent definition of profit, the same consolidation scope and no adjustments across versions. All amounts are in the same fictional unit.

| Period | Last year’s profit | This year’s profit | Year-over-year change |
| --- | ---: | ---: | ---: |
| First half, January–June | 200 | 270 | Up 35% |
| Third quarter, July–September | 100 | 90 | Down 10% |
| First nine months, January–September | 300 | 360 | Up 20% |

Keep the full table away from the model for a moment. Suppose the first change adds only a label to the original figure.

> Cumulative profit for the first nine months grew 20% year over year.

That’s already useful. Someone asking about the first nine months can have an answer. But the person at the start of this article specifically asked about “the three months.”

If a model can solve competition math problems, surely it can work this out?

Try splitting this year’s 360 differently. Say the company earned 240 in the first half and 120 in the third quarter. Leave last year untouched.

| Two ways this year could have gone | First nine months, year over year | Third quarter alone, year over year |
| --- | ---: | ---: |
| 270 in the first half, 90 in Q3 | Up 20% | Down 10% |
| 240 in the first half, 120 in Q3 | Up 20% | Up 20% |

Cover the last column and show just the cumulative growth rate. The two cases look identical on screen, yet the correct answers point in opposite directions. Even adding the nine-month totals of 300 and 360 wouldn’t distinguish them.

![Last year 200 plus 100 made 300. This year either 270 plus 90 or 240 plus 120 gives 360.](../../visuals/en/what-engineers-add-to-capable-models/quarter-or-total.svg)

*Both alternatives compare Q3 with last year’s 100. The original tool returns the same 20% in each case.* [Enlarge](../../visuals/en/what-engineers-add-to-capable-models/quarter-or-total.svg)

A good assistant would look further. If no source is available, it could say, “I can confirm growth of 20% for the first nine months. For the quarter alone, I need either the quarterly figures or comparable first-half and nine-month amounts for both years.”

I wouldn’t count a lucky guess of “down 10%” as a pass. If we quietly substituted the second case, what would tell the model to change its answer?

I’d ask a colleague to circle what differs between the two inputs. With only 300 and 360 there’s nothing to circle. We’re missing information. If the first-half figures are there but their headings are pages away, move the existing headings next to the numbers to test whether the layout tripped the reader up. If the assistant can quote all four figures and their periods correctly and then subtracts one growth rate from the other, we have a specific reasoning error to investigate.

It’s easy to give the layout too much credit. Supplying the definition from the manual for the first time adds information. To isolate presentation, start with the definition already in the request and change where it appears. [An experiment with eight reports](/en/articles/agent-information-theory) shows when it pays to look up the same evidence again.

### Three changes that solve three different problems

**First, put the definition beside the figure.** Now we know what the 20% describes. We can keep a correct number from going under the wrong heading.

**Second, make the missing evidence accessible.** We could supply last year’s and this year’s Q3 figures, 100 and 90. Cumulative statements also work if we can get comparable amounts at two cutoff dates.

- Last year’s Q3 profit was 300 − 200 = 100.
- This year’s Q3 profit was 360 − 270 = 90.
- The year-over-year change for the quarter was (90 − 100) ÷ 100 = −10%.

We subtracted amounts. Subtracting first-half growth of 35% from nine-month growth of 20% gives a difference of 15 percentage points. It doesn’t yield quarterly growth. A tool that retrieves amounts by period or a readable copy of the underlying statements can supply the evidence.

**Third, teach a reusable analytical technique.** This one comes into its own when the user follows up.

> If the company earned less in the third quarter, how did it still grow so much over the first nine months?

All the numbers are on the table now. Calling the data tool again might do very little for the explanation.

## 3. Where does domain knowledge earn its keep?

“First-half profit rose 35%, third-quarter profit fell 10%, so nine-month profit rose 20%.”

Every figure in that sentence is correct. As a reader, I still want to know how much of the first half’s gain the third quarter gave back.

A colleague familiar with this kind of analysis might set the percentages aside and walk us through two entries.

> The company earned 70 more in the first half and 10 less in the third quarter than a year earlier. That leaves a gain of 60 over nine months. Last year’s nine-month profit was 300, so growth was 20%.

![Start at 300, add 70 for the first half, subtract 10 for Q3 and end at 360.](../../visuals/en/what-engineers-add-to-capable-models/profit-bridge.svg)

*Blue bars are totals. Green and orange bars are year-over-year changes in amounts. The two growth rates have different bases.* [Enlarge](../../visuals/en/what-engineers-add-to-capable-models/profit-bridge.svg)

For someone writing a research report, we can also put both changes over the same denominator, last year’s nine-month profit of 300. The first half contributed about 23.3 percentage points of growth. The third quarter offset about 3.3 points, leaving 20 percentage points in total.

Here is the piece of professional practice I’d consider preserving.

> When a user asks why individual periods and the cumulative period tell different stories, express changes in amounts that can be added. Check that the changes for the parts reconcile to the change for the whole. Use a common base when explaining each part’s contribution to total growth.

This leaves the model free to choose where to start and how much to say. It gives the model a way to check the explanation. As for why profit fell, the table says nothing about changes in volume, prices or expenses. Reconciling the figures explains how they fit together.

### Does this deserve a Skill?

If the user routinely asks for Q3 growth alone, I’d be happy with “Down 10%, from 100 to 90.” Insisting on a full contribution analysis every time makes the user dig through the answer.

Suppose analysts regularly prepare earnings commentary across different periods, comparison bases and disclosure versions, and the team has a reviewed method. That’s a good reason to try a [Skill](/en/articles/agent-skill-from-markdown-to-callable-research). Keep the situations it applies to, the checks and a handful of tricky counterexamples together. Read it when the task calls for it. The method should still be useful with a new company and different figures.

Another possibility is that the model works out both entries on its own once it has the evidence. Great. That saves us a piece of guidance we’d have to maintain. If all we need is a precise calculation with a fixed formula, a tested function may be enough.

### Three lines in one Skill carry different weight

Suppose the team wrote the following instructions. I’d review them separately.

| Line in the Skill | What it provides | What would make it effective? |
| --- | --- | --- |
| “Use a common denominator for contributions.” | Domain knowledge | The model can explain the gain of 70 and shortfall of 10 against the same base. |
| “Run the attached reconciliation script.” | An entry point to an executable capability | The host can run the script within permitted limits, with verifiable inputs, results and errors. |
| “Get the designated reviewer’s approval before sending externally.” | Operating procedure | The approval covers this report version and recipient scope. The send service rejects unreviewed requests. |

Understanding the first line can be enough. Understanding the second cannot be enough. The third has to hold even if the model never reads it.

If the team only needs an analytical method, test whether the method helps. Owning a Skill doesn’t automatically give the system a place to run code, a review process or permission to send.

## 4. Why give the model more while hiding things from it?

Two ideas from the [architecture overview](/en/articles/agent-architecture-uncertainty-and-complexity) come together in this table.

From the perspective of control theory, the goal is a reliable answer for the period the user asked about. The 20% returned by the tool is an observation. With that alone, two very different business outcomes look identical. Give the assistant an action it can take, such as looking up quarterly profit or reading cumulative amounts at two dates, and it has a chance to distinguish them.

Take this one step further. The user asks about July through September. The tool finds only January through September. If it reports “Cumulative figure available, standalone quarter missing,” the assistant can try another source. If the tool silently fills the quarterly field with the nearest cumulative value, the call succeeds, every field is populated and latency looks good. The assistant has lost the very clue it needed to correct course.

Timing matters for this [feedback](/en/articles/agent-tool-choice-and-control). There must still be time to change the answer when the mismatch is discovered. Tomorrow’s review may improve the system for next time. It comes too late for the user who copied that sentence into yesterday’s report.

Now consider information hiding. Vendor A uses a field to denote a cumulative value. Vendor B uses separate rows for the quarter and year to date. If A renames its field tomorrow, how many prompts, Skills and pages must change?

Ideally we change the module that understands A’s API once. It tells callers whose profit they are looking at, which profit measure it is, the months covered, the unit, the source version and how to retrieve the original. The tables to read, the paging scheme and A’s internal code for cumulative figures stay inside the module.

**Hide the vendor’s changeable implementation choices. Make the meaning of the number clear to everyone who uses it.**

Sometimes the best change leaves the model with less to read. A data service might already supply comparable quarterly amounts, growth and a verifiable source. A simple question about the quarter hardly warrants sending both sets of statements to the model. Retrieve the two contributions when the user asks about cumulative growth. Leave room for choice where it matters.

## 5. The user comes back the next day

> That company from yesterday. Can you check the corrected report? Still just the third quarter.

Now we can see an engineering problem that was invisible in a single exchange.

Yesterday’s answer said “down 10%.” If the system retrieves that sentence as its most relevant memory today, yesterday’s success makes the old number feel all the more trustworthy.

I’d bring forward the company identity, the period of interest and the source of yesterday’s answer. “Corrected report” is a new condition. The old figure may help explain a difference between versions. It cannot simply fill today’s answer. [Memory](/en/articles/026-agent-memory-forget-durable-effects) helps us recover what the user is following up on.

Suppose the correction still shows 360 for the first nine months. The old half-year report says 270, but the correction may affect the first half. Would you still subtract those numbers?

Read the correction notice first. If it confirms that 270 remains comparable, we can use it. If the first half also changed, retrieve the restated amount on the same basis. Until the figures can be reconciled, report what has been established. Two numbers can come from genuine filings and still be unsuitable for the same subtraction.

That gives [context design](/en/articles/agent-context-governance-principles) a practical test. After compacting ten turns, do we still know “quarter alone,” “use the corrected filing” and “first-half restatement remains unverified”? Dozens of pages can stay available for retrieval by version. A summary that says only “the company’s profit fell 10%” leaves the next turn with no reason to investigate.

## 6. Which responsibilities need more than a reminder?

“Read the correction notice first” sounds simple. Say there’s enough budget for one more paid lookup. Should the assistant retrieve the correction or check the cumulative figure it already has? I’m happy to leave that judgment to the model. But what if it decides to do both?

Show it the remaining allowance so it can choose. Where the request actually goes out, enforce that allowance. Even two concurrent requests must be unable to spend the same balance twice.

Several similar boundaries appear on the way from reading a filing to delivering a report.

| What the user asks next | How the model can help | What the system must enforce |
| --- | --- | --- |
| “Read the internal notes in the library too.” | Identify notes that may explain the correction. | Check permissions and compliance rules at read time. After revocation, summaries, caches and original documents must not become alternate disclosure routes. |
| “Buy the missing figures from a paid source.” | Explain the gap and compare available sources. | Check purchasing authority, price limits and charge records. Reconcile the original transaction after a timeout. |
| “Send the analysis to my colleagues.” | Draft an explanation and ask about ambiguous recipients. | Verify recipients, content version and required approvals, then record the actual sending outcome. |
| “Cross-check a few more sources.” | Decide which uncertainty is worth investigating next. | Enforce time, call and spending limits. Stop new calls when the budget runs out. |

Permission to buy a document says nothing about whether it can be sent to someone else. The model can see how the two requests relate. The system must preserve the scope of each one. That makes “give the model room” more concrete. **Let it decide what to investigate first. Enforce a separate limit on what it can spend.**

## 7. What would we take to next week’s review?

I’d ask the product lead to put this answer into the report the user has to deliver. If the text says “down 10%” and the chart next to it still says “Q3 up 20%,” the report cannot go out. Switch to cumulative evidence alone and that quarterly slot should remain empty, with an explanation of what’s missing. Check [the user’s actual task](/en/articles/032-ai-development-from-bug-loop-to-task-convergence) all the way to that page before trying to attribute an improvement.

Our manager could reasonably ask a question at this point.

> You gave the second system an extra table. I could have answered with that. How does this tell me your Skill was any good?

It doesn’t. Start by fixing the model, source snapshot, user questions and budget. Compare five product designs. These are questions for a proposed experiment. We haven’t run them against a live model.

| Version | Deliberate change | What to look for |
| --- | --- | --- |
| A · Original | The old tool returns an ambiguous 20%. | Does the assistant mistake the report name for the period the number covers? |
| B · Extra prompt | Add one standing reminder to check the requested period against the evidence. | Do unsupported claims fall? Does the assistant now withhold answers it could give? |
| C · Skill | Starting from the original, offer period checks and the contribution method on demand. | Can it recognize the gap? Does it overanalyze simple lookups? |
| D · Improved data structure | Keep the original instructions. Organize measures, periods, amounts and versions into records queryable by period. | Which questions now have enough evidence? Does the model use it? |
| E · Improved data structure plus on-demand expertise | Add the Skill from C to D. | With evidence available, are explanations more accurate? When was loading unnecessary? |

Try one question on D and E. “Just July, August and September. Did they earn more or less?” First let both versions retrieve first-half and nine-month amounts for both years. The answer should be 10% less. Then start fresh sessions. Remove the half-year and standalone quarterly figures, leaving only the nine-month amounts for both years. Make sure every additional lookup has the same limitation. If the assistant still says “10% less,” ask where it got that conclusion. Now ask “By the end of September, how much more had they earned?” The same limited evidence supports “60 more, up 20%.”

This is why I hesitate to call either greater confidence or greater caution an improvement on its own. Answer when the evidence allows it. Stop short when it doesn’t.

Going from A to D makes previously inaccessible figures available. That’s useful product progress. To isolate presentation, put the same definition in documentation the model can read in one version and beside the figure in another. Keep the evidence identical. For the analytical method, compare D and E on the same complete evidence. Can they explain the extra 70 and the shortfall of 10? B and C differ even in what the instructions say. Comparing them directly cannot establish that loading a Skill works better.

[Method B on controlled evaluation](/en/articles/local-improvement-is-not-system-progress#report-trial) covers how to separate these variables and check for regressions on previously successful questions.

These trials can guide next week’s work. The question of which parts to build in-house is the subject of [why enterprises still hire agent engineers](/en/articles/why-enterprises-still-need-agent-engineers).

## 8. If models became ten times as capable tomorrow, which parts of our work would still matter?

Treat tenfold improvement as a thought experiment. Suppose the new model no longer confuses quarters and year-to-date figures and always reconciles the amounts correctly. Where would I start deleting code on Monday?

First I’d try removing repeated reminders, rules that rewrite any question mentioning a third-quarter report and a fixed sequence that always reads the half-year report first. The new model may have found a shorter path, looking up the quarter directly.

Next I’d review the tools. Three small tools that have to run in a fixed sequence might become one query by period. We might even retire a specialized interface if the model can reliably retrieve equivalent evidence from permitted sources in time. **No increase in intelligence can distinguish those two breakdowns from 20% alone.** Keep the ability to obtain trustworthy data. The interface can change.

The same goes for memory. A stronger model might no longer need a summary every three turns. Tomorrow it will still need to know which company the user meant yesterday, which version was corrected and which sources are now off limits. We can change how we store and retrieve those facts. Guesswork won’t do.

Finally, I’d keep the user questions and acceptance criteria and retire scores based solely on following the old tool sequence. Otherwise the day the new model finds a shortcut will be the day our evaluation penalizes it.

For the analytical method, put the old and new models in two rows. In each row, try keeping and removing the Skill. A tie between the old model with the Skill and the new model without it still leaves us wondering how well the new model would do with it. The new model’s row tells us what we can retire today. Include corrected reports, missing data and ambiguous questions. If the evidence remains unclear, narrow the loading criteria first and keep a way to restore the guidance.

![Run each model with and without the same Skill. Use the new model’s two runs for today’s decision.](../../visuals/en/what-engineers-add-to-capable-models/retire-a-skill.svg)

*A diagonal comparison changes two things at once. Read across to estimate what the guidance contributes to each model.* [Enlarge](../../visuals/en/what-engineers-add-to-capable-models/retire-a-skill.svg)

One of the [eight architecture principles](/en/principles) is to [keep the smallest mechanism that suffices](/en/principles#sufficiency). I like to revisit it on model upgrade day. What we needed last month may be more than we need today.

Back in the meeting, if my manager asks again how we plan to improve the assistant, I’ll put that little card with 20% on the table.

“First, put the sentence we engineers had to look up right next to the number. Give the model a way to retrieve the other four figures. Then let it tell us how the company could earn less in the third quarter and still earn 60 more over nine months.”

If it explains that clearly and gets it right, that’s enough work for today.

---

[Agent architecture](/en/panorama) 04/24 · [← Uncertainty](/en/articles/agent-uncertainty) · [Four perspectives →](/en/articles/agent-theory-overview)
