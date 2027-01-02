---
title: How Can Software Design Reduce Agent Complexity?
description: A correction arrives after a morning report. Opening the original, reproducing the calculation and updating the figure reveal different costs of information hiding, deep modules and historical data.
readingBrief:
  takeaways:
    - "Even a human analyst needs to distinguish the original report, evidence available at the time and the latest figure."
    - "Let callers specify the question. Put the rules for interpreting revisions behind an evidence interface."
    - "Count the decisions callers can drop, then account for history, explanations and exceptions."
  appliesTo:
    - "Designing research tools that handle corrections or historical queries, especially when several clients repeat the same selection rules."
  notFor:
    - "The notices and times are hypothetical. Check disclosure rules, retention periods and access rights for each real source."
---

# How Can Software Design Reduce Agent Complexity?

At 8 a.m. a research assistant saves a report. At the end of last month, it says, shares in Company A made up 8% of a fund. At 10 the fund manager issues a correction. The figure was 6%.

At noon the same reader asks three questions.

> Can I see the copy you gave me this morning?
>
> Would you run the numbers again using what you had then?
>
> So what was the weight at the end of last month, as far as we know now?

Suppose both notices are authentic, the correction explicitly supersedes the first figure and the reader still has access. The first request calls for the original showing 8%. The second requires the evidence available that morning. The third calls for 6%. Copy the original into the second answer and the reader loses the chance to catch a calculation error.

Before adding three instructions to the prompt, try a thought experiment with this fictional report. **Give a careful analyst a sheet of paper and take away the computer. Which decisions remain?**

## What survives the loss of the computer?

The analyst still needs two dates. What day do the holdings describe? When could the analyst use this notice? Both notices refer to the same month-end. Sorting by the holdings date leaves a tie. Keeping only the latest figure makes it hard to explain the 8% in the morning report.

![Both notices describe the same month-end. Only the first was available at eight. The correction came at ten. Keep the original report and its inputs separately.](../../visuals/en/agent-software-design/correction.svg)

*Put a deliberate typo of 9% in a test copy of the report. Recalculation should still give 8%. That catches a shortcut where both paths read the same answer.* [Enlarge](../../visuals/en/agent-software-design/correction.svg)

