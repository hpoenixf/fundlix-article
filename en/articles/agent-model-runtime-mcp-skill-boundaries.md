---
description: "A query returns both funds but leaves their overlap unknown. Trace the tool definition, research method, permission checks and call receipts to decide who owns each rule and what must survive a wrapper’s removal."
readingBrief:
  takeaways:
    - "Put a fact in the care of whoever can explain it, detect a change and correct it. One central definition can still be in the wrong place."
    - "Models interpret questions, Skills supply methods, providers define tool semantics, and Runtime coordinates access checks and records execution."
    - "Use hooks for deterministic field changes. If every result needs business restructuring, improve the tool interface."
    - "Move authorization and source checks before removing a wrapper. Tool visibility still requires invocation checks."
    - "If a complete result does not fit, report it as unavailable rather than silently returning only the first few items."
  appliesTo:
    - "Deciding who should own Agent tools, Skills, hooks and wrappers."
  notFor:
    - "Not a four-service deployment template. Partial historical migrations and synthetic demos do not qualify the full research system."
---
# From Asking the Model to Do Less to Asking Runtime to Own Less: Model, Runtime, MCP, and Skill Responsibilities

A portfolio query returns two records. Two requested, two returned, followed by a reassuring field, `complete: true`.

The user asked two questions. “Which funds are in my dividend and low-volatility group? Do they overlap too much?” We can answer the first, yet we can’t even calculate an overlap ratio for the second. Who made that claim of completeness, and what exactly does it cover?

An engineer might be tempted to add a rule reminding the agent to be cautious even with complete data. Pause for a moment. **Who can establish that both records came back? Who knows what other evidence we need? Who decides whether to look further?** Put all three judgments in a single supervisor and a change to a holdings table may end up touching both research and permissions code.

In ETF Agent we made two changes that seem to pull in opposite directions. First we had the model repeat too much execution state. Later we put too much business interpretation in Runtime. Start with a simple question about whether a report was saved and follow the two changes back to those holdings. The reason for both decisions becomes clearer.

In this design the **Model** interprets and chooses, a **Skill** describes a research method, providers expose capabilities through **MCP tools**, and **Runtime** coordinates access checks, calls and result recording. All four responsibilities can live in one process. The historical sections use September 2026 records and distinguish partial integration from full replacement.

## 1. “I saved the report” is not proof that a file exists

An early design made the model return a structured `AgentTurn`, including the next action, evidence gaps, and a completion claim:

~~~json
{
  "actions": ["search"],
  "gaps": ["More source evidence needed"],
  "completionClaim": false
}
~~~

That was reasonable at the time. Research unfolds in steps, and the system needed to explain continuation. But as permissions, budgets, receipts, and publication status accumulated, the model was repeating state that the host already knew. What happens when its completion claim conflicts with a missing save receipt?

Research therefore moved toward native tool calls: the model proposes what to read next, while the program records the actual call, its authorization, and its outcome. **The model may revise its judgment, but its narrative cannot rewrite an executed operation.**

## 2. Programs record execution facts; they do not choose the research thesis

Suppose a teammate asks the assistant to compare two fund documents, list the key changes and save a report. Reads remaining come from the run budget. Evidence of a saved report comes from storage. Access to a private document depends on authorization. Runtime will use all three records when resuming a task, but writing “saved” in its own log cannot create a file in storage.

But the opposite extreme is also wrong. “Check reporting dates before comparing two funds” is a research method, not process scheduling. “Which portfolio data can be read” belongs with the tool that provides those capabilities. **Knowing how to execute a call safely does not confer authority to redefine its business meaning.**

## 3. Why maintaining the same tool definition three times hurts

The September 2026 tool cleanup exposed a practical issue: names, parameters, and routing for a single tool had multiple maintainers. Updating “read fund holdings” in one place could leave another place using an outdated name or shape.

The first improvement was to derive these mappings from one contract. That reduced drift, but it left a deeper question: **Does the remaining definition belong to the party that actually provides the data capability?**

The [tool-visibility article](/en/articles/agent-model-capability-presentation-tool-surface) examines what descriptions reach the model. Here we ask who owns those descriptions and their decisions.

