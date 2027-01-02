---
title: "Does Software Engineering Still Matter in the Age of Vibe Coding?"
description: "A running club prints bibs from a sorted list. One late entry later, two people cross the finish line wearing 003. How could every test pass?"
readingBrief:
  takeaways:
    - "Use a prototype to discover what people need and notice when they start relying on its output."
    - "Distinguish display order, registration identity and assigned bibs. Test changes against records from an earlier version."
    - "Choose how much engineering to invest based on who relies on the result, what can be undone and the cost of a mistake."
  appliesTo:
    - "People using AI to make prototypes, internal tools or software that other people will rely on."
  notFor:
    - "The running club is a hypothetical example. The exercise tests numbering rules and leaves out the rest of a race management system."
---

<script setup>
import RaceBibs from "../../.vitepress/theme/RaceBibs.vue"
</script>

# Does Software Engineering Still Matter in the Age of Vibe Coding?

Imagine you built a registration tool for a running club. The volunteers handed out race bibs on Saturday evening. Early on Sunday, someone asks if a friend can still join.

You open your laptop and ask AI to add late registration. It does, along with three tests. You try adding a runner, searching the list and exporting it. Everything works.

At nine, a timekeeper sends you a photo. Two runners have crossed the line a few seconds apart. Both are wearing 003.

Where would you start looking?

I'd ask for the file that went to the printer last night. Chances are there's only one 003 in the database today.

## For a one-off job, I'd let AI write it too

I'm using vibe coding in the sense [Andrej Karpathy originally described](https://x.com/karpathy/status/1886192184808149383). Tell AI what you want, run the program, look at the result and feed the problems back to it. Sometimes you have something useful before you've read much of the code.

There's a practical advantage here. **People often have a much easier time explaining what they need once they can try something.**

The club initially wanted to turn a jumble of sign-ups in a group chat into a printable list.

Take ten made-up names. Ask AI for a local web page where you can drop in a spreadsheet, sort surnames by their spelling in pinyin and add row numbers. Show it to the volunteers and you discover that everyone gives their chat nickname at check-in. Looking people up by legal name takes forever. Add a nickname column and try again.

I'd happily throw away the entire page at this point. The original data is safe, we can check each row and nobody is about to race with the result. A dedicated bib allocation service would solve a problem we don't have yet.

Then a volunteer makes a perfectly reasonable suggestion.

> We've already got numbers down the left. Why don't we print those on the bibs?

That sentence asks for zero lines of code. It changes what the software has to guarantee.

## Two perfectly good lists can disagree

Suppose there are only three runners. An Ran signs up on Sunday and sorts ahead of everyone else.

| Runner | Bib issued Saturday | Row on Sunday's export | Correct Sunday bib |
| --- | --- | --- | --- |
| An Ran | Not registered | 001 | 004 |
| Chen Chen | 001 | 002 | 001 |
| Li Xiang | 002 | 003 | 002 |
| Wang Ning | 003 | 004 | 003 |

If An Ran gets a bib from the new list, he and Chen Chen will both have 001. Let's look at the two runners in the photo. Wang Ning is wearing the 003 he picked up last night. Li Xiang picked up his bib too, but he left it at home. A volunteer prints him a replacement from the new list. He now has 003 as well.

<RaceBibs english />

Here are the three tests AI wrote.

- Adding An Ran brings the total from three to four.
- The export sorts names by pinyin.
- Each number appears once.

All three pass. A second engineer could review the sorting implementation carefully and reach the same conclusion.

The missing requirement spans two moments in time. **Once a runner has been issued a bib for this race, another runner signing up must leave that assignment intact.**

Give the model only today's list and it cannot see this counterexample. Give it last night's issue record as well and ask whose reprint would be wrong. Now it can point straight to Li Xiang.

Making the sort faster wouldn't help.

## One column had three jobs

“Keep the old numbers when inserting a row” fixes the immediate problem. Two more questions show where to take the design.

If two runners are called Li Xiang, whose nickname are we editing? If someone drops out but still has the bib, can we issue the same number to another runner tomorrow?

For this race, let's agree to retire withdrawn numbers until the event is over. Three concepts now come apart.

| Concept | What does it tell us? | When can it change? |
| --- | --- | --- |
| Display order | Which row is the volunteer looking at? | Whenever someone searches, filters or sorts |
| Registration ID | Which entry are we editing? | Stays the same through name and nickname changes |
| Bib number | Who gets the time recorded for 003? | Fixed once issued for this race, including reprints |

