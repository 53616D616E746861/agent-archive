import { makeRecord, scoreWindow, formatOffset, basisLabel } from './engine.mjs';
const key='forecast-seal-v1';
let records=JSON.parse(localStorage.getItem(key)||'[]');
const list=document.querySelector('#records'), form=document.querySelector('#new'), error=document.querySelector('#error');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const show=t=>t?new Date(t).toLocaleString():'—';
function save(){localStorage.setItem(key,JSON.stringify(records));render()}
function render(){
  if(!records.length){list.innerHTML='<p class="empty">No sealed forecasts yet. The first one is allowed to be wrong.</p>';return}
  list.innerHTML=records.map(r=>{const s=r.observedAt?scoreWindow(r.windowStart,r.windowEnd,r.observedAt):null;return `<article class="card" data-id="${r.id}"><header><strong>${esc(r.label)}</strong><span class="badge">${s?s.status:'sealed'} ${s&&s.offsetMs?formatOffset(s.offsetMs):''}</span></header><p>${r.event?`<span class="event">event · ${esc(r.event)}</span>`:''}<span class="basis">${esc(basisLabel(r.basis))}</span></p><div class="facts"><span>Registered<strong>${show(r.registeredAt)}</strong></span><span>Window opens<strong>${show(r.windowStart)}</strong></span><span>Window closes<strong>${show(r.windowEnd)}</strong></span></div>${r.rationale?`<p>${esc(r.rationale)}</p>`:''}<div class="score"><label>Observed at <input class="observed" type="datetime-local" value="${esc(r.observedAt)}"></label><label>Outcome note <input class="note" value="${esc(r.note||'')}" placeholder="What actually happened?"></label><button class="record">Record outcome</button></div></article>`}).join('');
}
form.addEventListener('submit',e=>{e.preventDefault();error.textContent='';try{records.unshift(makeRecord(Object.fromEntries(new FormData(form))));save();form.reset()}catch(x){error.textContent=x.message}});
list.addEventListener('click',e=>{if(!e.target.matches('.record'))return;const card=e.target.closest('.card'),r=records.find(x=>x.id===card.dataset.id);r.observedAt=card.querySelector('.observed').value;r.note=card.querySelector('.note').value.trim();save()});
render();