## 4. When a tool can “read a specific holding,” why wrap it as “read everything”?

A portfolio tool already exposes distinct capabilities, such as listing a portfolio, reading one position, or inspecting a group of holdings. Research once placed a broader `read_portfolio` wrapper above those capabilities. The result was a second place defining what a tool meant.

Think of a library that already supports searches by title, author, and subject. A reception desk that only accepts “find me a book” can check membership and borrowing limits, but it should not invent its own conflicting catalog.

The intended direction is to let a capability provider define its tool and let Runtime retain authorization, budgets, receipts, and output limits. The historical replacement **was not fully completed in one step**: consuming discovered tool descriptions is narrower than retiring every legacy wrapper.

Try a small design review. Change just one thing tomorrow and ask who would learn about it first and who would need to adapt.

| What changes tomorrow? | Who would know first? | Warning sign |
| --- | --- | --- |
| The portfolio service replaces a group name with a stable identifier | The provider publishes the new contract. Any migration adapter needs a retirement plan. | Tool, research wrapper and Runtime keep three independent mapping tables. |
| The research method now requires comparing disclosure dates first | The method author updates the Skill. The model chooses the next action accordingly. | The only way to change the method is to edit a shared hook for every query. |
| A user lacks access to a portfolio | The access authority issues a decision that is enforced before execution. | The tool name vanishes from the prompt but the old call path still works. |
| This run exhausts its read budget | Runtime restricts further actions according to usage. | The portfolio tool changes the meaning of a holdings field to accommodate this run. |

Several components may legitimately change together. The question is whether they **consume one revised definition** or have to infer the new rule independently. Translating arguments for old clients during a migration can be useful. Once the last old client retires, three synchronized enum edits deserve an explanation.

## 5. Four Layers, Four Kinds of Complexity

Read down this table to trace a single call, or start with the row that describes the failure.

| Handoff | Decision | First thing to check |
| --- | --- | --- |
| User question and Skill reach the model | The model chooses an action using the goal and research method. | Did it misunderstand the question, or did the method omit a step? |
| Model selects from available tools | Runtime offers candidates for the current phase and access scope. | Was the group query visible at that point? |
| Pre-call hook receives the request | Runtime checks this invocation and applies unambiguous field conversions. | Did the dispatched group identifier match the proposal? |
| MCP tool runs | The provider executes the query and states the scope of the response. | Did it query a group or the entire portfolio? |
| Post-call hook processes the result | Runtime applies disclosure and size limits while preserving provenance and coverage. | Did it drop half the records and keep the completeness flag? |
| Model uses the observation to continue | The model compares the evidence against the goal and decides whether to investigate further. | Did answering “which funds” leave “how much overlap” behind? |

Existing code and local regression tests reflect parts of this division. The table does not establish acceptance across every deployment, recovery combination or live model path.

### Model: semantic complexity

“Too much overlap” could mean buying the same product twice, holding two funds tracking the same index or having very similar underlying stocks. The model interprets the question in context and decides what else to retrieve. When sources disagree, it chooses which lead to pursue and how to explain the disagreement.

### Skill: methodological complexity

Teams can develop a repeatable method. Start with the portfolio and its concentration. Look for relationship evidence on candidate funds. Check product identity, benchmark identity and underlying stock overlap separately. Report the date and coverage.

A Skill can describe this method, declare allowed tools and required attempts, or suggest an answer structure. A required read attempt cannot grant access on the user’s behalf. Fetching holdings, managing `sourceRef` lifecycles, caching pages and recovering a run belong to the systems doing that work.

### MCP: capability complexity

`portfolio__get_bucket_holdings` reads the holdings in a particular group. The query provider knows how to identify a group, which parameters are valid, what denominator a weight uses and when a result is complete. The provider should define the tool identity, description, input schema and meaning of its results.

MCP lets applications discover and call those capabilities. Two services can both speak MCP and still use different denominators. Translating the tool name into `read_portfolio` and back leaves that question unanswered.

