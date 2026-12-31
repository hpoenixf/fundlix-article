---
title: Local Improvements Are Not System Progress
description: "Passes rise from 12 to 16 on 20 receipts. Rescore both sets of outputs and pair the results to uncover a grading fix, genuine gains, and hidden regressions."
article_type: panorama
readingBrief:
  takeaways:
    - "Fixing local code, correcting an evaluator and improving the user’s task are different gains, not interchangeable model improvements."
    - "Follow the same input through tool output, actual model requests, saved revisions and the user page."
    - "Rescore both versions against the same standard. Pair the cases to see which improved and which regressed. Keep failures and track added time and cost."
    - "Claim improvement only at the verified level. Speed or quality gains cannot compensate for permission or privacy violations."
  appliesTo:
    - "Assessing whether tool, context, model or interface changes actually help the user."
  notFor:
    - "Compression ratios, green tests or one lucky answer do not establish system improvement. Receipt figures are illustrative."
---

# Local Improvements Are Not System Progress

Suppose you change how a receipt reader compresses photos. A 4 MB upload shrinks to 1 MB. On the same 20 receipts, the number of passes rises from 12 to 16.

Just before release, someone pulls up a receipt the old version read correctly. The amount was 126.80. The new version reads 128.80.

A colleague remembers one more change. Someone fixed the grading script. It used to mishandle PNGs.

How much of “recognition accuracy rose by 20 percentage points” can you keep in the weekly report?

The receipts and numbers are illustrative. We'll follow one receipt to locate the fault, then return to all 20. Along the way, real ETF Agent engineering cases show how the same reasoning holds up on more complex research tasks.

## 1. State What This Change Is Supposed to Improve

The user needs a date and amount that can be checked against the receipt. Uploading the image is one step in that task.

“Keep the file below 1 MB” and “make receipt information easier to verify” are different requirements. File size can establish the first. The second requires comparing the actual recognition result with the original image.

A team focused only on compression may keep increasing it until small text becomes unreadable. A team looking only at an overall success rate may struggle to locate an error. Both levels matter; their relationship needs to be explicit.

