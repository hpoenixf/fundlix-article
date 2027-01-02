---
title: "Does Software Engineering Still Matter in the Age of Vibe Coding?"
description: "A running club prints bibs from a sorted list. One late entry later, two people cross the finish line wearing 003. How could every test pass?"
readingBrief:
  takeaways:
    - "Two clubs can have identical rosters and need different rules depending on whether anyone took a bib home."
    - "Keep the printed number fixed and change the record you check it against to see how a bad reprint can pass."
    - "Before retiring a test, find out what it protected and how you will check that now."
  appliesTo:
    - "People using AI to make prototypes, internal tools or software that other people will rely on."
  notFor:
    - "The club and the AI edits are hypothetical. The Python exercise covers numbering and verification only."
---

<script setup>
import BibCheck from "../../.vitepress/theme/BibCheck.vue"
import RaceBibs from "../../.vitepress/theme/RaceBibs.vue"
</script>

# Does Software Engineering Still Matter in the Age of Vibe Coding?

Imagine you built a registration tool for a running club. The volunteers handed out race bibs on Saturday evening. Early on Sunday, someone asks if a friend can still join.

You open your laptop and ask AI to add late registration. It does, along with three tests. You try adding a runner, searching the list and exporting it. Everything works.

At nine, a timekeeper sends you a photo. Two runners have crossed the line a few seconds apart. Both are wearing 003.

Where would you start looking?

I'd ask for the file that went to the printer last night. Chances are there's only one 003 in the database today.

But suppose AI can fix this bug too, add the missing tests and hand you the finished version. What's left for a software engineer to do?

I'd like you to review one change. AI merged two similar pieces of code and every test passes. Would you approve it?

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

Using the new list would give both An Ran and Chen Chen 001. Let's look at the two runners in the photo. Wang Ning is wearing the 003 he picked up last night. Li Xiang picked up his bib too, but he left it at home. A volunteer prints him a replacement from the new list. He now has 003 as well.

<RaceBibs english />

Here are the three tests AI wrote.

- Adding An Ran brings the total from three to four.
- The export sorts names by pinyin.
- Each number appears once.

All three pass. A second engineer could review the sorting implementation carefully and reach the same conclusion.

The missing requirement spans two moments in time. **Once a runner has been issued a bib for this race, another runner signing up must leave that assignment intact.**

You might reasonably ask what any of this has to do with AI. I could have made the same mistake writing the code by hand ten years ago.

I agree. So let's give AI more of the job. We'll ask it to write both the reprint feature and the test that tells us whether it works.

## Why look up Li Xiang's number twice?

When a volunteer clicks Reprint, the program needs to know which number to print for Li Xiang. The test needs to know which number to expect.

Suppose the first draft has two ways to look it up. The printer uses today's roster. The test reads Saturday's handout log. As soon as An Ran registers, the test fails.

> Expected 002 for Li Xiang. Printed 003.

You paste the failure back into the chat and ask AI to fix it and tidy up any duplicate code. It spots two places that look up a bib number. It extracts one shared function that reads the latest roster.

The test passes. Li Xiang's replacement bib still says 003.

Leave that bib alone. Switch just the record you check it against.

<BibCheck english />

A few minutes ago the failure message told us exactly which number to reprint and for whom. We've just removed the one check that could catch the error.

**The printer needs to decide what to print. The test needs a way to establish what Li Xiang picked up last night.** Read the two functions on a good day and they look like two ways of finding the same number. The day something breaks, you want them to be capable of disagreeing.

I'd happily share a lookup function between the reprint button and the timekeeper's export. Both should read the same record of assignments. But if I'm testing whether that function finds the right runner, I need an independent source for the expected answer. Even a sheet signed by the volunteer will tell me more than a second call to the function under test.

Should we forbid AI from changing the tests, then? Here's another test from the prototype.

> Sort the names by pinyin. The first row of the printed list should start with 001.

A perfectly sensible check on the row numbers. Today An Ran comes first and the bib should read 004. If that test still dictates what goes on the fabric, I'd change it. The volunteers still want numbered rows on screen, so I'd keep the check on the roster page.