Separate the tool from the business system behind it. Suppose a portfolio group switches to settled holdings. The portfolio system knows which trades have settled. The tool exposes the basis, cutoff and coverage gaps. Switching from MCP to a local function tomorrow should leave the logic for including a trade untouched.

### Runtime: process complexity

Runtime records the phase, budget, consumption and cancellation state of a task. It schedules checkpoints, uses receipts to recover or continue work, coordinates publication and determines when the run ends.

Take `remainingReadActions = 3` and `phase = finalization-only`. There may be three reads left in the budget, yet a phase restricted to finalization still rules out new reads. Runtime can make that decision without knowing what a dividend strategy is or redefining the tools offered by portfolio, market and web services.

## 6. One Portfolio Question, Four Different Responsibilities

Consider the **synthetic** user request:

> Which funds do I hold in my dividend/low-volatility bucket, and is the exposure too redundant?

The following is a teaching example, not a real holding record or current wire contract.

The model separates “which funds” from “how much overlap.” The Skill treats names as clues. Read the group with `portfolio__get_bucket_holdings` first. If needed, use `portfolio__get_portfolio_relationships` to examine relationships and the scope of the evidence. Here is a possible response to the first call.

~~~json
{
  "bucket": "dividend_low_volatility",
  "items": [
    {
      "fundCode": "F001",
      "fundName": "Example Fund A",
      "value": 10000,
      "weight": 0.08
    },
    {
      "fundCode": "F002",
      "fundName": "Example Fund B",
      "value": 7000,
      "weight": 0.056
    }
  ],
  "coverage": {
    "requested": 2,
    "returned": 2,
    "complete": true
  }
}
~~~

Back to `complete: true`. Suppose the tool contract says these two items cover the whole group, amounts are in yuan and weights use the total market value of the same portfolio at one point in time. We can already give a useful answer.

> You hold two funds in this group, 10,000 yuan in A and 7,000 in B. Together they account for 17,000 yuan, or 13.6% of your portfolio. We still don’t know how many stocks they have in common.

Why keep that last sentence? Construct two portfolios. In one, the funds own exactly the same stocks with identical weights. In the other, they have no stocks in common. **The JSON above could be identical in both portfolios.** Adding 8% and 5.6% again will still give us the group’s share of the portfolio.

![The same two fund positions can conceal either identical or entirely different stocks.](../../visuals/en/agent-model-runtime-mcp-skill-boundaries/two-portfolios.svg)

*Within each row the percentages use that fund’s assets as the denominator. Cover the rows. Can the fund list alone tell you which side is true?* [Enlarge](../../visuals/en/agent-model-runtime-mcp-skill-boundaries/two-portfolios.svg)

The tool promises completeness for the list of funds in the group. If the relationship query establishes only a shared benchmark, that’s all we can report. A weighted overlap ratio requires comparable underlying holdings and weights for the same date or a precomputed result with an explicit definition and coverage. “Too much” depends on whether the user cares about the number of products, concentration risk or another goal.

Here is a question for the tool maintainer. Does “two requested, two returned” establish that the entire group contains two funds? We might simply have set the page size to two. Quietly add fund C to the test group and read only the first page again. This tests how much the contract actually tells us.

| Verified scope in the test | What the answer can say |
| --- | --- |
| A and B constitute the whole group. Currency and weight denominator are known. | The group totals 17,000 yuan, or 13.6% of the portfolio. |
| Only the page is complete. C is on the next page. | The two items on this page total 17,000 yuan. The group total needs another read. |
| Scope, currency and weight denominator are unspecified. | We found A and B. Check the field definitions and coverage before reporting totals. |

Start with the raw responses. If they cannot distinguish the first two cases, ask the provider to supply scope or pagination information. If the raw responses differ but the model inputs are identical, check whether a hook [dropped the scope from context](/en/articles/agent-context-governance-principles). If the inputs are clear and the model still calls the group’s weight an overlap ratio, investigate how it interpreted the question.

Runtime can correctly check access, execution, result size and receipt persistence in both portfolios without deciding which one is more diversified.

## 7. Hooks Govern Mechanics, Not Business Semantics

