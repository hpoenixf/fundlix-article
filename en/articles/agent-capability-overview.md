---
title: How Does a Change of Plan Reach the Whole Agent?
description: A revised weekend roster arrives just as a team alert is about to go out. Follow a late worker result, a queued message and a restart to see which work survives the change and which action has to stop.
readingBrief:
  takeaways:
    - "Check the source version, audience and deadline separately. Keep the parts of the assignment that still apply."
    - "Reuse a result only if its dependencies hold. Check queued messages against the current instructions before releasing them."
    - "Recover the effects that already occurred. Check both what the requester received and whether anything went to the team."
  appliesTo:
    - "Long tasks where a source or recipient changes while workers are active and a notification is already queued."
  notFor:
    - "This is a design exercise. It makes no deployment claims and assumes no power to recall messages a channel has already accepted."
---

# How Does a Change of Plan Reach the Whole Agent?

At 4:40 on Friday afternoon, a shift coordinator sends an assistant a roster.

> Can you check the weekend night shifts? We need two people each night. Send any gaps to the team chat by five.

At 4:52, after a shift swap, the coordinator uploads a second file.

> Wait, use this one. Just show me for now. Don’t post in the group. I’ll call around to fill the gap.

“Got it,” the assistant replies. Saturday’s count is already in, another worker is checking Sunday and a job to post in the group is sitting in the notification queue.

**If you could do just one thing right now, would you recount Saturday or go find that queued message?**

This is a fictional example. To locate a fault, [trace the request](/en/articles/agent-six-by-six-engineering-panorama) and find where the message stalled. Here we’ll follow three questions across delegation, recovery and delivery. **Which roster is this? Who still has permission to see it? How do we verify that only the coordinator got the result?** Each question comes up more than once.

## 4:52 p.m. Find the message first

The original plan was to post as soon as both counts came in. Working through the new file faster won’t stop a background job from posting the old list. Find out how far the send has got.

While the job is still under our control, we can order acceptance of the change and permission to dispatch against the same task record. If the change wins, the old job can no longer obtain permission to post. But if a worker we cannot stop already has the go-ahead, we need to find out whether it sent the message. Without an acknowledgment, a fair reply is “I’ll show the new result only to you. I’m still checking what happened to the earlier team message.”

![When the change precedes permission to send, the old post is blocked. If the channel already has the message, look up the original receipt.](../../visuals/en/agent-capability-overview/send-order.svg)

*Both events can happen at 4:52. Minute stamps on chat messages cannot establish which operation won.* [Enlarge](../../visuals/en/agent-capability-overview/send-order.svg)

Two checks are easy to confuse. [Identity and authorization](/en/articles/011-model-understands-code-authorizes) establish that the coordinator can amend this assignment and the assistant can read the new file and show the result privately. The task may still have permission to use the group messaging tool even though the instructions no longer call for it. [Tools and actions](/en/articles/agent-tool-lifecycle-and-model-input) take us to a particular send. Which worker claimed it? Did it reach the channel? Which operation does the receipt belong to?

Follow the branch where the change arrived in time. The old message had yet to receive permission and the system blocked it. Eight minutes remain.

## 4:53 p.m. Does a new file invalidate everything?

Lay out both rosters. Assume each name represents someone confirmed for duty. Count by the date each shift starts in the same time zone and treat the nights as independent.

| Night | Original | Revision | Minimum of two |
| --- | --- | --- | --- |
| Saturday | Lin | Lin, Zhou | One short before, now covered |
| Sunday | Zhou, Chen | Chen | Covered before, now one short |

Append “use the new file” to the conversation and the summary may still say “Saturday is one short.” The model can even find Lin’s name in the new file to support that old conclusion. Preserve four details together. Use the revised roster, require two each night, show the coordinator alone and finish by five. [Context and memory](/en/articles/agent-context-governance-principles) can compress the discussion without turning a conclusion about the old roster into a lasting fact.

Follow the [data and evidence](/en/articles/fundlix-data-source-to-report-panorama) back from “Sunday is one short” to the Sunday row in the revision. Both files are called Weekend.xlsx. A filename cannot tell us which one the answer cites.

## 4:55 p.m. Another worker returns a perfectly good old answer