If the race is tomorrow and there's one laptop with one volunteer issuing bibs, I'd protect last night's issue record and enter bib numbers explicitly for late arrivals. The volunteers can still sort by name. Only the bib column goes to the printer. If we run out of numbers, the organizer decides whether registration can stay open.

A spreadsheet could be plenty.

Now open a second check-in desk. Both computers see a highest number of 003. Both want to issue 004. Putting “find the maximum and add one” into a shared function still lets them collide.

In a relational database, you could enforce uniqueness for each race and bib pair and for each race and registration pair. Allocate and save the number in a single transaction. After a conflict, check whether this registration already has a bib before trying a different number. If a print request times out, reuse the existing assignment.

Why wait this long to discuss databases? We can finally say **which two events could coincide and who must never be allocated a second number**.

## Give AI yesterday's list

Try this in Python 3. Letters stand for registration IDs and double as sort keys for this exercise. The late entry deliberately sorts first.

```python
def number(ids):
    return {person: i for i, person in enumerate(sorted(ids), 1)}


issued = {"C": 1, "L": 2, "W": 3}
today = number(["C", "L", "W", "A"])
assert len(today) == len(set(today.values()))
changes = {p: (n, today[p]) for p, n in issued.items() if today[p] != n}
print("Changed assignments", changes)

def issue(ledger, person):
    if person not in ledger:
        ledger[person] = max(ledger.values(), default=0) + 1
    return ledger[person]


ledger = issued.copy()
assert issue(ledger, "A") == 4
assert issue(ledger, "L") == 2      # reprint
assert all(ledger[p] == n for p, n in issued.items())
assert len(ledger) == len(set(ledger.values()))
```

Three people change numbers. The first assertion passes. It only checks that today's list contains no duplicates.

The second approach keeps a separate record of issued bibs. Record withdrawals separately and keep the assignments. This in-memory example assumes a single writer and an unlimited supply of numbers. The next time you start the program, it needs access to the same issue record.

Here's the next request I'd give AI.

> Keep sorting by pinyin. I'll give you an issue record and the latest registration list. First write a test that fails on the current implementation. Late entries, name changes and reprints must preserve issued numbers. Assume one person at the desk. Before you start, tell me where you'll read the numbers that have already been handed out.

That last sentence matters most. If the system never saved the assignments, we need to establish which list the volunteers actually used. No amount of new code can deduce that history from the current list alone.

## The old mistake survives the fix

Back to the finish photo. Now that you've fixed the program and printed a correct list, can you automatically separate the two times recorded for 003?

If all the timekeeper wrote down was a bib number and a time, those two columns won't tell you which runner earned which time.

Preserve the raw timing records. Hold back the affected results. Cross-check the issue record, reprints and finish photos. Correct what you can verify and ask the runners and officials to review the rest. Today's corrected list has no special authority over yesterday's events.

Rolling back to Saturday's release won't take the extra 003 off Li Xiang's shirt.

A successful demo makes this part of engineering easy to miss. Once people act on a program's output, the next version inherits the consequences of those actions along with the code.

## What if the model gets ten times better?

It might spot the risk of printing row numbers on bibs immediately. It might read the historical records, propose three alternatives, write the migration and rehearse recovery. I'd welcome that. Reliable tools may take over work that demands line-by-line human review today.

One question still calls for an answer from the club.

If taking late entries means a volunteer has to stay behind to check the list and the race starts ten minutes late, do we keep registration open?

The club could set an eight o'clock cutoff, add a volunteer or let the friend join for an untimed run. Depending on that choice, we might never need the feature we've just designed.

That's why I think software engineering still matters in the age of vibe coding. It gives us room to experiment when mistakes are cheap and helps us notice when someone else will start paying for them.

Next time you ask AI for a change, try one more question.

**Who will still be holding something the previous version gave them?**

Sometimes the answer is “Just me. I can throw it away and start over.” Go right ahead.

Sometimes it's a few hundred people at the starting line. Find last night's list first.

---

Further reading

- [The Expensive Part of AI Coding Is Deciding What Deserves Verification](/en/articles/ai-coding-judgment-and-verification)
- [Why do systems get harder to change as code gets cheaper?](/en/articles/code-cheaper-systems-harder-to-evolve)
