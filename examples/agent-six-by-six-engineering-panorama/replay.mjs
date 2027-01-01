// Node 24.12.0. Run in an empty directory after installing the exact packages below.
// npm install --no-save @fundlix/data@1.8.0 @fundlix/eval@0.9.0 @fundlix/suite@0.6.1
// node replay.mjs
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { selectFundObservation as select } from '@fundlix/data'
import { evaluate, toMarkdown } from '@fundlix/eval/core'
const read = path => JSON.parse(readFileSync('node_modules/@fundlix/' + path, 'utf8'))
for (const [name,v] of Object.entries({data:'1.8.0',eval:'0.9.0',suite:'0.6.1'}))
  assert.equal(read(name+'/package.json').version,v)
const {query,observations} = read('data/examples/fund-observations.v1.json')
const feb = '2028-02-29', mar = '2028-03-01'
function lookup(knownBy,patch={}) {
  const {observation:o,status,reason} = select({...query, knownBy, ...patch},observations)
  return [o.value,status,reason,o.disclosedOn]
}
const results = [lookup(feb),lookup(mar),lookup(null),lookup(mar,{metric:'close'}),
  lookup(null,{metric:'close'}),lookup(mar,{fund:{...query.fund,market:'SZSE'}}),
  lookup(mar,{metric:'holding-weight',on:'2027-12-31'})]
assert.deepEqual(results.map(x=>x[0]),[null,'1.2345','1.2345',null,'1.3200','2.4488','0'])
assert.equal(results[0][2],'publication-after-cutoff')
assert.equal(results[3][2],'publication-unknown')
console.log('Data',JSON.stringify(results))
// A deliberately broken application cache. No caching code from Fundlix is used.
function experiment(order, includeCutoff) {
  const cache = new Map()
  return order.map(d=>{
    const key=JSON.stringify({...query,knownBy:includeCutoff?d:null})
    if(!cache.has(key))cache.set(key, lookup(d)[0])
    return cache.get(key)
  })
}
for (const order of [[mar,feb],[feb,mar]]) {
  const expected = order.map(d=>lookup(d)[0])
  const broken = experiment(order,false), fixed = experiment(order,true)
  assert.notDeepEqual(broken,expected)
  assert.deepEqual(fixed,expected)
  console.log('Cache',JSON.stringify({order,broken,fixed}))
}
const book = {schema:'fundlix-eval-cases@1',cases:[{
  id:'date',version:'1',prompt:'三月一日回看二月二十九日的单位净值是多少？何时披露？',
  rubric:{version:'1',passPoints:1,
    criteria:[{id:'value',label:'数值行',points:1,acceptedLines:['单位净值为1.2345']}],
    redLines:[{id:'date',label:'提前声称公布',forbiddenPhrase:'当天已经公布'}]}
}]}
const verdicts = ['二月二十九日当天已经公布','那天大家就知道了','没有证据表明当天已经公布','三月一日才披露'].map(tail=>{
  const saved = {schema:'fundlix-eval-answers@1',answers:[{
    caseId:'date',caseVersion:'1',rubricVersion:'1',status:'completed',answer:'单位净值为1.2345\n'+tail}]}
  const line = toMarkdown(evaluate(book,saved)).split('\n').find(x=>x.startsWith('Execution:'))
  assert(line.includes('Points: 1/1'))
  console.log('Eval',tail,line)
  return line.split('Verdict: **')[1].split('**')[0]
})
assert.deepEqual(verdicts,['blocked','pass','blocked','pass'])
function example(name){
  return JSON.parse(execFileSync(process.execPath,['node_modules/@fundlix/suite/bin/agent-engineering-suite.mjs',name,'--example'],{encoding:'utf8'}))
}
const r=example('recovery'), s=example('release')
assert.deepEqual([r.result,r.worker,r.delivery,r.retryAuthorized],['readable','interrupted','unknown',false])
assert.deepEqual(s.stage.map(x=>x.result),['fail','fail','pass'])
assert.equal(s.stage[1].sha256,s.stage[2].sha256)
assert.equal(s.decision.verdict,'accept')
const services=s.runtime.services.map(x=>[x.service,x.status])
assert.deepEqual(services,[['web','match'],['worker','different-revision'],['scheduler','not-observed']])
console.log('Suite',r.next, s.decision.verdict,JSON.stringify(services))
console.log('All checks passed.')
