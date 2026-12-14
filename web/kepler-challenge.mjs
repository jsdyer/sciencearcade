import {challengeHash,evaluateMark,radius,settings} from './kepler-model.mjs?v=2';

const el=id=>document.getElementById(id);
const f=(n,d=3)=>n.toFixed(d);
const left=38,right=14;
const measured=t=>'Day '+f(t);
const answers={hit:'You caught the crossing!',early:'Your guess came early',late:'Your guess came late',gap:'A gap in the data · no score'};

function chart(star,round,guess,revealed) {
  const canvas=el('forecast'),ctx=canvas.getContext('2d');
  const {start,end,mask,origin,a,b,c}=round;
  const w=canvas.clientWidth,h=canvas.clientHeight,scale=devicePixelRatio||1;
  if(!w||!h)return;
  canvas.width=w*scale;
  canvas.height=h*scale;
  ctx.scale(scale,scale);
  const mint='#81efd3', gold='#ffca65', blue='#bbd5ef';
  const x=time=>left+(time-start)/(end-start)*(w-left-right);
  const samples=star.points.filter(([t])=>t>=start&&t<=(revealed?end:mask));
  // Before the reveal even the vertical scale depends only on visible data.
  const floor=Math.floor((Math.min(...samples.map(p=>p[1]))-.1)*2)/2;
  const y=v=>10+(100.22-v)*(h-40)/(100.22-floor);
  function line(x1,y1,x2,y2,color,width=1){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  ctx.font='12px system-ui';
  ctx.textAlign='right';
  for(let v=100;v>=floor;v-=.5){
    line(left,y(v),w-right,y(v),'#39526c');
    ctx.fillStyle=blue;
    ctx.fillText(f(v,1),left-5,y(v)+4);
  }
  ctx.textAlign='center';
  const step=Math.max(1,Math.ceil(36*(end-start)/(w-left-right)));
  for(let t=Math.ceil(start-origin);t<=end-origin;t+=step){
    ctx.fillStyle=blue;
    ctx.fillText(String(t),x(t+origin),h-10);
  }
  if(!revealed){
    ctx.fillStyle='#514366';
    ctx.fillRect(x(mask),4,x(end)-x(mask),h-31);
    ctx.fillStyle='#eee1ff';
    ctx.font='bold 13px system-ui';
    if(guess===null)ctx.fillText('Hidden', (x(mask)+x(end))/2,h*.44);
  }
  let prev;
  for(const [t,v] of samples){
    if(prev&&t-prev[0]<=settings.gap)line(x(prev[0]),y(prev[1]),x(t),y(v),mint);
    ctx.fillStyle=mint;
    ctx.beginPath();ctx.arc(x(t),y(v),1.65,0,Math.PI*2);ctx.fill();
    prev=[t,v];
  }
  if(guess!==null){
    const mark=x(guess+origin);
    ctx.setLineDash([5,4]);
    line(mark,4,mark,h-25,gold,2.5);
    ctx.setLineDash([]);
    ctx.fillStyle=gold;
    ctx.beginPath();ctx.moveTo(mark-7,3);ctx.lineTo(mark+7,3);ctx.lineTo(mark,12);ctx.fill();
  }
  for(const d of revealed?[a,b,c]:[a,b]){
    ctx.beginPath();
    ctx.arc(x(d.time),y(100-d.depth),5,0,Math.PI*2);
    ctx.strokeStyle=d===c?mint:'#fff';ctx.lineWidth=2;ctx.stroke();
  }
}

function reveal(star,round,day,result) {
  const {a,b,c,origin}=round;
  el('control').hidden=true;
  el('answer-card').hidden=el('key').hidden=el('retry').hidden=false;
  el('verdict').textContent=answers[result.status];
  el('dip-c').textContent=measured(c.time-origin);
  const message=result.status==='gap'?'Kepler has no usable reading close enough to your guess.':
    'The reading closest to your mark was '+f(star.points[result.index][1])+'% of normal brightness.';
  el('outcome').textContent='You picked day '+f(day,2)+'. '+message+' The lowest reading in the third dip was on day '+f(c.time-origin)+'.';
  el('spacing').textContent='The first two dips were about '+f(b.time-a.time,2)+' days apart. The next gap was '+f(c.time-b.time,2)+' days. Kepler sampled roughly every 29 minutes, so these times are approximate.';
  const ratio=radius(c.depth);
  el('depth').textContent='The third dip hid '+f(c.depth)+'% of the light. For a full crossing of a uniformly bright star, that suggests a planet '+f(ratio,2)+'% as wide as its star.';
  el('simulate').hidden=ratio<1||ratio>30;
  el('simulate').href='../transit/#v='+f(ratio,2)+',0,0';
  el('published').textContent='The NASA reference period for '+star.star+' b is '+f(star.period,4)+' days. Compare the estimates behind that number.';
  // Only link reviewed archive matches. Additional KIC targets may have other planet names.
  const name=({'11446443':'TrES-2 b','10874614':'Kepler-6 b','5780885':'Kepler-7 b'})[star.kic];
  el('papers').hidden=!name;
  if(name) el('papers').href='https://coolcode.ca/planetpapers/?'+new URLSearchParams({planet:name,metric:'orbital-period'})+'#measurements';
  el('readings').textContent=star.star+' · KIC '+star.kic+' · Kepler Quarter 1. Find these rows in the BKJD column of the CSV. '+[a,b,c].map((d,i)=>
    'Dip '+(i+1)+' · '+f(d.time,6)+' BKJD · '+f(star.points[d.i][1],5)+'% of median.').join(' ');
  el('source-link').href=star.source;
  el('data-link').href=el('csv').href;
  el('data-link').download=el('csv').download;
  el('forecast').setAttribute('aria-label',el('outcome').textContent);
  el('verdict').focus({preventScroll:true});
  el('forecast').scrollIntoView({block:'start'});
}

export function mountChallenge(star,round,rounds) {
  const {mask,end,origin,a,b}=round;
  let guess=null,revealed=false;
  const slider=el('guess'),field=el('day'),canvas=el('forecast');
  const redraw=()=>chart(star,round,guess,revealed);
  const min=Math.ceil(100*(mask-origin))/100, max=Math.floor(100*(end-origin))/100;
  el('round').replaceChildren(...rounds.map(({star:s,round:r})=>
    new Option(s.star+' · pair '+r.number,challengeHash(s,r))));
  const hash=challengeHash(star,round);
  el('round').value=hash;
  el('round').onchange=e=>{ location.hash=e.target.value; };
  const index=rounds.findIndex(p=>p.round===round);
  const next=rounds[(index+1)%rounds.length];
  el('another').hidden=rounds.length<2;
  el('another').href=challengeHash(next.star,next.round);
  el('whole').href='#'+star.kic;
  el('challenge-link').href=hash;
  el('challenge-link').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    el('link-box').hidden=false;
    el('link-box').value=el('challenge-link').href;
    el('link-box').select();
  };
  el('dip-a').textContent=measured(a.time-origin);
  el('dip-b').textContent=measured(b.time-origin);
  el('axes').textContent=star.star+' · May–June 2009 · Brightness (% of median) by day since May 13';
  el('math').textContent='Subtract '+f(a.time-origin)+' from '+f(b.time-origin)+' to get one orbit. Add that interval to the second day to predict the next dip.';
  field.min=slider.min=min;
  field.max=slider.max=max;
  function setMark(value){
    if(revealed)return;
    const valid=Number.isFinite(value)&&value>=min&&value<=max&&field.validity.stepMismatch===false;
    guess=valid?value:null;
    if(valid)slider.value=value;
    el('prompt').textContent=valid?'Your mark is '+f(value-(b.time-origin),2)+' days after the second dip.':'Choose a day from '+f(min,2)+' to '+f(max,2)+'.';
    slider.setAttribute('aria-valuetext',valid?'Day '+f(value,2):'Choose a day');
    redraw();
  }
  function reset(){
    revealed=false;
    el('control').hidden=false;
    el('answer-card').hidden=el('key').hidden=el('retry').hidden=el('link-box').hidden=true;
    el('assist').open=false;
    el('dip-c').textContent='Hidden';
    canvas.setAttribute('aria-label','Kepler brightness drops on days '+f(a.time-origin)+' and '+f(b.time-origin)+'. Mark the next dip.');
    field.value='';
    field.placeholder=f(min,2)+'…';
    slider.value=min;
    setMark(null);
  }
  slider.oninput=()=>{field.value=f(+slider.value,2);setMark(+slider.value);};
  field.oninput=()=>setMark(field.valueAsNumber);
  field.onkeydown=e=>{if(e.key==='Enter')el('answer').click();};
  canvas.onclick=e=>{
    if(revealed)return;
    const box=canvas.getBoundingClientRect();
    const t=round.start+(e.clientX-box.left-left)*(end-round.start)/(box.width-left-right);
    if(t<mask) {el('prompt').textContent='Mark a day in the purple area to the right of the first two dips.';return;}
    field.value=f(Math.max(min,Math.min(max,t-origin)),2);
    setMark(field.valueAsNumber);
  };
  el('answer').onclick=()=>{
    if(guess===null){field.focus();return;}
    const result=evaluateMark(star.points,round,guess);
    if(!result)return;
    revealed=true;
    redraw();
    reveal(star,round,guess,result);
  };
  el('retry').onclick=()=>{reset();slider.focus();};
  reset();
  return redraw;
}
