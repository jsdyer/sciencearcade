import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {challengeHash,challenges,comparison,detect,evaluateMark,hit,nearest,radius} from '../web/kepler-model.mjs';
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

test('puzzles use three consecutive measured dips and share only a target and pair',()=>{
  const hashes=new Set();
  for(const star of rows){
    const dips=detect(star.points);
    assert.deepEqual(challenges(star,dips.slice(0,2)),[]);
    assert.deepEqual(challenges(star,[dips[0],dips[1],dips[3]]),[]);
    for(const r of challenges(star)){
      const hash=challengeHash(star,r);
      assert.equal(hash,'#predict='+star.kic+'-'+r.number);
      assert.ok(!hashes.has(hash));
      hashes.add(hash);
      assert.ok(r.a.time<r.b.time&&r.b.time<r.mask&&r.mask<r.c.time&&r.c.time<r.end);
      const day=+(r.c.time-r.origin).toFixed(2);
      assert.equal(evaluateMark(star.points,r,day).status,'hit');
    }
  }
  assert.equal(hashes.size,23);
});

test('TrES-2 predictions distinguish early, late and missing observations',()=>{
  const star=rows.find(s=>+s.kic===11446443);
  const [r]=challenges(star);
  assert.deepEqual([r.a,r.b,r.c].map(p=>(p.time-r.origin).toFixed(3)),['1.124','3.596','6.069']);
  assert.equal(radius(r.c.depth).toFixed(2),'11.89');
  for(const [day,status] of [[4.8,'early'],[6.07,'hit'],[6.50,'late']])
    assert.equal(evaluateMark(star.points,r,day).status,status);
  for(const day of [NaN,null,1,45])assert.equal(evaluateMark(star.points,r,day),null);
  const missing=star.points.filter((_,i)=>i!==r.c.i);
  assert.deepEqual(evaluateMark(missing,r,6.07),{status:'gap'});
});
