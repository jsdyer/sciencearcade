import test from 'node:test';
import assert from 'node:assert/strict';
import {orbit,comparison} from '../web/planet-years/model.mjs';
import fs from 'node:fs';
const years=JSON.parse(fs.readFileSync(new URL('../web/planet-years/periods.json',import.meta.url))).periodYears;

test('an Earth year always completes exactly one orbit relative to the stars',()=>{
  const earth=orbit(1,years.Earth,years.Earth);
  assert.equal(earth.laps,1);
  assert.equal(earth.days,earth.next);
  assert.equal(orbit(30,years.Earth,years.Saturn).completed,1);
  assert.equal(orbit(30,years.Earth,years.Uranus).completed,0);
  assert.equal(orbit(1,years.Earth,years.Mercury).completed,4);
  assert.equal(orbit(0,years.Earth,years.Mars).fraction,0);
  assert.equal(orbit(1,1,2).fraction,.5);
  for (const bad of [201,NaN,-1,null,'20']) assert.throws(()=>orbit(bad,1,2));
});
test('check state, dates and coverage remain distinct',()=>{
  const at='2026-12-19T08:41:00Z', now=Date.parse(at);
  const doc={status:'ok',edition:'rev',checkedAt:at,lastSuccessAt:at,matches:{Earth:true,Mars:true}};
  const read=(props,time=now)=>comparison({...doc,...props},['Earth','Mars'],'rev',time);
  assert.equal(read({}).warning,false);
  assert.match(read({matches:{Earth:true,Mars:false}}).note,/Mars/);
  assert.match(read({},now+217*3600000).note,/overdue/);
  assert.match(read({status:'rejected',lastSuccessAt:'2026-12-01T08:41:00Z'}).note,/rejected.*Previous/);
  assert.match(read({status:'missing',lastSuccessAt:null,matches:null}).note,/No earlier/);
  for (const bad of [{edition:'other'}, {matches:{Earth:false}}, {status:'rejected'}, {checkedAt:'bad'}])
    assert.throws(()=>read(bad));
});
