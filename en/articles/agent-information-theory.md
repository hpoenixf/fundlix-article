---
title: "Information Theory for Agents: What Does One More Lookup Tell Us?"
description: "Eight reports show identical nine-month profits. Work out entropy, mutual information and review costs to see what a better summary, a revenue figure or a half-year report can tell an agent."
readingBrief:
  takeaways:
    - "Build two reports that call for opposite answers. Check whether the distinction survives in the input the model actually gets."
    - "What a half-year report adds depends on what you already know. A second copy of a figure can add nothing."
    - "A clue may change the odds without saving a single review. Whether it pays to look depends on the cost of missing a decline."
  appliesTo:
    - "Engineers choosing a data source, deciding what a summary must retain or weighing another tool call."
  notFor:
    - "The eight reports form a fictional population. They tell us nothing about real company earnings, model accuracy or production costs."
---

# Information Theory for Agents: What Does One More Lookup Tell Us?

Eight envelopes lie on a desk. Pick one at random. Every envelope says the same thing on the front.

> Profit for the first nine months rose 20%, from 300 last year to 360 this year.

On the back is the profit for the third quarter alone. Last year the company earned 100 in those three months. Will the number on the back be higher or lower?

You get one free question. Did third-quarter revenue grow year over year? Or how much profit did the company earn in the first half of this year? Which would you ask?

I’d ask for first-half profit. One subtraction from 360 settles it. But suppose an assistant checks revenue first and then gets the half-year report. How much credit does that second lookup deserve? And what if all I need to do is pick a few reports for a colleague to review?

A reader might start by asking for the number, then decide they need an editor’s review. For now, freeze the question at “Did quarterly profit fall?” We can measure what a lookup tells us about that event. The calculation won’t tell us [what the reader will decide to ask next](/en/articles/agent-uncertainty) or which records the assistant may access.

## Open the envelopes

This is a variation on [the earnings card that sent an engineer looking for the API manual](/en/articles/what-engineers-add-to-capable-models). These eight fictional reports are the entire population. Each is equally likely. The units, accounting policies and reporting versions are comparable. Subtract first-half profit from 360 to get the last column.

| Envelope | Q3 revenue vs. last year | First-half profit | Q3 profit |
| --- | --- | ---: | ---: |
| A | Up | 240 | 120 |
| B | Up | 245 | 115 |
| C | Up | 250 | 110 |
| D | Up | 270 | 90 |
| E | Down | 255 | 105 |
| F | Down | 275 | 85 |
| G | Down | 280 | 80 |
| H | Down | 290 | 70 |

Only we can see the envelope labels, for scoring. Try A and D. The fronts are identical. Even revenue rose in both. Turn them over and profit is up 20 in one and down 10 in the other. **No rule using only the front and the direction of revenue can get both cases right.** A different model or a vote among three assistants still faces that pair.

You can improve your odds, though. Guess that profit moved in the same direction as revenue and you’ll get six out of eight right. If the user asks what the particular report in hand actually says, D and E are good reasons to pull the original.

## From four against four to three against one

We start with four gains and four declines. To tell a colleague next door how each draw turns out, agree to send 0 for a gain and 1 for a decline. One bit per draw. If both of you already know that profit always rises, even that bit is unnecessary.

Shannon used **entropy** to measure average uncertainty. An outcome with probability p carries −log₂ p bits of information when it occurs. Average those quantities, weighting each by its probability, to get the entropy H. The base of the logarithm gives us bits. Our target Y records only whether profit rose or fell. Ask instead which envelope we drew, and the eight equally likely outcomes give us 3 bits.

Suppose you learn that revenue rose. That leaves A through D. Profit rose in three out of four and fell in one. Finding D would be quite a surprise, worth 2 bits. The more common gain carries about 0.415 bits. Take the average.

> ¾ × 0.415 + ¼ × 2 ≈ 0.811 bits.

