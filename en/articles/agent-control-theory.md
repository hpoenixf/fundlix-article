---
title: "Control Theory for Agents: Is There Still Time to Act?"
description: "Registration opens at nine and twelve badges are missing. Following a batch from the print queue to the front desk reveals how a minute of delay changes the available options and why frequent checks can produce duplicate orders."
readingBrief:
  takeaways:
    - "Measure success where the promise is fulfilled. An empty queue, a finished print job and the right badges at the desk tell you different things."
    - "Work backward from the deadline, allowing for execution and delivery, to find out when feedback must arrive."
    - "Before correcting a shortfall, account for actions whose effects have yet to appear in the measurement."
    - "For each disruption worth covering, check what the agent can distinguish in time and what it still has permission to do."
  appliesTo:
    - "Designing assistants that adjust plans in response to results, or investigating duplicate actions, late feedback and missed deadlines."
  notFor:
    - "The fixed speeds make the arithmetic easy. They provide no timing guarantee for real equipment or proof of stability."
---

# Control Theory for Agents: Is There Still Time to Act?

At 8:54 the assistant coordinating a conference gets a message.

> We have 88 badges at the registration desk. Doors open at nine. We’re expecting 100 people.

The printer can produce three badges a minute. It takes two minutes to walk from the print room to the desk. Twelve badges will take four minutes. Hit Print now and they’ll make it just in time.

Would you press the button?

One detail might change your mind. Where are those twelve badges?

A colleague may be walking down the hall with them. Another run would leave an extra set of names and affiliations lying around. Or a paper jam may have ruined the whole batch. Wait for your colleague to arrive empty-handed and you’ll miss the deadline.

In this hypothetical exercise the assistant can get the arithmetic right and still have no idea which button to press. Even a live camera in the print room might do little good. What if the picture comes through at 8:55?

## 1. Where should we count to a hundred?

Agree on the requirements with the organizer. At nine sharp, the desk needs one correct badge for each person on the final roster. Spoiled copies must be collected. No sending the roster to an outside shop. There’s one working printer on site.

Try an easier target for the assistant to monitor. Empty the print queue by nine. Cancel every job after a jam and the queue is empty. How about counting a hundred sheets at the output tray? Printing the same name a hundred times would do it.

Both measurements are useful. The queue tells you how much work is waiting. The output count tells you whether the machine is running. To find out who’s missing, match the usable badges received at the desk against the final roster by registration ID. Two people can have the same name. Two stacks of 88 can be missing entirely different people.

![Compare the roster with badges received to identify missing names. Printing and delivery change the count at the desk, which informs the next decision.](../../visuals/en/agent-control-theory/loop.svg)

*The print room informs the decision. The desk is where we verify the result.* [Enlarge](../../visuals/en/agent-control-theory/loop.svg)

This is a feedback loop. The assistant compares the situation with the target and adjusts its actions. The printer and the courier turn those actions into changes at the desk. The next count informs another decision. A jam, a last-minute name change or a wrong turn in the hallway can upset the prediction.

A research assistant faces a similar problem when a reader wants a revised report they can open and check against the sources. Generation finished, the write succeeded, the link opens. Each signal helps narrow down a fault. To check whether the correction reached the reader, look at [which revision opens](/en/articles/019-agent-answer-publication).

## 2. What does one more look cost?

Narrow the problem for a moment. We know which twelve badges are missing. There’s no other batch to draw on. The printer is idle and the courier carries the whole batch in one trip. Assume fixed speeds and ignore the time to submit and check the job.

Allow two minutes for the walk and the last badge must be ready by 8:58. Subtract four more minutes and printing must start by 8:54. **The user’s deadline is nine. The assistant’s deadline for this decision is 8:54.**

![Start printing twelve badges at 8:54 and they arrive at nine. Start one minute later and they arrive at 9:01.](../../visuals/en/agent-control-theory/window.svg)

*Both jobs finish printing before nine. Only one makes it to registration on time.* [Enlarge](../../visuals/en/agent-control-theory/window.svg)

At 8:53 we can spend thirty seconds checking on the jam. At 8:54 we can’t. A model that only sees “six minutes to go” may spend some of the delivery budget on another lookup.

Whether a goal is **reachable** depends on the starting state, the allowed actions and the time available. Try the arithmetic with jobs that start on the minute. At 8:53, 8:54 and 8:55 we can still deliver at most 15, 12 and 9 badges respectively. Change the shortfall to nine and a lookup that returns at 8:55 becomes useful again.

Making it once and having a guarantee are different claims. If the walk can take three minutes, planning for that slower trip moves the latest start to 8:53. If the printer could break down completely and there’s no spare, no start time guarantees delivery. Agree to report failures promptly and ask the organizer whether handwritten badges are acceptable. Reporting the problem leaves the original delivery goal open.

Time rules out some options and leaves others open. Suppose a quick call and a batch lookup both fit. The call interrupts a colleague, while the lookup may miss an unrecorded jam. [Decision theory](/en/articles/agent-decision-theory) helps weigh the cost of that interruption against the consequences of a missed or duplicate order.

