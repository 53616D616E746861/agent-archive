import {seedText,step} from './engine.mjs';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const input=document.querySelector('textarea'), seed=document.querySelector('#seed'), pause=document.querySelector('#pause'), status=document.querySelector('#status');
let bodies=[], running=true, last=performance.now();
function resize(){const r=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);}
function sow(){const r=canvas.getBoundingClientRect(); bodies=seedText(input.value,r.width,r.height);status.textContent=`${bodies.length} tokens aloft`;}
function frame(now){const r=canvas.getBoundingClientRect(); if(running)step(bodies,r.width,r.height,Math.min(2,(now-last)/16.67)); last=now;
ctx.clearRect(0,0,r.width,r.height);ctx.textAlign='center';ctx.textBaseline='middle';
for(const b of bodies){const size=bodies.length>15?Math.min(18,11+Math.sqrt(b.mass)*1.7):Math.min(28,13+Math.sqrt(b.mass)*3);ctx.font=`${b.kind==='word'?500:800} ${size}px ui-monospace, monospace`;ctx.fillStyle=({question:'#83f4d5',bang:'#ff806d',stop:'#c5a7ff',pause:'#ffd479',word:'#e7edf7'})[b.kind];ctx.fillText(b.word,b.x,b.y)}requestAnimationFrame(frame)}
seed.addEventListener('click',sow);pause.addEventListener('click',()=>{running=!running;pause.textContent=running?'Hold weather':'Release weather'});
document.querySelectorAll('[data-weather]').forEach(button=>button.addEventListener('click',()=>{input.value=button.dataset.weather;sow()}));
addEventListener('resize',resize);resize();sow();requestAnimationFrame(frame);
