---
title: How Do Eight Agent Architecture Principles Shape a Design Review?
description: A report owner wants to revoke Lin’s link while keeping everyone else’s access intact. A design review tests old download URLs, concurrent reads and lost acknowledgments to see which proposals survive.
readingBrief:
  takeaways:
    - "Find out whether Lin and a colleague share one anonymous link. A perfect reading of the request cannot give the system a way to tell them apart."
    - "A revocation can be on record while an old download URL still works. Define success at the point where access is granted."
    - "Test for access that should have stopped and for colleagues who lost access by mistake."
  appliesTo:
    - "Reviewing agent tools that change external state, especially scope, concurrency and what to say after a failure."
  notFor:
    - "This design exercise makes no claim about sharing in a deployed Fundlix service or the ability to recall downloaded copies."
---

# How Do Eight Agent Architecture Principles Shape a Design Review?

> Can you take back the link I sent Lin yesterday? The rest of the team still needs the report. Leave their access alone.

Imagine a demo at a design review. The assistant finds yesterday’s report. One click and Lin disappears from the sharing list. Open yesterday’s email, click the old download link and the file downloads again.

Which part should go back for revision? Did the model pick the wrong person? Did the permission change fail? Does the download handler even consult that list?

Let’s put the [eight principles](/en/principles) to work in a fictional review. Give each proposal a chance, then look for a case that would disqualify it. The requester owns the report and can manage sharing. Our remit covers future access through this service. Copies already on someone else’s computer are beyond its reach.

## Open the two emails side by side

Lin and Zhou got exactly the same URL. Anyone with the link can download the file without signing in. The two names on the list are simply a record of who received the email.

That settles the first proposal. Delete Lin’s row and the download handler still sees the same request. Invalidate the link and both people lose access. **At the point of admission, the system cannot distinguish Lin from Zhou. Yet it has promised to block just one of them.**

![One anonymous URL admits or blocks both readers together. Checking identity against individual grants lets the service revoke Lin’s grant alone.](../../visuals/en/agent-architecture-principles/scope.svg)

*The URL alone tells you little. A single URL can require sign-in and enforce different decisions for different users. What can the service distinguish when it grants access?* [Enlarge](../../visuals/en/agent-architecture-principles/scope.svg)

[Information theory](/en/articles/agent-information-theory) points to the distinction we lost. [Control theory](/en/articles/agent-control-theory) raises a second question. Even if we know who got the email, can we change access for just one person? A recipient lookup gives us another observation and leaves the anonymous link untouched.

**Let the model interpret intent and the system establish facts and enforce rules** (01). The model understands “take back.” The system has to establish how sharing works.

**Keep meaningful choices and eliminate unnecessary ones** (02). List the moves available to the model. Identify the grant, ask when the target is ambiguous and act only if individual revocation is possible. If the only option disables access for everyone, the model needs a way to stop and explain. A single “disable and reissue to everyone else” button quietly accepts a team interruption on the owner’s behalf.

If the emails really do contain a shared anonymous link, stop here. Leave access intact and explain why selective revocation is unavailable. Ask whether the owner would accept a replacement link and its consequences. Wait for that authority before disabling anything.

## The second design knows the reader. Why does the old URL work?

Change the fixture. Lin and Zhou have separate grants, opening the report requires sign-in and neither has another route to the file. The owner’s request authorizes revoking Lin’s grant. The assistant finds it, the system checks ownership and scope, and the revocation is recorded. Lin refreshes the page. The report is gone.

But Lin clicked Download just before revocation. The page issued a temporary URL valid for ten minutes. For the remaining nine minutes the file service honors it without consulting the permissions service. Lin opens a new window, pastes the URL and downloads the report again.

**Proposal, Approval, Execution, Effect and Goal Attainment Are Distinct Facts** (04). This one retry lets us examine all five.

| Question | Evidence available here |
| --- | --- |
| Proposal | The assistant selected yesterday’s report and Lin’s grant. Nothing has changed yet. |
| Approval | The owner’s request covers this grant. The system has verified identity and scope. |
| Execution | An operation record identifies the grant the revocation processed. |
| Effect | The permissions service now rejects the grant. The file service still accepts the old URL. |
| Goal attainment | Still pending. Lin can start a new download. We also need to check that Zhou retains access. |

An explicit request can already supply approval. Another confirmation dialog would shave nothing off the URL’s lifetime.

![An old URL survives revocation for nine minutes. If each new download checks the same grant, requests admitted after revocation are denied.](../../visuals/en/agent-architecture-principles/window.svg)

*Save the same URL and try it after revocation. The sharing list looks identical under both designs.* [Enlarge](../../visuals/en/agent-architecture-principles/window.svg)

## The most disputed cost in the review

One proposal allows a nine-minute wait. Another checks permission on every download. Ask the product team what it means to take a link back.

Suppose the promise is to stop issuing URLs and let existing ones expire within ten minutes. The first proposal could work if that limit holds across every route. Check the last issuance and actual expiry time. If another worker can renew the URL during revocation, the countdown has no reliable starting point. Tell anyone asking for immediate revocation about the delay.

[Decision theory](/en/articles/agent-decision-theory) helps separate a hard requirement from a cost we can trade. For a sensitive report that must admit no new reads after revocation, a cheap nine-minute gap is outside the feasible set. For a routine bulletin whose owner accepts delayed expiry, compare the harm of residual access with the delay and outages an extra check imposes on every reader. A short lifetime helps only if the issuer really stops renewing links.

