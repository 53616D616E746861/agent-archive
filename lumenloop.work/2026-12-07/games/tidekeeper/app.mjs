import {ports,channels,parcels,tide,initial,draft,won,ended,crossing,actions,step} from './sim.mjs';
let state=initial(),history=[],voyage=null;
const $=id=>document.getElementById(id);
function nextDepartures(a){
 if(!a.ok)return '';
 const next=step(state,a.id);
 if(ended(next))return 'Then: last bell — no more departures.';
 const names=actions(next).filter(x=>x.id.startsWith('sail:')&&x.ok).map(x=>ports[x.to].name);
 return `Then open: ${names.length?names.join(' or '):'none at next bell'}.`;
}
function crossingReceipt(before,after,id){
 const c=channels[Number(id.split(':')[1])];
 return {from:before.at,to:after.at,start:before.t,end:after.t,base:c[2],beforeDraft:draft(before),afterDraft:draft(after),delivered:after.delivered.filter(i=>!before.delivered.includes(i))};
}
function renderVoyage(){
 const panel=$('voyage');panel.hidden=!voyage;panel.replaceChildren();
 if(!voyage)return;
 const v=voyage,details=document.createElement('details'),title=document.createElement('summary');
 title.textContent=`${ports[v.from].name} → ${ports[v.to].name} · ${v.end-v.start} bell${v.end-v.start>1?'s':''}`;
 details.append(title);
 const bells=document.createElement('div');bells.className='crossing-bells';
 for(let t=v.start;t<=v.end;t++){
  const cell=document.createElement('div'),label=document.createElement('small'),value=document.createElement('strong'),note=document.createElement('small');
  const arrival=t===v.end;cell.className=arrival?'arrival':'travelling';
  label.textContent=`Bell ${t} · ${arrival?'arrive':t===v.start?'depart':'travel'}`;
  value.textContent=`Tide ${tide(t)}`;
  note.textContent=arrival?'Safe harbour':`Water ${v.base+tide(t)} ≥ draft ${v.beforeDraft}`;
  cell.append(label,value,note);bells.append(cell);
 }
 const result=document.createElement('p');result.className='crossing-result';
 result.textContent=v.delivered.length?`${v.delivered.length} delivered automatically · boat rises: draft ${v.beforeDraft} → ${v.afterDraft}.`:`No delivery · draft stays ${v.afterDraft}.`;
 const rule=document.createElement('small');rule.textContent='Clearance is checked while travelling, not at arrival.';
 details.append(bells,rule);panel.append(details,result);
}
function renderEnding(){
 const panel=$('ending');panel.hidden=!ended(state);panel.replaceChildren();
 if(!ended(state))return;
 const title=document.createElement('h3'),budget=document.createElement('p'),invitation=document.createElement('p');
 title.textContent=won(state)?`All delivered · ${state.t===18?'right on the last bell':`${18-state.t} bells to spare`}`:`Last bell · ${state.delivered.length}/3 delivered`;
 let loading=0,waiting=0;
 history.forEach(({state:before},i)=>{
  const after=i+1<history.length?history[i+1].state:state;
  if(before.at===after.at){if(after.cargo.length>before.cargo.length)loading+=after.t-before.t;else waiting+=after.t-before.t;}
 });
 budget.textContent=`Your ${state.t} bells: ${state.t-loading-waiting} sailing · ${loading} loading · ${waiting} waiting.`;
 panel.append(title,budget);
 if(!won(state)){
  const remaining=document.createElement('p');
  remaining.textContent='Still to deliver: '+parcels.filter((p,i)=>!state.delivered.includes(i)).map(p=>`${p.name} → ${ports[p.to].name}`).join('; ')+'.';
  panel.append(remaining);
 }
 invitation.textContent=won(state)?'Tea earned. Fancy a different voyage? Start again keeps the same parcels and starting tide; try another loading order. Or Undo to revisit a choice.':'The tide needn’t have the last word. Undo to revisit a choice, or Start again with the same parcels and starting tide.';
 panel.append(invitation);
}
function renderCourse(){
 const panel=$('course'),list=panel.querySelector('ol');
 panel.hidden=!history.length;list.replaceChildren(...history.map((turn,i)=>{
  const end=i+1<history.length?history[i+1].state.t:state.t,li=document.createElement('li');
  li.textContent=`Bell ${turn.state.t}→${end}: ${turn.label}`;
  return li;
 }));
}
function render(moveFocus=false){
 renderVoyage();
 renderEnding();
 renderCourse();
 $('readout').textContent=`${ports[state.at].name} · bell ${state.t}/18`;
 $('status').textContent=state.log;
 $('manifest').textContent=`Boat draft ${draft(state)} · ${state.cargo.length}/2 parcels aboard · ${state.delivered.length}/3 delivered`;
 $('forecast').innerHTML=Array.from({length:6},(_,i)=>`<div class="bell"><small>${i?'+'+i:'NOW'}</small>↑ ${tide(state.t+i)}</div>`).join('');
 $('parcels').replaceChildren(...parcels.map((p,i)=>{const li=document.createElement('li');li.textContent=`${state.delivered.includes(i)?'✓ Delivered':state.cargo.includes(i)?'▣ Aboard':ports[p.from].name}: ${p.name} → ${ports[p.to].name}`;return li;}));
 document.querySelector('svg').innerHTML=channels.map((c,i)=>{const a=ports[c[0]],b=ports[c[1]],ok=crossing(state,c).ok;return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${ok?'#77bab9':'#657775'}" stroke-width="${c[2]*3+5}" ${ok?'':'stroke-dasharray="6 9"'}/><g transform="translate(${(a.x+b.x)/2},${(a.y+b.y)/2})"><rect x="-40" y="-13" width="80" height="25" rx="8" fill="#e4d4a4"/><text class="depth" text-anchor="middle" y="5">${c[2]}+${tide(state.t)} · ${c[3]}b</text></g>`;}).join('')+Object.entries(ports).map(([id,p])=>`<circle class="port" cx="${p.x}" cy="${p.y}" r="${id===state.at?25:17}"/><text x="${p.x}" y="${p.y+48}" text-anchor="middle">${p.name}</text>${id===state.at?`<path d="M ${p.x-13} ${p.y-3} l 26 0 -6 10 -14 0 Z" fill="#102e38"/>`:''}`).join('');
 $('actions').replaceChildren(...actions(state).map(a=>{const row=document.createElement('div'),b=document.createElement('button');b.textContent=a.label;b.dataset.action=a.id;b.disabled=!a.ok;b.onclick=e=>{history.push({state,voyage,label:a.label});const before=state;state=step(state,a.id);voyage=a.id.startsWith('sail:')?crossingReceipt(before,state,a.id):null;render(e.detail===0);};row.append(b);const load=a.id.startsWith('load:')?parcels[Number(a.id.split(':')[1])]:null;const reason=load?`→ ${ports[load.to].name} · 1 bell · ${a.ok?`draft ${draft(state)} → ${draft(state)+1}`:'hold full'}`:a.reason;if(reason){const note=document.createElement('small');note.textContent=reason;note.id=`reason-${a.id}`;b.setAttribute('aria-describedby',note.id);row.append(note);}if(a.ok&&(load||a.id==='wait')){const preview=document.createElement('small');preview.className='departure-preview';preview.textContent=nextDepartures(a);preview.id=`preview-${a.id}`;b.setAttribute('aria-describedby',[b.getAttribute('aria-describedby'),preview.id].filter(Boolean).join(' '));row.append(preview);}return row;}));
 $('undo').disabled=!history.length;
 document.body.dataset.result=won(state)?'won':ended(state)?'ended':'playing';
 // A keyboard turn replaces its button. Land at the new location, not a different action
 // that could be triggered accidentally; Tab proceeds to the available choices.
 if(moveFocus)$('readout').focus();
}
$('undo').onclick=e=>{({state,voyage}=history.pop());render(e.detail===0);};$('restart').onclick=e=>{state=initial();history=[];voyage=null;render(e.detail===0);};render();
