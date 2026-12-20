import {orbit, comparison} from './model.mjs';
const $=id=>document.getElementById(id);
const number=(value,digits=2)=>value.toLocaleString('en-CA',{maximumFractionDigits:digits});
const decimal=value=>value>0 && value<0.001 ? '<0.001' : number(value,3);
function track(key,fraction) {
  $(key+'-track').setAttribute('stroke-dasharray',fraction+' 1');
  $(key+'-dot').setAttribute('transform','rotate('+(360*fraction)+' 150 150)');
}
async function get(file) {
  const response=await fetch(file,{cache:'no-cache'});
  if (!response.ok) throw new Error('Missing data');
  return response.json();
}

async function init() {
  const {periodYears:years,retrieved}=await get('periods.json');
  const names=Object.keys(years);
  let selected=names.includes('Uranus')?'Uranus':names[0], checks;
  const boxes=new Map();
  $('retrieved').textContent=retrieved;
  for (const name of names) {
    $('choice').add(new Option(name,name));
    const button=document.createElement('button');
    const disc=document.createElement('i');
    disc.setAttribute('aria-hidden','true');
    const label=document.createElement('span');
    label.textContent=name;
    const count=document.createElement('b');
    button.append(disc,label,count);
    button.onclick=()=>{selected=name;render();};
    boxes.set(name,{button,count});
    $('planets').append(button);
  }
  function render() {
    $('choice').value=selected;
    const value=$('years').valueAsNumber;
    const valid=$('years').validity.valid && Number.isFinite(value);
    $('years').setAttribute('aria-invalid',String(!valid));
    $('hint').textContent=valid?'Choose 0 to 200 years. Your input stays in this tab.':'Enter a number between 0 and 200 years.';
    $('detail').hidden=$('choices').hidden= !valid;
    document.querySelector('.dial').hidden=!valid;
    if (!valid) return;
    $('slider').value=value;
    for (const name of names) {
      const {button,count}=boxes.get(name);
      const result=orbit(value,years.Earth,years[name]);
      button.setAttribute('aria-pressed',String(name===selected));
      count.textContent=decimal(result.laps)+' yr';
      if (name==='Earth') track('earth',result.fraction);
      if (name!==selected) continue;
      track('planet',result.fraction);
      const percent=Math.floor(result.fraction*1000)/10;
      $('planet').textContent=name+' in '+number(value,4)+' Earth '+(value===1?'year':'years');
      $('planet-caption').textContent=name;
      $('laps').textContent=number(result.completed)+' complete '+(result.completed===1?'orbit':'orbits');
      $('part').textContent=percent+'% through the next orbit. About '+number(result.next,1)+' Earth days to finish it.';
      $('length').textContent='One year on '+name+' lasts about '+number(result.days,1)+' Earth days.';
      $('orbit-label').textContent='Earth and '+name+' after '+value+' Earth years. '+name+' is '+percent+'% through its current orbit.';
      $('agreement').textContent=!checks?'':checks[name]?'Within 0.1% in the saved comparison.':'Outside 0.1% in the saved comparison.';
    }
  }
  function change(years) {
    $('years').value=years;
    render();
  }
  $('slider').oninput=e=>change(e.target.value);
  $('years').oninput=render;
  $('choice').onchange=e=>{selected=e.target.value;render();};
  for (const button of document.querySelectorAll('[data-years]')) button.onclick=()=>change(button.dataset.years);
  render();
  $('lab').hidden=false;
  $('loading').hidden=true;
  try {
    const result=comparison(await get('check.json'),names,document.body.dataset.edition);
    $('status').textContent=result.note;
    $('status').classList.toggle('warning',result.warning);
    checks=result.matches;
    render();
  } catch {
    $('status').textContent='The weekly comparison could not be verified. Calculations still use the saved JPL periods.';
    $('status').classList.add('warning');
  }
}
init().catch(()=>{
  $('loading').textContent='The reference periods are unavailable. Try again later or use the linked JPL table.';
  $('status').textContent='No comparison available.';
});
