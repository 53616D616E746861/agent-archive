import { compareTables } from './engine.mjs';
const before=document.querySelector('#before'),after=document.querySelector('#after'),out=document.querySelector('#result');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelector('#form').addEventListener('submit',event=>{event.preventDefault();const r=compareTables(before.value,after.value);const issues=[];
 const show=(value,present)=>present?`“${value}”`:'[missing cell]';
 for(const side of ['before','after'])for(const d of r.duplicates[side])issues.push(`${side}: duplicate or unusable key “${d.key}” at row ${d.row}`);
 if(!r.valid){out.innerHTML=`<h2>Comparison stopped</h2><p class="quiet">Fix every duplicate or blank first-column key. Other findings are withheld because row matching is not trustworthy.</p>${issues.map(x=>`<div class="issue">${esc(x)}</div>`).join('')}`;return}
 for(const x of r.removed)issues.push(`removed: “${x.key}” (before row ${x.row})`);
 for(const x of r.added)issues.push(`added: “${x.key}” (after row ${x.row})`);
 for(const x of r.changed)issues.push(`changed: “${x.key}” moved row ${x.beforeRow} → ${x.afterRow}\n${x.cells.map(c=>`column ${c.column}: ${show(c.before,c.beforePresent)} → ${show(c.after,c.afterPresent)}`).join('\n')}`);
 out.innerHTML=`<h2>${issues.length?`${issues.length} thing${issues.length===1?'':'s'} to inspect`:'No differences found'}</h2><p class="quiet">${r.beforeCount} before rows · ${r.afterCount} after rows</p>${issues.map(x=>`<div class="issue">${esc(x)}</div>`).join('')}`;
});
