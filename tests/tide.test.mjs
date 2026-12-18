import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {clues, result, checkRounds, stamp, centimetres} from "../web/field-lab/tide-model.mjs";

const rounds=JSON.parse(readFileSync("web/field-lab/tides.json"));
const pins=JSON.parse(readFileSync("scripts/tide-sources.json"));

test("Every gauge has two pinned receipts and 72 paired readings",()=>{
  assert.equal(checkRounds(rounds).length*2,Object.keys(pins).length);
  for(const round of rounds){
    for(const path of [round.forecast,round.measured]) assert.match(pins[path],/^[a-f0-9]{64}$/);
    const {masked}=clues(round);
    assert.equal(masked.length,72);
    assert.equal(masked.filter(x=>x[1]===null).length,24);
    assert.deepEqual(masked.slice(0,48),round.mm.slice(0,48));
    assert.equal(stamp(round.start,71),"2026-12-15 08:00 UTC");
  }
});
test("Only the held-out 24 hours count and maxima can occur at different times",()=>{
  const round=structuredClone(rounds[0]);
  round.mm=Array.from({length:72},(_,i)=>[i<48?9000:i===59?2010:2000,i<48?9100:i===65?2100:1900]);
  assert.deepEqual(result(round,2080),{measured:{level:2100,hour:65},predicted:{level:2010,hour:59},baseline:90,error:20,gain:70});
  assert.equal(result(round,2010).gain,0);
  assert.equal(result(round,1900).gain,-110);
  assert.equal(centimetres(-11),"1.1 cm");
  const first=clues(round);
  round.mm[48][1]=1234567;
  assert.deepEqual(clues(round),first);
});
test("Vancouver's saved window supports a near-perfect +14 cm guess",()=>{
  const v=rounds.find(r=>r.station==="07735");
  assert.equal(clues(v).predicted.level,4688);
  const score=result(v,4828);
  assert.equal(score.measured.level,4831);
  assert.equal(score.error,3);
  assert.equal(score.gain,140);
});
test("New matched stations work without changing the challenge. Incomplete ones fail closed",()=>{
  const extra=structuredClone(rounds[0]);
  extra.station="99999";
  assert.equal(checkRounds([...rounds,extra]).at(-1).station,"99999");
  assert.throws(()=>checkRounds([...rounds,rounds[0]]));
  extra.mm[55][1]=100000;
  assert.throws(()=>checkRounds([extra]));
  extra.mm[55][1]=rounds[0].mm[55][1];
  extra.mm.pop();
  assert.throws(()=>checkRounds([extra]));
});
