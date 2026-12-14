import {detect,nearest,hit,comparison,radius,settings,challenges,challengeHash} from './kepler-model.mjs?v=2';
import {mountChallenge} from './kepler-challenge.mjs';

const el=id=>document.getElementById(id);
const f=(n,d=2)=>n.toFixed(d);
const left=44,right=10;
const heading=el('heading').textContent, opening=el('opening').textContent;
let rounds,redrawPuzzle;
let rows, star, points, dips, selected, cursor, first, last, floor, csv;

function draw(id){
  const small=id==='zoom', canvas=el(id);
  const w=canvas.clientWidth,h=canvas.clientHeight,scale=devicePixelRatio||1;
  canvas.width=w*scale;canvas.height=h*scale;
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  const middle=points[cursor][0];
  const start=small?middle-settings.zoom:first, end=small?middle+settings.zoom:last;
  const x=t=>left+(t-start)*(w-left-right)/(end-start);
  const y=v=>8+(100.24-v)*(h-40)/(100.24-floor);
  const ink=small?'#34465d':'#cfe6fa';
  const line=(a,b,c,d,colour)=>{
    ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=colour;ctx.stroke();
  };
  ctx.font='12px system-ui';
  ctx.fillStyle=ink;
  ctx.textAlign='right';
  for(let v=100;v>=floor;v-=.5){
    line(left,y(v),w-right,y(v),small?'#d4dadd':'#36536d');
    ctx.fillText(f(v,1),left-6,y(v)+4);
  }
  ctx.textAlign='center';
  const ticks=small?[-6,-3,0,3,6]:Array.from({length:Math.ceil((end-start)/5)},(_,i)=>5*i);
  for(const n of ticks){
    const pos=x(small?middle+n/24:first+n);
    ctx.fillText(String(n),pos,h-17);
  }
  const highlight=el('show').getAttribute('aria-pressed')==='true';
  if(!small){
    for(const d of dips){
      if(!selected.includes(d)&&!highlight)continue;
      ctx.fillStyle=selected.includes(d)?'#ffca65':'#dcb5ff';
      ctx.fillRect(x(d.time)-2,2,4,h-34);
    }
  }
  const colour=small?'#066857':'#83efd6';
  let prev;
  for(const [t,v] of points){
    if(t<start||t>end)continue;
    if(prev && t-prev[0]<=settings.gap)line(x(prev[0]),y(prev[1]),x(t),y(v),colour);
    ctx.beginPath();ctx.arc(x(t),y(v),small?2.8:1.65,0,2*Math.PI);
    ctx.fillStyle=colour;ctx.fill();
    prev=[t,v];
  }
  const mark=small?'#a33a04':'#ffcb65';
  line(x(middle),0,x(middle),h-31,mark);
  ctx.beginPath();ctx.arc(x(middle),y(points[cursor][1]),5,0,2*Math.PI);
  ctx.strokeStyle=mark;ctx.lineWidth=2;ctx.stroke();
}

function inspect(i){
  cursor=i;
  const [t,flux]=points[i];
  el('inspect').value=i;
  const reading='Day '+f(t-first,3)+' · '+f(flux,3)+'%';
  el('reading').textContent=reading;
  el('inspect').setAttribute('aria-valuetext',reading);
  el('zoom-info').textContent='Hours from cursor · brightness as % of median. '+(flux<=100?f(100-flux,3)+'% below':'Above')+' the median.';
  draw('chart');draw('zoom');
}

function check(t){
  const dip=hit(dips,t);
  inspect(dip?dip.i:nearest(points,t));
  if(!dip){
    el('message').textContent='Try a deeper dip';
    el('result').textContent='The cursor is away from the repeated drops. Look for a cluster of dots below the main band. Blank stretches have no usable readings.';
    return;
  }
  if(selected.length===2)selected=[];
  if(selected[0]===dip){
    el('message').textContent='That’s the same crossing';
    el('result').textContent='Choose a different dip on either side.';
    return;
  }
  selected.push(dip);
  const puzzle=selected.length===2&&rounds.find(p=>p.star===star&&
    [p.round.a.i,p.round.b.i].every(i=>selected.some(sel=>sel.i===i)));
  el('test-pair').hidden=!puzzle;
  if(puzzle)el('test-pair').href=challengeHash(star,puzzle.round);
  el('progress').textContent=selected.length+' of 2 crossings';
  const r=radius(dip.depth);
  el('try').href='../transit/#v='+f(r)+',0,0';
  el('try').textContent='Try '+f(r,1)+'% radius in the model →';
  el('step').textContent='Lowest sample · day '+f(dip.time-first,3);
  if(selected.length===1){
    el('message').textContent='You found a transit!';
    el('result').textContent='The light dropped by '+f(dip.depth)+'%. In a simple model a planet about '+f(r,1)+'% as wide as its star could block that much light. Pick a second dip to estimate the orbital period.';
  }else{
    const {days,cycles,match}=comparison(...selected,star.period);
    el('message').textContent=f(days)+' days apart';
    const answer=match
      ? (cycles===1?'That’s about one orbit.':'That spans about '+cycles+' orbits, or '+f(days/cycles,3)+' days each using the catalogue orbit count.')
      : 'Try consecutive dips for a closer estimate.';
    el('result').textContent=answer+' The published period of '+star.star+' b is '+f(star.period,4)+' days. These timings use the lowest sample in each dip. Try another pair.';
  }
  el('instructions').textContent=selected.length===1?'Found one! Tap a neighbouring dip to time the orbit.':'Two dips marked · '+el('message').textContent+'. Select a dip to start again.';
  draw('chart');
}

