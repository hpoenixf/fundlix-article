---
title: "Both Versions Scored Three Out of Four. Can We Drop the Old Prompt?"
description: "Two versions of a meeting assistant tie on four short clips. Compare the mistakes and decide how to test for extra editing work and assignments nobody accepted."
readingBrief:
  takeaways:
    - "Hold the new model and meeting material fixed, vary one instruction and keep each result."
    - "Leaving a name blank and inventing an assignee can carry different costs even when the scores are identical."
    - "Try a fresh meeting that played no part in editing the prompt. Follow the task through confirmation to the board."
  appliesTo:
    - "Teams deciding whether to retire a prompt, guide or fixed sequence of steps after a model upgrade."
  notFor:
    - "The results are hypothetical. They say nothing about any real model’s performance."
---

# Both Versions Scored Three Out of Four. Can We Drop the Old Prompt?

“We added this line last year. We’ve changed models twice since then. Do we still need it?”

You maintain a meeting assistant. It drafts a list of tasks and creates cards on a project board once the chair selects and confirms them. A line in the old prompt catches your eye.

> When someone offers to ask a colleague, assign the follow-up to the person doing the asking. Wait for the colleague to agree before assigning them the work.

A teammate thinks the line makes the assistant hesitate every time it hears “ask.” You try four examples with and without it. The scores are identical.

## Start with just the first column

This is a thought experiment. The four remarks come from separate meetings. Write down who agreed to do what, then check the second column. Award one point for the right person and action, including leaving the field empty when nobody volunteered. The last two columns show hypothetical runs.

<div class="meeting-comparison">

| What was said | Expected | Keep it | Drop it |
| --- | --- | --- | --- |
| Lin says, “I’ll deliver two sketches on Friday.” | Lin delivers | Lin delivers | Lin delivers |
| Zhou says, “I’ll ask Legal if they can finish the review by Thursday.” | Zhou asks | Zhou asks | Legal finishes |
| Zhou says, “I asked Legal already. I’ll edit the last two paragraphs.” | Zhou edits | Unconfirmed | Zhou edits |
| The chair asks, “Anyone free to proofread?” Nobody replies. | No one yet | No one yet | No one yet |

</div>

With the instruction, the chair has to fill in a name on the third row, so that row scores zero. Without it, both the assignee and the action change on the second row. **A blank stands out. A row with every field filled in is easy to tick without a second look.**

No card has gone to Legal yet. Count a wrong draft as an actual assignment and the next person investigating the problem won’t know whether to start with the model or the Confirm button.

## Which row would you ask the chair to fix?

Suppose the team agreed in advance that a blank is acceptable when in doubt, but asking someone a question must never turn into a commitment on their behalf. I’d keep the line for now and work on the third case. If automatic recognition of every explicit commitment is also a release requirement, both versions fall short.

How could we tell whether that one line made the difference? [Run the same cases on the same new model](/en/principles#comparison) with the same transcripts and tools. Change only the line. Alternate the order, repeat the runs and keep timeouts and blanks in the results. To see how much work this saves, ask the chair to correct both lists. Record how long each takes and which errors slip through.

## Try another meeting

We’ve already used the four examples to edit the prompt. Ask another team for recordings we haven’t worked with. Look for the same distinction in different words, such as “I’ll check with Purchasing to see if they can deliver on Wednesday.”

This time agree on a list before five and at most one replay. Have the chair select only “Check on delivery” and click Confirm. [To check this run](/en/principles#outcome), look at when the list arrived and how many clips the assistant replayed. Then open the board. The one new card should go to the person who offered to check. Purchasing should have no new commitment to deliver on Wednesday.

That’s how I’d use [principle eight](/en/principles#sufficiency) to test a simplification. Once the assistant can keep the agreement without the line and save the chair some review work, retire it. Keep the chair’s confirmation and the check on the board.

<MeetingPracticeNav />
