import {scheduleNote} from './sound.mjs';
import {create,step,nudge,order,release,gather,OFFSETS} from './mechanism.mjs';
import {phraseState,phraseStep,phraseStage,PHRASE_END} from './phrase.mjs';
const $=s=>document.querySelector(s), names=['Moss','Pip','Wren','Bram'],colors=['#9cceb3','#f1d287','#b9b4ec','#ecaa95'];
let state=create(),running=false,ctx,master,timer,origin=0,queue=[],beats=[],nodes=new Set(),gestureEpoch=0,phrase=null;
$('#voices').innerHTML=names.map((name,i)=>`<section class="voice" style="--ink:${colors[i]}" data-voice="${i}"><svg class="dial" viewBox="0 0 160 150" aria-hidden="true"><circle class="beat" cx="80" cy="72" r="61"/><circle class="ring" cx="80" cy="72" r="55"/><path d="M80 11v10" stroke="white"/><g class="arm"><path class="hand" d="M80 72V25"/><circle class="face" cx="80" cy="22" r="5"/></g><circle cx="69" cy="70" r="3" fill="#151d29"/><circle cx="91" cy="70" r="3" fill="#151d29"/><ellipse class="mouth" cx="80" cy="86" rx="6" ry="2" fill="#151d29"/></svg><h2>${name}</h2><div class="small natural"></div><button data-nudge="${i}" aria-label="Nudge ${name}">Nudge +¼ turn</button><button data-follow="${i}" aria-pressed="false" aria-label="Make ${name} stubborn">Stubborn: off</button><button data-mute="${i}" aria-pressed="false" aria-label="Mute ${name}">Mute: off</button></section>`).join('');
function note(i,when){
  nodes.add(scheduleNote(ctx,master,i,when,n=>nodes.delete(n)));
}
function pump(){
  if(!running)return;
  const now=ctx.currentTime-origin;
  if(phrase&&now>=PHRASE_END+.75){pause('Phrase finished. Try the other return, or play freely.');phrase=null;$('#phrase-status').textContent='Finished · same opening, different reunion. Replay either version.';return;}
  // Never fast-forward missed time into a burst of notes after a stalled tab.
  if(now-state.time>.25){pause('Paused after a timing interruption. Press Resume chorus.');return;}
  while(state.time<now+.09){
    if(phrase)phraseStep(state);
    for(const e of step(state,1/240)){
      if(e.time>=now&&(!phrase||e.time<PHRASE_END)){beats.push({...e,muted:state.muted[e.voice]});if(!state.muted[e.voice])note(e.voice,origin+e.time);}
    }
    queue.push({time:state.time,phases:state.phases.slice(),pullLevel:state.pullLevel,remaining:state.remaining,gestureEpoch,scored:phrase?structuredClone(state):null});
  }
  beats=beats.filter(e=>e.time>now-8);while(queue.length>1&&queue[1].time<=now)queue.shift();
}
function pause(message='Paused. Your timing is held.'){
  running=false;clearInterval(timer);for(const n of nodes){try{n.stop();}catch{}}nodes.clear();
  // Roll back the lookahead so visual state and the resumed clocks agree.
  if(queue.length){state.phases=queue[0].phases.slice();state.time=queue[0].time;if(queue[0].gestureEpoch===gestureEpoch){state.pullLevel=queue[0].pullLevel;state.remaining=queue[0].remaining;}}
  if(phrase&&queue[0]?.scored)state=structuredClone(queue[0].scored);
  queue=[];beats=beats.filter(e=>e.time<=state.time);$('#start').textContent='Resume chorus';$('#status').textContent=message;draw();
}
async function start(){
  if(running){pause();return;}
  $('#start').disabled=true;
  try{ctx??=new AudioContext();if(!master){master=ctx.createGain();master.connect(ctx.destination);}master.gain.value=+$('#volume').value;await ctx.resume();if(ctx.state!=='running')throw new Error('Audio unavailable');
    origin=ctx.currentTime-state.time;running=true;$('#start').textContent='Pause chorus';$('#status').textContent='Playing. Nudge a singer, or change who follows.';pump();timer=setInterval(pump,25);
  }catch{ $('#status').textContent='Audio could not start in this browser. Try enabling site audio and press Start again.'; }
  finally{$('#start').disabled=false;}
}
function draw(){
  const t=running?ctx.currentTime-origin:state.time,p=running&&queue.length?queue[0].phases:state.phases;
  document.querySelectorAll('.voice').forEach((el,i)=>{
    el.querySelector('.arm').setAttribute('transform',`rotate(${p[i]*360} 80 72)`);
    el.querySelector('.natural').textContent=`Own pace: ${Math.round(60*state.tempo*(1+OFFSETS[i]*state.spread))} bpm`;
    el.classList.toggle('hit',beats.some(e=>e.voice===i&&e.time<=t&&e.time>t-.12));
  });
  const level=running&&queue.length?queue[0].pullLevel:state.pullLevel;
  $('#gesture').textContent=state.loose?'Gather the chorus':'Let them wander';
  $('#gesture').setAttribute('aria-pressed',String(state.loose));
  $('#gather-time').disabled=state.remaining>0;
  $('#recovery').textContent=state.loose?'Wandering · no pull':level<1?`Gathering · ${Math.round(level*100)}% of your Pull`:'Following your Pull';
  if(phrase){$('#phrase-status').textContent=`${phrase===8?'Slow return':'Immediate return'} · ${Math.min(24,Math.floor(t))}/24 seconds · ${phraseStage(t)}`;}
  $('#together').textContent=`Together: ${Math.round(order({phases:p})*100)}%`;
  $('#marks').innerHTML=[0,1,2,3].map(i=>`<path d="M0 ${18+i*25}H900" stroke="#293746"/>`).join('')+beats.filter(e=>e.time<=t).map(e=>`<circle cx="${900-(t-e.time)/8*900}" cy="${18+e.voice*25}" r="${e.muted?2:5}" fill="${colors[e.voice]}" opacity="${e.muted?.3:1}"/>`).join('');
}
function frame(){if(running)draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);
function takeOver(){
  if(!phrase)return;
  phrase=null;$('#phrase-status').textContent='Your turn · guided phrase cancelled. Keep playing freely.';
}
// Volume and Pause do not interrupt the score. Every musical edit does.
for(const id of ['voices','gesture','gather-time','pull','spread','tempo']){
  $('#'+id).addEventListener(id==='voices'||id==='gesture'?'click':id==='gather-time'?'change':'input',takeOver,true);
}
$('#start').onclick=start;
$('#volume').oninput=()=>{if(master)master.gain.setTargetAtTime(+$('#volume').value,ctx.currentTime,.015);};
for(const key of ['pull','spread','tempo'])$('#'+key).oninput=()=>{state[key]=+$('#'+key).value;$('#'+key+'-value').textContent=state[key].toFixed(key==='pull'?1:2);draw();};
$('#gather-time').onchange=()=>{state.gatherBeats=+$('#gather-time').value;};
$('#gesture').onclick=()=>{
  gestureEpoch++;
  if(state.loose){gather(state);$('#status').textContent=state.gatherBeats?`Pull returns over ${state.gatherBeats} beats. Timing may take longer to settle.`:'Pull returns immediately. Timing still takes time to settle.';}
  else{release(state);$('#status').textContent='No one follows now. Choose when to gather them again.';}
  draw();
};
$('#voices').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.nudge!==undefined){nudge(state,+b.dataset.nudge);if(!running)draw();$('#status').textContent=`${names[+b.dataset.nudge]} moved a quarter-turn ahead.`;}
  if(b.dataset.follow!==undefined){const i=+b.dataset.follow;state.follows[i]=!state.follows[i];b.setAttribute('aria-pressed',String(!state.follows[i]));b.textContent=`Stubborn: ${state.follows[i]?'off':'on'}`;}
  if(b.dataset.mute!==undefined){const i=+b.dataset.mute;state.muted[i]=!state.muted[i];b.setAttribute('aria-pressed',String(state.muted[i]));b.textContent=`Mute: ${state.muted[i]?'on':'off'}`;}
};
$('#reset').onclick=()=>{if(running)pause();phrase=null;$('#phrase-status').textContent='Two 24-second phrases. Same opening; only the return changes.';state=create();queue=[];beats=[];
  for(const key of ['pull','spread','tempo']){$('#'+key).value=state[key];$('#'+key+'-value').textContent=state[key].toFixed(key==='pull'?1:2);}
  document.querySelectorAll('[data-follow],[data-mute]').forEach(b=>{b.setAttribute('aria-pressed','false');b.textContent=b.dataset.follow!==undefined?'Stubborn: off':'Mute: off';});
  $('#gather-time').value=state.gatherBeats;$('#start').textContent='Start quietly';$('#status').textContent='Quartet reset. Press Start when ready.';draw();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause('Paused while away. Press Resume chorus.');});draw();

for(const [id,returnBeats] of [['phrase-slow',8],['phrase-now',0]])$('#'+id).onclick=async()=>{
  if($('#start').disabled)return;
  $('#reset').click();state=phraseState(returnBeats);phrase=returnBeats||1;
  $('#pull').value=6;$('#pull-value').textContent='6.0';$('#gather-time').value=returnBeats;
  const moss=$('[data-follow="0"]');moss.setAttribute('aria-pressed','true');moss.textContent='Stubborn: on';
  draw();await start();
};