The worker checking Sunday says “Zhou and Chen. Two people. Covered.” It only saw the original roster. Ask it to check its arithmetic and it will reach the same conclusion.

Here is the extra work that comes with [multiple agents](/en/articles/agent-subagent-context-specialization). Send the worker the roster version and the night to check. Ask for both back with its result. The parent can compare those details with the current assignment and recount Sunday from the new row. Telling workers to stop can save resources. Even if a worker misses that instruction, its stale answer must stay out of the new list.

![Recount both nights from the revision. Keep the requirement of two per night and the five o’clock deadline.](../../visuals/en/agent-capability-overview/reuse.svg)

*If only Saturday changed, we could reuse Sunday’s count after verifying that the row is identical and the calculation has no cross-night dependencies.* [Enlarge](../../visuals/en/agent-capability-overview/reuse.svg)

Why mention cross-night dependencies? Suppose nobody may work two nights in a row. Even if Sunday’s row stays exactly as it was, adding Zhou to Saturday might invalidate Sunday’s schedule. We can reuse the headcount and still need to revisit the verdict that Sunday complies. **Reuse depends on the particular conclusion you want to carry forward.**

## 4:57 p.m. A restart leaves three minutes

Suppose the last progress snapshot dates from 4:50. It still says to post in the group. Separate records show the 4:52 amendment and the blocked notification. Restarting from the snapshot alone could put the canceled message right back in the queue.

[Interruption and recovery](/en/articles/agent-checkpoint-ownership-and-recovery) must account for what happened in those two minutes. Look up the later instruction against the original task, check the disposition of the queued message and see which calculations remain. If it is unclear whether the change was accepted, hold the old message while checking.

When resuming the calculation, check the grant attached to the original task. If only the parent has access to the new file, keep it away from a worker cleared for the old one alone. When restoring the page, check that the viewer can open the private workspace. The task is unchanged, but the phone may now be using a team account.

[Budgets and resources](/en/articles/agent-runtime-constraint-governance-v2) follow the original task too. Give the worker another twenty minutes after a restart and its timeout statistics may look wonderful. The coordinator should have been making calls long ago. We have the new sheet and two rows to count. What would another round of discussion among agents buy us now?

## 4:59 p.m. What should the coordinator see on the phone?

> The new roster has two people on Saturday. Only Chen is on Sunday, so you need one more person. I saved the result in your private workspace and stopped the original team post.

Three things must hold. The counts match the revision, the coordinator can open the result and the old post was actually stopped before dispatch. [Publication and delivery](/en/articles/agent-asynchronous-research-time-bound-delivery) require separate evidence for each. If only Saturday has been checked by five, say “Saturday is covered. Sunday is still pending.” Record that the complete list missed the deadline.

The coordinator taps “Sunday is one short,” checks the row in the revised roster and calls Xu. “Xu hasn’t agreed yet. Leave the slot open.” The assistant keeps the shortfall on record until the coordinator confirms a replacement and asks for an update. Spotting a vacancy, finding a candidate and getting a commitment are three separate events.

What records would help after a failure? Suppose the coordinator sees a Sunday gap while the group gets a Saturday alert. Trace that post to the sending operation, the list it used, the roster behind the list and the order of dispatch permission and the amendment. [Observability](/en/articles/025-agent-langfuse-from-trace-to-trustworthy-observability) should connect those records. “Task succeeded” cannot tell you whether the error was in counting or sending. There is little reason to copy everybody’s name into logs to reconstruct those links.

For an [evaluation](/en/articles/honest-agent-evaluation), use a test inbox for the group. Hold the files fixed and vary event order. Return the old answer early, then late. Add a restart after the change. Whenever the change precedes irrevocable dispatch, the coordinator should see the Sunday gap by five and the group inbox should remain empty through completion of the old job. Then let the channel accept the message first. Can the assistant accurately describe what has happened? Count unavoidable prior deliveries separately from posts the system could have prevented.

One more control is easy to miss. Replay the original roster with no change of plan. The group should hear about Saturday’s gap on time. That case catches a remarkably easy fix for unwanted posts. Someone turned off group messaging altogether.

---

[Agent architecture](/en/panorama) 21/24 · [← Two views of six](/en/articles/agent-six-by-six-engineering-panorama) · [Testing and evolution →](/en/articles/agent-evaluation-and-evolution)
