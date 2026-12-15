import { inspectSteps } from './engine.mjs';
const input=document.querySelector('#input'), out=document.querySelector('#result');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault(); const r=inspectSteps(input.value);
  if(!r.valid){const why=r.reason==='mixed-style'?'Both “1.” and “1)” markers were found in the outer list. Make that marker style consistent first.':'No line-leading numbered steps were found.';out.innerHTML=`<h2>Check stopped</h2><p class="warn">${esc(why)}</p>`;return}
  const words={duplicate:x=>`Line ${x.line}: step ${x.number} is repeated.`,backward:x=>`Line ${x.line}: numbering goes backward, ${x.from} → ${x.to}.`,gap:x=>`Line ${x.line}: ${x.from} jumps to ${x.to}; missing ${x.missing.join(', ')}.`};
  const nested=r.excluded.length?`<p class="warn">${r.excluded.length} indented numbered substep${r.excluded.length===1?' was':'s were'} excluded from the outer sequence (line${r.excluded.length===1?'':'s'} ${r.excluded.map(x=>x.line).join(', ')}).</p>`:'';
  out.innerHTML=`<h2>${r.issues.length?`${r.issues.length} numbering snag${r.issues.length===1?'':'s'}`:'Sequence is continuous'}</h2><p class="quiet">${r.steps.length} outer numbered steps inspected</p>${nested}${r.issues.map(x=>`<div class="issue">${esc(words[x.kind](x))}</div>`).join('')}`;
});
