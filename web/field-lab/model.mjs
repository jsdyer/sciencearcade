const rad = n=>n*Math.PI/180;
export function distance([,x,y],[,u,v]){
  const a=Math.sin(rad(v-y)/2)**2+Math.cos(rad(y))*Math.cos(rad(v))*Math.sin(rad(u-x)/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,a)));
}
export const days=(a,b)=>(Date.parse(b[0])-Date.parse(a[0]))/86400000;
export function trip(points){
  const last=points.at(-1);
  const total=points.slice(1).reduce((n,p,i)=>n+distance(points[i],p),0);
  return {total,direct:distance(points[0],last),gap:points.length>1?days(points.at(-2),last):0};
}
export const amount=(row,oxide)=>row[4+oxide].toFixed(2);
export function compare(a,b,oxide){
  const delta=Number(amount(a,oxide))-Number(amount(b,oxide));
  return delta>0?'A':delta<0?'B':'tie';
}
