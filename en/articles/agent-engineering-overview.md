---
title: "Agent Engineering: How Do You Check a Report That Never Arrived?"
description: "A user wants an alert only if three notices change. Follow one quiet morning to decide what the service owes them, how it can deliver and what to test when the model changes."
article_type: panorama
readingBrief:
  takeaways:
    - "Design for the decision the reader will make. A quiet morning needs a record of what the assistant checked."
    - "Distinguish two kinds of silence. Trace the source, the decision, the handoff and what actually appeared on screen."
    - "Trace a task to find the break, identify the responsible component and repeat the same counterexamples after a change."
  appliesTo:
    - "Developers looking for a map of agent engineering or taking a working demo into routine use."
  notFor:
    - "The notices and timeline are fictional. For a first working program, go straight to the fifteen-minute introduction."
---

<script setup>
import AttachmentWindow from '../../.vitepress/theme/AttachmentWindow.vue'
</script>

# Agent Engineering: How Do You Check a Report That Never Arrived?

> Every morning I open these three notices to see if the application requirements have changed. Could you do that for me? If anything changes, let me know before eight. Otherwise leave me alone.

The first thing I’d draw for this assignment is a blank phone screen.

There’s a good chance that’s exactly what the applicant will see at eight tomorrow morning. If they can stop opening three websites every day, this assistant is worth keeping. If they still check each site themselves, a brilliant summary won’t have saved them a minute.

What would let them put the phone back in their pocket?

Follow a fictional application through a week of work. For a hands-on start, try the [fifteen-minute exercise with two documents](/en/articles/agent-in-15-minutes). Enlarge the map or pick a question below it.

![Start with a person’s request. Information, decision and control theory help guide the immediate action. Software design organizes longer-term changes. Feedback on the left changes this task. On the right it changes the next version.](../../visuals/en/agent-engineering-overview/atlas.svg)

*Follow green to see what we can still do today, purple to decide what to change next time. [Enlarge](../../visuals/en/agent-engineering-overview/atlas.svg)*

<EngineeringAtlas />

## Getting through Monday

On Sunday evening the user sends three links. The assistant quickly lists an ID, an application form and one photograph. Would you save that list?

For a demo that answers “What should I bring?”, you have enough. Monday’s question is “Has anything changed?” If the website asks for two photographs tomorrow, what will you compare that with?

Start with a dated list. Let each item point back to the edition of the notice that the assistant read. If the site doesn’t permit archiving whole pages, keep the excerpts, version and source that its terms allow and explain how much you can verify later. Show the user that first list so they know which edition future checks will use.

Change one detail. At 7:50 on Monday the second site is still down. The other two notices are unchanged. Should we interrupt the user?

It’s tempting to add a setting. I’d first ask why eight o’clock matters.

> I leave home at eight. I have a printer here if I need another copy. Tell me if a site is down, too. I’ll call the office myself.

That sentence changes the assignment. We now have three useful responses. Stay quiet after a complete check finds no change. Explain what else to bring if a requirement changes. Flag any outstanding gap before the applicant leaves. Where two things happened, put both in the same message.

![Two notices are unchanged and a third is unreadable. Treating an incomplete check as no change costs the user a chance to call.](../../visuals/en/agent-engineering-overview/two-mornings.svg)

*Two mornings can yield zero new items. Only one warrants silence. [Enlarge](../../visuals/en/agent-engineering-overview/two-mornings.svg)*

The first request was “Alert me if something changes.” Only after asking why eight mattered did we learn that **an incomplete check warrants an alert, too**. The goal took shape in conversation. A reader waiting for a weekly digest might prefer to wait for the site to recover.

One notice also says, “Email a scan of your ID to this address.” May the assistant send it? The page can establish a filing requirement. The user asked us to monitor notices and send alerts. To send documents, first let the user check the recipient and attachment and authorize that specific action.

Three questions matter here. Even a message sent to one person may be impossible to recall. Sending it to a group increases the number of people affected. And [authority to send](/en/articles/011-model-understands-code-authorizes) comes from the user and system rules. A web page cannot grant it.

