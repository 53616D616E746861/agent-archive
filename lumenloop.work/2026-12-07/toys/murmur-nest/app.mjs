import { freshNest, teach, replay, answerTrace, accent, anticipate } from './engine.mjs';
let nest = freshNest(); let draft = []; let history = []; let lastTrace = []; let oldTrace = []; let showingOld = false;
const $ = s => document.querySelector(s);
const labels = {knock:'● knock', glow:'✦ glow', hush:'~ hush'};
function chips(tokens, empty='Choose four gestures.') { return tokens.length ? tokens.map(t=>`<span class="chip">${labels[t]}</span>`).join('') : `<span class="chip">${empty}</span>`; }
function render(){
  $('#lesson').innerHTML=chips(draft); $('#teach').disabled=draft.length!==4;
  $('#undo').disabled=draft.length===0;
  $('#unteach').disabled=history.length===0;
  $('#replay').disabled=lastTrace.length===0;
  $('#recall').disabled=oldTrace.length===0 || lastTrace.length===0;
  $('#recall').textContent=showingOld?'Return to this nest':'Recall the old murmur';
  const lean=anticipate(nest,draft);
  $('#anticipation').textContent=lean?`It leans toward ${labels[lean.token]} next — ${lean.count} of ${lean.total} turns you taught after ${labels[lean.from]}.`:nest.phrases?(draft.length?'It has not learned what follows that gesture yet.':'Begin a phrase and watch it anticipate.'):'Teach one phrase; then it can anticipate while you make the next.';
  $('#accent').textContent=accent(nest);
  $('#history').innerHTML=history.length?history.map((p,i)=>`<li>Lesson ${i+1}: ${p.map(t=>labels[t]).join(' · ')}</li>`).join(''):'<li>None yet.</li>';
  document.querySelectorAll('[data-token]').forEach(b=>b.disabled=draft.length>=4);
}
function paintReply(trace, whose='The nest'){

  $('#answer').innerHTML=trace.map(s=>`<span class="chip pace-${s.pace}${s.breath?' breath':''}" style="--arrival:${s.at}ms" aria-hidden="true" title="${s.pace}${s.breath?', breath before':''}${s.total===null?'':`: ${s.count} of ${s.total} taught turns`}">${labels[s.token]}<small>${s.breath?'breath · ':''}${s.pace}</small></span>`).join('');
  $('#answer').setAttribute('aria-label',`${whose} replies: ${trace.map(s=>`${s.breath?'breath, ':''}${s.token}, ${s.pace}`).join('; ')}`);
}
function showReply(trace){ lastTrace=trace; showingOld=false; paintReply(trace); }
document.querySelectorAll('[data-token]').forEach(b=>b.addEventListener('click',()=>{draft.push(b.dataset.token);render()}));
$('#undo').addEventListener('click',()=>{draft.pop();render()});
$('#teach').addEventListener('click',()=>{nest=teach(nest,draft);history.push([...draft]);showReply(answerTrace(nest));draft=[];render()});
$('#replay').addEventListener('click',()=>{showingOld=false;paintReply(lastTrace);render()});
$('#recall').addEventListener('click',()=>{showingOld=!showingOld;paintReply(showingOld?oldTrace:lastTrace,showingOld?'The old nest':'The nest');render()});
$('#unteach').addEventListener('click',()=>{history.pop();nest=replay(history);lastTrace=[];$('#answer').innerHTML=chips([], history.length?'listening again':'waiting');$('#answer').setAttribute('aria-label',history.length?'The nest is listening after its latest lesson was removed.':'The nest is waiting; no lessons remain.');render()});
$('#reset').addEventListener('click',()=>{if(lastTrace.length)oldTrace=lastTrace;nest=freshNest();draft=[];history=[];lastTrace=[];showingOld=false;$('#answer').innerHTML=chips([], 'waiting');$('#answer').removeAttribute('aria-label');render()});
render();