The Google SRE chapter on [service level objectives](https://sre.google/sre-book/service-level-objectives/) discusses choosing indicators around behavior users care about, including the distinction between user experience and available server-side proxies. The same reasoning applies here: identify the desired result before selecting intermediate observations.

A sentence in the existing task is enough: reduce image-transfer overhead while preserving the legibility of small amounts, then check the date and amount displayed on the final page. Compression rate can no longer silently replace the user goal.

## 2. Follow the Same Image Along the Actual Path

Start by comparing the stages an image passes through. There is no immediate need for a composite scoring system.

| Location | Concrete check |
| --- | --- |
| Compressed file | Is it smaller, with small text and decimal points still legible? |
| Input actually received by the recognizer | Is this the new file, an old cached copy, or another thumbnail? |
| Recognition result | Do the date and amount match the original values checked beforehand? |
| User page | Does it show this result and allow inspection of its corresponding original? |

A compression-function test may pass while the upload button still follows the old route. Recognition may be correct while the page shows an earlier cached result. Inspecting the compressed file alone cannot distinguish these faults.

Expected amounts should come from samples checked independently beforehand. Another output from the same recognizer is not an independent answer: both runs may make the same mistake.

The repair should address the cause of 126.80 becoming 128.80. If compression blurs the top of a 6 into an 8, adjust it or preserve sufficient clarity for that image type. If the page shows an old result, repair the association. Increasing retries and celebrating one fortunate answer leaves the cause unresolved.

## 3. Distinguish Three Kinds of Progress

The investigation can produce three useful but different outcomes.

**A local repair.** The compressed image retains its decimal point, and the relevant samples are legible. This fixes a concrete defect. Whether recognition and presentation also improve requires following the remaining path.

**A measurement correction.** An evaluation script previously classified every PNG as a failure and now supports them. Scores change, but the actual recognition output for an unchanged image does not. Preserve the old evaluator's error and restore a consistent comparison before attributing a gain to the model.

**A user-task improvement.** Across comparable receipt samples, transfer overhead falls, final dates and amounts remain verifiable, and waiting or manual correction does not become unacceptable. This addresses the original task.

All three are worth doing. A retrospective saying only “recognition upgraded successfully” makes the next maintainer guess which one occurred.

## 4. The Same Distinctions Appear in ETF Agent's Real Materials

We recorded a holding omission in which a tool returned 50 entries, but intermediate preparation sent only 20 to the model. The answer omitted gold holdings. Raising the generic entry limit to 60, while retaining hard capacity limits and sensitive-field handling, repaired that specific truncation point.

That establishes a bounded input repair at the time. It does not alone establish better investment research. The subsequent model request, use of the additional entries, and report content still need examination. See [external results and completeness](tool-results-outside-model-context.md).

Another problem concerned observation. Capture gaps for long inputs and outputs made some execution content, and even turns, invisible on readback. Adding missing-content markers improves investigation; it does not make an earlier model execute again. See [trustworthy observability](025-agent-langfuse-from-trace-to-trustworthy-observability.md).

An independent evaluator also lacked enough output budget to produce parseable scores. Increasing its budget removed the corresponding format failures. The working model's short answer still failed to cover the task. Repairing the measuring instrument and improving the answer must be recorded separately.

A counterexample mattered too. A bounded test compressed web content, but inspection of the production configuration did not establish the same bottleneck on the default research path. We therefore did not add another summarization mechanism. Exposing a possible test branch and establishing a current production problem are different findings.

Follow one task and one revision through the research system. Where did the information we expected to keep first disappear?

| Handoff in order | Records to reconcile | Question |
| --- | --- | --- |
| Retrieve the tool result | Execution receipt and original output | Was gold among the 50 holdings? |
| Select authorized material | Coverage receipt and selection criteria | Did permissions exclude gold, or did preparation truncate the list? |
| Submit to the model | Input receipt and actual request | Did the intended entries go out? |
| Generate the answer | Output for that request | Did the model mention gold after receiving it? |
| Save the result | Publication receipt and saved revision | Did the published version retain that passage? |
| Deliver to the user | Page or file opened through the ordinary interface | Is this the same version, and can the user check its sources? |

Use existing records where available. If the actual request is missing, a tool result with 50 holdings and a page that omits gold still leave the cause open. **We can't conclude the model ignored a holding until we know it received it.**

## 5. Greater Completeness Can Cost More

Suppose some images return to a higher resolution to preserve text. Upload size increases, but amount recognition becomes more reliable. This can be a worthwhile choice. A larger file does not alone establish regression.

Conversely, better recognition does not justify ignoring waiting time, invocation cost, or manual corrections. State the trade-off: which images need what clarity, what additional cost follows, and whether another approach is equally effective for less cost.

Agents face similar choices when accepting more result content, expanding tool descriptions, or adding a reviewing model. Richer descriptions may aid selection while adding input overhead; removing necessary guidance may make tools harder to use correctly. Token reduction does not justify silently shrinking an admitted tool set or dropping required protections.

Permission, privacy, and investment-execution constraints must hold first. Higher speed or quality cannot compensate for violating them. Tradeable objectives can then be compared on similar tasks.

## 6. Make the Comparison Useful

For the compression change, retain relevant samples: clear images, amounts in small print, angled photographs, and images already blurred at the source. Choose the sample size for the question being investigated; do not invent a universal threshold.

Compare versions with the same inputs and independently checked dates and amounts. Keep recognizer versions and task requirements comparable where possible. Record actual file size, final content, duration, and invocations. When model outputs vary, add observations appropriate to the decision rather than relying on one fortunate result.

Do not quietly remove indeterminate images from the denominator, or treat “correct amount” and “any output” as the same passing condition. If evaluation rules change, restore comparability before discussing gains.

If the evidence currently establishes only that decimal points survive, record that local repair. Correctness defects need not wait for long-term benefit statistics. Broader gains can remain unverified.

### Grade the same outputs twice

Return to the receipts. Save both systems' outputs, including what appeared on the user page. Run both grading scripts on each set. Assume we have independently checked answers for all 20 receipts. A pass requires a correct date and amount and access to the corresponding original. The old script failed every PNG. A human reviewer checked the corrected scores.

| Same 20 original images | Passes with old grader | Passes with corrected grader |
| --- | ---: | ---: |
| Saved outputs from old system | 12 | 14 |
| Saved outputs from new system | 13 | 16 |

Read across the first row. The old system gained two passes without running again. Both receipts had been correct all along. Now read down the last column. Under one corrected standard, the new system goes from 14 to 16, **a gain of 10 percentage points on this sample**.

Notice that the old grader put the systems one receipt apart. The corrected grader puts them two apart. The systems got different numbers of PNGs right, so the grading fix restored different numbers of passes. Subtracting a fixed adjustment from future scores would miss that dependence.

If the original outputs are gone, rerun under the original conditions where possible and label it a new experiment. If you can no longer recover the images, model versions, or permissions, keep the historical 12 and today's 16 as separate observations.

### Two more passes. Which two?

Pair the corrected grades by original image ID. Before looking for two receipts, count how many changed.

| Old result | New pass | New fail | Total |
| --- | ---: | ---: | ---: |
| Pass | 12 | 2 | 14 |
| Fail | 4 | 2 | 6 |
| Total | 16 | 4 | 20 |

**Six receipts changed.** Four went from fail to pass. Two regressed, including the 126.80 receipt in the top right. The same totals could describe a version that kept all 14 original passes and recovered two failures. That would call for a different investigation.

Open those six originals first. If the four gains are all clear, large-print receipts and the two regressions both involve amounts in fine print, try adjusting compression to text legibility. Treat that as a hypothesis. Keep some fine-print examples out of tuning for a fresh check, and compare transfer size, wait times, and manual corrections. Perfecting these six alone tells us little about other receipts.

### What if we also changed the model?

Rescoring can reuse stored outputs. Separating the effects of a new model and a new compression policy requires actually running different combinations. Hold images, permissions, and grading criteria fixed. Start with the old model and policy, change each alone, then change both. If 126.80 goes wrong only when both change, investigate how the new model handles that input. Record incompatible combinations explicitly. Silently substituting a different model would change the question.

Live services can also vary over time. Run each image's two requests close together, randomize which goes first, isolate caches, and record versions and times. Pairing on image identity is one way to [control nuisance factors](https://itl.nist.gov/div898/handbook/pri/section3/pri332.htm) when difficulty varies widely between images. Ten repetitions on one receipt can teach us about variability, but we still have one receipt.

Twenty simulated receipts illustrate the arithmetic. They can't estimate the benefit in production. If even a human can't read some images, record how many and why. Where the product promises escalation in those cases, check whether it actually requested human review.

## 7. Describe Completion at the Level the Evidence Reaches

A precise truncation repair can begin with focused tests. Changes to actual input or recognition methods require checking the relevant execution path. Claims about user experience or research quality require task comparisons appropriate to those claims. Running an expensive full experiment for every edit would also slow development.

Here's what I'd put in the weekly report.

> With PNG grading corrected, the old version passed 14 of the same 20 receipts and the new version passed 16. Four improved and two regressed. One amount changed from 126.80 to 128.80. We'll investigate both regressions, then test on receipts held out of tuning. We haven't finished measuring overall upload size, wait time, or manual corrections.

A difference of 2.00 in a draft someone will check has very different consequences from the same error in an amount posted directly to the ledger. The release decision depends on the promised use and the errors it can tolerate. **Two net gains tell us little about the consequences of the two regressions.**

## Further Reading and Discussion

This is [Method B · Test the change with a controlled comparison](/en/principles#comparison). Start with [Method A](/en/principles#outcome) to [define success for a single user task](/en/articles/032-ai-development-from-bug-loop-to-task-convergence). For missing information, revisit [facts in context](/en/articles/agent-context-governance-principles). The [architecture overview](/en/articles/agent-architecture-uncertainty-and-complexity) also shows how changing the mix of tasks can inflate scores.

For evaluation criteria, see [testing and evaluation](honest-agent-evaluation.md). For optional-capability overhead, see [code and system evolution](code-cheaper-systems-harder-to-evolve.md).

Share counterexamples in the [public GitHub collection](https://github.com/hpoenixf/fundlix-article), and consider a Star if the article helps your work.
