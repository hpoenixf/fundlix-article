---
title: "Moving Friday’s Appointment: Four Questions for an Agent"
description: "A user wants an earlier appointment without losing Friday’s slot. Use information theory, decision theory, control theory and software design to examine evidence, cost, feedback and responsibility."
article_type: panorama
readingBrief:
  takeaways:
    - "When two cases require different actions, check whether the system can distinguish them and whether another lookup is worth its cost."
    - "A lookup takes time away from action. Keeping an existing appointment depends on the operations the service actually guarantees."
    - "An adapter can hide a provider’s protocol while exposing exactly how the existing slot is protected and when to reconcile."
  appliesTo:
    - "Readers who want to bring four theoretical perspectives to a single design review."
  notFor:
    - "These fictional services illustrate different guarantees. No actual booking platform is assumed to support an atomic change."
---

# Moving Friday’s Appointment: Four Questions for an Agent

> Could you move my Friday afternoon appointment to Wednesday morning? It’s fine if you can’t. Whatever you do, don’t lose Friday.

Suppose the agent already has three tools for the booking service. Check availability, cancel, book. One Wednesday slot has just opened up.

Would you add an instruction telling the model to protect Friday at all costs, or take away the cancel button for now?

I’d take away the button for now. A model could understand the request perfectly and still find a plausible sequence. Cancel Friday, then book Wednesday. Someone else books Wednesday between those requests. By the time the assistant tries to recover Friday, that slot is gone too.

The user asked for a change. What can our integration actually do?

**Three questions follow this particular booking.** Information theory asks what a receipt tells us. Decision theory asks which lookup is worth making. Control theory asks how we can adjust in time as results come back. **The fourth question outlasts the booking.** When we switch providers next month, can we still keep today’s promise? Software design determines where that promise lives and what has to change with it.

## Find the distinction that matters

Give two assistants the same line from two versions of a booking service.

> Wednesday, 9:30 a.m. · 1 place available

Service A lets someone hold two appointments at once. Service B allows one per person. Both expose availability, booking and cancellation. Does the line on the screen tell us which action to take?

On A, if the user permits a temporary overlap, book the new slot, check the person, time and status, then deal with the original booking. B will reject a second booking. Without an operation that protects Friday during a change, the three buttons on B can’t guarantee what the user asked for.

Refresh “1 place available” every second and the difference between the services stays invisible. Look up whether one person can hold two bookings and we learn something useful. Even on A, a failed cancellation could leave the user holding both. Find out whether that’s acceptable and whether it incurs a fee.

[Information theory](/en/articles/agent-information-theory) helps us ask a precise question. Which unknown does this observation tell us about? Which cases can we distinguish? The number of bookings one person may hold and the number of places left in a session are different variables. The user’s willingness to pay a second deposit is a separate question again.

## What deserves the last lookup?

Assume we’ve checked the rules. Service A permits two bookings without a fee. You’ve agreed to a temporary overlap. The assistant applied for Wednesday and the receipt says only “Request received.” There’s one lookup left. It can check the length of the waiting list or find out whether the request for Wednesday is pending or confirmed.

Write down what each result would change.

| What we learn | Can we release Friday? |
| --- | --- |
| One person waiting, or fifty | Keep Friday while Wednesday remains unconfirmed |
| The Wednesday application is on file | Keep Friday |
| Wednesday is confirmed | Check the person, date and authority to make the change before releasing Friday |

If the user asks about their chances on the waiting list, queue length might matter. It still won’t tell them who will actually get a place.

The value of a lookup depends on the available actions, the cost of a mistake and the cost of obtaining the answer. In [decision theory](/en/articles/agent-decision-theory), compare the decision we can make with the answer to the best decision we could already make. **The user explicitly ruled out losing Friday. Eliminate options that expose them to that risk.** The average benefit of moving two days earlier can’t buy permission to risk the booking.

## Can we act on what we learn?

Service C offers a conditional change. Its contract guarantees either a confirmed Wednesday booking or an unchanged Friday booking. Assume this holds under contention and we can retrieve the outcome of a particular request.

Try a little demonstration. Have another applicant take the last Wednesday slot just after the assistant checks availability.

