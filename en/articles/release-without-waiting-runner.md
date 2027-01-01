---
title: "Who Checks a Missing Release Notification After You Close the Laptop?"
description: "Lose the submission reply and then the completion message. Follow the same release request to find out which results can be recovered and who will actually look for them."
date: 2027-01-01
readingBrief:
  takeaways:
    - "After a lost reply, establish whether the original request was accepted."
    - "Treat completion messages as prompts to check the original result."
    - "A result can be available even if nobody is scheduled to read it."
  appliesTo:
    - "Small teams considering an early exit from GitHub Actions while an existing server keeps working."
  notFor:
    - "Configuring production credentials, replacing host administration or promising exactly-once execution."
---

# Who Checks a Missing Release Notification After You Close the Laptop?

Imagine this on-call exercise. At ten in the evening I submit a release. The workflow turns green in seconds. I close the laptop. In the morning the new version is installed and the issue still says “Waiting for installation.”

Give this scenario to two colleagues. The first says, “I clicked Check and got the result. We didn’t lose it.” The second asks, “If you had slept two more hours, when would that issue have gone green on its own?”

Both observations matter. The first tells us the result survived. The second asks who would have picked it up overnight.

## Cut the return path first

Request 41 asks a server to install package A in staging. The server records 41 and starts preparing a directory. Its reply disappears in transit. The release program sees a timeout.

I would interrupt the connection in two places, once before the server saves the request and once after. The client can see identical errors even though the server might never have received the request in one case and might already be working in the other.

If each timeout creates a new ticket, the second request gets a new ID. A server that executes each ID only once can still switch packages twice, once for 41 and once for 42.

Make the identifier recoverable before the first submission. Start with the existing issue and record the environment, operation and package digest. On reconnect, look up that ID. Wait if the same work is in progress. Stop on a conflicting package. A missing record could indicate a stale replica, a different environment or expired history. Only sufficient evidence from the receiving side can establish that a request was never accepted.

## Now lose the completion message

Let the submission reply through. The server installs A and records the selected version. The network fails as it tries to notify GitHub. The dangerous line of code here is the one that puts “send notification” inside the installation retry loop.

Give those operations separate completion criteria. Save the result against the original request. Retry only unconfirmed delivery. If the platform may have received a comment before the sender lost the reply, check the original issue for that notification first.

A comment saying “done” still needs checking. Suppose somebody requested B a minute later. Can A’s late message approve B? Look up request 41. It can complete A’s history. It cannot establish that B is ready or even that A is still running.

## A twenty-second exercise with no network

This example uses only Python 3.11’s standard library. Omit the missing messages entirely. Nobody receives an acknowledgment after submission and there is no callback after completion. The observer can disconnect, reconnect and ask again.

```python
from dataclasses import dataclass, field

@dataclass
class Worker:
    jobs: dict = field(default_factory=dict)
    starts: int = 0

    def submit(self, key, package):
        if key in self.jobs:
            if self.jobs[key][0] != package:
                raise ValueError("same request, different package")
            return
        self.jobs[key] = (package, "running")
        self.starts += 1

    def finish(self, key):
        package, _ = self.jobs[key]
        self.jobs[key] = (package, "done")

def observe(worker, key, expected, reachable=True):
    if not reachable or key not in worker.jobs:
        return "unknown"
    package, state = worker.jobs[key]
    return state if package == expected else "conflict"

w = Worker()
w.submit(41, "A")  # drop the reply
assert observe(w, 41, "A") == "running"
w.finish(41)       # drop the notification
assert observe(w, 41, "A", reachable=False) == "unknown"
assert observe(w, 41, "A") == "done"
assert observe(w, 41, "A") == "done"
assert observe(w, 42, "B") == "unknown"
assert observe(w, 41, "B") == "conflict"
assert w.starts == 1
print("one start, late result recovered")
```

That last line is reassuring. Before closing the laptop, remove every call to `observe` after `finish`. The work still completes. The counter still reads one. Which line will bring the result back to your issue?

None. Those assertions you ran by hand were acting as the overnight operator.

This serial example demonstrates state decisions. The dictionary disappears on exit. A real receiver needs durable registration, an exclusive claim under concurrency and an independent check of actual state after execution. Interrupt it just after switching packages but before recording the result. Inspect the selected package and original operation before drawing any conclusion from a missing record.

## Who wakes up overnight?

In [this public installation run](https://github.com/hpoenixf/fundlix/actions/runs/53056402344), publication and installation share a repository. GitHub can use [workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) to start a downstream workflow when the upstream one completes. The consumer still checks origin and conclusion. A file written on another host or a message in another repository does not automatically produce that event here.

Try removing one component at a time from your current system.

| Remove | What allows progress | What happens without it |
| --- | --- | --- |
| The requester’s laptop | A durable request the backend can still claim | Closing the personal script stops the job |
| The first completion notice | An existing sender retains pending deliveries and retries | The result stays on the server |
| Every notice | A bounded observer or an existing process revisits unfinished requests | A human has to check |
| The waiting job | A claim remains valid when that run exits, and another process takes over | Work might never start |

The last row is easy to miss. Some receivers verify that the run authorizing a request is still active when they claim it. Identify exactly which run they depend on before ending an observer. Stopping that run might invalidate the authorization.

## Is it worth removing the last waiting runner?

If an existing notification reliably wakes the next step and an existing process can reconcile a missed message, let the waiting job exit. The next job can make a short independent check. Without either mechanism, I would keep a bounded observer. At timeout, record the last confirmed step, its time and where to resume on the issue.

If the team accepts collection the next morning, you can avoid waiting overnight. Be explicit at handoff. The machine completes installation and a release operator collects and validates the result.

The next time a product manager says, “I want to close the laptop and leave,” ask what they expect to see in the morning. Should the machine have finished its work? Or should there also be a checked result, a clear outcome and a recovery point on the ticket? Sometimes the difference is just those few lookups we removed from the exercise.

Further reading: [GitHub Actions waiting costs](./github-actions-release-costs), [Transactional outbox](./agent-app-transactional-notification-outbox) and the [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md). The lost-message exercise is a teaching model.