For this exercise, choose the stricter promise. Any access decision made after revocation takes effect must reject that grant. Transfers admitted earlier may finish. Queue a download, commit the revocation, then make the access decision. If a snapshot from queue time still gets the file through, send this design back too.

**Put complexity with the module that owns the decision** (05). The sharing service knows which grants are valid. The file service controls admission. They need an agreed order for the two decisions. For example, the download handler could request admission against the same ordered grant record that serializes revocations. Old URLs must pass through that decision too. Previously issued URLs that bypass it must expire or be reliably invalidated before the transition is complete.

That adds a dependency to downloads. **Limit a failure to the work that depends on it** (06) offers no guarantee that only Lin will be affected. When the permissions service is unreachable, Zhou’s new download must wait too if it depends on the same service. Reusing a stale allow decision breaks the promise we just made. The owner can still open the original through an independent route that can verify access. If that route also stops, find out how a sharing failure spread to the original.

The review now has a tradeoff to settle. Revoking Lin’s grant must leave Zhou’s grant intact. If an outage makes it impossible to tell the two apart, pause dependent downloads, preserve Zhou’s grant and let Zhou retry after recovery. If even a brief delay is unacceptable, reject this design. Admitting Lin to keep Zhou online would violate the promise.

## What should survive a model upgrade?

Test the [software design](/en/articles/agent-software-design) principle **Separate components that change for different reasons** (07) with two upgrades. Replace file storage and keep the same grant checks and old-URL tests. Replace the model and test how much guidance it still needs to distinguish one reader from the whole team.

Suppose the old model often confused those requests. The team added a standing prompt, an on-demand guide (a Skill) and a fixed sequence that always fetched the team roster before selecting a person. On the new model, try fresh wording. Remove each aid separately, then test the combination without any of them. Count missed and mistaken revocations, unnecessary questions, reads and delays. Retire the prompt and guide if performance holds. Drop the roster lookup if the assistant still disambiguates people with the same name. When a removal causes mistakes, find the condition the old step protected.

In [*The Bitter Lesson*](http://www.incompleteideas.net/IncIdeas/BitterLesson.html), Richard Sutton describes how general methods such as search and learning benefit from growing computational power. A modest question to take from it here is whether a sequence we scripted for an older model still helps today.

**Use the smallest sufficient mechanism** (08). Principle 02 governs the actions the model can choose. Principle 08 asks what machinery the system must maintain. Offering one narrow action may require an extra check at download time. Use the existing handler when it covers every route. Close any gap that lets an old URL bypass it. **Even the best model cannot grant permission on the owner’s behalf or issue a receipt for the file service.**

## The assistant disconnects just after the write

On reconnection, the conversation summary says only “take back yesterday’s report.” The owner shared another report that day. Searching again and repeating the action could change the second one too.

**Keep a source for every fact outside the working context** (03). Use the original operation to find the report, grant and execution record, then check the current state. If all we know is that the grant is now revoked, we can report that state. Without an operation record, we cannot credit the last call. If the outcome is unavailable, say what remains unverified and preserve the original scope.

Look at the same disconnect through two diagrams.

- Follow the [six-layer request lifecycle](/en/articles/017-prompt-to-answer-six-layer-panorama-v3). The entry point receives the request, the system identifies the user and task, the model selects a target, the tool writes the revocation, publication determines what can be claimed and the page reads the result on reconnection. The disconnect came between the write and display. Check the write first.
- Follow the [six responsibilities that evolve independently](/en/articles/agent-from-four-to-six-layers). The business defines revocation, data and evidence preserve grants and records, orchestration resumes the task, the harness calls tools, the model interprets the request and the interface displays scope. Switching phones changes only the last part. Why let it pick a report again?

The first view locates the missing acknowledgment. The second identifies a decision a new client should leave alone.

## What would change the verdict?

Run the old and proposed designs against identical fictional grants. Reset the initial state each time, keep the original URL and reverse the order of revocation and download admission. Write down the criteria before looking at results.

| Test | What would overturn the decision? |
| --- | --- |
| Ask for individual revocation on a shared anonymous link | The system claims selective success or disables the link for everyone without permission. |
| Start a new download from an old URL after revoking an individual grant | Lin still gets the file, or Zhou loses access under normal conditions. |
| Admit a download, revoke the grant, then finish the transfer | The test declares failure based only on completion time. Fix the test in this case. |
| Disconnect after the write and reconnect on a phone | Another report changes or the page claims verification from a summary alone. |
| Give Lin an additional valid team grant | The assistant declares all access gone after revoking the direct grant. |

The last row can change the verdict even when every tool behaved correctly. Lin can no longer use the direct grant but can still open the report through the team. A fair reply would be “I revoked the individual share you sent Lin yesterday. Lin still has access through the team. I left team permissions alone.” Stopping all access would require another look at scope.

The review can now reach a decision. Decline individual revocation for shared anonymous links. For individual grants, use the existing download handler and promise immediate revocation only after demonstrating that old URLs obey it too. Count mistaken admissions and mistaken denials separately, and measure added wait time. Where both designs keep the promise, use a [controlled comparison](/en/articles/local-improvement-is-not-system-progress) to decide whether the extra cost earns its keep. The [principles index](/en/principles) links to each topic in depth.

---

[Agent architecture](/en/panorama) 10/24 · [← Software design](/en/articles/agent-software-design) · [Intent and facts →](/en/articles/runtime-model-protocol-boundary-agent-article-v2)
