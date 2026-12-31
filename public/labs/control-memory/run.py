"""Python 3.10+, standard library. Run from any directory. No network or model."""
import json
from itertools import product
from random import Random
from collections import deque

N, RUNS, SEED = 10, 100_000, 20261231
rates = (0, 5, 10, 20, 40)


def search():
    # Label the true drawer 0 without loss of generality. Uniform random rankings
    # at each step couple choices across policies, including the first choice.
    rng = Random(SEED)
    policies = ('replace', 'exclude', 'recent4', 'sweep')
    groups = [('independent', p) for p in rates] + [('persistent', 20)]
    rows = {(model, p, policy): [0, 0, 0] for model, p in groups for policy in policies}
    unlimited = dict.fromkeys(policies[:2], 0)
    for _ in range(RUNS):
        faults = [rng.random() for _ in range(20)]  # indexed by target visit
        visits = {policy: [] for policy in policies}
        recent = deque(maxlen=4)
        unvisited = set(range(N))
        rank = list(range(N))
        for step in range(1, 21):
            rng.shuffle(rank)
            if rank[0] == 0:
                visits['replace'].append(step)
            draw = next(x for x in rank if x not in recent)
            recent.append(draw)
            if draw == 0:
                visits['recent4'].append(step)
            if not unvisited:
                unvisited.update(range(N))
            draw = next(x for x in rank if x in unvisited)
            unvisited.remove(draw)
            if draw == 0:
                visits['sweep'].append(step)
        visits['exclude'] = visits['sweep'][:1]
        assert len(visits['sweep']) == 2
        # For the noiseless mean only, continue sampling beyond 20 if needed.
        first = visits['replace'][0] if visits['replace'] else 21
        if not visits['replace']:
            while rng.randrange(N):
                first += 1
        unlimited['replace'] += first
        unlimited['exclude'] += visits['exclude'][0]
        for model, p in groups:
            for policy, steps in visits.items():
                hit = next((step for j, step in enumerate(steps)
                            if faults[0 if model == 'persistent' else j] >= p/100), None)
                row = rows[model, p, policy]
                row[0] += int(hit is not None and hit <= 10)
                row[1] += int(hit is not None)
                row[2] += hit or (10 if policy == 'exclude' else 20)
    results = [dict(fault=m, miss_pct=p, policy=k, hits10=a, hits20=b, checks20=c)
               for (m, p, k), (a, b, c) in rows.items()]
    for m, p in groups:
        one, two = rows[m, p, 'exclude'], rows[m, p, 'sweep']
        assert one[0] == one[1] == two[0]
        if m == 'persistent':
            assert one[1] == two[1]
        else:
            assert abs(two[1]/RUNS - (1-(p/100)**2)) < .006
    assert rows['independent', 0, 'exclude'][0] == RUNS
    assert abs(rows['independent', 0, 'replace'][0]/RUNS - (1-.9**10)) < .006
    return dict(seed=SEED, trials=RUNS, drawers=N,
                noiseless_mean={k: v/RUNS for k, v in unlimited.items()}, search=results)


def compare(order, archive, retry, budget=4, keep_versions=False):
    # A read asks for the exact old edition. Refresh returns the new edition.
    cache = {'v1': 120}
    saved, trace = {}, []
    for action in order:
        if action == 'read':
            if 'v1' in cache:
                saved['v1'] = cache['v1']
            trace.append('read-v1' if 'v1' in saved else 'read-miss')
        else:
            if not keep_versions:
                cache.clear()
            cache['v2'] = saved['v2'] = 108
            trace.append('refresh-v2')
    if 'v1' not in saved and len(trace) < budget:
        trace.append('archive-v1' if archive else 'archive-miss')
        if archive:
            saved['v1'] = 120
    delta = None
    while len(saved) == 2 and len(trace) < budget:
        if retry:
            trace.append('compare-timeout')
            retry = False
        else:
            trace.append('compare')
            delta = saved['v2'] - saved['v1']
            break
    assert len(trace) <= budget and delta in (None, -12)
    return dict(archive=archive, retry=bool('compare-timeout' in trace or retry),
                trace=trace, delta=delta, left=budget-len(trace))


def ordering():
    out = {}
    for mode, keep in [('overwrite', False), ('versioned', True)]:
        for order in [('read', 'refresh'), ('refresh', 'read')]:
            cases = [compare(order, a, b, keep_versions=keep)
                     for a, b in product((False, True), repeat=2)]
            count = sum(c['delta'] == -12 for c in cases)
            assert count == (4 if keep or order[0] == 'read' else 1)
            out[mode + '_' + order[0]] = cases
    return out


if __name__ == '__main__':
    print(json.dumps({**search(), 'order': ordering()}, indent=2))
