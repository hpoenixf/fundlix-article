---
title: "Three Challenges of Agent Architecture: Uncertainty, Finite Resources and Complexity"
description: "From the landing point of an electron to a daily report that should stay quiet, eight design principles show which decisions a model can make, who can keep a promise, and when another safeguard can backfire."
article_type: panorama
readingBrief:
  takeaways:
    - "A model can change its research strategy. Permissions, the scope a user approved, and the effects of past actions need evidence independent of the model's account."
    - "Find the last moment at which someone can still change the outcome. Whoever decides at that point needs both the information to tell cases apart and the authority to act."
    - "Time, tokens and calls have separate limits. Running out of any one can change what the team can deliver."
    - "Let each component maintain the facts it can establish. Independent results can survive a partial failure. If a shared prerequisite fails, every dependent action must stop."
    - "Define success through the user's task, then compare changes on matched inputs. Testing a one-day mute also requires checking today's report, unrelated messages, and tomorrow's delivery."
  appliesTo:
    - "Designing agents that call tools, edit tasks, or work across days, especially when deciding which mechanisms to add, keep, or retire."
  notFor:
    - "The daily report is a design exercise. It describes no particular production deployment and supplies no estimates of reliability or performance gains."
---

<div><a id="the-two-challenges-of-agent-architecture-uncertainty-and-complexity"></a></div>

# Three Challenges of Agent Architecture: Uncertainty, Finite Resources and Complexity

Working on agents, I sometimes come to an awkward stop: I've found the request, recovered the exact words the model saw, and sent them again. This time it gets the answer right. As a front-end developer, I used to expect that recovering the conditions of a failure would usually make it repeatable.

Now imagine that the model tries to read someone else's account. I cannot accept that failure as just one more unlucky sample. How can engineers build a system whose actions remain reliable when its next decision is not fully predictable? It helps to start with an older question about prediction.

## 1. Where will the next electron land?