## On Tuesday all three notices load

The third site changes “Bring one photocopy” to “One photocopy is required.” A literal comparison will send a message. A few mornings like this and the user may mute the whole conversation.

Give the model both passages and ask what the applicant must do differently, with the words that support the answer. Both versions ask for one copy. Change the new text to “Bring two copies” and the assistant should point out the extra copy. If the notice says “See attachment,” the assistant needs a way to open the attachment or mark a requirement as unresolved.

I’d put those three pairs in the same test directory. Remove the attachment. Ask first how the wording changed, then what extra documents to bring. The first question remains answerable. The more confident the second answer, the more I want to see which page the model read.

This is where [information theory](/en/articles/agent-information-theory) helps. When two cases require different answers, check whether the distinguishing detail reached the model. Whether the extra copy matters to this reader depends on what they intend to do. [Two answers from the same financial statement](/en/articles/what-engineers-add-to-capable-models) explores that distinction.

## It’s 7:58. Try again?

Everything except the attachment has been compared with yesterday’s notices. One more fetch usually takes thirty seconds. The slowest took three minutes. How much time should we leave to compose the message and hand it to the delivery service?

Waiting might save a phone call. Waiting past eight could mean a wasted trip. [Decision theory](/en/articles/agent-decision-theory) gives us a way to weigh those costs.

Now [check the other limits](/en/articles/agent-runtime-constraint-governance-v2). Two minutes remain, but we have one model call. If we need that call to compose the message, we cannot spend it reading the attachment. One call can suffice if it reads the attachment and returns the differences. Code can fill a template from those differences or issue a ready-made warning if the read fails. Does the attachment fit the remaining token allowance? Is recognition within the agreed spending limit? **Time, tokens, calls and money can each rule out a plan even when the other three are plentiful.**

Suppose we reserve forty seconds for writing and submission. Evidence collection has until 7:59:20. We can try once more with that deadline and report a gap if it expires. If cancellation itself waits for the original fetch to return, the only punctual result may be a log line. Delivery has to be able to proceed independently. A late attachment must not silently rewrite a version already sent.

Forty seconds is a teaching assumption. To promise arrival by eight, measure channel delays and establish how delivery can be confirmed. If the most the service can verify is submission before eight, agree on that narrower promise. With an application deadline at stake, a backup alarm on the phone may be more useful than one more search.

![From 7:58 to eight, fetching gets eighty seconds and composition and submission get forty. Arrival still requires evidence from the delivery channel.](../../visuals/en/agent-engineering-overview/last-call.svg)

*Try putting the slowest fetch last. Who can still tell the user about the gap in time? [Enlarge](../../visuals/en/agent-engineering-overview/last-call.svg)*

<AttachmentWindow />

A practical question in [control theory](/en/articles/agent-control-theory) is what we can still do when we discover a discrepancy. A search, a question and a wait all consume time. Some actions also change what remains observable. Overwrite last night’s copy during a refresh and we lose the basis for comparison.

## The third site switches to scans

On Wednesday, a scanned image replaces the text table. Someone suggests adding a sentence to the main prompt. “If the third site returns an image, run text recognition.”

First I’d ask if a user can add a fourth site.

If so, let the component that handles a site decide how to fetch its attachments, read them and report a failure. Give the comparison program the version, location and list of pages it could not read. If the scan becomes a spreadsheet tomorrow, the comparison and notification code can stay as they are, provided the evidence still suffices.

The first three questions concerned this morning. What can we tell apart? Which step is worth taking? Can we still correct course? Wednesday adds a longer horizon. **When the site changes again, could we replace just its adapter?** This is where software design comes into the [four perspectives](/en/articles/agent-theory-overview).

It’s possible to hide too much. Say page two of a three-page scan was skipped. An interface returning only “No change detected” leaves the caller unable to decide whether to alert the applicant. This is the hard part of [software design](/en/articles/agent-software-design). **Keep the extraction method local. Pass along any gap that would change the next decision.**

