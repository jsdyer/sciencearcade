// The tour covers all retained samples. Wider gaps break the plotted trace.
// These thresholds apply to selected isolated, deep transits in quiet stars.
export const settings = {
  gap: .041, // days, just over two long cadences
  minimumDepth: .28, // percentage points
  hitRadius: .23, // days of leeway when tapping the full month
  zoom: .37, // half-width in days
  tolerance: .09 // period comparison, in days
};

export function detect(points,{minimumDepth,gap}=settings) {
  const groups=[];
  let last=-Infinity;
  for (const [i,[t,flux]] of points.entries()){
    if(100-flux<minimumDepth)continue;
    if(t-last>gap)groups.push([]);
    groups.at(-1).push(i);
    last=t;
  }
  return groups.filter(g=>g.length>=2).map(g=>{
    const i=g.reduce((a,b)=>points[a][1]<points[b][1]?a:b);
    const [time,flux]=points[i];
    return {i,time,depth:100-flux};
  });
}

export function nearest(points,time) {
  return points.reduce((best,p,i)=>Math.abs(p[0]-time)<Math.abs(points[best][0]-time)?i:best,0);
}

export function hit(dips, time) {
  return dips.filter(d=>Math.abs(d.time-time)<=settings.hitRadius)
    .sort((a,b)=>Math.abs(a.time-time)-Math.abs(b.time-time))[0];
}

export function comparison(first,second,period) {
  const days=Math.abs(first.time-second.time);
  const cycles=Math.round(days/period);
  return {days,cycles,match:cycles>=1 && Math.abs(days-period*cycles)<settings.tolerance};
}

export const radius=depth=>Math.sqrt(depth*100);

// The learner predicts from the first two measured dips. The catalogue period
// screens out skipped crossings and never supplies a time for a missing dip.
export function challenges({points,period},dips=detect(points)){
  const origin=points[0][0];
  const adjacent=(a,b)=>{
    const c=comparison(a,b,period);
    return c.match&&c.cycles===1;
  };
  const windows=[];
  for(let i=0;i<dips.length-2;i++){
    const [a,b,c]=dips.slice(i,i+3);
    if(!adjacent(a,b)||!adjacent(b,c))continue;
    const step=b.time-a.time;
    const start=Math.max(origin,a.time-.32*step);
    const mask=b.time+.18*step;
    const end=Math.min(points.at(-1)[0],b.time+1.56*step);
    if(c.time<=mask||c.time>=end||b.time+step>end)continue;
    windows.push({a,b,c,start,mask,end,origin,number:i+1});
  }
  return windows;
}

export function evaluateMark(points,window,day){
  const {c,origin,mask,end}=window, time=day+origin;
  if(!Number.isFinite(day)||time<mask||time>end)return null;
  const index=nearest(points,time);
  // Long-cadence Kepler integrations are roughly 29.4 minutes. If the
  // closest retained sample is over half a cadence away we cannot score.
  if(Math.abs(points[index][0]-time)>.01025)return {status:'gap'};
  const from=Math.min(index,c.i),to=Math.max(index,c.i);
  const inside=points.slice(from,to+1).every(([t,flux],j)=>
    100-flux>=settings.minimumDepth&&(!j||t-points[from+j-1][0]<=settings.gap));
  return {status:inside?'hit':time<c.time?'early':'late',index};
}

export function challengeHash(star,window){
  return '#predict='+star.kic+'-'+window.number;
}
