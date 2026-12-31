---
title: Eight Agent Architecture Principles
description: Follow a queued morning report through eight design decisions, then test whether the user got the result and whether a change helped.
---

# Eight principles for designing agents

At 07:49 a push notification is queued. At 07:50 the user says, “Skip today’s push. Keep the report. Back to normal tomorrow.” **When can you safely tell them it is done?**

Start with the notification example below. What should we give a capable model? What must the system guarantee when behaviour varies? What can we remove as the model improves? For the theoretical background, see [The Two Challenges of Agent Architecture](/en/articles/agent-architecture-uncertainty-and-complexity) and [What Do Engineers Add When Models Are Already So Capable?](/en/articles/what-engineers-add-to-capable-models); neither is required before reading this reference.

Eight principles and two tests guide the series. Principle 02 takes two essays to explore the choices available at the start and the ones that survive an action. To trace a request, see the [six-layer walkthrough](/en/articles/017-prompt-to-answer-six-layer-panorama-v3).

![Control theory and information hiding organize four principles each. Both groups face the same outcome and comparison tests.](../visuals/en/principles/reading-map.svg)

*Use either lens to locate a problem. Apply both tests to any principle.* [Enlarge](../visuals/en/principles/reading-map.svg)

## Managing uncertainty

Start with a question from control theory. What must hold, what can we observe, and what can we change? A model may rephrase the request. The affected edition must stay the same.

| Essay | Design question |
| --- | --- |
| <span id="judgment"></span><span id="principle-1"></span> **[01 · Let the model interpret intent and the system establish facts and enforce rules](/en/articles/runtime-model-protocol-boundary-agent-article-v2)** | What does “as usual tomorrow” mean? The model interprets it. Verify the account, time zone and active subscription against the records. |
| <span id="choice"></span> **[02 · Keep meaningful choices and eliminate unnecessary ones](/en/articles/agent-tool-choice-and-control)** · [Part II on memory and order](/en/articles/agent-memory-and-control-order) | Why unsubscribe and resubscribe for one quiet morning? Offer a way to skip one push while leaving room for clarification. |
| <span id="context"></span><span id="principle-5"></span> **[03 · Keep a source for every fact outside the working context](/en/articles/agent-context-governance-principles)** | The summary says “stop sending.” Can another worker recover the request and the exact edition covered by the exception? |
| <span id="effects"></span><span id="principle-3"></span> **[04 · Distinguish proposal, approval, execution and effect](/en/articles/019-agent-answer-publication)** | Could a worker still send after the screen says “muted”? Find the write that makes the promise safe. |

## Managing complexity

Information hiding asks who needs to know the rule. Five independent interpretations of “today” can agree in one time zone and drift apart as soon as the user travels.

| Essay | Design question |
| --- | --- |
| <span id="ownership"></span><span id="principle-2"></span> **[05 · Put complexity with the module that owns the decision](/en/articles/agent-model-runtime-mcp-skill-boundaries)** | When a user travels, which clock applies? Have the subscription service resolve the edition once and let consumers refer to it. |
| <span id="failure"></span><span id="principle-4"></span> **[06 · Limit a failure to the work that depends on it](/en/articles/agent-veto-authority-and-run-termination)** | If mute status is unavailable, hold the push. The report can still run under its own valid authorization. |
| <span id="evolution"></span><span id="principle-7"></span> **[07 · Separate components that change for different reasons](/en/articles/agent-independent-evolution-panorama)** | Will old jobs honor a mute after a provider switch? Which components have to change if you replace the model instead? |
| <span id="sufficiency"></span><span id="principle-6"></span> **[08 · Use the smallest sufficient mechanism](/en/articles/code-cheaper-systems-harder-to-evolve)** | Can the existing delivery record carry this exception? Find a case it cannot handle before introducing a new table. |

## Two ways to test the design

Specify observable outcomes first. Then ask what the change contributed. The previous version might already have delivered exactly what the user wanted.