Shared pre-call and post-call hooks save work when every tool needs the same mechanical checks. The challenge is recognizing where business interpretation begins.

### PreToolUse: deterministic single-field corrections

Converting `2026/9/30` to `2026-09-30` in a date field or ten thousand to `10000` in an amount field denominated in yuan is easy to test. Security codes need a known market. Enum aliases need reviewed, one-to-one mappings.

“Tencent has fallen a lot recently” is different. Even if we can infer the security, nothing in that sentence establishes “look up 0700.HK and decide whether to reduce the position.” We don’t yet know the question.

### PostToolUse: narrow and preserve, do not rebuild the business model

Remove sensitive fields, project the content the model needs, check its final size and keep provenance and coverage. Removing an account number leaves a group’s holdings list complete. Removing the second fund changes that claim.

If a hook must reclassify, aggregate and paginate every result, then explain each column, ask the provider for a query view designed for this scenario. Otherwise the next change in grouping rules will require finding a second set of business definitions hidden in a shared hook.

## 8. Two changes, one lesson: centralization alone is not the goal

| Earlier choice | Why it became fragile | Better ownership |
| --- | --- | --- |
| Model reports both next action and execution status | “Done” could disagree with the actual tool receipt | Model proposes; the program records the effect |
| Multiple copies of a tool definition | Renaming one field requires coordinated changes | Derive presentations and calls from one capability definition |
| Broad research wrapper around existing business tools | Specific capabilities are hidden by a duplicate vocabulary | Tools describe capabilities; Runtime keeps execution protections |

This is not an argument for removing every wrapper. Keep one if it has a distinct, necessary responsibility; remove it when it merely repeats another owner's decisions.

## 9. Clearer Ownership Does Not Weaken Failure or Permission Boundaries

### Private tools must remain invisible before authorization

The target design excludes private Portfolio Tools from the per-turn Tool Surface before a capability grant. They may appear in the next ModelTurn after authorization. PreToolUse still checks that the **actual invocation** is permitted.

**Visibility is not authorization.**

### Ambiguous mechanical canonicalization must stop

Date, amount, security code, or exact aliases may be normalized if the mapping is deterministic. If interpretation or multiple plausible mappings are involved, return structured correction feedback and let the model decide.

### Oversized results must be explicitly unavailable

If the tool promises a whole group in one response, report that the full result is unavailable when it exceeds the limit. Never keep a completeness flag after dropping entries. A different contract can support paging explicitly, stating which page this is, whether more items exist and how to continue. Either design can work if the caller knows which guarantee it has.

### Removing wrappers must not erase Web source state

If a Web wrapper owns Run-scoped source-handle validation, read-before-find rules, and denial of invalidated or revoked Web source handles, those responsibilities must migrate to the appropriate Web MCP/Gateway before the wrapper is removed. Revoking a Web source handle is not revoking the Host-recorded Run grant: under the current authorization contract, that grant remains valid throughout the same Run and its recovery.

Removing indirection should remove **duplicate Owners**, not important security checks.

## 10. Five Questions for Locating Agent Logic

1. **Does it require interpreting meaning?** Test the model with two similar requests serving different goals. Can it change investigation strategy, resolve conflicting evidence and explain its choice?
2. **Does it describe how to approach this class of task?** Put the overlap procedure, suggested queries and answer structure in a Skill. The method should survive a change of account.
3. **Does it define what the system can do?** The providers of portfolio, fund, web and index queries should still be able to explain each field after we change the agent.
4. **Is it a fact about this run?** Runtime should use original records to explain budgets, cancellation, checkpoints, receipt associations, recovery positions and the terminal state after restart.
5. **If this layer disappeared, where would the complexity go?** If every caller would have to restore a check, the layer may be valuable. If the service holding the evidence can absorb the check, move it and verify the new path before deleting the old one. If only mappings, copied schemas, aliases and tests for those copies disappear, removing the layer saves work.

The fifth question reveals the original oversight. **Merging three definitions into one solves synchronization. Giving that definition to whoever learns first when the rule changes solves ownership.**

## 11. How Does This Responsibility Map Compare with Existing Agent Frameworks?

