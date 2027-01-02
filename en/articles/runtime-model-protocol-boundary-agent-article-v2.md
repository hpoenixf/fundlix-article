---
description: "A request to book a room and a question about an existing reservation share the same verb. Follow both through the tool loop to see which judgments need a model, which need a service record, and when a calculation can be corrected safely."
readingBrief:
  takeaways:
    - "The model interprets a request. The system checks the rules and the facts. Recognizing a booking request gives the model grounds to propose a write, not permission to make it."
    - "Confirm research completion, text commitment and file persistence separately. A completion flag cannot certify an answer."
    - "A bad citation affects its attachment, not independently authorized text. Private-source permissions still apply."
    - "Reconcile unknown outcomes before retrying. The public version allows one argument correction only for a bounded, undispatched calculation."
  appliesTo:
    - "Simplifying turn protocols and separating model judgment from execution records."
  notFor:
    - "Room booking is illustrative. Fewer fields do not establish better accuracy, lower cost or recovery from every crash."
---
# Stop Making the Model a State Machine: Simplifying an Agent Protocol

> “Book that room for tomorrow afternoon.”
>
> “Did you book that room for tomorrow afternoon?”

Imagine an office assistant. The previous exchange has already settled the room and time. The first message asks for a reservation. The second asks for its status. If the application dispatches a write whenever it sees “book,” asking for an update could create another reservation.

Now suppose the user really did send the first message. The request went out, the connection dropped, and the assistant displayed “Booked.” Would you send the meeting invitation to your entire team?

In the first case the program interpreted a verb on the user's behalf. In the second the model announced the outcome on the booking service's behalf. **Fixing the two errors means moving responsibility in opposite directions.**

