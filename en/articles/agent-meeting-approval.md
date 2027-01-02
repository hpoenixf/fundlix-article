---
title: "I Checked the First Row. Which Card Should the Agent Create?"
description: "After the chair confirms a selection, the list changes order. Then someone moves a deadline from Friday to Thursday. Try both changes and see when the chair needs to take another look."
readingBrief:
  takeaways:
    - "Keep the identity of the selected item and the assignee, task, date and project the chair saw at confirmation."
    - "A new sort order leaves the agreement intact. Show the chair any change to the terms."
    - "Open the new card, then check that the unselected item did not turn into a task."
  appliesTo:
    - "Teams designing batch approvals, task confirmations or spreadsheet updates where a click must have a precise scope."
  notFor:
    - "The meeting and board are fictional. The exercise cannot create cards in a real project."
---

<script setup>
import MeetingApproval from '../../.vitepress/theme/MeetingApproval.vue'
</script>

# I Checked the First Row. Which Card Should the Agent Create?

“I picked Lin. Why did Zhou get the assignment?”

Imagine you’ve built a meeting assistant. A colleague tries it for the first time and you watch a screen recording together. The chair checked only the first row. Lin’s name was still at the top when the chair clicked Confirm.

The phone sent “row 1 approved” to the server. By the time the server went to create the card, someone had sorted the names from Z to A. Zhou was now first.

## Try two changes separately

The chair can create cards in the Homepage Redesign project. Of the two items on screen, the chair checked Lin’s promise to deliver two versions of the homepage sketches by close of business Friday and clicked Confirm. Zhou’s offer to ask Legal stayed unchecked.

Now change the list. When would you bring the chair back in?

<MeetingApproval />

If the rows just trade places, we can still create Lin’s card. A stable ID lets us find the right item.

What if someone edits that very item and brings the deadline forward to Thursday? The ID is unchanged, but Lin just lost a day. **The ID tells us which item to look for. Approval also depends on what the chair saw.**

Here’s what I’d keep in the confirmation record, with a link back to Lin’s words.

> 4:56 p.m. The chair approved one card in Homepage Redesign. Lin will deliver two versions of the homepage sketches by close of business Friday. No other item was selected.

## Which choices does the model need?

[The model can interpret](/en/principles#judgment) “I’ll get you two versions by the end of the day Friday.” It can ask for clarification if the recording is unclear. When it comes time to write the card, the system already knows whom the chair picked. I’d [remove the option](/en/principles#choice) to choose an assignee again from the full attendee list.

Before writing, the system checks [the original approval](/en/principles#context), current permissions and proposed contents. If Friday has become Thursday, show that change to the chair. The chair can restore the original wording or talk to Lin and approve the earlier date. Leave the card on hold until the discrepancy is resolved.

## Give a tester two things to try

Reorder the rows and show the chair the resulting card. Then start from a fresh list, change the date and look for “Friday → Thursday” in the review screen. Both times, check whether Zhou picked up an extra assignment.

Walk through [principle four](/en/principles#effects). The assistant proposed two items. The chair approved one. The dispatch record shows that the assistant sent the request. Opening Lin’s card on the board shows the write took effect. To establish that the chair’s goal was met, check the project, due date, number of cards and the fact that Zhou’s item stayed untouched.

Did Lin deliver the sketches on Friday? We’ll have to wait until Friday to find out. The chair’s request for today is complete.

<MeetingPracticeNav />
