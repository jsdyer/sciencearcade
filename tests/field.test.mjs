import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {distance,trip,days,compare} from '../web/field-lab/model.mjs';
const {seals,rocks,flight}=JSON.parse(readFileSync(new URL('../web/field-lab/studies.json',import.meta.url)));
test('reviewed flight and study cohorts',()=>{
 assert.deepEqual(flight,{hip:27,knee:55,days:37,assigned:10,id:'OSD-804'});
 assert.equal(new Set(rocks.map(r=>r[0])).size,48);
 assert.ok(rocks.every(([id,code,x,y,a,b])=>/^\d+$/.test(id)&&['I1B','I1G'].includes(code)&&x>=-80&&x<=-55&&y>=45&&y<=65&&a>0&&b>0));
 assert.equal(compare([,,,,1.003],[,,,,1.001],0),'tie');
 assert.equal(compare([,,,,,1.10],[,,,,,1.2],1),'B');
});
test('whole degree fixes stay ordered, segmented distances obey triangle inequality',()=>{
 assert.deepEqual(Object.values(seals).map(s=>s.length),[36,42,30,36]);
 assert.equal(Math.round(distance(['',0,0],['',1,0])),111);
 for(const points of Object.values(seals)){
  points.forEach(([d,x,y],i)=>{
   assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=76&&x<=121&&y>=-71&&y<=-48);
   if(i)assert.ok(days(points[i-1],points[i])>0);
   const {total,direct}=trip(points.slice(0,i+1));assert.ok(total+1e-5>=direct);
  });
 }
});
