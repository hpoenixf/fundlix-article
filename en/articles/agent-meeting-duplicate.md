---
title: "One Card on the Board, Two on the Phone"
description: "The meeting chair approved one task. Compare the approval, the board’s receipt and the rows on the phone to find the first duplicate and decide which component needs a fix."
readingBrief:
  takeaways:
    - "Follow a single creation request to the phone and locate the first point where one task appears twice."
    - "Use the receipt to match a pending row to a saved card. Preserve separate tasks with the same title."
    - "When the board provider changes, the phone should be able to keep its display logic."
  appliesTo:
    - "Diagnosing duplicate cards and deciding whether to change the client or the board integration."
  notFor:
    - "This fictional meeting and its sample records establish no retry guarantees for real project boards."
---

# One Card on the Board, Two on the Phone

The meeting chair hands you a phone. Two rows say “Deliver two versions of the homepage sketches.” The chair asks, “Can I delete one?”

Hold off. Tap each row. Only the second opens a card on the project board.

Our fictional meeting ended at 4:50 p.m. on Tuesday. The assistant promised a list before five and would create cards only after the chair selected items and clicked Confirm. The list was ready early, at 4:56. The chair approved only Lin’s two versions of the homepage sketches, due by close of business on Friday. Zhou’s row stayed unchecked.

## Follow R7 through the records

The assistant assigned this creation request a reference, R7. Circle each occurrence of R7 in the sample records below. Do you have enough information to replace the pending row on the phone with a card you can open?

| Where we look | What we find |
| --- | --- |
| Outgoing request | R7, Homepage Redesign project, Lin’s sketches |
| Phone at submission | One pending row for R7 |
| Project board | One new card, #317 in Homepage Redesign |
| Receipt received by the phone | R7 created #317 in Homepage Redesign |
| Phone after updating the list | The pending row for R7 remains, with #317 appended below it |

The receipt connects the two ends. R7 identifies the pending row. The project and card number take us to the saved card. One task first became two rows when the phone appended the card to the list.

Deleting #317 from the board would remove the only task the chair actually created.

## Would changing boards require an update to the phone?

[Tracing the request through six stages](/en/articles/017-prompt-to-answer-six-layer-panorama-v3) locates the first duplicate. Looking at [six product responsibilities](/en/articles/agent-from-four-to-six-layers) tells us who can fix it.

The integration understands the board’s receipt and tells the phone which project and card number R7 produced. The phone knows which row it reserved for R7 and replaces it with the saved card. Each [decision stays with the component that understands it](/en/principles#ownership). Switch providers and the phone can still [evolve independently](/en/principles#evolution) as long as the integration supplies that mapping.

Try two counterexamples. If the list reaching the phone already contains two saved cards in the same project, #317 and #318, follow the creation records upstream. Combining those rows on screen would hide a real card.

Finally, in a test environment, put a card with the same title in a different project. Each project numbers its own cards, and both happen to have a #317. Deliver the Homepage Redesign receipt to the phone again.

This time the screen should show two rows. **Match on both project ID and card number to update only #317 in Homepage Redesign.** The chair taps each row, sees it open a different project and puts the phone away.

<MeetingPracticeNav />
