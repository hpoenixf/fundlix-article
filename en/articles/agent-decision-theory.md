---
title: "Decision Theory for Agents: Is the Last Lookup Worth It?"
description: "With minutes to go, should an assistant call the office, suggest printing a copy or ask one more question? Ten cards separate information, waiting costs and the value of acting on an answer."
article_type: panorama
readingBrief:
  takeaways:
    - "Start with the best action available now. New information can improve this decision only if it could change what you do."
    - "Count failed calls, waiting time and follow-up work. The same evidence can be worth different amounts to different people."
    - "Deadlines, permissions and remaining resources determine which actions are feasible. Compare losses within that set."
  appliesTo:
    - "Developers deciding when an agent should look something up, ask a question or deliver with the evidence it has."
  notFor:
    - "The rules, times and probabilities are invented for the exercise. They supply no general threshold for another service."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Decision Theory for Agents: Is the Last Lookup Worth It?

You’re about to leave for an appointment. The website says an electronic form is fine. A colleague handed in a paper copy last week. Your printer takes three minutes. The assistant can make one phone call on your behalf to the office handling applications today.

Would you ask it to call?

I used to think of this as a research question. Whose information is newer? Which source has more authority? With paper in the tray I might simply print a copy. With an empty cartridge and a two-block detour to a print shop, I’d be much more interested in what the clerk has to say.

The office has the same rules. The call reveals exactly the same thing. How long I’d wait for it has changed.

## Put the phone away for a moment

Make ten cards with identical backs. Eight say “Electronic form sufficient.” Two say “Paper copy also required.” Shuffle them and draw one face down. Assume you’ll always bring the digital copy and there is no penalty for carrying extra paper.

Printing takes three minutes. Showing up without a required copy means a thirty-minute round trip. Everything else takes the same time either way. Our first applicant wants to minimize average time spent over many visits and can tolerate an occasional return trip. We’ll change that assumption later.

| Decision before leaving | Eight digital-only cards | Two requiring paper | Average extra time |
| --- | --- | --- | --- |
| Print a copy | 3 min per visit | 3 min per visit | 3 min |
| Bring only the digital form | 0 min per visit | 30 min per visit | 6 min |

Thirty extra minutes across the ten cases or sixty. Even without knowing which card we drew, we have a baseline. Print now at an average cost of three minutes.