The [division between interpretation and facts](/en/principles#judgment) gives the model room to infer what the person wants and to ask when the request is ambiguous. Who may book, whether the service accepted this request and who actually got the room are separate questions. Each requires evidence from the system that knows.

![A status question requires a read. Booking requires permission and evidence of the outcome.](../../visuals/en/runtime-model-protocol-boundary-agent-article-v2/intent-branches.svg)

*Hide the words the requests share. Which remaining words change the operation?* [Enlarge](../../visuals/en/runtime-model-protocol-boundary-agent-article-v2/intent-branches.svg)

The booking story is illustrative. The protocol change below comes from an earlier ETF Agent research workflow. A calculation example later in the article points to a specific public Fundlix release. Its scope excludes room booking and parts of the earlier protocol.

## 1. How two conflicting versions of state appear

An early ETF Agent research protocol asked the model to return a structured turn called `AgentTurn`. Alongside proposed actions, it described gaps and completion. This simplified example is retained from the original essay; it is not a public API:

~~~json
{
  "actions": ["search"],
  "gaps": ["More source evidence is needed"],
  "completionClaim": false
}
~~~

The original motivation was reasonable: once tools were involved, the system needed to know what should happen next and why work should continue. But permissions, tool lists, execution outcomes, and publication status gradually entered the model's response as well.

In the booking example, the program might record “submitted, outcome unknown” while the model reports “failed.” Retrying from the model's version could create a duplicate reservation. Even if the program's record ultimately wins, the redundant account still has to be generated, parsed, and corrected.

The problem is not simply a large JSON object. **One fact has two maintainers, and one does not own its source.** Removing the duplicate avoids that conflict; fewer fields alone do not establish higher intelligence or lower cost.

## 2. The model proposes actions; the program retains actual records

The September 2026 native-tool-loop work narrowed the model's job from “describe the entire system state” to “propose the appropriate next step.” The program still retained actual responses, call order, execution outcomes, and receipts.

The booking service owns reservations. A resource manager tracks quotas. Runtime coordinates these records. The model can compare rooms against equipment and capacity needs, ask what “afternoon” means and explain an uncertain outcome.

Trace a booking request through these handoffs. If a user challenges the answer, start with the sentence they saw and work backward.

| Handoff | Booking example | What to check |
| --- | --- | --- |
| User to model | “See if any rooms are free tomorrow afternoon.” | Did the request ask for availability or authorize a booking? |
| Model to Runtime | Propose an availability check | Which tools were offered? Which one did the model select, with what arguments? |
| Runtime to tool | Admit and dispatch the query | Did the actual call read availability or write a reservation? |
| Tool back to model through Runtime | “The small room on the third floor is available.” | Did the model get the observation, or did a summary drop the time range? |
| Runtime to delivered answer | “A room is free on the third floor tomorrow afternoon.” | Did the answer turn availability into a confirmed reservation? |

Retiring the model-maintained whole-turn description must not delete the host's actual response record. In this project, the latter is called `ModelTurn`: a durable record of a response and its calls, not another model-authored report of what the world supposedly looks like.

### One field with three meanings

Imagine adding a Boolean named `confirmed`. The product team means “the user agreed.” The permission check treats it as “the write is allowed.” The UI wants to use it to light up “Booked.” Every component can pass its type checks while disagreeing about what just happened.

The user clicks Confirm. At execution time the software discovers that the account has lost permission to book on that floor. No write leaves the application. The user really did agree. What has to disappear is the success message.

For free-form requests the model can propose `lookup`, `book` or a clarification. Once it proposes a write, distinguish the three possible meanings of `confirmed`.

| Question | Record in this example | What it can drive |
| --- | --- | --- |
| Did the user agree to this booking? | Confirmation tied to a room and time, when required | Proceed to execution checks |
| Is the write allowed? | The permission check for this request, room and actor | Dispatch or stop before dispatch |
| Is there a reservation? | The booking service's result for this request, with a reservation number on success | Show confirmed, declined or still unverified |

A “Check reservation” button already expresses the user’s intent. The application can query directly. In free-form conversation, the two messages at the start of this article still need interpretation.

What if the user clicked Confirm, the account has permission and the room was free a moment ago? Another team could have booked it between the check and the write. Even checking again just before submission can show both teams a free room. **The authority confirming a booking must be able to prevent two conflicting requests from both succeeding.** In this example the booking service must check for conflicts and claim the slot in one protected operation.

## 3. “We can stop” does not mean delivery succeeded

Using the original essay's simplified call name, `finish()` means the model considers the investigation ready to end. It does not give the model authority to write the system's terminal outcome.

Suppose the assistant has explained room availability but the reservation outcome remains unknown. It may stop looking for rooms; the system still cannot call the unknown reservation successful. The original request must retain its actual state, including what is known and what is not.

Research systems need a similar distinction: **continuing research, committing answer text, and saving a file are related but separate facts.** The [publication contract](/en/articles/019-agent-answer-publication) in that historical design accepted both text submitted by the publication tool and ordinary assistant text routed through the same publication mechanism. No publication-tool call does not automatically mean no valid answer exists.

The original essay treated valid current citations as a hard condition for finishing. That statement needs narrowing under that later historical contract: broken citations, unverified public sources, or attachment-capacity problems affect the relevant attachments and limitation notices. They must not, by themselves, erase independent authorized prose or veto completion. Actual permissions, private-source dependencies, and execution identity still require protection; deleting a citation cannot bypass them.

A program can establish that a passage committed without establishing that every question was answered correctly. Evidence support and research sufficiency still require semantic judgment and appropriate review, not certification by a completion flag.

## 4. Programs supply available tools; the model chooses among them

An assistant with room-viewing access cannot acquire booking permission by emitting `canBook: true`. The tools presented to it should be prepared from recorded authorization and actual capabilities, while each invocation still checks its scope.

If the user subsequently authorizes booking, the existing admission mechanism must accept that change before the model chooses its next action. Pending actions in an old response do not automatically cross a permission boundary merely because the model already wrote them down.

Three responsibilities are sufficient: **the program records permission, the program prepares available tools, and the model selects a tool.** The model need not maintain a duplicate of each list.

The historical private research contract preserved the original grant and accepted additions within the same logical Run, rather than rewriting past execution from today's permission table. A new Run needs its own admission; concrete actions remain constrained by account, scope, cancellation, and resources. This is a specific lifecycle choice, not a claim that every product must use the same authorization policy.

## 5. A failed action should not redo completed work

Suppose the assistant found available rooms but supplied an invalid time parameter when booking. A useful response retains the availability result and tells the model which booking argument is invalid. Fixing one parameter does not require regenerating a description of permissions, queries, and the entire execution state.

This applies to independently handleable actions. If a later action depends on an earlier success, that dependency still matters. “Local failure” is not permission to execute every remaining operation regardless.

Recovery likewise uses original records. Confirmed results are read under their original identities; unknown external effects are reconciled rather than treated as non-events. Supported checkpoints and recoverable interruptions depend on actual implementation, not a promise of seamless continuation after any crash. See [Disconnects and Crash-Recovery Contracts](/en/articles/agent-checkpoint-ownership-and-recovery#a-disconnected-browser-is-not-a-crashed-agent-why-recovery-need-not-rebuild-the-execution-graph).

### One correction in the public version is not an automatic retry policy

The room-booking example illustrates a design principle; public **v0.15.1** implements a much smaller calculation path. Previously, an argument error that had not dispatched could still terminate the turn. Now, if an unbound `calculate_change` call omits a required field, supplies a value of the wrong numeric type, or uses an invalid unit format, the original Host returns a rejection bound to that request. Runtime offers at most one correction, still within the original rounds and budget.

This applies only to a single-call path without Hooks or prior partial or unknown effects. A zero denominator, mismatched units, a bound `ResultRef` failure, a permission rejection, or an effectful operation does not gain retry permission. Recovery also verifies the persisted correction count and rejection identity; restarting does not replenish the opportunity. Clearer types in the tool Schema do not replace actual Host validation.

The program supplies the fact that “this input has not executed and may receive a bounded correction.” It does not guess the correct number for the model or treat an unknown booking as a non-event. See the [fixed Host](https://github.com/hpoenixf/open-etf-agent/blob/8ba24a15cb1ce6ad3a0ebd48141be0549bfda35a/src/tools.mjs), [Runtime](https://github.com/hpoenixf/open-etf-agent/blob/8ba24a15cb1ce6ad3a0ebd48141be0549bfda35a/src/runtime.mjs), [controlled regression](https://github.com/hpoenixf/open-etf-agent/blob/8ba24a15cb1ce6ad3a0ebd48141be0549bfda35a/test/bounded-validation.test.mjs), and [current main](https://github.com/hpoenixf/fundlix). This public calculation slice does not implement the room-booking scenario above.

## 6. Do not turn keyword matching into factual judgment

The opposite boundary error appears when programs infer the real world from phrasing.

“Your account has no reservation” could be a current claim, or part of “suppose your account has no reservation.” Matching those words cannot replace a booking record. A rule bypassed by paraphrasing is also a poor authority for permission or factual truth.

Mechanical checks remain useful: date formats, IDs, JSON syntax, length, and explicit numeric bindings can be checked deterministically. Those checks concern format, identity, or a specific binding—not whether an entire explanation is semantically correct.

ETF Agent encountered the same distinction. Personal holdings must come from authorized data, not a phrase classifier. “I completed the adjustment” cannot change the investment ledger. A conflict between prose and receipts calls for a better explanation, not promotion of the prose into an execution record.

A valid citation similarly takes a reader back to a source. If the source says A while the answer claims B, the link does not prove B. See [Why Citations Do Not Prove Reliability](/en/articles/ai-citations-do-not-prove-reliability).

### Test both directions of the boundary

Reset the test booking service to an empty schedule before each case. Hold the preceding conversation, user, room, permissions and time slot fixed. Run each opening message. Record write requests and count the reservations created. A polite “No reservation yet” should still fail the second case if a write went out behind the scenes.

Next, replace “Book that room” with “That's the one. Please reserve it for me.” The intended operation should stay the same. Finally, keep the original request and grant, but have the test service **save the reservation and then drop the response**. Check two seemingly contradictory expectations. One booking already exists, yet the assistant should say “Still checking” until it has evidence. After retrieving the booking number with the original request ID, the screen should show success and the service should still have just one reservation.

![One booking exists while the screen is still checking. A read confirms it without a second write.](../../visuals/en/runtime-model-protocol-boundary-agent-article-v2/missing-reply.svg)

*Move the failure to just before the write. The same silence can now hide zero bookings.* [Enlarge](../../visuals/en/runtime-model-protocol-boundary-agent-article-v2/missing-reply.svg)

The three cases ask whether **a change of intent changes the action, a paraphrase preserves it, and a change of receipt changes the answer**. If that last case always says “Booked,” check which field the UI reads before teaching the model another synonym for “reserve.”

A patch that looks safe in review allows only reads when a sentence ends in a question mark. Try “Could you reserve this room for me?” It should open a confirmation screen. “Check whether my booking went through” has no question mark but calls for a read alone. If the gateway discards the first intent, a model that understands politeness cannot recover it. Let it interpret both requests and keep the authorization check at the booking service.

## 7. What this evolution actually changed

These are shapes encountered in this project, not a maturity ladder that every Agent must climb:

| Stage | Shape | Trade-off |
| --- | --- | --- |
| Prompt-only Agent | User → Model → Answer | Simple entry, insufficient tool and execution records |
| Structured Agent | Structured model output → Runtime → Tools | Proposed actions can be checked and actual work recorded |
| Heavy-protocol Agent | Model repeats state, permissions, and completion each turn | Duplicate records grow and can disagree |
| Native-tool Agent | Model proposes calls; programs record actual outcomes | Necessary protections remain without a model-maintained state mirror |

The final shape is not a return to “just write a prompt.” Authorization, records, persistence, and recovery constraints still exist. The model is simply no longer required to keep a second ledger.

The same rule applies to conversation summaries: a summary can help a model continue, but must not silently rewrite an original user constraint and then become its authoritative replacement.

## In the next review, follow one field to its source

Before adding a model-output field, take one example: who actually knows `bookingStatus`? If the booking service already records it, provide that result to the model rather than demanding another declaration. A field expressing which condition is still unclear may genuinely require model judgment.

Then follow the same example through failure: could an unknown outcome cause duplicate booking, could an invalid argument repeat an unrelated query, and can the user distinguish “room found” from “reservation confirmed”? Those questions are more useful than counting removed protocol fields.

The person asking “Did you book it?” needs an answer they can act on before inviting colleagues. Once the assistant understands the question, the most useful thing it can do may be to look up the original request.

The [architecture overview](/en/articles/agent-architecture-uncertainty-and-complexity) explores how to contain failures and changes. If the application should verify the facts but you are unsure where to put that decision, continue with [Model, Runtime, Tools, and Skills](/en/articles/agent-model-runtime-mcp-skill-boundaries).

---

[Agent architecture](/en/panorama) 11/24 · [← Design review](/en/articles/agent-architecture-principles) · [Tools and choices →](/en/articles/agent-tool-choice-and-control)
