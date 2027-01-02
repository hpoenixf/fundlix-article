// node compare.mjs — ten equiprobable cards × five call outcomes per card.
// Costs are extra minutes. This model assumes enough time for either action.
import assert from 'node:assert/strict'

const worlds = Array.from({length: 50}, (_, i) => ({
  paper: Math.floor(i / 5) < 2, connected: i % 5 !== 0
}))

function compare(print, call, cases = worlds) {
  const loss = (paper, printed) => printed ? print : paper ? 30 : 0
  const mean = (xs, f) => xs.length ? xs.reduce((sum, x) => sum + f(x), 0) / xs.length : 0
  const best = xs => [true, false].sort((a,b) =>
    mean(xs, w => loss(w.paper, a)) - mean(xs, w => loss(w.paper, b))
  )[0]
  const without = best(cases)
  const ifMissed = best(cases.filter(w => !w.connected))
  const ifAnswered = [false, true].map(value => best(cases.filter(w => w.connected && w.paper === value)))
  const now = mean(cases, w => loss(w.paper, without))
  const perfect = mean(cases, w => Math.min(loss(w.paper, true), loss(w.paper, false)))
  const withCall = call + mean(cases, w => loss(w.paper, w.connected ? ifAnswered[Number(w.paper)] : ifMissed))
  const round = n => Number(n.toFixed(2))
  return {print, call, now, perfect, withCall: round(withCall), saving: round(now - withCall),
    choice: withCall < now ? 'call' : without ? 'print' : 'leave'}
}

const rows = [compare(3,1),compare(12,1),compare(3,2),compare(12,2)]
assert.deepEqual(rows.map(x => x.withCall), [2.08,4.12,3.08,5.12])
assert.deepEqual(rows.map(x => x.choice), ['call','call','print','call'])
for (const row of rows) console.log(JSON.stringify(row))
// Same 80% answer rate. A missed call now identifies a paper-only counter.
const dependent = worlds.map(w => ({...w, connected: !w.paper}))
const extra = compare(3, 1, dependent)
assert.equal(extra.withCall, 1.6)
console.log('dependent', JSON.stringify(extra))
