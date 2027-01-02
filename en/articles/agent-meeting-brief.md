---
title: "What Should a Meeting Agent Deliver in Ten Minutes?"
description: "A meeting ends at 4:50. Two remarks and a blank project board give a product team enough to write a review checklist for five o’clock."
readingBrief:
  takeaways:
    - "Keep a proposed date inside the question when the person doing the work has yet to agree to it."
    - "The list has to reach the chair before five. The chair decides when to confirm the selection."
    - "Check the board twice, once after ticking a box and once after confirming. Count the new cards at each step."
  appliesTo:
    - "Product managers, engineers and testers deciding what the first version of a meeting assistant should deliver."
  notFor:
    - "The two tasks are fictional. What fits into ten minutes depends on the material and tools already available."
---

# What Should a Meeting Agent Deliver in Ten Minutes?

It’s 4:50 on Tuesday afternoon. Imagine we’re building a meeting assistant. As the meeting breaks up, the chair leaves us with one request.

> List what we agreed on and show me before five. Once I’ve checked the items and clicked Confirm, create cards for the selected ones on the project board.

The chair has permission to create cards. At 4:58, imagine two new cards appear on the board. One goes to Lin, the other to Legal. The chair opens the app and hasn’t even seen a checkbox yet.

Eight minutes for a ten-minute job. How many cards did the chair approve?

## Who agreed to do what?

Near the end of the meeting, Lin said, “I’ll deliver two versions of the homepage sketches by close of business on Friday.”

Zhou followed up. “I’ll ask Legal whether they can finish reviewing the copy by Thursday.”

There’s a team, a date and a verb in that second line. Fill in three boxes and you could easily get “Legal, Thursday, finish reviewing the copy.” Suppose Legal replies, “Next week at the earliest.” Who missed a deadline?

Nobody. Zhou agreed to ask. We don’t even know when Zhou plans to ask. **Keep Thursday, but move it into the question.** I’d take this little table to the design review and ask everyone to try being the chair.

<div class="meeting-checklist">

| Select | Owner | Task | Due |
| --- | --- | --- | --- |
| □ | Lin | Deliver two versions of the homepage sketches | Friday, close of business |
| □ | Zhou | Ask Legal whether they can finish reviewing the copy by Thursday | No date agreed |

</div>

## What has to be ready before five?

Suppose we already have a transcript. Ten minutes gives us time to find those two lines, check the wording and get the list onto the chair’s phone. Listening to the entire forty-minute recording at double speed would still take twenty minutes. We have no idea how long Legal might take to answer.

I’d ask a tester to open the list as the chair before five. Can they see both rows, check the original words and tick the boxes? **If the chair never gets around to clicking Confirm, the board should have no new cards from this meeting.** Submitting automatically at five would skip the very step the chair asked for.

## Tick Lin’s box and pause

The model can interpret “I’ll ask.” [The system has to check the record](/en/principles#judgment) to see whether the chair clicked Confirm. Look at the board. Still zero. Click Confirm. Now there should be one new card for Lin. Open it and check for “two versions” and “close of business Friday.” Zhou’s item stays on the list. Legal gets no assignment.

Now suppose the project board starts requiring a due date on every new card. Someone suggests filling in Thursday whenever the field is empty. Read Zhou’s words again. Whose promise would we be making?

I’d let the board enforce that rule and tell us when a date is missing. If the chair picks Zhou’s item, ask them to set a date before confirming it. Create Lin’s card first only if the chair approved it separately and the board allows separate submissions. If the board drops the rule later, the assistant reading the transcript won’t need to change.

That gives us [three questions for the review](/en/articles/agent-architecture-uncertainty-and-complexity). Who agreed to what? What fits into ten minutes? When a rule changes, who has to change with it?

Both cards in the opening scene bypassed confirmation. The assistant should show the chair those cards and any notifications already sent. The chair decides what to do. The assistant has no authority to delete the cards on its own. Anyone already notified needs a separate correction. Removing a card can’t take back a message someone has read.

I’d write this on the review sheet. **“Ready to select before five. Once confirmed, create only the cards the chair picked.”**

<MeetingPracticeNav />