Decision theory gives us a simple way to frame the problem. List the possible states, then consider the loss from each action in each state. Once we specify probabilities and a measure of loss, we can compare expected losses. For a formal treatment, see chapter one of [Berger’s *Statistical Decision Theory and Bayesian Analysis*](https://doi.org/10.1007/978-1-4757-4286-2).

## Turn the card over

If a service could tell us the card before we left, we’d walk out on eight draws and print on the other two. Average extra time falls to 0.6 minutes.

That saves 2.4 minutes compared with our three-minute baseline. Assume the answer is immediate, always right and has no other use. **For this printing decision, the most we should pay for it is the equivalent of 2.4 minutes on average.** That’s the expected value of perfect information in this example.

![Printing for all ten cards takes thirty minutes. Knowing the outcome means printing for two cards, taking six minutes. The maximum average saving is 2.4 minutes.](../../visuals/en/agent-decision-theory/cards.svg)

*Subtract the time we could already save without looking. Comparing against the worst option inflates the benefit. [Enlarge](../../visuals/en/agent-decision-theory/cards.svg)*

A tempting calculation is six minus 0.6. Why assume the assistant would send us out empty-handed without a phone? It could already recommend printing.

## A busy line counts too

Suppose a call takes a minute and someone answers four times out of five. An answer is accurate. The chance of getting through is independent of the paper requirement. With no answer we print as planned. For now, we can’t print while we wait.

| Path | Probability | Extra time from now |
| --- | --- | --- |
| Answered, digital form sufficient | 64% | Wait 1 min |
| Answered, paper required | 16% | Wait 1 min and print for 3 |
| No answer | 20% | Wait 1 min and print for 3 |

Expected time is 0.64 × 1 + 0.16 × 4 + 0.20 × 4, or **2.08 minutes**. The call saves 0.92 minutes on average.

Now give the assistant a way to find out how many counters are open. Assume one and two counters are equally likely and completely independent of the paper requirement. The answer removes one full bit of uncertainty about the number of counters. Does it change your decision to print?

It doesn’t help this decision. If the next question is when to join the queue, knowing the number of counters might help, provided we know how it affects waiting time.

[Information theory](/en/articles/agent-information-theory) lets us specify which variable a message tells us about and how much we learn. Decision theory adds a question. **Once the answer arrives, what would we do differently and what loss would that avoid?**

## “I have to leave in three minutes”

Move the clock forward a few minutes. Printing still takes three minutes. Make the call now, hear “Bring paper,” and we have two minutes left.

The plan that saved 0.92 minutes on average has two paths that each take four minutes. If the clerk asks for paper or the line is busy, there won’t be time to print. If leaving on time and avoiding a return trip are both mandatory and the printer must start now, advise printing immediately.

![With four minutes left, a one-minute call leaves time to print. With only three minutes, the same answer arrives too late.](../../visuals/en/agent-decision-theory/deadline.svg)

*Leaving on time and having paper when needed are hard requirements here. Someone willing to take a risk may choose differently. [Enlarge](../../visuals/en/agent-decision-theory/deadline.svg)*

The tool could change. If a print job can start and still be canceled after the call without consuming paper or ink, we have another option. Recalculate the costs when the product changes. [Control theory](/en/articles/agent-control-theory) takes up the question of when feedback can still make a difference.

## What is one question worth?

Draw again. We haven’t told the assistant whether printing is available at home. A detour to the shop would make printing cost twelve minutes. Keep the return trip at thirty minutes in total and allow ample time.

Without calling, a trip to the shop takes twelve minutes. Leaving with the digital copy costs six minutes in expectation. Now we’d leave. If the office answers, visit the shop only if paper is required. If nobody answers, leave with the digital form. Average cost is 1 + 0.8 × 0.2 × 12 + 0.2 × 6, or 4.12 minutes.

Both applicants benefit from calling. An immediate answer that the electronic form suffices would even send them straight out the door together. What if the call took two minutes?

| Printing option | Lowest expected cost without a call | Expected cost with a two-minute call | First choice |
| --- | --- | --- | --- |
| At home | 3 minutes | 3.08 minutes | Print |
| Detour to a shop | 6 minutes | 5.12 minutes | Call |

“Can you print easily right now?” may tell us more about the next step than a second copy of the same notice. Use the information the applicant already supplied if it answers the question. Otherwise, leave time for them to reply.

Ordinary conversation rarely warrants made-up probabilities. Cover the numbers in that table and ask, **which condition could change our minds?** If we’d call first in either case, asking about the printer can wait. If the answer changes the first move, there’s a reason to ask now.

## The last call in an agent run

A research agent has one request left. It could reread a page, find the missing appendix to an official notice or deliver a report marking the unresolved point.

Check what that last request actually buys. If generating an answer draws on the same model allowance and we spend the final turn requesting a tool, who can answer once the appendix comes back? A system with a deterministic table export might still have a way out. [Budget and resource management](/en/articles/agent-runtime-constraint-governance-v2) has to make that distinction visible.

If the task is a sourced line-by-line comparison, the appendix is the only gap and we can still deliver afterward, fetch it. If the user asked only for the date printed in the notice and we have the answer and its source, leave the last request unused. An allowance of five calls creates no obligation to make five calls.

At a design review I’d pause the trace just before the last request. Write down what we could deliver today and imagine two possible results from the next source. If neither would change our answer, our action or the evidence the user needs later, why wait?

---

Download the <a :href="withBase('/labs/last-lookup/compare.mjs')" download="compare.mjs">experiment</a> and <a :href="withBase('/labs/last-lookup/results.txt')" download="results.txt">expected output</a>. Run `node compare.mjs` with Node.js 22 or later. It enumerates ten cards and five possible call outcomes per card, entirely offline. In the last run only calls on the two paper-required cards go unanswered. Now a missed call itself reveals something about the rule.

---

[Agent architecture](/en/panorama) 07/24 · [← Information theory](/en/articles/agent-information-theory) · [Control theory →](/en/articles/agent-control-theory)