In the other group the odds reverse, giving the same average. Each group accounts for half the draws. So the conditional entropy H(Y | R), the uncertainty left after learning the direction of revenue R, is about 0.811 bits. That fraction is an average. If both sender and receiver know R for each draw, they can encode a long sequence of independent draws together and approach that average rate for Y. If only the sender knows R, we can’t simply assume the receiver has that information for free.

![Four gains and four declines split into groups of three to one and one to three by revenue direction. The average uncertainty left is 0.811 bits.](../../visuals/en/agent-information-theory/split.svg)

*Follow D. It goes with the reports where revenue grew, yet it’s the only one in that group where profit fell.* [Enlarge](../../visuals/en/agent-information-theory/split.svg)

The average reduction is the **mutual information** I(Y; R) = H(Y) − H(Y | R) ≈ 1 − 0.811 = 0.189 bits. It measures the statistical association between the two directions in our eight reports. To explain why revenue or profit changed, we’d need other evidence.

## Give the second lookup its due

Reverse the calls. First get first-half profit. Now we can calculate third-quarter profit, leaving zero uncertainty about its direction. Even if revenue would predict six cases correctly, what could it add to an answer we already know?

| Already known | New lookup | Bits left | Bits gained |
| --- | --- | ---: | ---: |
| Front only | Revenue direction | 0.811 | 0.189 |
| Revenue direction | A reprint of the same figure | 0.811 | 0 |
| Revenue direction | First-half profit | 0 | 0.811 |
| Front only | First-half profit | 0 | 1 |
| First-half profit | Revenue direction | 0 | 0 |

With evidence X in hand, the average reduction from observing Z is the **conditional mutual information** I(Y; Z | X) = H(Y | X) − H(Y | X, Z). The same half-year report earns 1 bit if we read it first and about 0.811 if we read it second. Either order accounts for the original 1 bit in full. Measuring each tool in isolation and adding the scores would double-count part of the gain.

The reprint copies the source exactly and tells us nothing new about its reliability. If a second firm checked the original independently and we care whether the first firm made a transcription error, both the question and the observation have changed. Counting URLs won’t tell us how much independent evidence we have.

## Why might a clearer summary improve accuracy?

Give the reports to a summarizer that takes only the original table X and produces a summary S. Once we know X, how S is generated tells us nothing further about the actual profit direction Y. We can write this as Y → X → S. Given X, the summary S is conditionally independent of Y. The arrows make no causal claim about how the table came to exist.

Under that assumption, the **data processing inequality** says I(Y; S) ≤ I(Y; X). To see why, take the table and summary together. Start with the table and the summary adds zero information about direction. Start with the summary and the table adds at least zero. Both orders end with the same pair of observations.

Suppose the table is long and the assistant often copies the wrong first-half figure. A program that places the two periods side by side and calculates quarterly profit might help this reader get more answers right. The original already contained enough evidence. Even a summary that retains only direction can preserve the entire bit for this task. Ask “By how much did profit fall?” and D and H collapse into the same word, “down.”

Now consider a program that gets the front of the envelope plus a separate report ID and uses that ID to fetch the half-year report. We have to count the ID and the retrieved evidence too. The chain from the front alone to the answer no longer holds. If the model has a separate memory that identifies the company, check whether that supplies an extra clue as well.

Caching raises a similar trade-off. Reading the same half-year report from a local cache adds no new figures, but it might let you finish before deadline. Cache only “profit fell” and a follow-up about the size of the decline requires another lookup. If the company issues a correction, check which version you have before using it. Latency, retained detail and version validity deserve separate checks.

I’d run two tests. Disable retrieval and look for originals that collapse to one summary but require different answers. Then restore retrieval and check whether the assistant can find the right version in time. [The missing headings in a portfolio summary](/en/articles/agent-context-governance-principles) make a good test case.

## Does a better estimate save a review?

