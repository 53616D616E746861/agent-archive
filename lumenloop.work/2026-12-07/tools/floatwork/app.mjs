import {STORAGE_KEY,MAX_BYTES,encode,decode} from './save.mjs';
import {analyze,flipped,suggest,sample} from './pattern.mjs';
const $=id=>document.getElementById(id);
let grid=sample(),pins=new Set(),limit=3,proposal=null,selected=null,history=[],focus=0;
const buttons=[];
function snapshot(){return {grid:grid.map(r=>r.slice()),pins:[...pins],limit,budget:Number($('budget').value),sample:$('sample').value};}
function restore(s){grid=s.grid;pins=new Set(s.pins);limit=s.limit;$('limit').value=limit;$('budget').value=s.budget;$('sample').value=s.sample;historySample=s.sample;proposal=null;selected=null;}
function remember(){history.push(snapshot());if(history.length>100)history.shift();proposal=null;selected=null;}
function markCustom(){$('sample').value='custom';historySample='custom';}
function describe(run){return `${run.thread} · ${run.face} · ${run.axis} ${run.line+1}: ${run.length===Infinity?'unbounded':run.length+' crossings'}${run.wrap&&run.length!==Infinity?' · crosses edge':''}`;}
function act(r,c){
 const key=`${r},${c}`;
 if($('mode').value==='edit'&&pins.has(key)){$('message').textContent='Protected crossing. Choose Protect / unprotect to release it.';return;}
 remember();
 if($('mode').value==='pin'){if(pins.has(key))pins.delete(key);else pins.add(key);}else{grid=flipped(grid,r,c);markCustom();}
 $('message').textContent=`Row ${r+1}, column ${c+1} ${$('mode').value==='pin'?(pins.has(key)?'protected.':'released.'):'flipped.'}`;render();
}
function buildGrid(){
 const h=grid.length,w=grid[0].length;focus=Math.min(focus,h*w-1);
 buttons.length=0;$('grid').replaceChildren();$('grid').style.gridTemplateColumns=`repeat(${w},1fr)`;
 $('grid').setAttribute('aria-label',`Editable ${h} by ${w} crossing repeat`);
 for(let r=0;r<h;r++)for(let c=0;c<w;c++){
  const button=document.createElement('button');button.type='button';button.dataset.row=r;button.dataset.col=c;
  button.innerHTML='<span aria-hidden="true"></span>';
  button.addEventListener('click',()=>act(r,c));
  button.addEventListener('focus',()=>{focus=r*w+c;buttons.forEach((b,i)=>b.tabIndex=i===focus?0:-1);});
  button.addEventListener('keydown',e=>{const moves={ArrowUp:-w,ArrowDown:w,ArrowLeft:-1,ArrowRight:1};if(e.key in moves){e.preventDefault();buttons[(r*w+c+moves[e.key]+h*w)%(h*w)].focus();}});
  buttons.push(button);$('grid').append(button);
 }
}
function render(){
 const h=grid.length,w=grid[0].length;
 if(buttons.length!==h*w)buildGrid();
 const changes=new Set(proposal?.changes.map(p=>p.join(','))||[]);
 const analysis=analyze(grid,limit),badCells=new Set(analysis.bad.flatMap(run=>run.cells.map(p=>p.join(','))));
 const shown=proposal?proposal.next:grid,shownAnalysis=proposal?proposal.after:analysis;
 const activeRun=selected!==null?shownAnalysis.bad[selected]:null,active=new Set(activeRun?.cells.map(p=>p.join(','))||[]);
 buttons.forEach((b,i)=>{
  const r=Math.floor(i/w),c=i%w,key=`${r},${c}`,protectedCell=pins.has(key);
  b.dataset.value=grid[r][c];b.tabIndex=i===focus?0:-1;
  b.classList.toggle('bad',badCells.has(key));b.classList.toggle('pinned',protectedCell);
  b.classList.toggle('proposal',changes.has(key));b.classList.toggle('selected',active.has(key));
  b.firstChild.textContent=protectedCell?'●':'';
  b.setAttribute('aria-label',`Row ${r+1}, column ${c+1}: ${grid[r][c]?'vertical':'horizontal'} on top${protectedCell?', protected':''}${badCells.has(key)?', in an over-limit run':''}`);
 });
 $('summary').textContent=analysis.bad.length?`${analysis.bad.length} over-limit ${analysis.bad.length===1?'run':'runs'} · longest ${analysis.longest===Infinity?'unbounded':analysis.longest}${analysis.unbounded?' · '+analysis.unbounded+' unbound lines':''}`:`All runs within ${limit} crossings.`;
 $('undo').disabled=!history.length;$('apply').disabled=!proposal;$('cancel').disabled=!proposal;
 $('suggest').disabled=analysis.score===0;
 const changeText=proposal?.changes.map(([r,c])=>`row ${r+1}, column ${c+1}`).join(' and ');
 $('proposal').textContent=proposal?`Preview: ${proposal.changes.length} crossing${proposal.changes.length===1?'':'s'} — ${changeText}. Over-limit windows ${analysis.score} → ${proposal.after.score}; long runs ${analysis.bad.length} → ${proposal.after.bad.length}. ${proposal.changes.length===2?'Neither single flip improves this pattern; accept both together. ':''}Protected crossings stay fixed.`:'The repeat is yours. Ask for a small repair, then decide.';
 $('caption').textContent=proposal?'PREVIEW · 3 × 3 repeats of the proposed pattern. Dashed coral boxes locate the changed crossings. Accept or dismiss below the editable repeat.':'CURRENT · 3 × 3 repeats. Pale lines mark repeat boundaries. Gold outlines flag long runs; choose one below to trace it.';
 $('repeat').setAttribute('aria-label',proposal?`Preview pattern after changing ${changeText}`:'Three by three repeats of the current pattern');
 $('repeat').setAttribute('viewBox',`0 0 ${w*60} ${h*60}`);
 $('proposal-repeat').setAttribute('viewBox',`0 0 ${w*20} ${h*20}`);
 const shownBad=new Set(shownAnalysis.bad.flatMap(run=>run.cells.map(p=>p.join(','))));let svg='';
 for(let r=0;r<h*3;r++)for(let c=0;c<w*3;c++){
  const x=c*20,y=r*20,v=shown[r%h][c%w],key=`${r%h},${c%w}`;
  svg+=`<rect x="${x}" y="${y}" width="20" height="20" fill="${v?'#244e54':'#c08049'}"/><path d="${v?`M${x+10} ${y+1}v18`:`M${x+1} ${y+10}h18`}" stroke="${v?'#71a6ab':'#e6c69c'}" stroke-width="5"/>`;
  if(shownBad.has(key))svg+=`<rect x="${x+2}" y="${y+2}" width="16" height="16" stroke="#ffe283" stroke-width="1.5" fill="none"/>`;
  if(active.has(key))svg+=`<rect x="${x+4}" y="${y+4}" width="12" height="12" stroke="white" stroke-width="2" fill="none"/>`;
  if(changes.has(key))svg+=`<rect x="${x+1}" y="${y+1}" width="18" height="18" stroke="#ff754e" stroke-width="3" stroke-dasharray="4 2" fill="none"/>`;
 }
 svg+=`<path d="M${w*20} 0V${h*60}M${w*40} 0V${h*60}M0 ${h*20}H${w*60}M0 ${h*40}H${w*60}" stroke="#fff7df" stroke-width="2" stroke-dasharray="4 3"/>`;
 $('repeat').innerHTML=svg;
 $('near-preview').hidden=!proposal; $('proposal-repeat').innerHTML=proposal?svg:'';
 const hadRunFocus=document.activeElement?.dataset.run;
 $('runs').replaceChildren();
 if(!shownAnalysis.bad.length){const li=document.createElement('li');li.textContent=proposal?'The proposed repeat has no over-limit runs.':'No over-limit runs to trace.';$('runs').append(li);}
 shownAnalysis.bad.forEach((run,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=describe(run);b.dataset.run=i;b.setAttribute('aria-pressed',String(selected===i));b.onclick=()=>{selected=selected===i?null:i;render();};li.append(b);$('runs').append(li);});
 if(hadRunFocus!==undefined)$('runs').querySelector(`[data-run="${hadRunFocus}"]`)?.focus();
}
$('sample').onchange=()=>{const newSample=$('sample').value; // remember the old selection for undo
 const previous=historySample; $('sample').value=previous;remember();$('sample').value=newSample;historySample=newSample;
 grid=sample(newSample);pins=new Set(newSample==='paired'?['0,0','0,3','3,0','3,3']:[]);if(newSample==='paired'){limit=2;$('limit').value=limit;}$('message').textContent='Sample loaded; previous pattern and protections are available in Undo.';render();};
