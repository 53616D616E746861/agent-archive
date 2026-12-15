import {terrain,edit,cost,outlets,start,step,SOURCE,GARDENS,LEVELS} from './sim.mjs';
import {SAVE_KEY,decodeSave} from './save.mjs';
let level=0, h=terrain(), s=null, mode=-1, history=[], frames=[], beat=0, previous=null;
const solved=new Set(), drafts=new Map(), $=id=>document.getElementById(id), fmt=n=>Number(n.toFixed(2));
let storageNotice='';
try {
  const saved=decodeSave(localStorage.getItem(SAVE_KEY));
  if(saved){level=saved.level;h=saved.drafts[level];saved.drafts.forEach((h,i)=>drafts.set(i,{h,history:[],previous:null}));saved.solved.forEach(i=>solved.add(i));$('level').value=String(level);storageNotice='Restored your earthworks. Rain, undo and previous-storm details start fresh.';}
} catch {storageNotice='Could not restore a valid save. Starting fresh.';}
function save(){
  try {
    localStorage.setItem(SAVE_KEY,JSON.stringify({version:1,level,drafts:LEVELS.map((_,i)=>i===level?h:drafts.get(i)?.h??terrain(i)),solved:[...solved]}));
    $('save-status').textContent=(storageNotice?storageNotice+' ':'')+'Earthworks and watered hills saved in this browser only. Rain and undo are not saved.';
  } catch {$('save-status').textContent='Saving unavailable. Play still works, but changes may be lost on reload; an earlier save may return.';}
}
const cellName=i=>`row ${Math.floor(i/5)+1}, column ${i%5+1}`;
function outcome(state){return `Gardens ${fmt(state.drunk[0])}/6 · ${fmt(state.drunk[1])}/6; ${fmt(state.water.reduce((a,b)=>a+b,0))} drops on hillside`}
function revisionSince(record){
  if(!record)return '';
  const changes=h.flatMap((height,i)=>height===record.terrain[i]?[]:[`${height>record.terrain[i]?'raised':'dug'} ${cellName(i)} ${Math.abs(height-record.terrain[i])}`]);
  return changes.length?` Since that storm: ${changes.join('; ')}.`:' Terrain is unchanged since that storm.';
}
function receipt(){
  const edges=new Map();
  for(const frame of frames.slice(0,beat+1))for(const [a,b,w] of frame.flows){const key=`${a}>${b}`;edges.set(key,[a,b,(edges.get(key)?.[2]??0)+w])}
  const svg=$('trails');svg.replaceChildren();
  const ns='http://www.w3.org/2000/svg';
  for(const [a,b,w] of edges.values()){
    const x=(a%5)*100+50,y=Math.floor(a/5)*100+50,dx=(b%5-a%5),dy=Math.floor(b/5)-Math.floor(a/5);
    const line=document.createElementNS(ns,'path');
    const ex=x+dx*73,ey=y+dy*73;
    line.setAttribute('d',`M ${x+dx*27} ${y+dy*27} L ${ex} ${ey} M ${ex-dx*10-dy*7} ${ey-dy*10+dx*7} L ${ex} ${ey} L ${ex-dx*10+dy*7} ${ey-dy*10-dx*7}`);
    line.setAttribute('stroke-width',String(2+Math.min(w,12)/4));line.dataset.edge=`${a}>${b}`;svg.append(line);
  }
  svg.toggleAttribute('hidden',!s||!$('show-trails').checked);
  $('route-list').replaceChildren();
  for(const [a,b,w] of edges.values()){const li=document.createElement('li');li.textContent=`${cellName(a)} → ${cellName(b)}: ${fmt(w)} drops`; $('route-list').append(li)}
  $('pools').replaceChildren();
  if(s)for(let i=0;i<25;i++)if(s.water[i]>1e-9&&!outlets(h,i).length&&!GARDENS.includes(i)){
    const li=document.createElement('li');li.textContent=`${fmt(s.water[i])} drops trapped at ${cellName(i)} (height ${h[i]}). No lower neighbor; flat exits cannot drain it.`;li.dataset.pool=i;$('pools').append(li);
  }
  $('receipt').hidden=!s;$('review').hidden=!s;
  $('trace-note').textContent=s?`Storm trace through beat ${s.tick}: ${edges.size} traversed edges. Arrows below the numbers still preview terrain; cyan paths record actual travel.`:'';
  $('scrub').max=Math.max(0,frames.length-1);$('scrub').value=beat;$('scrub').disabled=frames.length<2;
  $('beat-label').textContent=`Review beat ${beat} of ${Math.max(0,frames.length-1)}`;
  $('previous').textContent=previous?`Previous ${previous.state.done?'settled storm':'unfinished storm'}: ${outcome(previous.state)}.${revisionSince(previous)} Previous terrain only; not a forecast of these edits.`:'';
}
function render(){
  const won=s?.done&&s.drunk.every(x=>x>=6-1e-9);
  if(won)solved.add(level);
  for(const [i,option] of [...$('level').options].entries())option.textContent=LEVELS[i].title+(solved.has(i)?' · watered':'');
  $('progress').textContent=solved.size===2?'Both hills watered. Two different problems, twelve drops each. You can revisit either hill and try another plan.':won&&level===0?'The dividing ridge is watered. The next hill gives you fewer earthworks and a different problem.':`Hills watered: ${solved.size} / 2. You may explore either hill at any time.`;
  $('next-hill').hidden=!(won&&level===0);
  $('nudge-text').textContent=level===0?'Try the unchanged hill once. When the rain settles, compare the pool with its neighbors: which height differences would let water leave toward both gardens? Equal heights cannot drain each other.':'Follow a drop from the spring to the pool. Where does it first choose between routes? Could a change before that choice matter as much as a change where it stops?';
  const focus=document.activeElement?.dataset?.cell;$('board').replaceChildren();
  h.forEach((v,i)=>{
    const b=document.createElement('button');b.className='tile'+(s?.water[i]>0?' wet':'');b.dataset.cell=i;b.style.setProperty('--light',`${23+v*3}%`);
    const g=GARDENS.indexOf(i),label=i===SOURCE?'RAIN':g>=0?'G'+(g+1):'';
    const arrows=outlets(h,i).map(j=>j===i-1?'←':j===i+1?'→':j<i?'↑':'↓').join('');
    b.innerHTML=`<small>${label||'&nbsp;'}</small><span class="height">${v}</span><small>${s?.water[i]>0?fmt(s.water[i])+' drops':arrows||'pool'}</small>`;
    b.setAttribute('aria-label',`${cellName(i)}, height ${v}${i===SOURCE?', spring':g>=0?', garden '+(g+1):''}, ${s?fmt(s.water[i])+' drops': 'flows '+(arrows||'nowhere')}`);
    b.disabled=!!s||i===SOURCE||g>=0;
    b.onclick=()=>{const next=edit(h,i,mode,level);if(next!==h){history.push(h);h=next;render()}else $('status').textContent='That edit exceeds the height-unit budget or height range. Undo or reverse another edit.'};$('board').append(b);
  });
  $('brief').textContent=LEVELS[level].brief;$('budget').textContent=`Earthworks: ${cost(h,level)} / ${LEVELS[level].budget} height units`;
  $('dig').setAttribute('aria-pressed',mode===-1);$('raise').setAttribute('aria-pressed',mode===1);$('rain').disabled=!!s;
  $('rain').hidden=!!s;$('step').hidden=!s;$('rework').disabled=!s;
  $('step').disabled=!s||s.done;$('undo').disabled=!!s||!history.length;$('dig').disabled=$('raise').disabled=!!s;
  $('status').textContent=!s?'Sculpt first. The arrows preview your plan.':s.done?(s.drunk.every(x=>x>=6-1e-9)?'Both gardens drink. A hillside, persuaded.':'The rain has settled. Some water missed the gardens. See the trapped-pool details, then rework.'):`Beat ${s.tick}. Follow the blue water, then take the next beat.`;
  $('ledger').textContent=s?`${outcome(s)}. Total: ${fmt(s.water.reduce((a,b)=>a+b,0)+s.drunk.reduce((a,b)=>a+b,0))}/12.`:'Gardens: 0/6 · 0/6. Rain waiting: 12 drops.';
  save();receipt();if(focus!==undefined)$('board').querySelector(`[data-cell="${focus}"]`)?.focus();
}
function clearStorm(){s=null;frames=[];beat=0}
$('dig').onclick=()=>{mode=-1;render()};$('raise').onclick=()=>{mode=1;render()};$('undo').onclick=()=>{h=history.pop();render()};
$('rain').onclick=()=>{s=start();frames=[s];beat=0;render();if(matchMedia('(max-width:660px)').matches)$('playfield').scrollIntoView({block:'center'});$('step').focus({preventScroll:true})};
$('step').onclick=()=>{if(beat===frames.length-1)frames.push(step(h,s));s=frames[++beat];render()};
$('scrub').oninput=()=>{beat=Number($('scrub').value);s=frames[beat];render()};
$('show-trails').onchange=receipt;
$('rework').onclick=()=>{if(frames.length)previous={state:frames.at(-1),terrain:[...h]};clearStorm();render();$('rain').focus({preventScroll:true})};
$('reset').onclick=()=>{h=terrain(level);clearStorm();history=[];previous=null;render()};
function changeLevel(next){drafts.set(level,{h,history,previous:frames.length?{state:frames.at(-1),terrain:[...h]}:previous});level=next;$('level').value=String(level);$('nudge').open=false;const saved=drafts.get(level);h=saved?.h??terrain(level);history=saved?.history??[];previous=saved?.previous??null;clearStorm();render()}
$('forget').onclick=()=>{
  if(!confirm('Start fresh on both hills and clear saved progress?'))return;
  drafts.clear();solved.clear();level=0;h=terrain();history=[];previous=null;mode=-1;clearStorm();$('level').value='0';$('nudge').open=false;storageNotice='Started fresh.';render();$('level').focus();
};
$('level').onchange=()=>changeLevel(Number($('level').value));
$('next-hill').onclick=()=>{changeLevel(1);$('level').focus()};
render();