Give an editorial team a new task. Every profit decline needs an editor’s follow-up note. Sending a report for review costs 1 unit, including the check and any required note. Skipping review costs 5 units for an unaddressed decline and zero otherwise. Reading the half-year report can tell us a note is due, but only the editor can write it. For now, checking revenue is free. The editors want the lowest expected cost.

Before checking, skipping costs ½ × 5 = 2.5 on average, so review is worthwhile. When revenue rises, the probability of missing a decline falls to ¼. Yet ¼ × 5 = 1.25, still more expensive than review. The case for review is stronger when revenue falls. **After learning something useful, the editors still send all eight reports for review.**

Change the loss for missing a decline from 5 to 3. Leave everything else alone. In the group with rising revenue, skipping now costs 0.75 on average. In the other group we still pay 1 for review. That comes to 0.875 per report, a saving of 0.125. Charge 0.15 per revenue lookup and the deal falls through again.

![The horizontal axis shows the probability of a profit decline. At a loss of 5 the review threshold is 20% and both groups qualify. At a loss of 3 the threshold is about 33% and only the 75% group qualifies.](../../visuals/en/agent-information-theory/review.svg)

*The two dots stay put. What moves is the point at which the editors are willing to pay for review. At the threshold the two actions cost the same on average.* [Enlarge](../../visuals/en/agent-information-theory/review.svg)

Here’s a way to read the three numbers. **0.811 bits remain** after the lookup. **0.189 bits are what we learned** on average. **0.125 cost units are what we save** when a missed decline costs 3. A loss of 5 cuts the saving to zero while leaving both bit counts unchanged.

That also explains the 0.5 cost in the experiment’s `half` row. With first-half figures we send just the four declines for review, paying 4 units across eight reports. If every report must be reviewed by policy, skipping was never an available action. The [essay on decision theory](/en/articles/agent-decision-theory) walks through how to identify the available actions, weigh mistakes and decide whether to look again.

## Change one number yourself

Download the [standalone experiment, reports.mjs](https://github.com/hpoenixf/fundlix-article/blob/main/examples/agent-information-theory/reports.mjs). Run it with Node.js in the directory where you saved it. It enumerates the eight reports locally, with no network or model calls.

```sh
node reports.mjs
node reports.mjs 3
```

Look at `revenue` first. Both runs show a `gain` of 0.188722, while `saving` goes from 0 to 0.1250. The `copy` row reports the **total** gain from seeing the same revenue signal twice. Subtract the gain on the `revenue` row to isolate the second copy. Try a loss of 2. Before the lookup the two actions cost exactly the same on average. How much can you save now?

Back at work, I’d start with a test that needs no probability estimates. Take a failed request and preserve exactly what the assistant could see. Can you construct a second original that fits that input but calls for the opposite answer? If so, you’ve found a specific distinction worth looking up. Failure to find one doesn’t prove the evidence sufficient. Keep checking the headings, arithmetic and reasoning.

How often this gap matters is a separate sampling question. I chose the mix in these eight envelopes deliberately. Take eight production logs with unique file names and you could sort every historical answer perfectly by file name. Good luck with the next file.

## Sources and further reading

- Claude Shannon, [A Mathematical Theory of Communication](https://doi.org/10.1002/j.1538-7305.1948.tb01338.x), 1948. Section 6 discusses choice, uncertainty and entropy.
- Thomas Cover and Joy Thomas, [Elements of Information Theory, chapter 2](https://doi.org/10.1002/047174882X.ch2), second edition. See section 2.5 on chain rules and section 2.8 on the data processing inequality.
- David Blackwell, [Equivalent Comparisons of Experiments](https://doi.org/10.1214/aoms/1177729032), 1953. A starting point for comparing observations across decision problems. The editorial costs above are an invented example.

---

[Agent architecture](/en/panorama) 06/24 · [← Four perspectives](/en/articles/agent-theory-overview) · [Decision theory →](/en/articles/agent-decision-theory)