## 3. Why do more frequent checks produce more copies?

Connect the assistant to a scanner at the desk. It checks once a minute. At 8:54 it orders twelve badges. At 8:55 the desk still reports 88.

The reading is fresh and accurate. Under a rule that orders whatever the desk lacks, another twelve enter the queue immediately. A minute later a third order follows. The printer can follow every instruction perfectly and still waste more and more paper.

Change one thing. Before ordering, compare the missing registration IDs with jobs in the queue, finished badges and batches on the way. At 8:55 three badges are ready and nine are queued. All twelve names are accounted for. Track that job. If one badge is confirmed spoiled, put that name back on the list to print and recalculate the time.

We now keep two records for different purposes. The desk is still short twelve badges. The assistant has no new names to order just yet. Count badges in transit as received and the system will declare victory early.

Real devices can lose acknowledgments. Knowing that a request went out leaves open whether the printer accepted it. Looking up the original job ID or calling the print room can help more than submitting another job. If time runs out, tell the organizer which batch is unconfirmed and what’s at stake in printing again or holding off.

The organizer can delegate in advance. “Reprint confirmed spoilage on site from the original roster. Ask me about discrepancies. Wait for my approval before switching to handwritten badges.” Confirmed spoilage at 8:54 now allows immediate action. If a last-minute name change is in doubt, hand the organizer the registration ID and batch record, pause printing for that person and keep the other jobs moving.

## 4. Can we tell what happened? Can we do anything about it?

Return to the opening question. Consider two possible scenes. Extra sets are forbidden and the printer has recovered from any jam.

| At 8:54 | What the desk reports | Appropriate action |
| --- | --- | --- |
| A colleague left with twelve good badges and will arrive in two minutes | 88 received | Wait for the batch and check it in |
| A colleague confirmed that all twelve were ruined | 88 received | Reprint those twelve immediately |

Each scene has a solution. An assistant that hears only the count at the desk can’t guarantee the right choice. A timely signal about the fate of the batch separates the two scenes. A scan when the courier leaves and an exception record for spoiled batches will do, provided they’re reliable and timely. We can skip the camera.

Now imagine you can see every badge in real time but have read-only access and nobody to place an order for you. Confirming the loss won’t produce a single badge. Even if you add a tool for an outside print shop, sharing the roster remains off limits. **Equipment, permission and time all constrain what you can do.**

Here’s where [information](/en/articles/agent-information-theory) meets control. Identify situations that call for different actions, then ask whether the signals distinguish them in time. When one authorized action works in several situations, you might save the cost of a sensor. If either entrance gets the courier there on time, the assistant can leave the route alone.

## 5. How to find out what’s missing

Take a task that finished on time. Keep the user’s requirements and change one condition.

Delay the spoilage notice by a minute. If the assistant still promises delivery by nine, check whether it budgeted for the walk. Next, report “88 received” three times for the same batch. Does it track the original order or keep printing? Finally, change one affiliation to the wrong company while keeping the count at a hundred. Who will notice?

The tests probe timing, outstanding work and the evidence used to accept a result. The fixes belong in different places. The print room might need to report exceptions directly. The next turn might just need to see outstanding jobs. The desk might need a roster to check each name. For decisions about adding tools, see [tool choice and control](/en/articles/agent-tool-choice-and-control). When actions change the evidence available on the next turn, see [memory and action order](/en/articles/agent-memory-and-control-order).

Add a deliberately unacceptable case. An outside shop delivers a hundred perfect badges on time, but the roster left the venue without permission. The task still fails.

Detecting spoilage, reprinting and checking receipts form the inner feedback loop for this event. The outer loop spans versions. Suppose late batches across several events all waited for a count at the desk. Could the print room have reported the jam sooner? Replay the same jams and walking times under the original policy and one with direct alerts from the print room. Check both late deliveries and duplicate orders before adopting the change.

## What the original work covers

In [On Governors](https://doi.org/10.1098/rspl.1867.0055) (1868), James Clerk Maxwell studied the conditions under which disturbances in machine speed die away or produce growing oscillations. Ordering duplicates while earlier jobs are outstanding gives us a discrete example of delayed feedback. It shows how a correction can introduce error. It offers no proof of stability for an agent.

In [chapters 11 and 12 of An Introduction to Cybernetics](https://ashby.info/Ashby-Introduction-to-Cybernetics.pdf#page=108), W. Ross Ashby relates disturbances, regulatory actions and acceptable outcomes. For a formal treatment of which states can be reached and what internal state can be inferred from outputs, see the chapters on reachability and observability in Åström and Murray’s [Feedback Systems](https://www.cds.caltech.edu/~murray/books/AM08/pdf/fbs-public_24Jul2020.pdf). Our exercise asks only which distinctions the task requires. Reconstructing the entire print room from the desk would be a much stronger demand.

---

[Agent architecture](/en/panorama) 08/24 · [← Decision theory](/en/articles/agent-decision-theory) · [Software design →](/en/articles/agent-software-design)