![Canceling first may lose both slots. An unsuccessful conditional change with a keep-original guarantee leaves Friday intact.](../../visuals/en/agent-theory-overview/swap.svg)

*Check what survives a failure. The second path depends on a genuine service-side guarantee. [Enlarge](../../visuals/en/agent-theory-overview/swap.svg)*

Now disconnect at the most inconvenient point. The service might have completed the change, but the assistant has no receipt. What can it say?

Given the guarantee and no other changes, we know the applicant still has at least one appointment. We don’t know which day to show up. The useful action is to look up the original request. Trying the change under a fresh identifier might introduce a second operation.

Suppose the lookup only works the following day. If 9:30 on Wednesday has passed, a late confirmation can explain yesterday’s events but won’t get the applicant there on time. Control depends on both the actions available and when the service tells us what happened. The [control theory overview](/en/articles/agent-control-theory) explores that window with a timeline you can vary.

Now consider a different slot that calls for a second deposit. If the user hasn’t authorized it, pause before paying and ask. If they say “I’ll take it from here,” hand over the status of both slots, any outstanding request ID and the link to manage the booking. Stop any follow-up actions still in the assistant’s queue. Warn the user about requests already with the provider that might still take effect. Otherwise the assistant and the user could both change the same booking.

## Can one button cover all three services?

My first attempt might give all three integrations the same interface.

> Change appointment (existing booking, new time) → success or failure

Service C looks like a fit. On A, what do we return if the new booking is confirmed and the original cancellation fails? On B, should the same button conceal a requirement to cancel first?

I’d ask the engineers integrating each service to show their answers for the failure cases. These differences matter to the person trying to get to an appointment.

| Established fact | What the assistant should do |
| --- | --- |
| The platform cannot guarantee retention of the original slot | Explain the limitation and leave the original booking alone |
| The new slot is confirmed and the old one remains | Show both and perform only the remaining authorized steps |
| The change definitively failed and the original slot remains | Confirm that Friday still stands |
| A request was submitted and the outcome is unresolved | Retain its identifier and explain the next check |
| Wednesday is confirmed and Friday has been released | Show the new time, place and verifiable confirmation |

Keep retry fields and the provider’s numerical code for “waiting list” inside the adapter. Make the guarantees callers depend on explicit. Replacing “you keep your appointment” with “you can usually book again” breaks the user’s most important requirement even if every argument stays the same.

That is the boundary [software design](/en/articles/agent-software-design) protects here. The implementation can be private. The commitment made to a caller needs to be exact.

![One rescheduling request raises four questions about discriminating evidence, the value of an action, timely correction and ownership of the guarantee.](../../visuals/en/agent-theory-overview/questions.svg)

*The first three questions recur throughout a change. The fourth returns whenever a provider, rule or release changes. [Enlarge](../../visuals/en/agent-theory-overview/questions.svg)*

## What did the user make optional?

Wednesday morning if possible. Don’t lose Friday.

The first sentence gives the assistant options. The second removes some of them. Clarifying their relationship helps more than ten reminders to maximize the success rate.

The [three fundamental challenges](/en/articles/agent-architecture-uncertainty-and-complexity) show up together. We don’t know whether the change went through, the user leaves in ten minutes, and three providers offer different guarantees. What we check first may determine whether the user makes a wasted trip. When a fourth provider arrives, the team will still need to recognize that promise.

At your next design review, write down two cases that **look identical but require different actions**. Have a colleague play the service and change its state between two steps. Give another colleague just the records your design would retain and ask what they would tell the user. [A review using eight principles](/en/articles/agent-architecture-principles) tries this with a report that has already been shared.

For the assistant with three buttons, if the rules turn out to be those of service B, here’s the message I’d like to receive.

> When I checked, there was one opening on Wednesday at 9:30. This office requires canceling Friday before booking it. I left your appointment alone. Here’s your confirmation for Friday afternoon.

---

[Agent architecture](/en/panorama) 05/24 · [← Engineering value](/en/articles/what-engineers-add-to-capable-models) · [Information theory →](/en/articles/agent-information-theory)
