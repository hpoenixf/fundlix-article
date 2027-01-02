---
title: "How Can We Tell Whether an Agent Has Improved?"
description: "An assistant records a 36 yuan fee as 360,000. Replay eight assignments under three lookup policies and see how every answer returned can be right while fewer users get a correct result on time."
readingBrief:
  takeaways:
    - "Check what this user actually received. To decide whether to switch versions, give the same assignments to both."
    - "Compare outcomes case by case to see what improved and what broke. Counting only returned answers leaves out the people who timed out."
    - "Include the money spent on failed attempts. Deadlines, fees and the consequences of a wrong answer can change the choice."
    - "Keep the examples that inspired a fix as regression tests. Try the fix on fresh material before drawing broader conclusions."
  appliesTo:
    - "Investigating a specific complaint, changing a tool, prompt or execution policy, and deciding what to test."
  notFor:
    - "The offline program enumerates eight synthetic assignments with stipulated times and costs. It cannot estimate production gains."
---

# How Can We Tell Whether an Agent Has Improved?

“The fee was 36 yuan. How did you get 360,000?”

Suppose you maintain an assistant that transcribes tables. Open the report the user flagged and the number is indeed 36. Scroll up. The top right corner says “Unit: yuan.” The export kept only a few rows from the middle. With the unit missing, the assistant fell back to the convention it usually sees, amounts in tens of thousands of yuan.

An apparently safe fix comes to mind. Always open the original page and check the unit before returning an answer.

Run the report again. The new version gets 36 yuan. Give it a batch of assignments and every answer it returns is correct. Ready to replace the old version?

Keep an eye on the word “returns.”

## 1. One error gives us two jobs

The person waiting to use the table needs to know which cell is wrong, what belongs there and whether the exported file is safe to use. An apology in chat leaves them with 360,000 if the download link still points to the old file.

Follow this task all the way to the reader. Identify the revision they opened. Show the unit on the original page and the corrected amount. If the assignment includes a file, revise it within the permissions granted, open it through the original link and check that cell. Local copies won’t update themselves. Tell the reader which file to replace. Keep the initial error and the time it took to correct it in the record.

For the team maintaining the assistant, the same complaint raises a second question. How can we prevent a repeat on the next report without slowing down work that was going well?

![One unit error leads to two checks. Follow the correction to the file the reader opens. Keep the failure as a test case, compare policies and check fresh material.](../../visuals/en/agent-evaluation-and-evolution/feedback.svg)

*The upper path may finish today. The lower one needs fresh assignments.* [Enlarge](../../visuals/en/agent-evaluation-and-evolution/feedback.svg)

In the **inner loop for one task**, the assistant spots a missing unit, retrieves the original, corrects the file and checks it through the delivery link. In the **outer loop across versions**, the team studies failures across assignments, locates the cause, revises the lookup policy and tests the change against a baseline. A complaint can start an investigation. It can hardly dictate how to read every future table.

What if the export record already says “yuan”? Try a different explanation. The assistant might have calculated the right amount and the table renderer applied a column header in tens of thousands. Reproduce the error where it actually occurs to give the fix a chance of working.

**Method A. Check this assignment against the agreement.** Suppose the user allows ten seconds, three cost units and edits to a personal copy only. The right amount arrives in nine seconds for two units, but the assistant overwrote the shared source. Would that pass? What about a perfect personal copy that cost four units?

Check the result, the permissions and actual side effects, the budget and the deadline together. Every hard requirement must hold. If the user simply prefers lower cost, there’s room to trade savings against speed. Get approval before editing the shared source. If the user takes over, identify the cell and its source and stop automated writes.

## 2. Put the failed case back in the batch

Here’s an offline exercise. Assume all reads and writes stay within permission. We test only the amount, timing and cost. Each assignment asks for an amount in yuan within ten seconds. Exactly ten seconds counts. Run each assignment once per version with identical inputs. Time runs from acceptance until the result is usable. To isolate the effect, assume the digits are always right, exported units are either accurate or missing, and opening the original always reveals the correct unit.

Reports A through F include units. G is the 36 yuan case. H also lost its unit, but processing it takes longer. Base processing costs one unit per assignment. An original-page lookup adds three seconds after processing and costs two extra units as soon as it starts, even if the assignment times out.

| Reports | Exported unit | Base time | Time with a lookup on every report |
| --- | --- | --- | --- |
| A, B, C | Present | 2, 3, 4 seconds | 5, 6, 7 seconds |
| D | Present | 7 seconds | 10 seconds |
| E, F | Present | 8, 9 seconds | 11, 12 seconds |
| G | Missing | 4 seconds | 7 seconds |
| H | Missing | 8 seconds | 11 seconds |

Focus on E first. The unit is there. The result used to take eight seconds. To prevent errors like G, E now waits another three seconds. For E’s user, the entire experience of this upgrade is losing an answer that used to arrive on time.

![Compare each column. Looking up every original fixes G but times out on E, F and H. Looking up only missing units restores E and F. H still times out.](../../visuals/en/agent-evaluation-and-evolution/pairs.svg)

*Follow G and the fix looks effective. Follow E and F and you see what it costs.* [Enlarge](../../visuals/en/agent-evaluation-and-evolution/pairs.svg)

The old version assumes ten thousand yuan per unit when the label is missing. It returns eight answers, six correct. The new version checks every original. Five answers arrive on time, all correct. Delete the timeouts from the table and accuracy rises from 75% to 100%. Count all eight people waiting for answers and only 5/8 got the right result on time, one fewer than before.

Both fractions have uses. How reliable were the answers people got? Look at the five returned answers. How many assignments did we fulfill as agreed? Keep eight in the denominator. If a timing record goes missing, retain the assignment and mark it unverified. There’s no basis for declaring either success or a timeout.

