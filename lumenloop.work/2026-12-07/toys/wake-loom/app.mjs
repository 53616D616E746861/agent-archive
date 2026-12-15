import { sampleAt, transformPoint, conversePoints } from "./core.mjs";
const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d"),status=document.querySelector("#status");
let gestures=[],active=[],drawing=false,started=0,mode="plain";
function size(){const r=canvas.getBoundingClientRect(),d=devicePixelRatio||1;canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener("resize",size);size();
function local(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()-started}}
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);active=[];drawing=true;started=performance.now();active.push(local(e));status.textContent=gestures.length?"The blue wake is listening…":"The gold wake is listening…"});
canvas.addEventListener("pointermove",e=>{if(drawing)active.push(local(e))});
canvas.addEventListener("pointerup",e=>{if(!drawing)return;active.push(local(e));drawing=false;const g={points:active,duration:Math.max(500,active.at(-1).t),born:performance.now()};if(gestures.length<2)gestures.push(g);else gestures[1]=g;status.textContent=gestures.length===1?"Gold is moving. Draw a second gesture for it to meet.":"Gold and blue can now meet, peel apart and flare."});
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll("[data-mode]").forEach(x=>x.setAttribute("aria-pressed",x===b));status.textContent={plain:"Each hand follows its wake.",mirror:"Every second blue hand crosses its gold partner.",turn:"Gold and blue turn in opposite directions."}[mode]});
document.querySelector("#clear").onclick=()=>{gestures=[];active=[];status.textContent="Press and draw the first gesture in the dark field."};
function frame(now){const w=canvas.clientWidth,h=canvas.clientHeight;ctx.fillStyle="rgba(16,14,23,.18)";ctx.fillRect(0,0,w,h);
 const live=drawing?[...gestures,{points:active,duration:Math.max(500,active.at(-1)?.t||1),born:started}]:gestures;
 for(let copy=5;copy>=0;copy--){const pair=live.slice(0,2).map((g,wake)=>{const lag=copy*170,cycle=g.duration+600,age=((now-g.born-lag)%cycle+cycle)%cycle;if(age>g.duration)return null;return transformPoint(sampleAt(g.points,age),copy,mode,w,h,wake)});const talk=conversePoints(pair[0],pair[1]);[talk.a,talk.b].forEach((p,i)=>{if(!p)return;ctx.beginPath();ctx.arc(p.x,p.y,4+copy*1.7+talk.closeness*3,0,Math.PI*2);ctx.fillStyle=i?`hsla(${188+copy*18} 92% 70% / ${1-copy*.1})`:`hsla(${42+copy*25} 94% 68% / ${1-copy*.1})`;ctx.fill()});if(talk.closeness){const x=(talk.a.x+talk.b.x)/2,y=(talk.a.y+talk.b.y)/2;ctx.beginPath();ctx.arc(x,y,10+talk.closeness*18,0,Math.PI*2);ctx.strokeStyle=`rgba(255,255,255,${talk.closeness*.65})`;ctx.lineWidth=2;ctx.stroke()}}
 requestAnimationFrame(frame)}requestAnimationFrame(frame);