function reset(){
  el('test-pair').hidden=true;
  selected=[];
  el('show').setAttribute('aria-pressed','false');
  el('show').textContent='Mark all dips';
  el('step').textContent='First crossing';
  el('progress').textContent='0 of 2 crossings';
  el('instructions').textContent='Tap a dip to mark it, then choose a neighbouring dip.';
  el('message').textContent='Look below the bright band';
  el('result').textContent='Each point is a measurement. Look for groups of unusually low readings. Use the slider to inspect individual dots, then select Check this time.';
  el('try').href='../transit/';
  el('try').textContent='Practise in the simulator →';
  inspect(0);
}

function load(event){
  const puzzle=rounds.find(p=>challengeHash(p.star,p.round)===location.hash);
  const index=puzzle?rows.indexOf(puzzle.star):Math.max(0,rows.findIndex(s=>s.kic===Number(location.hash.slice(1))));
  el('lab').hidden=!!puzzle;
  el('prediction').hidden=!puzzle;
  el('heading').textContent=puzzle?'When will the next dip come?':heading;
  el('opening').textContent=puzzle?'A planet blocks a little light each time it crosses its star. Two dips are visible. Guess when the third one happened.':opening;
  if(event&&(puzzle||redrawPuzzle)){
    el('heading').focus({preventScroll:true});
    el('heading').scrollIntoView({block:'start'});
  }
  redrawPuzzle=null;
  star=rows[index];points=star.points;dips=detect(points);
  first=points[0][0];last=points.at(-1)[0];
  floor=Math.floor((Math.min(...points.map(p=>p[1]))-.06)*2)/2;
  const game=rounds.find(p=>p.star===star);
  el('predict').hidden=!game;
  if(game)el('predict').href=challengeHash(star,game.round);
  el('stars').value=star.kic;
  el('next').href='#'+rows[(index+1)%rows.length].kic;
  el('copy').href='#'+star.kic;
  el('catalogue').href='https://exoplanetarchive.ipac.caltech.edu/overview/'+encodeURIComponent(star.star);
  el('fits').href=star.source;
  el('record').textContent=star.star+' · KIC '+star.kic+' · '+points.length+' readings';
  el('clock').textContent='Days since May 13, 2009 · '+points.length.toLocaleString('en-CA')+' readings over '+f(last-first,1)+' days';
  el('inspect').max=points.length-1;
  if(csv)URL.revokeObjectURL(csv);
  csv=URL.createObjectURL(new Blob(['BKJD,days_since_first,percent_of_median\n'+points.map(([t,v])=>[t,f(t-first,6),v].join(',')).join('\n')+'\n'],{type:'text/csv'}));
  el('csv').href=csv;el('csv').download=star.star+'-Kepler-Q1.csv';
  if(puzzle)redrawPuzzle=mountChallenge(star,puzzle.round,rounds);
  else reset();
}

async function init(){
  const response=await fetch('../kepler.json');
  if(!response.ok)throw Error();
  rows=await response.json();
  el('stars').replaceChildren(...rows.map(s=>new Option(s.star,s.kic)));
  rounds=rows.flatMap(star=>challenges(star).map(round=>({star,round})));
  el('loading').hidden=true;
  load();
  el('stars').onchange=e=>{location.hash=e.target.value};
  addEventListener('hashchange',load);
  el('chart').onclick=e=>{
    const box=e.target.getBoundingClientRect();
    const fraction=(e.clientX-box.left-left)/(box.width-left-right);
    check(first+Math.max(0,Math.min(1,fraction))*(last-first));
  };
  el('inspect').oninput=e=>inspect(+e.target.value);
  el('mark').onclick=()=>check(points[cursor][0]);
  el('reset').onclick=reset;
  el('hint').onclick=()=>{
    const d=selected.length===1?(dips[dips.indexOf(selected[0])+1]||dips.at(-2)):dips[0];
    inspect(d.i);
    el('instructions').textContent='The cursor is in a dip. Choose Check this time to measure it.';
  };
  el('show').onclick=e=>{
    const show=e.target.getAttribute('aria-pressed')!=='true';
    e.target.setAttribute('aria-pressed',show);
    e.target.textContent=show?'Hide marks':'Mark all dips';
    el('instructions').textContent=show?dips.length+' groups of low readings. Gold marks your selections.':'Try two neighbouring dips.';
    draw('chart');
  };
  el('next').onclick=()=>el('stars').focus();
  new ResizeObserver(()=>{
    if(redrawPuzzle)redrawPuzzle();
    else{draw('chart');draw('zoom');}
  }).observe(document.querySelector('main'));
}
init().catch(()=>{
  el('lab').hidden=true;el('loading').hidden=false;
  el('loading').textContent='The light curves could not load. Reload to try again or use the simulator above.';
});