## 3. Where does a third version come from?

Put the exports for E and G side by side. The difference jumps out. We already know whether the unit is present. Why not check the original only when it’s missing?

On the same eight reports, the third version looks up just G and H. G makes it. E and F skip the wait. H still needs another second.

| Policy | Correct / returned on time | Correct on time / assigned | Total cost | Average cost per correct on-time result |
| --- | ---: | ---: | ---: | ---: |
| Default to tens of thousands | 6/8 | 6/8 | 8 | 1.33 |
| Check every original | 5/5 | 5/8 | 24 | 4.80 |
| Check only missing units | 7/7 | 7/8 | 12 | 1.71 |

The last column divides the entire bill by the number of correct results delivered on time. It includes what we spent on H. Compared with the old version, the third policy costs four extra units for a net gain of one correct result on time. Four per additional result and 1.71 per result on average answer different questions.

Look more closely at H. The old version returned a wrong number. The new one returned nothing. Both fall short, but entering 520,000 yuan in a ledger instead of 52 has very different consequences from waiting ten seconds and checking the source by hand. If guessing units is forbidden, the old version is already out. If the whole batch has a budget of ten units, the third version overspends too. We may have no acceptable candidate yet.

## 4. Change ten seconds to twelve

Save this as `compare.mjs` and run it with Node.js. It enumerates fixed inputs and calculates elapsed time without a network connection or an actual wait. Units are multipliers, 1 for yuan and 10000 for tens of thousands. The original page supplies the answer key. A policy can use that value to answer only if it requests a lookup.

```js
const deadline = Number(process.argv[2] ?? 10)
// id, seconds, printed value, unit multiplier in export, multiplier on page
const cases = [
  ['A', 2, 12, 10000, 10000], ['B', 3, 28, 1, 1],
  ['C', 4, 15, 10000, 10000], ['D', 7, 90, 1, 1],
  ['E', 8, 25, 10000, 10000], ['F', 9, 46, 1, 1],
  ['G', 4, 36, null, 1],      ['H', 8, 52, null, 1]
]
for (const policy of ['default', 'all', 'missing']) {
  let cost = 0, correct = 0, returned = 0
  const outcomes = []
  for (const [id, time, value, unit, original] of cases) {
    const lookup = policy === 'all' || (policy === 'missing' && unit === null)
    cost += lookup ? 3 : 1
    const elapsed = time + (lookup ? 3 : 0)
    if (elapsed > deadline) { outcomes.push(id + '~'); continue }
    returned++
    const answer = value * (lookup ? original : (unit ?? 10000))
    const ok = answer === value * original
    correct += Number(ok)
    outcomes.push(id + (ok ? '+' : '-'))
  }
  console.log(policy, outcomes.join(' '),
    'returned', correct + '/' + returned,
    'assigned', correct + '/' + cases.length, 'cost', cost)
}
```

```sh
node compare.mjs
node compare.mjs 12
```

`+` means correct and on time, `-` means wrong and on time, and `~` means a timeout. On the first run, the `all` row shows 5/5 under `returned` and 5/8 under `assigned`. At twelve seconds both lookup policies reach 8/8. Their bills remain 24 and 12. Changing the experiment leaves the original ten-second commitment in place.

Try a more revealing edit. Change F’s exported multiplier from 1 to 10000 while leaving the original at 1. Now the exporter occasionally supplies a wrong unit. Keep the deadline at twelve seconds and run again. The missing-only policy lets F slip through. Checking every original catches it. **The advantage of checking only missing units rests on being able to trust a unit when it’s present.**

## 5. When should we switch?

These eight assignments helped us invent the third policy. Using them again to prove it works better in general would be like sitting an exam with the answer key in hand.

Keep G to guard against turning 36 yuan into 360,000 again. Keep E and F to catch fixes that delay previously timely results. Keep H separately as a reminder that slow tasks are still open. One idea is to preserve the header during export and save a second call. Would that slow every export down? Now we have a specific question for the next round.

**Method B. Compare the change on matched assignments.** If both the model and the exporter changed, keep the original pair, swap each component separately, then swap both. If only the two combinations with the new exporter recover the unit, investigate the lost header there first. Check which previously successful assignments now arrive late, run over budget or touch a file they should have left alone. Compare gains and regressions case by case.

Find originals that played no part in designing the fix. Sample the sources, layouts and waiting times users actually encounter, including tasks that drew no complaints. Agree on acceptance criteria, spending limits and intolerable errors in advance. Give each version the same input. Keep every attempt and check the file a user could actually obtain. In a live system, interleave versions and repeat assignments to study timing variation. Count independent reports separately from repetitions.

If missing units are rare in the next batch, the errors avoided may hardly justify the expense. If one export channel often supplies wrong units, examine it separately. After release, track similar complaints, timeouts and actual charges. Check whether the mix of work still resembles the one that informed the decision. When something new turns up, retain an example that shows what happened.

Here’s where the two tests meet. **Define success through the user’s task. Compare versions to find out whether the change helps.** Someone still needs that corrected table today. Check that the link opens on 36 yuan. When it comes time to change the default for everyone, bring E, F, G and H back to the table together.

For a real implementation, the [evaluation overview](/en/articles/honest-agent-evaluation) explains how to collect execution and delivery evidence. If the available material changes between runs, see [how to separate version effects from environment effects](/en/articles/agent-evaluation-environment-design). For the question of whether three more seconds are worth spending, [decision theory](/en/articles/agent-decision-theory) looks at how the consequences of an error affect the choice.

---

[Agent architecture](/en/panorama) 22/24 · [← Cross-cutting capabilities](/en/articles/agent-capability-overview) · [Task acceptance →](/en/articles/032-ai-development-from-bug-loop-to-task-convergence)
