import {initial,cut,rain,COLS,ROWS,key,outlets} from './sim.mjs';
let state=initial(),history=[],future=[],selected=null,mode='next',previewCut=false;
const $=s=>document.querySelector(s),names=['A','B','C','D','E'];
const label=id=>`${id<ROWS?'Source':`Terrace ${Math.floor(id/ROWS)}`} ${names[id%ROWS]}`;
function act(next,description){if(!next)return;previewCut=false;history.push({state:structuredClone(state),description});future=[];state=next;$('#notice').textContent='';render();}
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
 const id=key(x,y),b=document.createElement('button');b.className='node';b.dataset.id=id;b.style.gridColumn=x+1;b.style.gridRow=y+1;
 b.onclick=()=>{selected=id;previewCut=false;$('#notice').textContent='';render();};
 b.onkeydown=e=>{const delta={ArrowLeft:-ROWS,ArrowRight:ROWS,ArrowUp:-1,ArrowDown:1}[e.key];if(delta===undefined)return;e.preventDefault();const nx=x+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0),ny=y+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0);if(nx>=0&&nx<COLS&&ny>=0&&ny<ROWS){selected=key(nx,ny);previewCut=false;render();$(`[data-id="${selected}"]`).focus();}};
 $('#nodes').append(b);
}
$('#dig').onclick=()=>{const next=cut(state,selected);if(next){mode='next';act(next,`dig ${label(selected)}`);}};
$('#rain').onclick=()=>{if(state.storm<3){mode='last';act(rain(state),`storm ${state.storm+1}`);}};
$('#preview-cut').onclick=()=>{previewCut=!previewCut;mode='next';render();};
$('#mode').onclick=()=>{previewCut=false;mode=mode==='next'?'last':'next';render();};
function travel(from,to,verb){if(!from.length)return;const entry=from.pop();to.push({state:structuredClone(state),description:entry.description});state=entry.state;previewCut=false;mode='next';$('#notice').textContent=`${verb}: ${entry.description}.`;render();}
$('#undo').onclick=()=>travel(history,future,'Undone');
$('#redo').onclick=()=>travel(future,history,'Restored');
$('#reset').onclick=()=>{if(history.length){selected=null;mode='next';act(initial(),'start over');$('#notice').textContent='Fresh landscape. Undo can recover the previous one.';}};
function render(){
 if(state.storm===3)mode="last";
 const candidate=selected===null||state.storm===3?null:cut(state,selected);
 if(!candidate)previewCut=false;
 const currentForecast=rain(state).last,cutForecast=candidate?rain(candidate).last:null;
 const forecast=previewCut?cutForecast:currentForecast,shown=mode==='last'&&state.last?state.last:forecast;
 const projected=delivery=>delivery.map((v,i)=>v+state.total[i]);
 const displayedBeds=previewCut?candidate.beds:state.beds;
 $('#preview-cut').disabled=!candidate;$('#preview-cut').textContent=previewCut?'Back to current river':'Preview this cut';$('#preview-cut').setAttribute('aria-pressed',String(previewCut));
 $('#season').textContent=state.storm===3?'Season complete':`${state.storm} / 3 storms sent · ${state.spades} spades`;
 $('#view-label').textContent=previewCut?`IF you dig ${label(selected)} · no spade spent. Routes and gold erosion marks are hypothetical. Dig to commit; Back to return.`:mode==='last'&&state.last?`Last rain · storm ${state.storm}. Beds show heights AFTER erosion.`:`Next rain preview · routes on current beds. Gold marks predicted erosion.`;
 $('#mode').disabled=!state.last||state.storm===3;$('#mode').textContent=state.storm===3?'Final rain':mode==='next'?'Show last rain':'Preview next rain';
 const xy=id=>[(Math.floor(id/ROWS)+.5)*100,(id%ROWS+.5)*100];
 let svg='';for(let x=0;x<COLS-1;x++)for(let y=0;y<ROWS;y++)for(const to of outlets(x,y)){const a=xy(key(x,y)),b=xy(to);svg+=`<path d="M${a} L${b}" stroke="#30454b" stroke-width="2"/>`;}
 for(const edge of shown.edges){const a=xy(edge.from),b=xy(edge.to);svg+=`<path d="M${a} L${b}" stroke="#74cddf" stroke-width="${2+edge.amount*.6}" stroke-linecap="round" opacity=".8"/>`;}
 $('#wires').innerHTML=svg;
 for(const b of $('#nodes').children){const id=+b.dataset.id;b.textContent=id===2?'☁':id>=25?`${names[id%ROWS]}${displayedBeds[id]}`:displayedBeds[id];b.dataset.height=displayedBeds[id];b.classList.toggle('wet',shown.flow[id]>0);b.classList.toggle('worn',shown.worn.includes(id));b.classList.toggle('source',id===2);b.setAttribute('aria-pressed',id===selected);b.tabIndex=id===(selected??2)?0:-1;b.setAttribute('aria-label',`${label(id)}. Height ${displayedBeds[id]}. ${previewCut?'After selected cut':mode==='next'?'Forecast':'Last rain'} ${shown.flow[id]} drops.${shown.worn.includes(id)?' Erosion: minus one.':''}`);}
 $('#gardens').innerHTML=state.total.map((v,i)=>`<div class="garden"><span>${names[i]}</span><meter min="0" max="6" value="${Math.min(v,6)}" aria-label="Garden ${names[i]} ${v} of 6 drops"></meter><strong>${v} / 6</strong></div>`).join('');
 $('#forecast').textContent=state.storm<3?`${previewCut?'After selected cut':'Next rain'} → A–E: ${forecast.delivered.join(' · ')} drops. Projected season totals: ${projected(forecast.delivered).join(' · ')}.`:'No further rain this season.';
 $('#readout').textContent=state.last?`Storm ${state.storm} delivered ${state.last.delivered.join(' · ')} drops to A–E.`:'No rain yet. Select a bed to inspect, or send an uncut first storm.';
 $('#result').textContent=state.storm===3?(state.total.every(v=>v>=6)?'All five gardens watered. What did the river learn?':`Season ended. Gardens ${state.total.map((v,i)=>v<6?names[i]:null).filter(Boolean).join(', ')} are short. Undo a storm or try another landscape.`):'';
 $('#rain').disabled=state.storm===3||previewCut;$('#undo').disabled=!history.length;$('#redo').disabled=!future.length;$('#undo').textContent=history.length?`Undo ${history.at(-1).description}`:'Undo';$('#redo').textContent=future.length?`Redo ${future.at(-1).description}`:'Redo';$('#reset').disabled=!history.length;
 $('#dig').disabled=selected===null||selected<ROWS||state.spades===0||state.beds[selected]===0||state.storm===3;
 if(selected!==null){$('#node-title').textContent=label(selected);$('#node-detail').textContent=`Current bed height ${state.beds[selected]}. ${previewCut?'After this cut, would carry':mode==='next'?'Would carry':'Carried'} ${shown.flow[selected]} drops. ${state.storm===3?'Season complete. Undo to revise this landscape.':selected<ROWS?'The source terrace cannot be dug.':state.beds[selected]===0?'Rock bottom: no deeper digging or erosion.':state.spades===0?'No spades left until the next storm.':`Dig to height ${state.beds[selected]-1}. Next-rain flow here: ${currentForecast.flow[selected]} → ${cutForecast.flow[selected]} drops. After this dig, next rain → A–E: ${cutForecast.delivered.join(' · ')} drops. Projected season totals: ${projected(cutForecast.delivered).join(' · ')}.`}`;}else{$('#node-title').textContent='Select a channel bed';$('#node-detail').textContent='Choose a circle to inspect it before digging. Lower outlets attract water.';}
}
render();