So here's my answer to the review question. I'd send back the change that merged the two lookups and ask AI to revise the test that expects 001 on the first row.

What if I want to stick with vibe coding and spend more time trying things than reading code? I'd keep that bad 003. Whenever AI changes the checker, I'd give it the record showing that Li Xiang picked up 002. Then I'd try two reprints, 003 and 002. One should fail and the other should pass. If the verdicts ever match, I know which code I want to read.

## Two identical copies of Saturday's list

I said I'd start by finding last night's print file. Here it is. You're now taking over the software for two running clubs. Their code, registration lists and print files are identical. Both clubs agreed to assign the first batch of bibs in pinyin order. An Ran sorts first in both.

The first club printed a sample, decided the type was too small and threw it away. Three runners at the second club took their bibs home.

Which number should An Ran get?

The first club can give An Ran 001. At the second club, 001 is at Chen Chen's house. An Ran gets 004.

Take away those two sentences from the volunteers. Which line of code tells you that Chen Chen took a bib home?

This is the step I'd find easiest to miss when building a little tool with AI. After dozens of exchanges, the chat has a detailed history of every field we changed and why we tried a different sort order. The volunteer who called out “Let's go with this one. Start handing them out” never typed that into the chat.

**We can have an unusually detailed record of how the software was built and still be missing the one fact that determines what the next version should do.**

I'd ask the volunteer on duty how far they got. If they handed out half the bibs, I'd ask whether any of the other runners had already received a text with their number. Someone may be using it to collect a race bag while their bib is still sitting on the table.

## One column had three jobs

“Keep the old numbers when inserting a row” fixes the immediate problem. Two more questions show where to take the design.

If two runners are called Li Xiang, whose nickname are we editing? If someone drops out but still has the bib, can we issue the same number to another runner tomorrow?

For this race, let's agree to retire withdrawn numbers until the event is over. Three concepts now come apart.

| Concept | What does it tell us? | When can it change? |
| --- | --- | --- |
| Display order | Which row is the volunteer looking at? | Whenever someone searches, filters or sorts |
| Registration ID | Which entry are we editing? | Stays the same through name and nickname changes |
| Bib number | Who gets the time recorded for 003? | Fixed once issued for this race, including reprints |

If the race starts in an hour and there's one laptop with one volunteer issuing bibs, I'd protect last night's issue record and enter bib numbers explicitly for late arrivals. The volunteers can still sort by name. Only the bib column goes to the printer. If we run out of numbers, the organizer decides whether registration can stay open.

A spreadsheet could be plenty.

Now open a second check-in desk. Both computers see a highest number of 003. Both want to issue 004. Putting “find the maximum and add one” into a shared function still lets them collide.

In a relational database, you could enforce uniqueness for each race and bib pair and for each race and registration pair. Allocate and save the number in a single transaction. After a conflict, check whether this registration already has a bib before trying a different number. If a print request times out, reuse the existing assignment.

Why wait this long to discuss databases? We can finally say **which two events could coincide and who must never be allocated a second number**.

## How did the printer get it right without a code change?

C, L, W and A stand for the four registrations. The letters sort in the same order as the names. This Python 3 example runs twice. First we use the assignments from the finish-line story. Then we change just one thing. Imagine Li Xiang and Wang Ning swapped bibs at pickup on Saturday and the volunteer recorded the swap.

```python
def check(issued):
    names = sorted([*issued, "A"])
    rows = {name: i for i, name in enumerate(names, 1)}
    printed = rows["L"]
    print("Li", printed, "vs export", printed == rows["L"],
          "vs log", printed == issued["L"])
    changed = [k for k in issued if rows[k] != issued[k]]
    print("Changed", changed)

    ledger = issued.copy()
    ledger["A"] = max(ledger.values()) + 1
    assert ledger["A"] == 4
    assert all(ledger[k] == n for k, n in issued.items())
    assert len(ledger) == len(set(ledger.values()))


check({"C": 1, "L": 2, "W": 3})
check({"C": 1, "L": 3, "W": 2})
```

