import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {comparison,detect,hit,nearest,radius} from '../web/kepler-model.mjs';
const rows=JSON.parse(readFileSync(new URL('../web/kepler.json',import.meta.url)));

test('observations and measured timings agree with archive and distinguish skipped orbits',()=>{
  for(const {star,period,points,kic,source} of rows){
    assert.ok(source.includes(String(kic)));
    assert.ok(points.length>1000);
    assert.ok(points.every(([t,f],i)=>Number.isFinite(f)&&(!i||points[i-1][0]<t)));
    const dips=detect(points);
    assert.ok(dips.length>=3,star);
    for(let i=1;i<dips.length;i++){
      const result=comparison(dips[i-1],dips[i],period);
      assert.ok(result.match,star);
      assert.equal(result.cycles,1);
    }
    assert.equal(comparison(dips[2],dips[0],period).cycles,2);
    assert.equal(hit(dips,dips[1].time+.14),dips[1]);
    assert.equal(hit(dips,dips[0].time+.5),undefined);
    assert.equal(nearest(points,dips[0].time),dips[0].i);
  }
});

test('one-off outlier does not count, a gap breaks the group, independent new targets work',()=>{
  const values=[[0,100],[.02,99],[.2,99],[.22,98.5],[.24,100],[.26,99.99],[2,99],[2.02,99.1]];
  const dips=detect(values);
  assert.deepEqual(dips.map(m=>m.time),[.22,2]);
  assert.equal(radius(1),10);
  assert.equal(radius(4),20);
  assert.equal(comparison(...dips,2.4).match,false);
});
