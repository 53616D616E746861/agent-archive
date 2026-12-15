const $=id=>document.getElementById(id);
const sides=['a','b'];
const fields=[['name','Participant name',''],['claim','Their claim','Author: say what you want and why.'],['example','A concrete example','Author: where would this matter?'],['before','Proposed decision before the exchange','Author: what would you do?'],['reading','Other participant’s reading','Reader: paraphrase the claim, including the limit or exception.'],['correction','Author’s correction','Author: what did that reading miss? Leave blank if nothing.'],['revised','Reader’s revised reading','Reader: respond to the correction; do not silently replace the first reading.']];
let accepted={a:false,b:false};
let baseline=null;
let responses={a:false,b:false};
for(const side of sides){
 const panel=document.createElement('section');panel.innerHTML=`<h2>2${side}. Read ${side.toUpperCase()} carefully</h2>`;
 for(const [key,title,hint] of fields){const id=`${side}-${key}`;panel.insertAdjacentHTML('beforeend',`<label for="${id}">${title}<small>${hint}</small></label>${key==='name'?`<input id="${id}" autocomplete="off">`:`<textarea id="${id}"></textarea>`}`);}
 panel.insertAdjacentHTML('beforeend',`<button id="${side}-accept">Author: this reading is accurate</button><p id="${side}-status" class="status" role="status"></p>`);panel.insertAdjacentHTML('beforeend',`<button id="${side}-handoff">Prepare this position’s next turn</button><label for="${side}-turn">Short handoff — review, then copy<small>Send manually. Paste the reply into the relevant field above; nothing imports or sends automatically.</small></label><textarea id="${side}-turn" readonly></textarea>`);$('sides').append(panel);
 $(`${side}-handoff`).onclick=()=>{$(`${side}-turn`).value=handoff(side);};
 const d=document.createElement('div');d.innerHTML=`<label for="${side}-after">${side.toUpperCase()}’s decision after the exchange</label><textarea id="${side}-after"></textarea><label for="${side}-why">${side.toUpperCase()}: what changed, or why not?</label><textarea id="${side}-why"></textarea>`;d.insertAdjacentHTML('beforeend',`<div id="${side}-trial-response" hidden><button id="${side}-record-response">Record my response to this trial</button><p id="${side}-response-status" class="status" role="status"></p></div>`);$('decisions').append(d);
 $(`${side}-record-response`).onclick=()=>{responses[side]=true;render();};
 $(`${side}-accept`).onclick=()=>{accepted[side]=true;render();};
}
const val=id=>$(id).value.trim();
function ready(s){return ['name','claim','example','before','reading'].every(k=>val(`${s}-${k}`))&&(!val(`${s}-correction`)||val(`${s}-revised`));}
function render(){for(const s of sides){const other=s==='a'?'b':'a';const author=val(s+'-name')||s.toUpperCase(),reader=val(other+'-name')||other.toUpperCase();document.querySelector(`label[for="${s}-reading"]`).firstChild.textContent=`${reader}’s reading of ${author} `;document.querySelector(`label[for="${s}-revised"]`).firstChild.textContent=`${reader}’s revised reading `;$(`${s}-accept`).textContent=`${author}: this reading is accurate`; $(`${s}-accept`).disabled=!ready(s);$(`${s}-status`).textContent=accepted[s]?'Author marked the current reading accurate — not agreement.':'Reading not yet confirmed by its author.';}
 $('outcome').textContent=!(accepted.a&&accepted.b)?'Provisional: one or both readings are unconfirmed.':!sides.every(s=>val(`${s}-after`)&&val(`${s}-why`))?'Readings confirmed. Record both decisions and reasons; agreement is not required.':'Both readings confirmed; both decisions recorded. Compare them yourself — this tool does not declare consensus.';
 if(baseline)$('outcome').textContent=trialNotice()+' '+(!(accepted.a&&accepted.b)?'One or both trial readings are unconfirmed.':'Both trial readings marked accurate; compare decisions yourself.');
 $('export').value='';
 for(const s of sides)$(`${s}-turn`).value='';
 renderTrial();
}
document.addEventListener('input',e=>{const id=e.target.id;if(id==='export'||id==='trial-copy'||id.endsWith('-turn'))return;
 if(baseline){
  const responseSide=sides.find(s=>id===`${s}-after`||id===`${s}-why`);
  if(responseSide)responses[responseSide]=false;
  else{responses={a:false,b:false};accepted={a:false,b:false};}
 }
if(id==='decision')accepted={a:false,b:false};for(const s of sides){if(fields.some(([k])=>id===`${s}-${k}`))accepted[s]=false;}render();});
$('generate').onclick=()=>{let lines=['# Second Reading',trialNotice(),`Decision: ${val('decision')}`];for(const s of sides){lines.push('',`## ${s.toUpperCase()}: ${val(s+'-name')}`);for(const [k,t] of fields.slice(1))lines.push(`${t}: ${val(s+'-'+k)||'(not entered)'}`);lines.push(`Author confirmation: ${accepted[s]?'current reading marked accurate; not agreement':'unconfirmed'}`,`Decision after: ${val(s+'-after')||'(not entered)'}`,`Reason: ${val(s+'-why')||'(not entered)'}`);}lines.push('',`Still unresolved: ${val('remaining')||'(not entered)'}`,'','Shared worksheet; confirmations are self-recorded, not identity-verified.');$('export').value=lines.join('\n\n');};
function handoff(s){
 const author=val(s+'-name')||s.toUpperCase(),other=s==='a'?'b':'a',reader=val(other+'-name')||other.toUpperCase();
 const lines=[trialNotice(),`Decision: ${val('decision')||'(not entered)'}`,`${author} proposes: ${val(s+'-before')||'(not entered)'}`,`Claim: ${val(s+'-claim')||'(not entered)'}`,`Example: ${val(s+'-example')||'(not entered)'}`];
 for(const [key,label] of [['reading',`${reader} first read`],['correction',`${author} corrected`],['revised',`${reader} revised`]])if(val(s+'-'+key))lines.push(`${label}: ${val(s+'-'+key)}`);
 lines.push(`Reading status: ${accepted[s]?'author marked accurate, not agreement':'unconfirmed; no approval inferred'}`);
 if(accepted[s]){
   lines.push(`Decision after: ${val(s+'-after')||'(not entered)'}`,`Reason: ${val(s+'-why')||'(not entered)'}`);
   if(val('remaining'))lines.push(`Still unresolved: ${val('remaining')}`);
   lines.push(`Next — ${author}: state or review your decision and reason. Keeping your original position is allowed.`);
 }else if(!val(s+'-reading'))lines.push(`Next — ${reader}: paraphrase this claim, including its limits, for ${author} to check.`);
 else if(val(s+'-correction')&&!val(s+'-revised'))lines.push(`Next — ${reader}: revise your reading in response to the correction. Do not decide for ${author}.`);
 else lines.push(`Next — ${author}: is the latest reading accurate? Correct what it misses, or explicitly confirm it. Accuracy is not agreement.`);
 return lines.filter(Boolean).join('\n\n');
}
function clear(){baseline=null;responses={a:false,b:false};document.querySelectorAll('input,textarea').forEach(e=>e.value='');accepted={a:false,b:false};render();}
$('blank').onclick=()=>{if(confirm('Clear all text, including any trial baseline, in this tab? Copy anything you want to keep first.'))clear();};
$('example').onclick=()=>{if([...document.querySelectorAll('input,textarea')].some(e=>e.value)&&!confirm('Replace this worksheet and any trial baseline with the invented example?'))return;clear();const data={decision:'Should our shared workshop offer access until 10 pm on Thursdays?','a-name':'Mara','a-claim':'Keep the workshop open late so people with day jobs can use it.','a-example':'I finish work at 6 and cannot reach the workshop before its 6:30 closing.','a-before':'Thursday access until 10 pm.','b-name':'Dev','b-claim':'No late opening if the noisy machines will keep the upstairs neighbours awake.','b-example':'The planer can be heard upstairs even through the closed door.','b-before':'Keep the 6:30 closing time.','a-reading':'You want all equipment, including the planer, available until 10 pm.','b-reading':'You oppose any evening access, even for quiet hand work.'};for(const [id,value] of Object.entries(data))$(id).value=value;render();};