| Essay | Design question |
| --- | --- |
| <span id="outcome"></span><span id="principle-8"></span> **[A · Define success by the user’s task](/en/articles/032-ai-development-from-bug-loop-to-task-convergence)** | No push today, a readable report today and normal delivery tomorrow. Shutting everything down passes only the first check. |
| <span id="comparison"></span><span id="principle-9"></span> **[B · Test the change with a controlled comparison](/en/articles/local-improvement-is-not-system-progress)** | Replay the same queued jobs on each version. Which unwanted pushes disappeared? Which wanted ones went missing? |

## Questions for a design review

The principles above are organized by underlying ideas. The table below works in the opposite direction: start with the situation you are reviewing, then use the linked principle numbers or tests to locate the relevant design questions.

| Situation | What to check | Further reading |
| --- | --- | --- |
| <span id="method-1"></span> **Deciding whether to add a feature**<br/>Related: [07](#evolution) · [08](#sufficiency) · [B](#comparison) | Suppose you add optional charts to a report. Do users who never request charts now wait longer or pay for extra tool descriptions? Can the feature later be retired? | [The five don'ts](/en/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-2"></span> **Reviewing responsibilities and rejections**<br/>Related: [05](#ownership) · [06](#failure) | When upload, citation, or file saving fails, ask who recorded that fact, who may reject the operation, and what other work may still be delivered. | [Ownership](/en/articles/agent-model-runtime-mcp-skill-boundaries) · [Failure scope](/en/articles/agent-veto-authority-and-run-termination) · [Subagent refactor retrospective](/en/articles/agent-refactor-with-stable-contracts#why-did-one-subagent-change-hold-up-our-work-for-an-entire-day) |
| <span id="method-3"></span> **Passing evidence through a research system**<br/>Related: [03](#context) · [04](#effects) | When a report cites a source page, verify that the page was read and the claim matches it. A link in a summary alone is not evidence. | [Evidence chain](/en/articles/financial-agent-trustworthy-evidence-chain) · [Tool surface](/en/articles/agent-model-capability-presentation-tool-surface) |
| <span id="method-4"></span> **Planning a multi-phase delivery**<br/>Related: [08](#sufficiency) · [A](#outcome) | Design broadly when needed, but implement along the shortest necessary path to a **first usable deliverable**; do not make optional infrastructure a hidden prerequisite. | [Task convergence and weekly-review staged delivery](/en/articles/032-ai-development-from-bug-loop-to-task-convergence#we-spent-an-entire-evening-on-a-weekly-report—why-was-the-first-deliverable-still-missing) · [Spec and Evidence](/en/articles/026-agent-spec-evidence-workflow) |
| <span id="method-5"></span> **Choosing verification and diagnosing failure**<br/>Related: [06](#failure) · [A](#outcome) · [B](#comparison) | Infer deterministic invariants with focused contract checks; study uncertain model/user outcomes using proportionate empirical evidence. Locate the actual owner of a failure first. | [Test and evaluation fidelity](/en/articles/honest-agent-evaluation) · [Failure diagnosis](/en/articles/agent-failure-is-a-boundary-problem) · [Specs and evidence](/en/articles/026-agent-spec-evidence-workflow) |
| <span id="method-6"></span> **Retiring mechanisms and retaining knowledge**<br/>Related: [07](#evolution) · [08](#sufficiency) | Remove obsolete assumptions from code, specs, prompts, skills and tests without rewriting historical evidence; load long-term knowledge on demand. | [Engineering context and retirement](/en/articles/027-agent-context-document-history) · [Removal costs](/en/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-7"></span> **Differentiate interface stability and evolution**<br/>Related: [04](#effects) · [05](#ownership) · [07](#evolution) | Keep promises such as “the report was saved” stable while allowing retrieval and summary methods to evolve. Choose verification by the concrete user and consequence, not by freezing a whole module. For editable entities, distinguish immutable identity, mutable configuration and historical facts before choosing update or replacement. | [Differentiated evolution contracts](/en/articles/agent-differentiated-evolution-contracts) · [Which promises must survive a refactor?](/en/articles/agent-refactor-with-stable-contracts#start-with-the-promises-that-must-survive) · [Replacing a watch task](/en/articles/editing-recurring-task-identity) |

## Continue learning

If you want a guided sequence from the basics to a working research system, [start the 15-stop learning path](/en/articles/agent-in-15-minutes). Each stop links to the next; the [complete catalog](/en/catalog) is available for browsing by topic.
