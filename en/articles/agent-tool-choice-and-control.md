---
title: "Why Give an Agent More Tools and Fewer Decisions?"
description: "Search or a market-data API for the same stock? Why do two alert rules keep entirely different alerts? Use possibility space, tool choice and feedback to decide which capabilities to add and which decisions the model can delegate."
readingBrief:
  takeaways:
    - "Tools change what can be observed and what actions are available. Choose the next step by the information gap, permission, freshness and cost, not tool count."
    - "Find out which events the user wants to keep. Counting alerts alone can give opposite outcomes the same score."
    - "Before removing an option, check whether the component making the decision can see the relevant difference in time and act on it."
    - "Once the rule is clear, an upstream service can calculate a crossing. One bit then suffices downstream, and the model need not reconsider every five minutes."
    - "Pairs of examples can expose an impossible choice. When several actions are acceptable, also check for one action that works across the entire group of indistinguishable cases."
  appliesTo:
    - "Designing tool parameters, routing requests or automating alerts, especially when deciding which choices to combine, delegate or remove."
  notFor:
    - "Estimating missed alerts in real markets or measuring model performance. Both experiments enumerate small, artificial cases offline."
---

# Why Give an Agent More Tools and Fewer Decisions?

**Control theory, part one** · Start with the choices a tool gives the model. [Part two runs three experiments](/en/articles/agent-memory-and-control-order) to find out which choices survive an action.

In *From Front-End Veteran to Agent Engineer*, I use a deceptively simple question: what is this stock trading at now? Web search can find a price, and a market-data API can return a price. Which tool should the model choose?

Imagine that at 14:30 a search snippet shows CNY 20.00 without a quote timestamp, while an authorized API returns a last trade of CNY 20.60 at 14:29:58, along with the instrument, market, currency and freshness. These are fictional teaching inputs. If the user wants the latest trade in the current session, the latter offers a better opportunity to verify the answer. But if the API only has data delayed by fifteen minutes and search finds a public quote with the required timestamp, the choice needs reconsideration. A tool's name is not evidence.

If the user then asks why the stock rose today, market data establishes the actual gain and search helps locate announcements and news, with original documents read when necessary. Neither price movements nor a single news story establish causation.

**Adding a tool changes what the system can observe and do. Choosing tools determines the path it takes.** Now take the question one step further, from looking up a price to changing an alert rule.

There are two ways to cut four price alerts down to two.

They have a curious property. The alerts they keep have absolutely no overlap.

Imagine you've given an assistant a stock alert tool. A user is fed up with the phone buzzing.

> I'm getting too many alerts for this stock. Could you send me fewer?

The assistant looks up the current threshold of 3% and raises it to 5%. The argument is valid. The change succeeds. A replay of the morning shows exactly half as many notifications.

What score would you give the assistant?

First, I'd like to see the form we gave the model. **Apart from changing the percentage, what options did it have for making the phone quieter?**

## 1. Which two alerts would you keep?

Try a fictional morning. We measure the percentage gain from the previous close. Every five minutes, a simple monitor checks the gain and sends an alert if it reaches or exceeds 3%. For now, assume that each trigger makes the phone buzz exactly once.

Plan A raises the threshold to 5% and keeps alerting at every qualifying sample. Plan B leaves the threshold at 3% and sends an alert only when the previous reading was below 3% and the current one is at least 3%. The gain has to dip below the line before another crossing can trigger an alert.

| Time | Gain | Original | A · Higher threshold | B · Crossings only |
| --- | ---: | :---: | :---: | :---: |
| 09:30 | 2.8% | — | — | — |
| 09:35 | 3.1% | Send | — | Send |
| 09:40 | 5.1% | Send | Send | — |
| 09:45 | 5.3% | Send | Send | — |
| 09:50 | 2.7% | — | — | — |
| 09:55 | 3.2% | Send | — | Send |

![The 5% rule keeps 09:40 and 09:45. Crossings of 3% keep 09:35 and 09:55.](../../visuals/en/agent-tool-choice-and-control/alert-times.svg)

*Compare the marks in the two rows to see which plan kept the interruptions.* [Enlarge diagram](../../visuals/en/agent-tool-choice-and-control/alert-times.svg)

Say you're in a meeting. At 09:35 you learn that the stock is up over 3%. The phone buzzes twice more in the next ten minutes. Those two interruptions are what prompted the complaint.

At 09:55 you actually want to hear from the assistant again. The gain dipped below the line and crossed back up.