In [No Silver Bullet](https://doi.org/10.1109/MC.1987.1663532), Fred Brooks distinguishes essential difficulties in software from accidental ones. The former arise from the concepts and relationships we need to represent. The latter arise from the means we choose to express and implement them. Frequency has little to do with the term “accidental.” Reconciling the fields of two feeds by hand every morning could fall squarely in that category.

Reconstructing an earlier judgment requires distinguishing what was knowable then from a later correction. Having the model decode two vendor date fields on every turn and asking an export job to make the same guess are costs we can do something about.

The distinction depends on the product promise. For a product that only offers downloads of originals, keeping each file and checking access on read might suffice. Capturing every historical input for a speculative replay feature brings real obligations around storage, licensing and deletion.

## Why does one change reach three stages?

A natural division of labor gives retrieval the notices, calculation the numbers and writing the explanation. Retrieval deduplicates by month-end and keeps 6%. Calculation sees the 8 a.m. cutoff and discards that late record. The writer reports that no data is available.

Each step sounds defensible on its own. An early decision discarded the very version a later step needed. Repeating the cutoff three times in the prompt cannot recover that row.

In his [1972 paper on modular decomposition](https://doi.org/10.1145/361598.361623), David Parnas compares two ways to divide a keyword-in-context indexing system. One follows processing steps. The other identifies difficult design decisions or ones likely to change and hides them behind module interfaces. Try his approach here. List decisions that might change and ask who needs to know about each one.

| What might change tomorrow? | Who needs to understand the change? | What do others still need to know? |
| --- | --- | --- |
| A vendor starts appending revisions instead of overwriting rows | A source adapter interprets both formats | Which original a record refers to and what it corrects |
| “Available then” shifts from public availability to receipt by our system | The business defines the policy and the evidence module applies it | Which policy applied and which timestamp is missing |
| Archived reports move to a different file format | The archive reader and writer | Whether a specific edition still opens intact |

Hide how a vendor encodes a correction. **The reader still deserves to know which correction applied and why.** Returning a bare 6% saves the model a little work decoding fields and strips it of the evidence it needs for a follow-up.

## Would an interface that returns one number be easier to use?

Imagine three tools that list notices, look up revisions and fetch individual versions. Each caller must decide which page to check first, how to trace a superseded record and whether a missing page matters. Wrap all three in `getWeight(fund, date)`. The call is short. When asked for the morning figure, the model has to guess what the date means.

Chapter 4 of John Ousterhout’s [A Philosophy of Software Design](https://web.stanford.edu/~ouster/cgi-bin/aposd.php) describes the appeal of deep modules. A relatively simple interface gives access to substantial functionality. Concepts, defaults and exceptions all contribute to the cost of learning that interface. Omitting an argument leaves much of that cost in place if callers have to guess the default.

![Chat, export and scheduled jobs each select revisions. With a shared evidence module, callers specify their purpose and get the selected source or a documented gap.](../../visuals/en/agent-software-design/boundary.svg)

*Follow the lines. Who still has to read the manual when you change vendors?* [Enlarge](../../visuals/en/agent-software-design/boundary.svg)

Try two kinds of requests. Open an original by its report ID in the archive. For a calculation, give the evidence module the fund, the holdings date and an eligibility rule such as “notices received by this system by 8 a.m.” Have it follow the revision chain and return the value, source, availability time and reason for selection. If the history has gaps, say which condition cannot be verified.

One more argument lets callers shed the code for pagination, deduplication and revision order. The model can ask, “Do you mean what was public then or what we had received?” That choice can change the answer. It belongs with the reader.

## A late arrival tests the boundary

Move the correction’s publication time to 7:50 a.m. Our system receives it at 9. The 8 a.m. report still says 8%. Assume we can establish both times in retrospect and that we received the original well before eight.

| Request | Expected result |
| --- | --- |
| Open the eight o’clock report | The original 8%, possibly with a separate correction notice |
| Recalculate from everything public by eight | 6%, marked as a retrospective reconstruction |
| Recalculate from everything received by eight | 8%, with a note that the correction arrived at nine |
| Establish receipt time when only publication time survives | Receipt time unknown. Publication time cannot fill that gap. |

These answers can disprove an interface design. With a single `asOf` timestamp, the two calculations take identical inputs at eight and require different answers. First decide which historical questions the product supports. Expose a choice if both matter. No interface change can recover a receipt history nobody kept.

Here [information theory](/en/articles/agent-information-theory) meets software design. Collapse two questions requiring different answers into the same input and a downstream component loses the signal that distinguished them. Which component still has that distinction available, and how far must it travel?

## Is the abstraction worth its upkeep?

Suppose chat, scheduled reports and exports each implement revision selection. A vendor format change requires three edits. Ideally a shared implementation needs one adapter change, though all three clients still need acceptance tests. If export only downloads a saved original, subtract it from the count. It never needed a selection rule in the first place.

Now count the new costs. Reconstructing receipt history means preserving the first arrival time even when records are replayed today. Keeping old values means honoring source licenses, deletion schedules and read permissions. If report generation is the sole point of selection, a function in the existing reader may be enough. A separate service introduces network timeouts and deployment ordering.

Try a vendor upgrade in review. Replace an overwrite fixture with one that appends corrections. Count how many business decisions you have to edit. Then bring back the record that arrived at nine and ask each historical calculation to explain its result. The first test checks whether the change stays local. The second catches a module that quietly makes a decision for the reader.

In [an earlier refactoring retrospective](/en/articles/agent-refactor-with-stable-contracts), recovery code, an in-memory store and a database store all interpreted the same handoff rule. Changing storage meant revisiting a business decision. That case illustrates the cost of scattered rules. The correction notice here is fictional.

Return to the reader who remembers seeing 8%. The assistant can open the original, point to the correction and explain what evidence was on hand. Which records would you agree to maintain for that answer? Circle those before you start cutting.

[Independent evolution](/en/articles/agent-independent-evolution-panorama) extends this question to models and execution engines. [The smallest sufficient mechanism](/en/articles/code-cheaper-systems-harder-to-evolve) asks when an optional attachment warrants a queue. You can also return to the [overview of the four perspectives](/en/articles/agent-theory-overview).

---

[Agent architecture](/en/panorama) 09/24 · [← Control theory](/en/articles/agent-control-theory) · [Design review →](/en/articles/agent-architecture-principles)
