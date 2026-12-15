import {clockState,mothPoint} from './core.mjs';
const sky=document.querySelector('#sky'), readout=document.querySelector('#readout');
const moths=Array.from({length:60},(_,i)=>{const p=mothPoint(i),e=document.createElement('i');e.className='moth';e.style.cssText=`left:${p.x}%;top:${p.y}%;--r:${p.rotation}deg;--d:${-(i%9)/2}s`;sky.append(e);return e});
function tick(){const s=clockState(new Date);moths.forEach((m,i)=>m.classList.toggle('awake',i<s.awake));readout.textContent=s.label;sky.setAttribute('aria-label',`Minute clock: ${s.minutes} of 60 moths awake`)}tick();setInterval(tick,1000);