Look at Plan A. It dropped both alerts you wanted and kept both interruptions.

Someone else might only care about gains of 5% or more and be perfectly happy with updates every five minutes thereafter. Reducing both people's preferences to “two fewer alerts” loses precisely the information that would change the answer.

### How one parameter steers the decision

Suppose all the assistant can do is set one fixed threshold for the monitoring period. The interface looks tidy.

```ts
setThreshold(taskId, percent)
```

Try filling in the second argument for the person in the meeting.

What number sends a message at 3.1% but stays quiet at 5.1%?

As long as the rule is “current gain at least as large as a fixed number,” no such number exists. A more capable model would face the same problem. A careful assistant could explain the limitation. To fulfill the request, the system needs another action.

I generally like to keep tools simple. This example adds a step before I simplify one. I try to fill in the parameters for a handful of outcomes people care about and watch for the first outcome I can't express.

## 2. Which possibilities should control eliminate?

Starting with available information, authorized tools and finite time, what states could a system reach through a sequence of permitted actions? I call this its possibility space here. It borrows the control-theoretic ideas of state and reachability, without claiming a precisely computable state space for natural-language tasks.

For a price query, a suitable tool can expand the range of facts that can be obtained and verified. For changing an alert, a new tool can also expand the rules that it is possible to modify. The agent does not control the market; it regulates its own actions and evidence state. Permissions, budget and service availability constrain this space: a technical path is not an available choice if it is unauthorized or cannot finish in time. Conversely, with only a fixed threshold, the original user's goal is unreachable.

If the objective is “fewer messages,” turning every alert off is remarkably effective.

Cybernetics won't tell us that we chose the wrong objective. At the opening of [Chapter 12 of *An Introduction to Cybernetics*](https://ashby.info/Ashby-Introduction-to-Cybernetics.pdf#page=117), W. Ross Ashby makes a premise explicit. Someone outside the regulation problem first determines which variables matter and which outcomes are acceptable.

The person in the meeting wanted the alerts at 09:35 and 09:55. Write those times down and check off the matches for each plan. Plan A causes two unwanted interruptions and misses two alerts. Plan B scores zero on both counts. Comparing totals alone lets the extra alerts cancel the misses.

Now something interesting happens. Sometimes the price crosses the line and sometimes it doesn't. To keep errors at zero, the program has to keep switching between sending and staying quiet.

**What we want to hold steady is the match between the behavior and the promise. The behavior itself has to vary.**