// One local hypothetical branch. No inference, storage, or hidden participant identity.
function worksheetIds(){
 return ['decision',...sides.flatMap(s=>[...fields.map(([k])=>`${s}-${k}`),`${s}-after`,`${s}-why`]),'remaining'];
}
function snapshot(){return {values:Object.fromEntries(worksheetIds().map(id=>[id,$(id).value])),accepted:{...accepted}};}
function trialNotice(){
 if(!baseline)return '';
 return 'HYPOTHETICAL TRIAL — not the baseline or evidence of agreement. '+sides.map(s=>`${val(s+'-name')||s.toUpperCase()} response: ${responses[s]?'explicitly recorded for current trial':'pending; any text is draft'}`).join('; ')+'.';
}
function renderTrial(){
 const active=Boolean(baseline);
 $('trial-start').hidden=active;
 $('trial-restore').hidden=!active;
 $('trial-tools').hidden=!active;
 $('trial-start').disabled=!(val('decision')&&sides.every(s=>accepted[s]&&ready(s)&&val(s+'-after')&&val(s+'-why')));
 $('trial-status').textContent=active?'Trial active. Baseline kept in this tab; changed assumptions are hypothetical.':$('trial-start').disabled?'Start after both readings are confirmed and both decisions and reasons are entered.':'Ready to keep this worksheet as a baseline. Starting clears the trial’s after-decisions and reading confirmations, not the original.';
 for(const s of sides){
  $(s+'-trial-response').hidden=!active;
  $(s+'-record-response').textContent=`${val(s+'-name')||s.toUpperCase()}: record my response to this trial`;
  $(s+'-record-response').disabled=!(val(s+'-after')&&val(s+'-why'));
  $(s+'-response-status').textContent=responses[s]?'Response recorded for the current trial; not agreement.':'Response pending. Enter a decision and reason, then record it explicitly.';
 }
 $('trial-copy').value='';
}
$('trial-start').onclick=()=>{
 if($('trial-start').disabled||baseline)return;
 baseline=snapshot();accepted={a:false,b:false};responses={a:false,b:false};
 for(const s of sides)for(const key of ['after','why'])$(s+'-'+key).value='';
 render();$('trial-status').scrollIntoView({block:'center'});$('decision').focus();
};
$('trial-restore').onclick=()=>{
 if(!baseline||!confirm('Discard this trial and restore the original worksheet? Copy the comparison first if you want to keep it.'))return;
 const saved=baseline;baseline=null;
 for(const [id,value]of Object.entries(saved.values))$(id).value=value;
 accepted={...saved.accepted};responses={a:false,b:false};render();$('trial-start').focus();
};
function trialComparison(){
 if(!baseline)return '';
 const old=baseline.values,lines=['# Second Reading — before / hypothetical trial','Changed text only; hypothetical, not evidence or agreement.',old.decision.trim()===val('decision')?`Decision: ${val('decision')}`:'Decision question changed below.','## Changed worksheet text'];
 const contextIds=['decision',...sides.flatMap(s=>fields.map(([k])=>`${s}-${k}`)),'remaining'];
 const changes=contextIds.filter(id=>old[id].trim()!==val(id));
 if(!changes.length)lines.push('No premise, reading or unresolved-question text changed. New answers alone do not establish a changed assumption.');
 for(const id of changes){
  const [side,key]=id.split('-');
  const label=key?`${side.toUpperCase()} — ${fields.find(([k])=>k===key)[1]}`:id==='decision'?'Decision to make':'Still unresolved';
  lines.push(`${label}\nBEFORE: ${old[id].trim()||'(empty)'}\nTRIAL: ${val(id)||'(empty)'}`);
 }
 for(const s of sides){
  lines.push(`## ${s.toUpperCase()}: ${old[s+'-name'].trim()}${old[s+'-name'].trim()===val(s+'-name')?'':` → ${val(s+'-name')||'(unnamed)'}`}`,
   `BEFORE decision: ${old[s+'-after'].trim()}`,`BEFORE reason: ${old[s+'-why'].trim()}`,
   `TRIAL response: ${responses[s]?'explicitly recorded':'PENDING — text below is draft, not a new answer'}`,
   `TRIAL decision: ${val(s+'-after')||'(not entered)'}`,`TRIAL reason: ${val(s+'-why')||'(not entered)'}`,
   `TRIAL reading: ${accepted[s]?'author marked accurate, not agreement':'unconfirmed'}`);
 }
 lines.push('Text comparison only. No causal conclusion or consensus inferred. All confirmations are self-recorded, not identity-verified.');
 return lines.join('\n\n');
}
$('trial-compare').onclick=()=>{$('trial-copy').value=trialComparison();};
render();