The first time, Li Xiang gets 003. Check it against today's export and you get `True`. Check it against the handout log and you get `False`. Drop the second check and you're comparing `rows["L"]` with itself. It looks absurd here. Put the two calls in separate files behind a couple of helper functions and I'm less confident I'd catch it.

The second time, both checks pass for Li Xiang without a single change to the printer. He picked up 003 in the swap and happens to be third today. Look at the next line of output, `Changed`. Chen Chen and Wang Ning still have the wrong numbers.

I'd keep that second example for another reason. Suppose someone proposes dropping the handout log and reconstructing it by sorting Saturday's names again. Both rosters would give Li Xiang 002. The second example exposes the mistake.

The last part of the function shows one fix. Copy the verified assignments into `ledger`, give An Ran 004 and check every earlier assignment against the original. This assumes one volunteer and plenty of numbers. In a working system the log also has to survive a restart.

I'd ask AI to look for counterexamples like this. Here's a request I'd try in place of “Give me ten more tests.”

> Someone wants to drop the handout log and recalculate bibs from the roster each time. Give me two histories with identical rosters in which Li Xiang should get different numbers. What original records would distinguish them? If those records are missing, show me both possibilities.

## The old mistake survives the fix

Back to the finish photo. Now that you've fixed the program and printed a correct list, can you automatically separate the two times recorded for 003?

If all the timekeeper wrote down was a bib number and a time, those two columns won't tell you which runner earned which time.

Preserve the raw timing records. Hold back the affected results. Cross-check the issue record, reprints and finish photos. Correct what you can verify and ask the runners and officials to review the rest. Today's corrected list has no special authority over yesterday's events.

Rolling back to Saturday's release won't take the extra 003 off Li Xiang's shirt.

A successful demo makes this part of engineering easy to miss. Once people act on a program's output, the next version inherits the consequences of those actions along with the code.

## What if a rewrite costs nothing tomorrow?

Suppose a better model arrives tomorrow morning. It can rebuild the entire tool in ten minutes and comes up with every test I've mentioned on its own. I'd be happy to try its version.

Before I do, there are a few things I'd keep. The roster the volunteers actually used. The note about the two runners who swapped bibs. The test that once accepted the wrong 003. I'd also want to know why we originally allowed a fresh sort to determine the numbers and why we stopped using that list to print bibs.

In his 1985 essay [Programming as Theory Building](https://pages.cs.wisc.edu/~remzi/Naur.pdf#page=6), Peter Naur discusses how someone modifying a program has to recognize the similarities between a new request and the problems the program already solves. Four decades later I think the club could put that ability to the test with one question.

> We're holding another race next month with the same runners. Do they keep their numbers?

If the races are scored separately, Li Xiang can have 003 next month. If the timing company adds up points across a series using the same bib number, we need to talk to them first. Leave the words “in this race” out of our hard-won rule about keeping numbers fixed, and next month it could stop us doing the right thing.

That's one way experience earns its keep. After one collision I'd probably think to lock the numbers. Taking on the next race, I also need to ask how the timekeepers recognize the same person across two sets of results.

Back to Sunday morning. The volunteer is still waiting for an answer in the group chat.

If taking late entries means a volunteer has to stay behind to check the list and the race starts ten minutes late, do we keep registration open?

The club could set an eight o'clock cutoff, add a volunteer or let the friend join for an untimed run. Depending on that choice, we might never need the feature we've just designed.

That's my answer to the question in the title. AI lets me defer a lot of technical choices. I might even replace the whole page the night before the race. But once someone walks out the door carrying 003, the next version needs a way to recognize that runner.

Next time I ask AI for a change, here's what I'll ask myself first.

**Who will still be holding something the previous version gave them?**

Sometimes the answer is “Just me. I can throw it away and start over.” Go right ahead.

Sometimes it's a few hundred people at the starting line. Find last night's list first. Then call the volunteer who handed out the bibs.

“Is this the version you used?”

---

Further reading

- [The Expensive Part of AI Coding Is Deciding What Deserves Verification](/en/articles/ai-coding-judgment-and-verification)
- [Why do systems get harder to change as code gets cheaper?](/en/articles/code-cheaper-systems-harder-to-evolve)
