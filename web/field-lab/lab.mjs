import {days,trip,amount,compare} from './model.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const press=(b,state)=>b.setAttribute('aria-pressed',String(state));
let timer;
function stop(){clearInterval(timer);timer=null;$('play').textContent='Play'}
function view(){
  stop();
  const active=['flight','track','rock','tide'].includes(location.hash.slice(1))?location.hash.slice(1):'flight';
  for(const a of document.querySelectorAll('nav[aria-label=Study] a')){
    const key=a.hash.slice(1);
    $(key).hidden=key!==active;
    if(key===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
}
function bar(parent,value){
  const root=el('div',''),fill=el('div','');
  root.className='track'; fill.style.width=value+'%';root.append(fill);parent.append(root);
}
function bone(d){
  for(const k of ['hip','knee','same'])$(k).onclick=()=>{
    for(const b of ['hip','knee','same'])press($(b),b===k);
    const r=$('boneResult');
    r.replaceChildren(el('b',k==='knee'?'You got it. The knee end dropped more.':'The larger drop was at the knee.'));
    r.append(el('p','Each ground group is set to 100. The flight group had a different average at each end.'));
    for(const name of ['hip','knee']){
      r.append(el('div',$(name).textContent+' · '+(100-d[name])+' relative to 100 on Earth ('+d[name]+'% lower)'));
      bar(r,100-d[name]);
    }
  };
}
function draw(data,n){
  const c=$('map'),p=c.getContext('2d'),w=Math.max(280,c.clientWidth),h=Math.max(230,Math.round(w*.51));
  const ratio=Math.min(devicePixelRatio,3); c.width=w*ratio;c.height=h*ratio;p.scale(ratio,ratio);
  const x=val=>42+(w-60)*(val-74)/47,y=val=>18+(h-50)*(-val-48)/23;
  p.lineWidth=1;p.fillStyle='#c9ddff';p.font='12px system-ui';p.strokeStyle='#233d6b';
  for(let i=80;i<=120;i+=10){
    p.beginPath();p.moveTo(x(i),12);p.lineTo(x(i),h-30);p.stroke();p.fillText(i+'°E',x(i)-17,h-9);
  }
  for(let i=-50;i>=-70;i-=5){
    p.beginPath();p.moveTo(40,y(i));p.lineTo(w-10,y(i));p.stroke();p.fillText(-i+'°S',4,y(i)+4);
  }
  const line=(a,b,col,dash)=>{
    p.strokeStyle=col;p.lineWidth=2;p.setLineDash(dash);
    p.beginPath();p.moveTo(x(a[1]),y(a[2]));p.lineTo(x(b[1]),y(b[2]));p.stroke();
  };
  for(let i=1;i<=n;i++)line(data[i-1],data[i],'#6ff4d4',days(data[i-1],data[i])>1?[4,4]:[]);
  line(data[0],data[n],'#ffcd85',[]);
  data.slice(0,n+1).forEach(([,u,v],i)=>{
    p.fillStyle=i===n?'#fff':i===0?'#ffcd85':'#6ff4d4';
    p.beginPath();p.arc(x(u),y(v),i===n?6:3,0,Math.PI*2);p.fill();
  });
}
function tracking(seals){
  const tag=$('tag'),step=$('step'),km=d=>Math.round(d).toLocaleString('en-CA')+' km';
  for(const id of Object.keys(seals))tag.add(new Option(id,id));
  const show=()=>{
    const points=seals[tag.value],n=Number(step.value),[date,x,y]=points[n];
    const {total,direct,gap}=trip(points.slice(0,n+1));
    $('day').textContent=date+' · '+(n+1)+' of '+points.length+' fixes · '+x+'°E, '+(-y)+'°S';
    step.setAttribute('aria-valuetext',$('day').textContent);
    $('legs').textContent=km(total);$('direct').textContent=km(direct);
    $('gap').textContent=(gap?'Last gap of '+gap+(gap===1?' day. ':' days. '):'First location. ')+
      (n>1?'Connecting the sampled points adds about '+km(total-direct)+' over the direct distance.':'Move forward to compare distances.');
    draw(points,n);
    if(n===points.length-1)stop();
  };
  tag.onchange=()=>{stop();step.max=seals[tag.value].length-1;step.value=step.max;show()};
  $('restart').onclick=()=>{stop();step.value=0;show()};
  $('play').onclick=()=>{
    if(timer)return stop();
    if(step.value===step.max){step.value=0;show()}
    $('play').textContent='Pause';
    timer=setInterval(()=>{step.stepUp();show()},430);
  };
  step.oninput=()=>{stop();show()}; tag.onchange();
  new ResizeObserver(()=>{if($('map').clientWidth)show()}).observe($('map'));
}
function chemistry(rows){
  const names=['SiO₂','MgO'],pick=$('oxide'),result=$('rockResult');
  let index=0;
  const load=()=>{
    const ox=Number(pick.value),hidden=1-ox;
    const a=rows[index],b=rows[(index+rows.length/2)%rows.length];
    result.replaceChildren();$('pair').replaceChildren();press($('tie'),false);
    $('challenge').textContent='Which sample has the higher '+names[hidden]+' reading at two decimals?';
    function guess(chosen){
      const answer=compare(a,b,hidden);
      const headline=answer==='tie'?'The values round to a tie.':answer+' has more '+names[hidden]+'.';
      result.replaceChildren(el('b',(answer===chosen?'Correct! ':'')+headline));
      for(const [name,s] of [['A',a],['B',b]]){
        result.append(el('p',name+' · '+names[hidden]+' '+amount(s,hidden)+'× median · Sample '+s[0]+' · '+s[1]+' · '+s[3]+'°N, '+(-s[2])+'°W'));
        press($('sample'+name),chosen===name);
      }
      press($('tie'),chosen==='tie');
    }
    for(const [name,row] of [['A',a],['B',b]]){
      const button=el('button','Sample '+name+' · '+names[ox]);button.id='sample'+name;
      button.append(el('strong',amount(row,ox)+'×'),el('span','median'));
      button.onclick=()=>guess(name); $('pair').append(button);
    }
    $('tie').onclick=()=>guess('tie');
  };
  $('next').onclick=()=>{index=(index+7)%rows.length;load()};
  pick.onchange=load;load();
}
// A damaged tide capture must not disable the other studies.
import("./tide.mjs").then(m=>m.tide()).catch(()=>{
  $("tide-status").textContent="These saved tide records could not be opened. Reload to try again.";
});
try{
  const r=await fetch('studies.json');if(!r.ok)throw Error();
  const data=await r.json();bone(data.flight);tracking(data.seals);chemistry(data.rocks);
  $('loading').hidden=true;addEventListener('hashchange',view);view();
}catch{$('loading').hidden=false;$('loading').textContent='The study data did not load. Please reload to try again.'}
