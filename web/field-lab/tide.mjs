import {checkRounds, clues, result, metres, centimetres, stamp, day, hiddenAt} from "./tide-model.mjs";
const get = id => document.getElementById(id);
const difference = mm => mm === 0 ? "level with" : centimetres(mm) + (mm > 0 ? " above" : " below");
const base = "/tidereceipt/";

function plot(rows, guess, measured) {
  const svg = get("tide-plot"), w = Math.max(250, svg.clientWidth), h = w > 520 ? 256 : 208;
  svg.setAttribute("viewBox","0 0 "+w+" "+h);
  svg.replaceChildren();
  const marks = rows.flat().filter(Number.isFinite);
  const top = Math.ceil((Math.max(...marks, guess) + 100) / 500) * 500;
  const bottom = Math.floor((Math.min(...marks, guess) - 100) / 500) * 500;
  const x = i => 38 + i * (w - 49) / (rows.length - 1);
  const y = v => 16 + (top - v) / (top - bottom) * (h - 48);
  function add(tag, attrs, text) {
    const n = document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    if(text) n.textContent = text;
    svg.append(n);
  }
  const edge = x(hiddenAt - .5);
  add("rect",{x:edge,y:7,width:w-edge-4,height:h-30,rx:6,fill:"#253858"});
  for(let i=0; i<=4; i++){
    const v=bottom+(top-bottom)*i/4;
    add("line",{x1:x(0),x2:x(rows.length-1),y1:y(v),y2:y(v),stroke:"#395074"});
    add("text",{x:32,y:y(v)+4,"text-anchor":"end"},(v/1000).toFixed(1));
  }
  for(let i=0;i<3;i++)
    add("text",{x:x(day*i+11.5),y:h-9,"text-anchor":"middle"}, "Day "+(i+1));
  rows[0].forEach((_,col)=>{
    const points = rows.map((pair,i)=>pair[col] === null ? "" : x(i)+","+y(pair[col])).join(" ");
    add("polyline",{points,fill:"none",stroke:col?"#6ff4d4":"#ffcd85","stroke-width":col?2.2:2.6,
      "stroke-linejoin":"round","stroke-dasharray":col?"none":"5,3"});
  });
  add("line",{x1:edge,x2:w-5,y1:y(guess),y2:y(guess),stroke:"white","stroke-width":2,"stroke-dasharray":"2,2"});
  if(measured) add("circle",{cx:x(measured.hour),cy:y(measured.level),r:5,fill:"#6ff4d4",stroke:"#081635","stroke-width":2});
}

function table(round, rows) {
  get("tide-hours").replaceChildren(...rows.map(([p,q],i)=>{
    const row = document.createElement("tr");
    for(const value of [stamp(round.start,i),metres(p),q === null ? "Hidden" : metres(q)])
      row.insertCell().textContent=value;
    return row;
  }));
}

export async function tide(){
  const response=await fetch("./tides.json");
  if (!response.ok) throw Error("No reviewed windows");
  const rounds=checkRounds(await response.json());
  const select=get("tide-station"), slider=get("tide-slider"), reveal=get("tide-reveal");
  const address = new URL(location.href);
  for(const r of rounds) select.add(new Option(r.name,r.station));
  if(rounds.some(r=>r.station === address.searchParams.get("gauge"))) select.value=address.searchParams.get("gauge");
  let round, hint, score, guess;
  const draw=()=>plot(score?round.mm:hint.masked,guess,score?.measured);
  function adjust(){
    guess=hint.predicted.level+Number(slider.value)*10;
    get("tide-guess").textContent=metres(guess);
    const delta=difference(guess-hint.predicted.level)+" the prediction";
    get("tide-offset").textContent=delta;
    slider.setAttribute("aria-valuetext",metres(guess)+", "+delta);
    draw();
  }
  function start(){
    round=rounds[select.selectedIndex];
    hint=clues(round);
    score=null;
    slider.disabled=reveal.disabled=false;
    slider.value="0";
    get("tide-result").replaceChildren();
    get("tide-reset").hidden=true;
    get("tide-period").textContent=round.name+" · "+stamp(round.start,0)+" to "+stamp(round.start,round.mm.length-1);
    get("tide-last").textContent="At the end of day 2 the gauge was "+difference(hint.lastGap)+" the prediction.";
    get("tide-forecast").textContent=metres(hint.predicted.level);
    get("tide-table").open=false;
    get("tide-receipt").href=base+"?station="+round.station;
    get("tide-prediction").href=base+round.forecast;
    get("tide-observation").href=base+round.measured;
    get("tide-captures").textContent="Station "+round.station+" · Prediction saved "+round.before+
      " · Observations saved "+round.after+". All "+round.mm.length+" hourly samples were matched.";
    const link=new URL(location.href);
    link.searchParams.set("gauge",round.station);
    link.hash="tide";
    get("tide-link").href=link;
    table(round,hint.masked);
    adjust();
  }
  function choose(){
    start();
    history.replaceState(null,"",get("tide-link").href);
  }
  select.onchange=choose;
  get("tide-next").onclick=()=>{
    select.selectedIndex=(select.selectedIndex+1)%rounds.length;
    choose();
    select.focus({preventScroll:true});
    get("tide").scrollIntoView();
  };
  get("tide-reset").onclick=()=>{start();slider.focus()};
  slider.oninput=adjust;
  reveal.onclick=()=>{
    score=result(round,guess);
    slider.disabled=reveal.disabled=true;
    const {measured, predicted, error, baseline, gain}=score;
    const title=document.createElement("b");
    title.textContent=error===0?"Exactly right!":gain>0?"You were closer by "+centimetres(gain)+".":
      gain<0?"The tide prediction was closer by "+centimetres(gain)+".":"Both guesses were equally close.";
    const detail=document.createElement("p");
    detail.textContent="Highest hourly reading "+metres(measured.level)+" at "+stamp(round.start,measured.hour)+
      ". Your error was "+centimetres(error)+". The prediction missed by "+centimetres(baseline)+
      " and peaked at "+stamp(round.start,predicted.hour)+".";
    get("tide-result").replaceChildren(title,detail);
    get("tide-reset").hidden=false;
    table(round,round.mm);
    draw();
    get("tide-result").scrollIntoView({block:"nearest"});
  };
  start();
  get("tide-game").hidden=false;
  get("tide-status").hidden=true;
  new ResizeObserver(()=>{if(get("tide-plot").clientWidth) draw()}).observe(get("tide-plot"));
}
