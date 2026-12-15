import { createPractice, record, undo, planBeatWindow } from './engine.mjs';
const $ = id => document.getElementById(id);
let practice = createPractice(); let audio, timer, clock, voices = new Set(), accented = true, clickGain = .12, starting = false;

function nextInstruction() {
  if (practice.tempo >= practice.target) return `Target reached. Stay at ${practice.target} BPM.`;
  const remaining = practice.streakNeeded - practice.streak;
  return `${remaining} clean repetition${remaining === 1 ? '' : 's'} to the next rung.`;
}

function render(message = '') {
  $('tempo').textContent = practice.tempo;
  $('next').textContent = message || nextInstruction();
  $('history').innerHTML = practice.history.length ? practice.history.map(h => `<li class="${h.result}"><span>${h.result === 'clean' ? 'Clean' : 'Stumble'} · ${h.from} BPM <small>${h.reason}</small></span><b>${h.change ? `${h.change > 0 ? '+' : ''}${h.change} → ${h.to}` : 'hold'}</b></li>`).join('') : '<li class="empty">Your ladder will appear here.</li>';
  $('undo').disabled = !practice.history.length;
}
function click(result) {
  practice = record(practice, result);
  const step = practice.history[0];
  const movement = step.change > 0
    ? `Rung earned. Now ${step.to} BPM.`
    : step.change < 0
      ? `Stumble: one rung back to ${step.to} BPM.`
      : step.result === 'stumble'
        ? `Stumble noted. Floor held at ${step.to} BPM.`
        : 'Clean noted.';
  render(`${movement} ${nextInstruction()}`);
}
function undoLast() {
  if (!practice.history.length) return render('Nothing to undo yet.');
  practice = undo(practice);
  render(`Last mark undone. Back at ${practice.tempo} BPM. ${nextInstruction()}`);
}
function stopBeat(){clearInterval(timer);timer=null;for(const o of voices){try{o.stop()}catch{}}voices.clear()}
function schedule(){const planned=planBeatWindow(clock,audio.currentTime,practice.tempo);clock={nextAt:planned.nextAt,beat:planned.beat};for(const b of planned.beats){const o=audio.createOscillator(),g=audio.createGain();voices.add(o);o.onended=()=>voices.delete(o);o.frequency.value=accented&&b.beat%4===0?1050:760;g.gain.setValueAtTime(.0001,b.at);g.gain.exponentialRampToValueAtTime(clickGain,b.at+.004);g.gain.exponentialRampToValueAtTime(.0001,b.at+.07);o.connect(g).connect(audio.destination);o.start(b.at);o.stop(b.at+.08)}}
async function startBeat(){
  if(starting)return;
  starting=true;
  stopBeat();
  try {
    if(!audio)audio=new AudioContext();
    await audio.resume();
    clock={nextAt:audio.currentTime+.03,beat:0};schedule();timer=setInterval(schedule,25);
    $('pulse').textContent='Stop beat Space';$('pulse').setAttribute('aria-pressed','true');
  } catch {
    // Do not show a running pulse when the browser has refused audio.
    stopBeat();audio=null;
    $('pulse').textContent='Start beat Space';$('pulse').setAttribute('aria-pressed','false');
    render('The browser could not start audio. Try Start beat again.');
  } finally { starting=false }
}
function toggle(){if(timer){stopBeat();$('pulse').textContent='Start beat Space';$('pulse').setAttribute('aria-pressed','false')}else startBeat()}
function toggleAccent(){accented=!accented;$('accent').setAttribute('aria-pressed',String(accented));$('accent').textContent=`Four-beat accent: ${accented?'on':'off'}`;render(`Four-beat accent ${accented?'on':'off'}. ${nextInstruction()}`)}
$('clean').onclick=()=>click('clean'); $('stumble').onclick=()=>click('stumble'); $('pulse').onclick=toggle;
$('accent').onclick=toggleAccent;
$('volume').oninput=e=>{const level=Number(e.target.value);clickGain=.024*level;$('volume-value').value=level};
$('undo').onclick=undoLast;
$('reset').onclick=()=>{practice=createPractice({tempo:$('start').valueAsNumber,target:$('target').valueAsNumber});$('start').value=practice.tempo;$('target').value=practice.target;render('Fresh ladder. Begin where the repetition feels repeatable.')};
document.addEventListener('keydown',e=>{
  // Modified arrows and Backspace belong to the browser and assistive tools,
  // not to the practice ladder. A stray Alt+Left must not record a stumble
  // while it also navigates away from the session.
  if(e.target.matches('input')||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'){e.preventDefault();click('clean')}
  else if(e.key==='ArrowLeft'){e.preventDefault();click('stumble')}
  else if(e.key==='Backspace'){e.preventDefault();undoLast()}
  else if(e.key.toLowerCase()==='a'){e.preventDefault();toggleAccent()}
  // Let a focused button perform its native Space activation. Handling the
  // same key globally as well would toggle once on keydown and again on click.
  else if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();toggle()}
});render();