Now [uncertainty, finite resources and complexity](/en/articles/agent-architecture-uncertainty-and-complexity) meet. One unreliable website prompted us to introduce recognition, retries, timers and fallback messages. Imagine next month’s bug if each component independently decides when a check counts as complete. Take the [eight principles](/en/principles) to a review or follow [a debate over sharing permissions](/en/articles/agent-architecture-principles) to see what happens when requirements pull in different directions.

## Find the missing message

On Thursday the applicant calls. “The website changed yesterday. Why didn’t I hear anything?”

I’d start with the identifier for yesterday’s edition. This investigation works on a single computer or across several services. Each record below can send us in a different direction.

| What we find | What we check next |
| --- | --- |
| No job for that edition | Subscription time zone, trigger record and whether the schedule was active |
| A job with only two sources | Permission for the third, and any failure or timeout recorded |
| Three sources fetched, two reached the model | Context selection and whether the attachment reference opens |
| The model found a change absent from the report | Published version and any rejected passage |
| The report shows a change, the channel has no receipt | Reconcile the original delivery before attempting another |
| A receipt exists but the user saw nothing | Whether it confirms acceptance, device delivery or reading |

[Six parts of one request](/en/articles/017-prompt-to-answer-six-layer-panorama-v3) help locate where the distinction disappeared. The interface is there throughout. People enter links, watch progress, approve a message, interrupt work and open the result. Once we have located the break, which parts can we change independently?

Suppose an attachment reference expired. The UI can explain the problem. Who ensures the page stays available during the next investigation? The evidence service specifies its lifetime, the harness fetches it again or records a gap, and the business decides if that gap warrants a notification. Switch to [six product responsibilities](/en/articles/agent-from-four-to-six-layers) and [overlay the two views](/en/articles/agent-six-by-six-engineering-panorama) to see what a UI change can actually fix.

Some commitments recur throughout a task. When a user withdraws a source, summarizing, publishing and reopening a report all need to respect that change. If work is interrupted, which results survive? [Cross-cutting capabilities](/en/articles/agent-capability-overview) follows a single instruction all the way to the reader.

## Keep one quiet morning in the upgrade test

Run each version once, one on Tuesday with every site up and one on Wednesday with the attachment missing. The results differ by one alert. Can we tell which version did better?

I’d reduce the week to four mornings and put both versions through all four.

| Morning | What the applicant needs | One more record to keep |
| --- | --- | --- |
| Only the wording changed | Silence | Editions of all three notices checked |
| One copy became two | A reminder to print one more | The two relevant passages |
| The attachment never opens | A warning before leaving | Deadline and delivery outcome |
| The channel accepted a message but the receipt was lost | No duplicate after restart | Original delivery identity and reconciliation |

Now turn off the fetching process on the first morning. If a quiet phone still earns full marks, we know what to fix first. Replacing the model can wait. [How to tell if an agent improved](/en/articles/agent-evaluation-and-evolution) starts with whether the test can even see that difference.

For each task, did the user learn what to bring in time? Did anything go to an unauthorized recipient? Did we stay within the agreed time and cost limits? All hard conditions have to hold. Fewer interruptions and lower token use are preferences we can weigh among acceptable outcomes.

A late attachment can prompt a warning that hands the decision back to the user. That changes **this action**. Repeated trials might show warnings stuck behind failed downloads. Separate the two paths and replay the same mornings, including the attachments that used to arrive on time. That tests **a new design**.

Back to the blank screen. I’d leave a short entry in the app.

> 7:52 · Checked three notices against the list confirmed on Sunday evening. No change to what you need to bring today. View the three sources.

If one check failed, the entry should name it. If today’s job never started, yesterday’s entry should still carry yesterday’s date.

By the time that applicant feels comfortable putting the phone away, we should know exactly what they’ll find on the rare morning they decide to look.

---

[Agent architecture](/en/panorama) 01/24 · [Three challenges →](/en/articles/agent-architecture-uncertainty-and-complexity)
