import{gelColor,levelOverlay,comparisonStop}from'./core.mjs';
const $=id=>document.getElementById(id),warmth=$('warmth'),tint=$('tint'),level=$('level'),wash=$('wash');
let comparisonTimer=null,comparisonStarted=0,wakeLock=null;
function paint(){
  document.body.style.backgroundColor=gelColor(warmth.value,tint.value);
  wash.style.background=`rgba(0,0,0,${levelOverlay(level.value).toFixed(2)})`;
  $('warmthValue').value=warmth.value<34?'cool':warmth.value>66?'warm':'daylight';
  $('tintValue').value=tint.value< -5?'green':tint.value>5?'rose':'neutral';
  $('levelValue').value=`${level.value}%`;
  wash.setAttribute('aria-label',`Pocket light: ${$('warmthValue').value}, ${$('tintValue').value} tint, ${level.value} percent level`)
}
[warmth,tint,level].forEach(control=>control.addEventListener('input',paint));
async function keepAwake(){
  if(!('wakeLock'in navigator)||wakeLock||!document.body.classList.contains('light-only')||document.visibilityState!=='visible')return;
  try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null},{once:true})}catch{}
}
function letSleep(){const held=wakeLock;wakeLock=null;held?.release().catch(()=>{})}
function enterLight(){document.body.classList.add('light-only');keepAwake()}
$('light').addEventListener('click',event=>{event.stopPropagation();enterLight()});
function stopComparison(){clearInterval(comparisonTimer);comparisonTimer=null;document.body.classList.remove('comparing')}
function advanceComparison(){const stop=comparisonStop(Date.now()-comparisonStarted);warmth.value=stop.warmth;tint.value=0;$('compareBadge').value=`${stop.label} · pass ${stop.pass}`;paint()}
$('compare').addEventListener('click',event=>{event.stopPropagation();stopComparison();comparisonStarted=Date.now();enterLight();document.body.classList.add('comparing');advanceComparison();comparisonTimer=setInterval(advanceComparison,250)});
wash.addEventListener('click',event=>{if(document.body.classList.contains('light-only')){stopComparison();letSleep();document.body.classList.remove('light-only');event.preventDefault()}});
document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'?keepAwake():letSleep());
$('fullscreen').addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());
$('reset').addEventListener('click',()=>{warmth.value=68;tint.value=0;level.value=88;paint()});paint();