In [1814](https://catalogue.bnf.fr/ark%3A/12148/cb30739024c), Pierre-Simon Laplace asked his readers to imagine an extraordinary intelligence.

Suppose it knew every force at work in nature at a given instant, the positions of everything in the universe, and had the capacity to analyze all that information. The motion of the planets and the slightest movements of atoms would fall within its grasp. Past and future would lie open before it.

The imagined intelligence came to be known as Laplace’s demon. This famous statement of determinism appeared, fittingly, in *A Philosophical Essay on Probabilities*. [Laplace](https://fr.wikisource.org/wiki/Essai_philosophique_sur_les_probabilit%C3%A9s/Texte_entier) knew how little information real people had compared with the intelligence he imagined.

Picture a cannonball leaving the barrel. Ignore air resistance for a moment. Given its starting point, speed, direction, and a uniform gravitational field, you can calculate a parabolic trajectory. To refine your prediction, measure the wind and improve the model of drag. If the shot lands wide, my first instinct is to ask, **what did we miss when we took our measurements?**

Quantum mechanics offers a different answer to a similar-sounding question.

Watch Hitachi's [recording of single-electron interference](https://www.hitachi.com/rd/research/materials/quantum/doubleslit/). The researchers used an electron biprism to produce an effect familiar from the double-slit experiment. Electrons travel through the apparatus one at a time. A dot lights up here, another over there. The first few dots give little hint of the picture to come.

Let the experiment run. In some places the dots crowd together. Elsewhere the screen remains sparsely populated. Alternating bright and dark bands emerge.

![In the simulation, 12, 160 and 1,600 accumulated dots gradually reveal vertical bands.](../../visuals/en/agent-architecture-uncertainty-and-complexity/interference.svg)

*Dots are sampled from a chosen periodic distribution. The first twelve are identical in all three panels. The experimental recording is linked above.* [Enlarge](../../visuals/en/agent-architecture-uncertainty-and-complexity/interference.svg)

Pause the recording. Ask two questions.

Where will the next electron land? If we keep watching, which parts of the screen will accumulate more dots?

In this experiment, quantum mechanics gives us the probability of detection at different positions. The exact landing point of the next electron remains unpredictable. [Feynman devotes much of a lecture](https://www.feynmanlectures.caltech.edu/III_01.html) to explaining precisely what we can predict about such an experiment.

Model sampling and changes in the execution environment have entirely different causes from electron interference. Classical physics has long dealt in probabilities, and software engineers have long wrestled with concurrency, retries, and elusive failures. What interests me about this experiment is the distinction between two questions. **How well can we predict one event? How well can we understand the pattern across many events?**

Suppose someone asks whether several funds in their portfolio duplicate each other. The model might start by looking up the holdings. It might first ask whether the user cares about overlapping top positions or concentration in a single industry. Halfway through, it might notice that the disclosures are a quarter apart and go looking for a common reporting period. Several routes could lead to an excellent answer.

But if the model tries to read someone else's account, the system must stop it, even after ten thousand flawless runs.

That leaves engineers with a third question.

**Even if I can't write down in advance what the model will do next, what can I still promise the user?**

## 2. Can we control what we can't predict?

Even the user’s goal can emerge in conversation. “Do my funds overlap?” might be followed by “I’m worried all three are betting on the same industry.” A disclosure can be stale, a model can confuse two definitions, and an alert can arrive late. Asking the user clarifies the goal. A new disclosure can correct the facts. Neither establishes delivery.

Consider how [different kinds of uncertainty](/en/articles/agent-uncertainty) arise in a single morning. Imagine you subscribe to a daily portfolio report at eight. You read it in the app and get a push notification on your phone. At 7:50 this morning, just before a meeting, you send your assistant a message.

> Skip the push notification for today's report. Still make the report. Back to normal tomorrow morning.

We'll use this as a design exercise. You have one daily report, with one edition per day in the subscription's time zone. “Today” identifies today's edition, and the mute applies only to its mobile push notification.

Eight o'clock comes. Your phone stays quiet.

If you were the engineer responsible for the system, would you feel comfortable walking into that meeting?

Perhaps the report is ready and the system correctly skipped the notification. Perhaps the whole scheduled job has been disabled. Or perhaps your phone is offline and a message will pop up ten minutes from now when you join the conference room Wi-Fi.

Three cases. One silent phone. In the second case you need to restore the job. In the third it may already be too late to stop the message. Even the first case only accounts for this morning. Tomorrow’s notification is still due.

### How much does a silent phone tell you?

Put yourself at the help desk. Would you learn more by watching the phone for another minute or by asking, “Can you open today’s report in the app?”

The phone could stay quiet in all three cases. If the user can open the report, we can at least rule out the case where the job was disabled and no report was produced. Two possibilities remain. To tell them apart, look for a handoff to the push provider for this edition.

In [*A Mathematical Theory of Communication*](https://doi.org/10.1002/j.1538-7305.1948.tb01338.x) in 1948, Claude Shannon studied how to measure the choice involved in a message. Applied here, information theory asks us to specify what we want to know and then ask how much uncertainty an observation removes. Counting three possible explanations doesn’t give us a number of bits. We haven’t assigned probabilities. The [information theory essay](/en/articles/agent-information-theory) works through a sample you can check by hand.

![All three phones are silent. Opening the report rules out a disabled job. The handoff record separates a mute from an offline device.](../../visuals/en/agent-architecture-uncertainty-and-complexity/quiet-phone.svg)

*This example assumes three possible cases, normal access to reports and complete delivery records. Real failures can overlap. [Enlarge](../../visuals/en/agent-architecture-uncertainty-and-complexity/quiet-phone.svg)*

If the provider has already accepted the notification, can a perfect account of the handoff keep that phone quiet?

### Is there still time to act?

In 1948, Norbert Wiener published [*Cybernetics*](https://libraries.mit.edu/150books/2011/04/04/1948/), a study of control and communication in animals and machines. Think of steering a ship. The person at the helm can keep the vessel on course without predicting the direction of every wave. They need to see when the ship has drifted off course and turn the rudder in time.

“In time” is easy to overlook in [feedback control](/en/articles/agent-control-theory). A chart of yesterday's course makes an excellent aid to investigation. It does little for a ship that ran aground yesterday.

![A mute can prevent a push before the send claim. Past the cutoff, a local change alone gives no guarantee.](../../visuals/en/agent-architecture-uncertainty-and-complexity/feedback-window.svg)

*Assume a send claim closes the cancellation window. Section seven zooms in on the two writes competing at that boundary.* [Enlarge](../../visuals/en/agent-architecture-uncertainty-and-complexity/feedback-window.svg)

In 1956, W. Ross Ashby examined the law of requisite variety in [Chapter 11 of *An Introduction to Cybernetics*](https://ashby.info/Ashby-Introduction-to-Cybernetics.pdf#page=108). Following his line of thought, let's count the ways our system can respond to the request.

| Available operation | Generate today's report | Push today's notification |
| --- | :---: | :---: |
| Enable subscription | Yes | Yes |
| Disable subscription | No | No |
| What the user wants | Yes | No |

Suppose the scheduler reads the switch once at eight and uses that value for both generation and delivery. No matter how often you flip it beforehand, the last row stays out of reach. Send the whole conversation again, give the model ten more rounds to think, or switch to a model with better language comprehension. The options stay the same.

Add an operation that skips the push for one edition, and something gets simpler. Once the request has been confirmed, there is no reason to wake up the model at eight to ask whether to send the notification.

Count the distinct outcomes here. Three tools that flip the same switch still leave us with two outcomes. One tool with separate controls for generation and delivery could reach the third row. **Giving the system one more way to respond can save the model a great many decisions on the fly.**

Now reverse the experiment. Give the eight o'clock worker every action it needs. In two possible histories, one with a mute and one without, it sees identical jobs and has no way to read later changes. How would you program it?

Send, and you interrupt a meeting. Skip, and you let down someone waiting for a notification. Flipping a coin only changes which mistake happens more often. **If two situations demand different responses, someone must be able to tell them apart while there's still time to act.**

A worker with access to the latest agreement can make that decision. What happens when we check the result? Suppose it's just past eight, the report is ready, but the reader can't open it in the app. If time permits, repair the link to the saved report and check again through the reader's authorized entry point. Now an observed discrepancy has changed the next action. That's feedback at work.

But what if the notification was already in a queue at 7:49? Will our new switch still work?

Hold that thought. To answer it, we'll have to find out who still has the last chance to say “don't send.”

## 3. Do we have enough resources once we know the facts?

Set the mute aside. Another request is due at eight. The user wants a line-by-line comparison of 50 fees across two reports. Assume we have verified the amounts, units and periods, and the comparison code works. The required format calls for a separate model-written explanation per row, each at least 40 output tokens long.

The remaining output allowance is 1,200 tokens. Even with perfect packing, the 50 explanations require at least 2,000. Checking every source again or shrinking the program to one function leaves the same 800-token gap.

If the user wants to know which fees rose, the program can isolate the three increases and ask the model to explain those. If an auditor needs every line explained, ask for a larger allowance or export the complete table directly from the comparison program and say which explanations remain due. Quietly turning fifty rows into three changes the assignment.

Time can be the limiting factor too. Suppose the combined output of all concurrent requests cannot exceed twenty tokens per second. Even with a 20,000-token allowance, we cannot produce 2,000 tokens in sixty seconds. Ten more minutes will not pay for another lookup when the spending allowance is gone. **Finite resources can make a goal unreachable even when all the facts are known.** A budget allocates resources. It cannot create them.

That is why [the last lookup deserves a decision of its own](/en/articles/agent-decision-theory). An extra source might increase confidence in a figure. What if consulting it costs the only chance to reach the user before they leave? [Resource governance](/en/articles/agent-runtime-constraint-governance-v2) must show the decision maker what remains and prevent concurrent tasks from spending the same allowance twice.

<div><a id="_3-how-much-complexity-have-we-created-trying-to-control-the-model"></a><a id="3-how-much-complexity-have-we-created-trying-to-control-the-model"></a></div>

## 4. How much complexity have we created trying to control the model?

Suppose the first version consists of one scheduled routine. At eight it fetches holdings, generates the report, saves it, and sends a notification. It works beautifully until someone asks for a quiet morning.

There are several tempting places to make the change. The chat handler sees “skip today” and sets a flag on the job. The scheduler checks the flag and skips delivery. The retry worker gets another check so it won't send a supposedly missing message later. Then someone adds email, and it turns out the flag says nothing about which channel the user meant to silence.

Now a new requirement lands on your desk. A traveler wants to keep receiving reports on the original subscription clock while visiting another time zone. How many places will you have to change the calculation of “today”?

A stronger model may understand “I’m in New York, keep my usual Shanghai time” on the first try. The old workarounds still run. The chat handler converts the time using the phone’s clock and the queue converts it again using the subscription. Understanding the request perfectly does little good when two other components still reinterpret it.

In [a 1972 paper on decomposing systems into modules](https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html), David Parnas compared two ways to build a keyword index. One followed the steps of the process, with separate modules for input, circular shifts, sorting, and output. The other began by identifying difficult design decisions and decisions likely to change, then hid each behind a module boundary. Other modules could ask for the contents of a line without knowing how it was stored.

Back to the report. If the subscription component resolves “today” to one specific edition, the retry worker can use that edition without learning the rules of time zones. If we change push providers, we may need new code to interpret delivery receipts. The code that works out which edition is due can stay put.

That is what [information hiding](/en/articles/agent-software-design) buys us here. We can keep a changeable decision in one place and expose the result that others actually need.

The two goals pull in apparently opposite directions. To prevent an unwanted notification, the sender **must be able to see** that this edition is muted. To keep a future change local, the sender **shouldn't need to know** how the system worked out what “today” meant.

The eight principles that follow grew out of trade-offs like these. The first four follow a request to see where we can grant discretion and where we need constraints. The next four take a longer view. Add a channel, lose a dependency, or replace a framework. How much of the original promise survives? [Information theory, decision theory, control theory and software design](/en/articles/agent-theory-overview) give us four questions. Which cases must we distinguish? Which action is worth taking? When can we still act? Who should own a rule? The authority to grant access, the acceptability of partial results, and the cost worth paying for rare cases still require product decisions and engineering judgment.

<div><a id="_4-managing-uncertainty-starts-with-what-the-model-has-to-work-with"></a><a id="4-managing-uncertainty-starts-with-what-the-model-has-to-work-with"></a></div>

## 5. Managing uncertainty starts with what the model has to work with

In [a design review](/en/articles/agent-architecture-principles), scarce resources surface across the principles. Which exact words survive a shorter context? Could one more retry spend the last chance to deliver? We’ll follow one request and then look at the longer life of the system.

### 01　Let the model interpret intent and the system establish facts and enforce rules

“Don't give me a nudge today. Go ahead and put it together.” There's no mention of a notification or a cancellation. Keyword matching could easily miss it. Give the model the sentence and the conversation about the daily report, and it has a chance to understand.

Now try “Don't bother putting today's together.”

A few words changed. The second request would stop the very thing the first one asks us to preserve. Label both “cancel” and the tool designer has quietly made a decision for the user.

The model can propose an interpretation. The program has to check which report belongs to this account, whether the user can modify it, and whether there's still time to change this edition. If the account has two reports and the conversation identifies neither, one question beats picking the most recently used one.

This division of labor works in both directions. Keep a string of keywords from settling the meaning too early. Also keep the model from [declaring that an operation succeeded](/en/articles/runtime-model-protocol-boundary-agent-article-v2) on the strength of its own prose.

### 02　Give the model the choices it needs and remove the ones it doesn't

We now know the user wants the report produced as usual, with just this push suppressed. A tool that can rewrite an entire subscription could certainly do the job. But to skip one push, the model might have to resubmit the delivery time, portfolio scope, and whether the subscription continues tomorrow. A mistake in any one of those fields becomes an edit the user never requested.

A narrower operation can take just the verified subscription, edition, and channel. All other fields stay untouched. If an existing interface can already change that one thing in isolation, use it.

There's another option worth keeping. If the provider has already taken the notification and offers no way to withdraw it, the assistant needs to be able to stop and explain that it's too late. Force it to choose between “success” and “stop sending from tomorrow,” and you've given it a choice between two errors.

Tools first change what a system can observe and do. A search-only assistant may lack a verifiable current quote; adding a timestamped market-data API creates another path to evidence. But an additional tool also adds a choice, and whether to use it depends on the current information gap. To decide [how much a tool should leave to the model](/en/articles/agent-tool-choice-and-control), try a counterexample. Remove an option, pick a real request that might need it, and see whether the remaining actions can still deliver.

Ask the same question one step later. At 07:49 the system checked and found no mute request. That finding was correct. If the job remembers it and acts on it at eight, what good is the user’s request at 07:50?

Two quite different things can disappear. A confirmed mute rules out “send as usual” as an answer. Handing a message to an irreversible channel early takes away the ability to withhold it. The first improves our judgment. The second costs the user a chance to change their mind. **After each step, did we rule out a wrong answer or lose a move we might still need?** [Part two on control](/en/articles/agent-memory-and-control-order) tests the effects of memory and order separately.

### 03　Treat context as a workspace and keep the sources of facts available

The most dangerous word in tomorrow's conversation may be “today.”

Store “the user doesn't want the report today” in long-term memory. When the agent reads that sentence tomorrow, the word “today” will have moved. Sending the model the entire original conversation verbatim doesn't automatically solve the problem either.

Resolve the word to a particular edition when the request is accepted. For instance, skip only the mobile push for subscription 42's June 12 morning report on Shanghai time. Link the original request to that change. Tomorrow, if the user asks about the missing notification, we can recover the agreement. If the job simply needs to decide whether to send, it need only check for an exception applicable to June 13.

The same information is useful at different levels of detail for different tasks. A single mute flag may suffice to stop the send, yet tell you nothing about who changed the setting or when. [Before compressing context](/en/articles/agent-context-governance-principles), know which questions it will have to answer.

<div><a id="_04-distinguish-a-proposal-approval-execution-and-actual-effect"></a><a id="04-distinguish-a-proposal-approval-execution-and-actual-effect"></a></div>

### 04　Proposal, Approval, Execution, Effect and Goal Attainment Are Distinct Facts

Suppose the user approves the change on a confirmation card. The client sends the request. The connection drops.

The change may have been written and the receipt lost. Or the connection may have failed before the request reached the service. Both look like a timeout in chat.

Give the change a stable identifier so the agent can look up the outcome first. If the service allows a safe retry for the same identifier and the same intent, that's another option. If neither lookup nor safe retry is available, the outcome remains unknown. We can't promise silence on that evidence.

Even a confirmed change warrants only “The mute is set for this edition.” At eight, the report and the suppressed notification each need evidence of their own. [Publishing an answer](/en/articles/019-agent-answer-publication) poses the same problem. There's a distance between the model writing its last word and the user getting the result.

Now introduce a deliberate bug. The system disables push notifications **permanently**. The write has a receipt, today’s report opens and the phone stays quiet. What goes wrong tomorrow morning?

The change took effect. That very success broke the promise to resume tomorrow. At 7:50 we can check whether the recurring subscription is intact. Actual delivery of the next edition will need evidence from tomorrow. Keeping those claims separate lets us tell the user exactly what we have done today.

Approval may already be in place. A single local transaction can confirm both execution and effect. Making these distinctions needn’t add more confirmation dialogs.

<div><a id="_5-managing-complexity-means-keeping-one-new-rule-from-spreading-everywhere"></a><a id="5-managing-complexity-means-keeping-one-new-rule-from-spreading-everywhere"></a></div>

## 6. Managing complexity means keeping one new rule from spreading everywhere

### 05　Put complexity where the knowledge to handle it lives

A user asks support, “You said it was muted. Why did my phone still buzz?”

If the chat service, scheduler, and push service each have a field called “success,” which one should support look at?

The subscription component knows which edition the user changed. The reporting component knows what it generated and whether the user can open it. Delivery knows when a notification was held back or which channel accepted it. A support screen can join those records by edition without inferring the answer from a chat transcript.

Here's the difference from the first principle. Replace the model entirely with a mute button and you can still have three conflicting reports of success. [Dividing responsibilities among software components](/en/articles/agent-model-runtime-mcp-skill-boundaries) takes work of its own.

### 06　Limit a failure to what actually depends on it

If the push service goes down, the user can still open today's report in the app. The report generator has no reason to wait for a phone to reconnect.

Now change the failure. We can't establish whether the account has permission to read the holdings. Both the report and its notification must stop. Pulling together a report from cached holdings would bypass a prerequisite shared by both.

Change it again. The sender temporarily can't read the mute record. For a daily report that tolerates a late notification, we can preserve the report, hold the push, and check again within the delivery window. Once the window closes, record a missed delivery. Don't send two editions together tomorrow. An urgent alert with a different time commitment would need its own policy.

[How far a failure should reach](/en/articles/agent-veto-authority-and-run-termination) depends on actual dependencies. The fact that two pieces of code happen to share a function tells us little about which results a user must lose together.

### 07　Draw boundaries around reasons for change so components can evolve independently

At ten tonight the team plans to switch models. A tester proposes a case. “Will the report arrive tomorrow at eight?”

That's a good regression test. It can catch a subscription lost in the rollout or a one-day mute accidentally extended into tomorrow. It might even score full marks with the new model completely switched off.

The old model was the one that understood the request.

To test the new model, ask again after the switch. To test a handover, set a mute in the new version and let the old version take over delivery for that edition. If the old version can't understand the new rule, teach it to read the rule first, or leave unfinished work with a version that can. Rolling back code blindly could release the very notification the user silenced.

The strongest test of [independent evolution](/en/articles/agent-independent-evolution-panorama) often comes when each version does half the job.

### 08　Use the simplest mechanism that meets the requirement

To give the user one quiet day, it seems natural to switch off push now and turn it back on tomorrow morning.

That gives us another job to run overnight. What if it never runs? Worse, suppose the user changes their mind at nine tonight and disables push permanently. What gives the morning job the right to turn it back on?

If requests concern a single edition, an exception on that edition is enough. The standing subscription remains intact. Tomorrow follows whatever setting is in force then. We've removed one write and one opportunity to overwrite a later decision.

There is a cost. Every delivery needs to know the relevant edition and its exceptions. If the current delivery record can already represent that reliably, skip the separate rules service. Consider factoring out shared rules when users actually need holidays spanning several subscriptions and different schedules for different channels. Even then, count the time added to ordinary requests, the places an investigator must look, and the cost of retiring the old implementation.

When estimating the [long-term cost of a new mechanism](/en/articles/code-cheaper-systems-harder-to-evolve), a good opening question is whether we can design away tomorrow's restore operation altogether.

Principle two concerns the actions available to the model now. Principle eight asks how much machinery the system must maintain to offer them. After a model upgrade, replay difficult requests with a prompt, skill or fixed sequence removed in turn. Keep the simplifications that hold up. We still need permission records and actual receipts to know who may mute an alert and which edition was skipped.

<div><a id="_6-turn-the-clock-back-to-7-49"></a><a id="6-turn-the-clock-back-to-749"></a></div>

## 7. Turn the clock back to 7:49

Back to our unfinished question. To deliver on time, the system put a push job in its queue at 7:49. The user asked for silence at 7:50.

If “send” was decided at enqueue time and the eight o'clock worker simply follows instructions, the mute record can be perfectly correct and the unwanted notification can arrive in the meeting right on time.

A conventional button often starts with a known action and structured parameters. An agent must first turn phrases such as ‘today’ and ‘tomorrow as usual’ into a concrete edition; a further turn, a lost acknowledgement or an autonomous retry may produce another tool call for the same intent. This is why the classical concurrency problem is especially visible in an agent: the system must resolve the subscription, edition, channel and operation identity before admitting a change, rather than trusting the model to remember what was decided.

Follow one notification through the system to find where the decision belongs.

| Time | Event | What we can establish |
| --- | --- | --- |
| June 12, 07:49 | A push job for this edition enters our queue | The job is due at eight. The decision to send can still change. |
| 07:50 | The user requests a mute and the subscription service accepts it | The exception is in force for the mobile push of this edition only. |
| 08:00 | The report is generated and the sender takes the job | The report is in the app. The sender skips the push under the exception and records why. |
| 08:01 | The same job is picked up again | It's still the same edition. A retry can't bypass the mute. |
| June 13, 08:00 | The next report is generated under the standing subscription | Barring a later change, normal delivery resumes. |

If you've written concurrent code, you may already have spotted the gap in this table.

Suppose the sender has just checked that there's no mute. The user presses Confirm before the sender actually sends. The two operations are a blink apart. Which one wins?

Move the check to the line before the send and the gap is still there.

One workable design lets “accept a mute” and “claim the right to send” compete on the same authoritative record. Identify it by subscription, edition, and channel. Both operations can proceed only while the decision is pending. A conditional database update can let one of them win. The subscription service identifies the edition and waits for the mute to commit on that record before confirming it to the user. If it saves “muted” in its own table, confirms the change and sends an update to the delivery service later, the gap has simply moved from between two lines of code to between two services.

- If the mute wins, the sender can no longer claim that edition. Both earlier queue entries and later retries must honor the decision.
- If the sender wins, the product treats that moment as the cancellation cutoff. The interface must explain that it can no longer guarantee interception. It still can't say the user has received the message.

![Only one update can claim a pending delivery. A send claim is not a delivery receipt.](../../visuals/en/agent-architecture-uncertainty-and-complexity/delivery-cutoff.svg)

*The two updates compete on the same pending record; neither a successful send claim nor a missing acknowledgement is a delivery receipt.* [Enlarge](../../visuals/en/agent-architecture-uncertainty-and-complexity/delivery-cutoff.svg)

Try an easily missed test. The mute wins, but the confirmation page times out. The user presses the button again. This time the update affects zero rows. Should the page say “too late”?

No. A previous mute and a successful send claim both mean the decision is no longer pending. Read back the authoritative record and, using the stable change identifier from principle 04, check the recorded outcome of this exact request and its bound subscription, edition and channel. Seeing ‘muted’ alone proves a current state, not which request wrote it. If another device or a later allowed change has since altered the state, distinguish the original request's proven effect from the current decision. Without that evidence, the outcome of this request remains unknown; do not turn the retry into a new change or promise delivery. The fourth principle thus becomes a specific error-handling rule.

This is a deliberately conservative cutoff. It orders two decisions, but the database write and the external push remain separate actions. The worker could crash after claiming the send. The channel could accept it and lose the reply. Recovery still has to identify the same delivery, reconcile channel records, and decide whether a retry is safe given the channel's actual duplicate protection.

A channel that supports recall might allow a later cutoff. If we had handed the job to a channel with no recall at 7:49, no clever local write at 7:50 could stop it. To give the user more time to change their mind, we could delay the handoff. That leaves less margin for an on-time delivery.

Now we can put a time on “skip today.” **An architectural decision can turn on the instant between a user still being able to change their mind and a system losing the ability to take an action back.**

<div><a id="_7-how-do-we-know-we-got-it-right"></a><a id="7-how-do-we-know-we-got-it-right"></a></div>

## 8. How do we know we got it right?

### Define success through the user's task

Try a small experiment. Stop the delivery worker in the test environment and run “skip today” again. If the test still gets full marks, fix the test first.

Use a clock you control. Prepare one muted daily report and an unrelated notification for the same account. Route them to a test channel that records every send attempt. Run through the agreed delivery and retry window, then advance the clock a day.

| What to check | Expected evidence | Defect it can expose |
| --- | --- | --- |
| Today's report | The user can open the right edition in the app with the original portfolio scope. | The whole subscription was disabled. |
| Today's push | A skip record cites this edition's exception. No send attempt for it reaches the test channel. | An old queued job escaped, or the sender never ran. |
| An unrelated notification | The same test channel gets the expected message. | The mute silenced the entire account or channel. |
| Tomorrow's report | With no further changes, the next edition is generated and delivered. | A temporary request became a permanent preference. |
| A permanent opt-out tonight | In a separate run, tomorrow's report is generated and push stays off. | A restore job overwrote the user's later decision. |

Run both orderings of the mute and the send claim. A late request must get a truthful answer about whether there's still time. Missing the cancellation window and accepting a cancellation only to send anyway are very different experiences.

The test channel tells us whether the system tried to send. A product promising arrival at a real device needs end-to-end evidence of that outcome too. As the [end-to-end argument](https://web.mit.edu/saltzer/www/publications/endtoend/endtoend.pdf#page=5) reminds us, the level at which an acknowledgment suffices depends on what the user ultimately needs. This is often the missing step [between fixing bugs and accepting a finished task](/en/articles/032-ai-development-from-bug-loop-to-task-convergence).

If the agreement also requires an answer within ten seconds, no change to another subscription and at most one paid lookup, check these alongside the mute. Compare speed and token savings among the options that pass.

### Use controlled comparisons to establish what helped

Suppose we changed both the model and the sender and saw fewer unwanted messages. Which change deserves the credit?

First test them separately. Give the old and new models the same user messages and subscription snapshots. Can they distinguish “skip push” from “skip generation”? Then bypass the model. Give the old and new senders the same confirmed mute, holding queue contents, clock, and operation order constant. See where an unwanted send escapes.

Then put the parts back together. Where the combinations are compatible, keep the old model and old sender as a baseline. Change the model alone, the sender alone, and both together. A new model might correctly express “this edition only” while an old sender understands only “turn off permanently.” Two isolated tests could easily miss that mismatch.

Separate requests made a day ahead, requests made after enqueueing, and requests that arrived past the cutoff. Compare like cases within each group.

Take a deliberately simple example. Both versions handle every advance request correctly. Both get half the requests made after enqueueing right. Give the old version 10 advance requests and 90 queued ones, and it scores 55 out of 100. Reverse the mix for the new version and it scores 95. A forty-point gain, with no improvement on either task.

![The scores rise from 55 to 95 just by swapping the mix of early and queued cases.](../../visuals/en/agent-architecture-uncertainty-and-complexity/case-mix.svg)

*Recalculate the totals after giving each version the same proportion of early requests.* [Enlarge](../../visuals/en/agent-architecture-uncertainty-and-complexity/case-mix.svg)

Even with matching cases, a total can hide a regression. Lay the two results for each request side by side. Start with the cases the old version got right and the new one missed, then look at the reverse. If a fix restores a missing notification but breaks a confirmed mute elsewhere, the two cancel out in the score. The promises you made to users still determine whether you can ship.

Keep timeouts and unanswered requests in the record too. When checking whether ordinary notifications got slower, make sure the slowest ones, still unsent at the deadline, haven't dropped out of the comparison.

That's the point of [controlling nuisance factors](https://itl.nist.gov/div898/handbook/pri/section3/pri332.htm) and [measuring whole-system gains](/en/articles/local-improvement-is-not-system-progress). Feedback shows where results diverge from a goal. A well-designed comparison gives us a chance to explain why that gap changed.

## Closing thoughts

Look at the detector screen once more.

From one dot, it's hard to tell what pattern will emerge. Once the bands come into view, it's easy to forget that each was built from individual events.

Engineers have to keep moving between those scales. It takes a collection of tasks to see which requests a model tends to misunderstand. To find out whether we could still have saved one particular request, we have to recover what the agent saw, the tools it could use, and the decisions it had already made.

I'm happy to let a model choose which source to consult first and try a different question when it finds a gap. As for the person who walked into that meeting at 7:50, they asked for just three things.

Today's report, ready when they open the app.

A quiet phone in the middle of the meeting.

Tomorrow at eight, business as usual.

If the model is already good enough, how much worthwhile work is left for engineers?

In [the next essay](/en/articles/what-engineers-add-to-capable-models) the same model gives opposite answers in two systems. What made the difference?

[Find the architecture principle or evaluation method that fits your problem](/en/principles)

---

[Agent architecture](/en/panorama) 02/24 · [← Engineering overview](/en/articles/agent-engineering-overview) · [Uncertainty →](/en/articles/agent-uncertainty)