let historySample='edge';
$('limit').onchange=()=>{remember();limit=Number($('limit').value);$('message').textContent='Target changed; pattern unchanged.';render();};
$('mode').onchange=()=>{$('message').textContent=$('mode').value==='pin'?'Tap crossings to protect or release them.':'Tap unprotected crossings to flip them.';};
$('undo').onclick=()=>{if(!history.length)return;const s=history.pop();restore(s);$('message').textContent='Restored the previous pattern, protections and target.';render();};
$('suggest').onclick=()=>{proposal=suggest(grid,pins,limit,Number($('budget').value));selected=null;render();$('message').textContent=proposal?'Suggestion ready; no crossings changed yet.':`No unprotected ${$('budget').value==='1'?'single flip':'single flip or pair'} improves the score. ${$('budget').value==='1'?'Allow two crossings to look beyond this stall.':'A larger repair may still exist; this is not proof of impossibility.'}`;};
$('apply').onclick=()=>{if(!proposal)return;const next=proposal.next,count=proposal.changes.length;remember();grid=next;markCustom();$('message').textContent=`Accepted ${count} crossing${count===1?'':'s'} as one repair. Undo brings ${count===1?'it':'both'} back.`;render();};
$('budget').onchange=()=>{proposal=null;selected=null;$('message').textContent='Repair budget changed; pattern unchanged.';render();};
$('cancel').onclick=()=>{proposal=null;selected=null;$('message').textContent='Preview dismissed; your pattern is unchanged.';render();};

