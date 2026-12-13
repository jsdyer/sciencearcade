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
