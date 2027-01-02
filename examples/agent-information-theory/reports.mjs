// Run with Node.js: node reports.mjs [loss for missing a decline]
// Eight equally likely synthetic reports. No dependencies or network calls.
import assert from 'node:assert/strict'

const miss = Number(process.argv[2] ?? 5)
if (!Number.isFinite(miss) || miss <= 0) throw Error('Expected a positive finite loss')

const lastQuarter = 300 - 200
const reports = [240, 245, 250, 270, 255, 275, 280, 290].map((half, index) => ({
  total: 360,
  revenue: index < 4 ? 'up' : 'down',
  half,
  decline: 360 - half < lastQuarter,
}))

// A policy sees only its grouping key. Within a group the best action
// costs the smaller of reviewing every report and missing every decline.
function evaluate(key, loss) {
  const groups = new Map()
  for (const row of reports) {
    const id = key(row)
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id).push(row)
  }
  let entropy = 0
  let cost = 0
  for (const group of groups.values()) {
    const n = group.length
    const declines = group.filter(r => r.decline).length
    for (const count of [declines, n - declines]) {
      if (count) entropy -= count / reports.length * Math.log2(count / n)
    }
    cost += Math.min(n, declines * loss) / reports.length
  }
  return { entropy, cost }
}

const total = r => r.total
const revenue = r => r.revenue
const copy = r => [r.revenue, r.revenue].join('/')
const half = r => r.half
const both = r => [r.revenue, r.half].join('/')
const base = evaluate(total, miss)
for (const key of [total, revenue, copy, half, both]) {
  const { entropy, cost } = evaluate(key, miss)
  console.log(key.name.padEnd(9), 'H', entropy.toFixed(6), 'gain', (base.entropy - entropy).toFixed(6),
    'cost', cost.toFixed(4), 'saving', (base.cost - cost).toFixed(4))
}
console.log('Extra bits from H1 given revenue:', (evaluate(revenue, miss).entropy - evaluate(both, miss).entropy).toFixed(6))

assert.deepEqual(evaluate(total, 5), { entropy: 1, cost: 1 })
assert.equal(evaluate(revenue, 5).entropy.toFixed(6), '0.811278')
assert.equal(evaluate(revenue, 5).cost, 1)
assert.deepEqual(evaluate(revenue, miss), evaluate(copy, miss))
assert.deepEqual(evaluate(half, 5), { entropy: 0, cost: 0.5 })
assert.equal(evaluate(total, 3).cost - evaluate(revenue, 3).cost, 0.125)