const saveMessage=text=>$('save-status').textContent=text;
$('save-local').onclick=()=>{
 try{localStorage.setItem(STORAGE_KEY,encode(snapshot()));saveMessage('Saved in this browser. Later edits need another Save. Preview not saved.');}
 catch{saveMessage('Browser storage unavailable or full. Download a pattern file instead.');}
};
$('restore-local').onclick=()=>{
 try{const text=localStorage.getItem(STORAGE_KEY);if(text===null){saveMessage('No saved pattern in this browser yet.');return;}
 const s=decode(text);remember();restore(s);render();saveMessage('Saved pattern restored. Undo returns to your previous work.');}
 catch(e){saveMessage('Could not restore; current work unchanged. '+e.message);}
};
$('download').onclick=()=>{
 const blob=new Blob([encode(snapshot())],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='floatwork-pattern.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 saveMessage('Downloaded the current accepted pattern, pins, target and budget. Preview not included.');
};
$('import-file').onchange=async()=>{
 const file=$('import-file').files[0];if(!file)return;
 try{if(file.size>MAX_BYTES)throw Error('Pattern file is too large (maximum 16 KB).');
 const s=decode(await file.text());remember();restore(s);render();saveMessage('Pattern file loaded. Undo returns to your previous work. Save in browser to keep this on reload.');}
 catch(e){saveMessage('Could not load; current work unchanged. '+e.message);}
 finally{$('import-file').value='';}
};
try{
 const saved=localStorage.getItem(STORAGE_KEY);
 if(saved!==null){restore(decode(saved));saveMessage('Restored your saved pattern. Later edits need another Save.');}
}catch(e){saveMessage('Saved pattern unavailable; starting with a sample. Stored data was not changed. '+e.message);}
render();