The Model / Skill / MCP / Runtime split above is an **ownership map derived from real maintenance problems**. It is not a required layout for every framework, nor is it mandated by an external protocol.

| External reference | Public focus | Comparison with this design |
| --- | --- | --- |
| [Anthropic · Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) | Distinguishes predetermined code-path workflows from agents that dynamically choose actions, and recommends adding orchestration complexity only when it has a demonstrable benefit. | We likewise do not force all research through a fixed Planner or Reviewer. Our native loop lets models choose research actions while the Host owns actual execution facts. |
| [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/) | Provides agents, tools, handoffs, guardrails, sessions, tracing, and extensible orchestration primitives. | Those primitives can cover many of the same use cases. The question here is **who ultimately owns state, authorization, and committed effects**, not whether another agent-orchestration abstraction can be created. |
| [Official MCP specification](https://modelcontextprotocol.io/specification) | Specifies Host/Client/Server integration and mechanisms for exposing tools and resources. | MCP describes how capabilities are connected and invoked. Financial authorization, portfolio conventions, source revocation, and effect receipts still require explicit application and capability ownership. An MCP connection is not by itself business authorization. |

The **common ground** is simple, composable, inspectable tool-and-model loops. The **additional engineering choice** here is to place durable task identity, eligible effects, and recovery with their appropriate owners so that Runtime does not become a second business-decision layer. This is a comparison of design questions, not a benchmark proving one SDK faster, safer, or more accurate.

A practical rule follows: reuse an existing SDK loop, handoff, and tool runtime when they already satisfy the task. Add the smallest adapter only when verifiable financial authorization, artifact readback, or recovery requirements are not met by that responsibility split, and make the adapter's eventual removal possible. The contract of the task matters more than a framework's brand or its number of modules.

## 12. Separate the Current Structure from Historical Attempts

Native tool execution, tool contracts, and Host capability lookup have undergone real consolidation, reducing duplicate tool mappings and admission decisions. Earlier designs also left partially wired mechanisms without completing the full cutover. The presence of some code does not mean an entire architecture migration was deployed.

The case explains **why even one remaining tool definition can live with the wrong Owner**. Controlled regressions alone do not prove that models select tools better, investment research improves, or engineering costs fall. The transferable lesson is how to decide whether a capability calls for a new layer, a relocation, or deletion.

## Conclusion: Decide Who Owns the Next Rule

Keep that `complete` flag. Have the portfolio provider define exactly which collection it covers. Carry that meaning through the call path. The model can then use the research method to decide which of the user’s questions the evidence supports.

Try the [three challenges](/en/articles/agent-architecture-uncertainty-and-complexity) on that table. If the model lacks the overlap ratio, look for evidence. Suppose the definition is clear and access is approved, yet two pages of holdings require two separate calls and only one remains. That calls for a different allocation of resources. If the team cannot locate the definition of “complete,” settle [who owns it](/en/principles#ownership). What would ten extra calls do for that last problem?

Before adding or removing a layer, [review its responsibilities and what it can reject](/en/principles#method-2). When the next rule changes, who can detect it, who can correct it, and who only needs to read the corrected result?

## Further Reading

- [Don't Turn the Model into a State Machine](/en/articles/runtime-model-protocol-boundary-agent-article-v2)
- [Run Budget and Constraint Governance](/en/articles/agent-runtime-constraint-governance-v2)

## Reading and implementation scope (October 2026)

This essay draws lessons from ETF Agent's design history; it does not claim that every proposed migration became fully active. To inspect a bounded public example, see [Fundlix's fixed v0.11 source](https://github.com/hpoenixf/open-etf-agent/tree/5f42c33892d57ed05e8cd09cad48573e6901995b) and [current instructions](https://github.com/hpoenixf/fundlix/blob/main/README.md). Its document comparison, result consumption, and local PDF demonstrations use synthetic inputs and scripted actions; they are not the full private investment-research system or evidence of real-model quality.

---

[Agent architecture](/en/panorama) 16/24 · [← Effects and goals](/en/articles/019-agent-answer-publication) · [Failure scope →](/en/articles/agent-veto-authority-and-run-termination)