In [Chapter 11](https://ashby.info/Ashby-Introduction-to-Cybernetics.pdf#page=108), Ashby's law of requisite variety relates the range of outcomes a regulator can suppress to its available responses under a given relationship between disturbances and actions. He begins with a table. Each row describes a circumstance. Each column represents an action the regulator can take. The cell where they meet gives the outcome.

Here's a small table for our alert. Suppose the current gain is 3.2% in every row.

| Previous gain | Send | Stay quiet |
| --- | --- | --- |
| 2.7% | As requested | Missed alert |
| 3.0% | Unwanted repeat | As requested |
| 5.3% | Unwanted repeat | As requested |

The last two rows can share a response. The first needs a different one. Three rows require at least two responses. Expand the table to ten thousand rows and two responses still suffice for a single send decision. The challenge is choosing the right one each time.

This is why a tool count tells you so little about an agent's ability to control an outcome. A parameterized tool can handle many circumstances. Ten tools that all adjust the same fixed threshold still can't handle the original request.

Consider three perspectives on the change.

| Perspective | Aim | Design choice |
| --- | --- | --- |
| User | Reduce departures from the promise | Make the phone buzz at the right times |
| Whole system | Retain enough responses for different needs | Let users change the threshold and the repeat rule separately |
| Model on this turn | Delegate decisions a fixed rule can make reliably | Interpret “alert me again if it dips and comes back,” then let code evaluate each sample |

One more action for the system can spare the model a long series of decisions.

## 3. We have all the data. Why can't we do it?

Change just one number in the morning replay. Make the 09:50 reading 3.0% instead of 2.7%.

At 09:55 we're still at 3.2%. Should the phone buzz?

Under Plan B, no. Exactly 3% is inside the alert range. The sampled gain stayed inside that range.

### Finding out too late

Imagine that a history store records every sample accurately. The notification program can either send or stay quiet. Unfortunately the two exchange data only after the close. During the day the program can see only the current reading and retains no state from the previous one.

Ask it to decide on the spot at 09:55. In both versions of the morning, all it sees is 3.2%. Sending produces an extra alert in one version. Staying quiet misses an alert in the other. Randomizing the decision can't guarantee success in both.

By the close the team may be able to explain every single mistake.

**Work backward from the outcome to the last moment you can still change it. Who knows what at that moment? What can they still do in time?**

### One bit will suffice. Where should it live?

With consecutive, ordered samples, a fixed threshold and an initial observation, remember one fact per monitor. Was the previous gain below the threshold? Use the old flag to decide whether to send, then update the flag with the current reading. Try reversing those two lines. The program compares each reading with itself and never detects a crossing.

The two mornings showed why a program with no memory can fail. Those two lines show why one bit of memory suffices. If the upstream sampler calculates whether this reading just entered the range, the downstream program can dispense with even that memory. The model need never see a single quote. We're counting only the history needed to detect a crossing. Task IDs, sample ordering and delivery deduplication are separate concerns.

That compression has a scope. If the user asks how far away the price was from the threshold, one bit won't answer the question. Keep a way to retrieve the original readings by time if the task requires it. [Keeping tool results outside the model context](/en/articles/tool-results-outside-model-context) looks at how to bring an original record back when the model needs it.

There's a further limit. Both the 09:50 and 09:55 readings might be above the line while the price dipped below and recovered in between. Nobody can detect that from the two samples alone. A promise to report every actual intraday crossing calls for a fresh look at the feed and sampling frequency. The word “every” can cost more than the entire prompt.

![Both paths start at 3.0% and end at 3.2%. One stays at or above 3%, while the other dips to 2.8% and crosses back up.](../../visuals/en/agent-tool-choice-and-control/sampling-gap.svg)

*Cover both paths and the notification program sees exactly the same two readings.* [Enlarge diagram](../../visuals/en/agent-tool-choice-and-control/sampling-gap.svg)

There’s one more way to miss the alert. Imagine that the feed records the crossing at 09:55 perfectly, but the phone needs a minute to receive a message. If the user needs the alert by 09:57, learning about the crossing at 09:56:30 is already too late. [Information theory](/en/articles/agent-information-theory) helps explain what the samples preserve. [Control theory](/en/articles/agent-control-theory) adds a question about time. When the signal arrives, can the system still act on it?

## 4. If I could add just one tool

Give the same assistant four chances to answer “send me fewer alerts.” Change only the tools at its disposal. When does it have a chance of doing what the user wants?

| Tools available | What the assistant can do | What it still has to distinguish |
| --- | --- | --- |
| Delete the task | Stop all alerts | The user wants to keep two crossings. Deletion would exceed the request. |
| Dozens of tools called “adjust alerts,” “edit notifications,” or “update monitor” | Some affect one stock, others the whole account, despite similar names | It has to identify the scope first. If all they change is a threshold, the two crossings remain out of reach. |
| Separate controls for notification frequency, price threshold, quiet hours and repeat behavior | Space alerts apart, raise the threshold, mute meetings or report only new crossings | Each can reduce interruptions. Which events does the user want to keep? |
| Access to trigger records, channel receipts and device feedback by task | Check whether notifications actually decreased and which ones disappeared | A receipt establishes what the channel acknowledged. Counting what appeared on the phone requires device records or user confirmation. |

Each extra choice gives the model another distinction to make. Does “change alert frequency” mean checking prices less often, or checking just as often and sending fewer messages? Hiding both behind one frequency control leaves the ambiguity intact. [What engineers can add to a capable model](/en/articles/what-engineers-add-to-capable-models) asks much the same question about `Q3`. If you need the documentation to tell a quarterly figure from a year-to-date one, where will the model learn the difference?

Try a harder case. Keep 3% and require at least 20 minutes between alerts. In our original replay, the first alert goes out at 09:35. At 09:55 exactly 20 minutes have elapsed. Even the times match the crossings rule.

Change just the 09:40 gain to 2.7%. Keep 09:45 at 5.3%. The crossing now warrants an alert at 09:45, but the interval rule blocks it. **The most useful replay for choosing a tool is often the stretch where two policies first disagree.**

If the service can only change the threshold, the first step is to support crossings. If it already supports these rules but the assistant keeps choosing the wrong one, I'd start with a read-only replay tool.

Run the candidate rules on the same price history. Return the times each would trigger. The assistant can now turn a difficult configuration question into a question about the morning the user just lived through.

> Were the two you wanted to get rid of the ones at 09:40 and 09:45? Raising the threshold to 5% would keep exactly those two.

“Right. Don't interrupt me twice in the middle. But if it dips and comes back, let me know.”

Now there's a basis for a change. Assuming the task is identified and the change authorized, the assistant can call:

```ts
setRepeatPolicy(taskId, "on_entry")
```

This operation changes only the repeat rule. The original 3% stays in place. The model doesn't even have to copy it. The service must still check ownership and permission to modify the task and return the rule in effect. If it merely acknowledges receipt, the assistant has to wait for a result or check the state before reporting success.

There's one more wrinkle. Before the next meeting, the user raises the threshold to 5%. Can we reuse the bit that said whether the previous gain was below 3%? Both 3.2% and 5.1% gave us a “no,” yet they fall on opposite sides of the new line. To compare across the change using the new threshold, retrieve the last reading. If the rule starts fresh after each edit, explain that the first reading establishes a baseline. **How much information we can discard depends on which future changes we promise to handle.**

Two functions make the choice easy to explain. An existing partial update operation can work just as well if it preserves omitted fields and validates combinations. Anthropic's [guide to writing tools for agents](https://www.anthropic.com/research/writing-tools-for-agents) discusses consolidating frequently chained operations inside a tool. When deciding what to combine, I look for a point where the user still has a choice to make. A preview before confirmation and a write afterward deserve to stay separate.

A replay needs historical data. A question adds a turn. When someone has already said “Keep 3% and tell me only when it crosses back up,” skip the conversation about options. If history is unavailable, hypothetical examples can explain the difference, provided the assistant doesn't present them as the messages the user received.

### How do we choose between search and a market-data API?

Return to the price query. Tools offer multiple possible paths, but the current information gap determines which next step is worth taking. These fictional situations illustrate a design decision, not routing behavior claimed for an existing product.

| What is known? | What is missing? | A more suitable next step |
| --- | --- | --- |
| Only the company name, possibly with multiple or ambiguous listings | Instrument identity and market | Resolve the identifier first, asking if needed rather than retrieving an exact price for the wrong listing |
| The instrument is known and the user wants its latest trade | A matching quote and timestamp | Prefer an authorized market-data source covering the market at the required freshness |
| The API only returns delayed quotes | Another source that can verify the requested time | Look for an authorized alternative; otherwise label the quote as old |
| Price and gain are confirmed, and the user asks why | Announcements and relevant events | Search for originals, distinguishing facts, plausible explanations and unknowns |

The choice is not about the strongest tool. It is about what can close the current gap, at what cost in time and money. Five search interfaces hitting the same outdated index do not make a fresh price available. A timestamped quote reduces uncertainty about time but cannot replace reading an announcement. Redundant tools and complementary tools have different value.

When conditions are clear, the program can take the deterministic query path directly. Leave a choice to the model only where a decision actually depends on new information. Once the price is verified and the user only asked for the price, there is no reason to search for news. Feedback signals when evidence is sufficient and it is time to stop, not just when to try a different action.

Back to the alert: if the request is ambiguous, read-only replay can distinguish between changing the threshold and repeated alerts. If the user already specified “keep 3% and alert on re-entry only,” replay need not be mandatory.

### The reply that should make the assistant put the edit tool down

Try another answer from the user.

> Your replay says one alert at 09:35. I got three on my phone in that very minute.

Leave both settings alone for now. The replay tells us how often the rule should have triggered. To find the source of three messages we need different evidence.

| Available records | Next step |
| --- | --- |
| Three distinct events for the same task and sample | Check for repeated evaluation and whether state updates took effect |
| One event but three delivery attempts | Examine receipts for each attempt and check for duplicate deliveries |
| One recorded delivery on the server but three messages on the phone | Keep the discrepancy open and compare channel and device records |

Even if the phone received fewer messages, the market might simply have been quieter. Replay the old and new rules on the same prices from after the change. Compare the expected trigger times, then check actual deliveries against the new rule. The first check isolates the change in policy. The second can expose expected alerts that never arrived.

The monitor checks the market every five minutes. Quotes will keep coming even if no message reaches a phone. To act on delivery outcomes, the system needs receipts or user feedback that can change its next move. Should it check for duplicates, resend, or pause for investigation? **Try asking which record would tell the program if we switched delivery off.**

Suppose the assistant records “already alerted on this stock today” at 09:35 and suppresses everything that follows. The phone stays quiet at 09:40 and 09:45. What happens at 09:55? The system needs to notice that the price fell back below the threshold at 09:50. Otherwise a once useful record suppresses the very alert the user still wants.

## 5. Where a decision lives determines how little the model can see

We faced a similar trade-off in [the design of the agent's entry point](/en/articles/022-agent-entry-from-intent-to-direct-research). In the design described there, the entry point chooses between a direct answer and a research run. It needn't plan every later research step.

In one case the user wanted to extract information from a blurry PDF. The research process could read page images. The entry point never saw the list of documents it was allowed to discover and chose a direct answer.

After the document list became available, a diagnostic run went into research and read the images. The request budget ran out before the transcription was complete.

That unfinished example is worth keeping. The entry point gained a little document metadata. The entire PDF could still wait until later. Routing needed to know there was something to inspect. Reading it fell to research. Delivering a result also depended on [the remaining budget and time to finish](/en/articles/agent-runtime-constraint-governance-v2).

Back in the alert example, the model might need a whole morning's replay to ask one good question while configuring the monitor. Once the rule takes effect, a day can pass without asking the model again.

The two changes go in opposite directions. **Give the decision maker enough information when judgment is needed. Let the model step out when a rule can take over.**

## 6. How can you tell if the right choice survived a simplification?

I'd begin with two almost identical tests. Change the 09:50 reading just enough to flip the correct decision at 09:55. Add a third case that changes 2.7% to 2.8%. This time the action should stay the same.

It's a good way to catch a lost distinction. There's a trap, though. When several actions are acceptable in each situation, every pair of situations might share a solution even though the group as a whole doesn't.

### Three delivery preferences, each pair compatible

Suppose all the delivery program sees is “send one alert.” It can't tell which of three preferences applies. It has to choose exactly one channel now. It can't send multiple copies, wait, ask a question or delegate routing to another component.

| Case | Channels the user accepts |
| --- | --- |
| A | In-app, email |
| B | Email, SMS |
| C | In-app, SMS |

A and B can share email. B and C can share SMS. A and C can share an in-app notification.

Put all three together and someone will object to any choice.

![A and B accept email, B and C accept SMS, and C and A accept in-app messages. No channel works for all three.](../../visuals/en/agent-tool-choice-and-control/shared-channels.svg)

*Pick any edge to deliver by one channel. The third person will be left out.* [Enlarge diagram](../../visuals/en/agent-tool-choice-and-control/shared-channels.svg)

Notice that we picked a new channel for each pair. Testing the same fixed policy on every case would catch the problem. The counterexample concerns an inference made at design time: “Every pair of requests has a common solution, so we can omit the preference.”

How much information do we need to pass down? With all three channels available, try sending just one bit. Does this user accept email? If yes, send email. That covers A and B. If no, only C remains, so send an in-app message. Three preferences, one bit, two actions. We never used SMS.

Can we drop SMS? Suppose the service promises to keep sending alerts during email outages. Now A requires an in-app message and B requires SMS. Both still answer yes to “accepts email.” Even a downstream program that knows about the outage can't tell A and B apart.

Here's the surprise. **One bit still suffices if we change the question.** Consider just normal service and an email outage. Ask, “Can we satisfy this user with an in-app message now?” If yes, use it. If no, the user must be B. Send email when available and SMS during an outage. This assumes the sender learns about the outage in time. Specify which failures the service promises to handle before removing fields or actions.

::: details A short proof for readers who want to know when cases can be combined

Assume a finite number of situations, one immediate decision with deterministic effects, and a requirement to get every case right. The argument below uses ideas from [decision making with imperfect information and sufficient statistics](https://ocw.mit.edu/courses/6-231-dynamic-programming-and-stochastic-control-fall-2015/16ea666d5fa5965bebb03ec932d9a640_MIT6_231F15_Lec7.pdf). It is a separate derivation for this simplified setting, distinct from Ashby's variety formula.

Let `s` describe the actual situation, including relevant history. Let `I(s)` be the information available to the decision maker at the last moment it can still affect the outcome. Let `A(s)` be the set of actions that are permitted, can be taken in time and satisfy the goal.

Group situations by the information available. Write the situations in a group as s₁, s₂, …, sₙ. A guaranteed correct one-step policy exists if and only if every group satisfies:

**A(s₁) ∩ A(s₂) ∩ … ∩ A(sₙ) ≠ ∅**

In words, there must be at least one acceptable action shared by the whole group.

**Why necessary?** The decision maker has the same information in each situation and must choose on that basis. Without a shared action, any choice fails in at least one case. Randomization can't guarantee success in every case either.

**Why sufficient?** Pick one action from each group's intersection and use the observed information to look it up. That constructs a correct policy. Whether a model can learn and reliably execute it is a separate test.

With multiple rounds, “look it up” may be a shared first move. You still have to check whether the result arrives soon enough to distinguish cases and whether the necessary actions remain available. If the task tolerates some errors, their probabilities, consequences and prevention costs also matter.
:::

### Run the two checks and see what gets through

I ran two exhaustive offline checks in Python.

**First, compare only alert counts.** Fix the 09:30 gain at 2.8%. For each of the next five readings, choose 2.8%, 3.1% or 5.1%, representing a gain below the line, between thresholds or above the higher threshold. That gives 243 paths. The higher threshold and crossing rules produced equal counts on 79 paths. On **47 of those paths**, the alert times differed.

**Second, check only pairs of preferences.** Three channels give seven nonempty sets of acceptable channels. Assign one set each to A, B and C, giving 343 ordered combinations. In 175 combinations every pair shared a channel. In 169 of those all three also shared one. The remaining **six** are exactly the permutations of the three rows above.

::: details Reproduce both checks with the Python 3 standard library

Gains are in tenths of a percentage point. The first check compares sample indices. In the second, X, Y and Z stand for in-app, email and SMS.

```python
from itertools import combinations, product

same_count = different_times = 0
for samples in product((28, 31, 51), repeat=5):
    path = (28,) + samples
    high = [i for i in range(1, 6) if path[i] >= 50]
    entry = [i for i in range(1, 6) if path[i-1] < 30 <= path[i]]
    if len(high) == len(entry):
        same_count += 1
        different_times += high != entry
print(3**5, same_count, different_times)  # 243 79 47

choices = [set(s) for k in (1, 2, 3) for s in combinations("XYZ", k)]
pairwise = shared = 0
for a, b, c in product(choices, repeat=3):
    if (a & b) and (b & c) and (a & c):
        pairwise += 1
        shared += bool(a & b & c)
print(len(choices)**3, pairwise, shared, pairwise - shared)  # 343 175 169 6
```
:::

Neither experiment used a language model or real prices. The 243 paths cover every sequence of five readings that these rules can distinguish by comparing gains to 3% and 5%. Add a rule based on the size of the increase since the last reading and 3.1% and 4.9% may need separate treatment. The enumeration tests the specified rules. It can't tell us how often people encounter these mistakes in production.

To evaluate the replay tool itself, I'd run the same model on the same tasks with the same permissions. Both versions could change thresholds and repeat rules. Only one would have access to replay. Script the user's underlying intent in advance to answer any follow-ups. Along with “send me fewer,” include explicit threshold changes and cases of duplicate delivery within a minute. Compare missed events, extra interruptions, unwanted edits and additional turns. If even straightforward requests now require a replay, narrow the conditions under which it's used.

### How can we test the value of a tool separately from the selection mechanism?

Suppose a new price-query version adds a market-data API, changes tool selection and adds timestamp verification at the same time. Better results cannot be attributed to any one of these changes. Following [NIST's introduction to experimental design](https://itl.nist.gov/div898/handbook/pri/section1/pri11.htm), we can treat tool availability and the selection-and-verification mechanism as two factors and construct four configurations.

| | Free choice | Gap-driven selection and verification |
| --- | --- | --- |
| Web search only | A | C |
| Search and market-data API | B | D |

Compare A with B for tool availability, and B with D for the mechanism; to distinguish selection itself from final verification, separate those factors further. Hold the model, tasks, permissions, quote time, tool responses and budget fixed. Include counterexamples with fresher search results than the API and cases where neither source has a current quote. Measure both incorrect quotes prevented and verifiable quotes actually delivered, as well as extra tool calls and latency. Rejecting every task would yield zero incorrect deliveries and is not a useful result. This is a proposed experiment, not measured model performance.

## 7. One last look at 09:55

The [agent architecture overview](/en/articles/agent-architecture-uncertainty-and-complexity) discusses [which choices the model needs](/en/principles#choice). Faced with a particular tool's parameter form, I'd write these four times beside it.

At 09:35, buzz. At 09:40 and 09:45, let me get on with the meeting.

At 09:55, I want my phone to buzz again.

If no combination of parameters can do that, put the prompt aside for a moment. Change the form.

---

[Agent architecture](/en/panorama) 12/24 · [← Intent and facts](/en/articles/runtime-model-protocol-boundary-agent-article-v2) · [Memory and order →](/en/articles/agent-memory-and-control-order)
