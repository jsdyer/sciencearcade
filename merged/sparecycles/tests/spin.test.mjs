import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {races,position,readSpin} from '../web/spin-model.mjs'

const {records} = JSON.parse(readFileSync(new URL('../web/results.json',import.meta.url)))
const all = races(records)
test('all ten unique pairs use the measured rates, not the guess', () => {
  assert.equal(all.length,10)
  assert.equal(new Set(all.map(r => r.id)).size,10)
  assert.equal(all[0].id,'j1913,j2039')
  assert.deepEqual(all[0].choices,[2,5,10])
  assert.equal(all[0].answer,10)
  assert.equal(all[0].duration,1000/37)
  for (const trial of all) {
    assert.equal(new Set(trial.choices).size,3)
    assert.ok(trial.choices.includes(Math.round(trial.b.spin / trial.a.spin)))
    assert.deepEqual(position(trial,0).turns,[0,0])
    assert.deepEqual(position(trial,1).turns,[1,trial.ratio])
    assert.equal(position(trial,0.5).turns[1],trial.ratio/2)
  }
})
test('adding a star extends the race without accepting gaps, strings or zero', () => {
  const extra = races(records.concat({id:'added',spin:500},{id:'gap',spin:null},{id:'s',spin:'999'},{id:'z',spin:0}))
  assert.equal(extra.length,15)
  assert.equal(extra[0].id,'j1913,added')
})
test('answer links, direct comparisons, archived records and invalid IDs', () => {
  assert.deepEqual(readSpin('',all),{index:0,answer:false})
  assert.deepEqual(readSpin('#spin=j1913,j2039&view=answer',all),{index:0,answer:true})
  assert.deepEqual(readSpin('#spin=unknown&view=answer',all),{index:0,answer:false})
  assert.equal(readSpin('#story=seti',all),null)
  assert.equal(readSpin('#compare=j1913,j2039',all),null)
})
