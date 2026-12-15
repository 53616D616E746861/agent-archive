import {learnBeat, quilt, shareText} from './core.mjs';
const $ = s => document.querySelector(s);
const teach=$('#teach'), record=$('#record'), reset=$('#reset'), copy=$('#copy');
const plainText=$('#plainText');
let teaching=[], pattern=[], beat=null, recording=false;
function say(s){$('#status').textContent=s}
function render(){
  if(!beat){$('#tempo').textContent=`${teaching.length}/4 teaching taps`;$('#quilt').textContent='· · · ·';$('#feelGrid').textContent='';$('#feel').textContent='';copy.disabled=true;return}
  $('#tempo').textContent=`${beat.bpm} bpm · teaching spread ${Math.round(beat.spread)} ms`;
  const q=quilt(pattern,beat.beatMs);
  $('#quilt').textContent=q.text || 'Tap a pattern. Your first tap starts the quilt.';
  $('#feelGrid').textContent=q.feelText ? `${q.feelText}\n< early · o on · > late` : '';
  $('#feel').textContent=q.feel.length ? q.feel.map(e=>`step ${e.step}: ${e.mark} (${e.offsetMs>=0?'+':''}${e.offsetMs} ms)`).join('  ·  ') : '';
  copy.disabled=!q.text;
  plainText.value=q.text ? shareText(beat,q) : '';
}
teach.addEventListener('pointerdown',e=>{e.preventDefault(); if(teaching.length===4) teaching=[]; teaching.push(performance.now()); beat=null; pattern=[]; recording=false; record.textContent='Record pattern'; if(teaching.length===4){try{beat=learnBeat(teaching);say(beat.steady?'Pulse learned. Now record a rhythm.':'Pulse learned, but the teaching taps wandered. Retap if the grid feels wrong.')}catch(err){say(err.message);teaching=[]}} render()});
record.addEventListener('pointerdown',e=>{e.preventDefault();if(!beat){say('Teach four beats first.');return} if(!recording){pattern=[];recording=true;record.textContent='Finish pattern';say('Recording. Tap this large pad for each hit.');}else{recording=false;record.textContent='Record again';say('Pattern held. The grid and your timing offsets are both visible.');}render()});
$('#patternPad').addEventListener('pointerdown',e=>{e.preventDefault();if(!recording)return;pattern.push(performance.now());render()});
reset.addEventListener('click',()=>{teaching=[];pattern=[];beat=null;recording=false;record.textContent='Record pattern';plainText.value='';say('Teach the pulse with four steady taps.');render()});
copy.addEventListener('click',async()=>{await navigator.clipboard.writeText(plainText.value);say('Edited plain-text quilt copied.');});
render();
