import { makeQuestion } from './engine.mjs';
const form=document.querySelector('#form'), result=document.querySelector('#result'), error=document.querySelector('#error');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reportLine=r=>`${esc(r.property)} — ${esc(r.value)}${r.unit?` ${esc(r.unit)}`:' · unit missing'}${r.observed?` · ${esc(r.observed)}`:' · date missing'}${r.source?` · ${esc(r.source)}`:''}`;
form.addEventListener('submit',event=>{event.preventDefault();error.textContent='';try{const r=makeQuestion(Object.fromEntries(new FormData(form)));result.className='result';result.innerHTML=`<p class="tag">${esc(r.kind)}</p><p class="question">${esc(r.question)}</p><p>${esc(r.caution)}</p><p><strong>A:</strong> ${reportLine(r.a)}<br><strong>B:</strong> ${reportLine(r.b)}</p>`}catch(e){error.textContent=e.message}});
