---
title: "Which Clip Should the Agent Replay?"
description: "Two words are hard to hear. There’s time to replay one clip before five. Change a single message in the meeting chat and see which clip you’d pick."
readingBrief:
  takeaways:
    - "Try filling in the list both ways. Then check which uncertainty the meeting chat has already settled."
    - "Spend the last replay on a distinction that can still change what reaches the chair in time."
    - "When switching transcription tools, keep the speaker, a way back to the audio and the words in doubt."
  appliesTo:
    - "Teams deciding what a meeting assistant should double-check or how to test a replacement transcription tool."
  notFor:
    - "The timings and clips are fictional. They tell us nothing about the speed or error rate of a real transcription service."
---

# Which Clip Should the Agent Replay?

A meeting ends at 4:50 on Tuesday afternoon. The chair can create cards on the project board and gives the meeting assistant these instructions.

> List what we agreed on and show me before five. Once I’ve checked the items and clicked Confirm, create cards for the selected ones on the project board.

This time the transcript arrives late. It’s 4:59, the chair is still waiting for the list and two bits of speech are hard to make out. Suppose it takes 35 seconds to fetch and replay a clip, then 15 seconds to update the list and get it in front of the chair. The clips play one at a time.

Which row would you click?

| Recording | What the transcript left open |
| --- | --- |
| 4:43, Lin | I’ll deliver two versions of the homepage sketches by close of business on [Thursday / Friday]. |
| 4:47, Zhou | [I’ll / Could you] ask Legal whether they can finish reviewing the copy by Thursday. |

Hold on. Suppose the chair allows people to revise their own commitments in the meeting chat and the assistant can verify who posted each message. This one just came from Lin.

> I’ll deliver two versions of the homepage sketches by close of business on Friday. Please use that date.

## One date won’t change the list

I’d click Zhou’s row.

I’d put Friday on the list and link to Lin’s message. The opening of Zhou’s clip could change who owns a task.

Try filling it in. With “I’ll ask,” Zhou owns it. With “Could you ask,” we need to know who Zhou was talking to. A request alone tells us nothing about whether that person agreed. I’d leave the owner blank.

Suppose the replay is clear.

> I’ll ask Legal whether they can finish reviewing the copy by Thursday.

I’d put “Zhou to ask Legal whether they can finish reviewing the copy by Thursday” on the list. Legal hasn’t promised anything. We’ve settled who will ask. We still don’t know the answer.

## Change the chat message and pick again

Suppose the only message in the chat came from Zhou. “I’ll take care of asking Legal.” Would you still click the second row?

I’d switch to Lin. Now we hear “I’ll deliver two versions of the homepage sketches by close of business on Friday.” The recordings haven’t changed. [What we can learn from a replay](/en/articles/agent-information-theory) depends on what else we have. **A rule to play the earliest clip first would have wasted 35 seconds the first time around.**

Check the clock again. [Can we still use the answer in time](/en/articles/agent-decision-theory)? Start at 4:59 and the list arrives at 4:59:50. Start twenty seconds later and the replay still ends five seconds before five, but the list arrives at 5:00:10.

![A 35-second replay followed by 15 seconds for delivery. Starting now leaves ten seconds to spare. Starting twenty seconds later misses the deadline by ten seconds.](../../visuals/en/agent-meeting-replay/deadline.svg)

At 4:59:20 I’d skip the replay. Mark Lin’s date as unverified, keep the link to the clip and send the list. What if we start on time but a slamming door drowns out the crucial word? With 25 seconds left, I’d take the same way out. [Check what happened and adjust the next move](/en/articles/agent-control-theory) while the chair can still take over.

## What should survive a change of transcription tools?

I’d use both exercises to check [which choices the model still has](/en/principles#choice). Each needs the speaker, the location in the recording, the words in doubt and the chat messages available at the time. Only [the code that connects to the tool](/en/articles/agent-software-design) needs to understand how it marks uncertain words.

With the new tool in place, hide the chat and check that you can still get from the list to the right bit of audio. Then bring back one message at a time. If both passages are still unclear, does the assistant switch clips? If it got both passages right the first time, save the 35 seconds.

<MeetingPracticeNav />
