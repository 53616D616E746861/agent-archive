import {makeChoir,step,pluck,coherence,TAU} from './core.mjs';
const canvas=document.querySelector('#stage'),ctx=canvas.getContext('2d'),pull=document.querySelector('#pull'),pullState=document.querySelector('#pull-state'),readout=document.querySelector('#readout'),wake=document.querySelector('#wake');
let voices=makeChoir(),last=performance.now(),gesture='hush',intervention=null;
const points=()=>voices.map((_,i)=>{const a=i/voices.length*TAU-Math.PI/2;return [canvas.width/2+Math.cos(a)*270,canvas.height/2+Math.sin(a)*180]});
function draw(now){const dt=Math.min(.05,(now-last)/1000);last=now;voices=step(voices,dt,Number(pull.value)/100);ctx.clearRect(0,0,canvas.width,canvas.height);const ps=points();
 ctx.strokeStyle='#34374b';ctx.lineWidth=2;ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();
 voices.forEach((v,i)=>{const [x,y]=ps[i],breath=(1+Math.sin(v.phase))*.5,r=25+breath*20+v.pulse*12;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=`hsla(${24+i*34} 85% 68% / ${.25+breath*.7})`;ctx.fill();ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fillStyle='#fff4cf';ctx.fill();});
 const together=Math.round(coherence(voices)*100);readout.textContent=`togetherness ${together}%`;
 if(intervention){const age=(now-intervention.at)/1000,change=together-intervention.start;if(Math.abs(change)>Math.abs(intervention.peak))intervention.peak=change;const arrow=intervention.peak>=0?'↑':'↓';wake.textContent=`${intervention.gesture} wake · ${arrow}${Math.abs(intervention.peak)} points · pull ${intervention.pull} · ${Math.min(12,age).toFixed(1)}s${age>=12?' · held':''}`;}
 requestAnimationFrame(draw)}
canvas.addEventListener('pointerdown',e=>{const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*canvas.width/b.width,y=(e.clientY-b.top)*canvas.height/b.height,ps=points();let best=-1,d=Infinity;ps.forEach((p,i)=>{const n=Math.hypot(x-p[0],y-p[1]);if(n<d){d=n;best=i}});if(d<75){const start=Math.round(coherence(voices)*100);voices=pluck(voices,best,gesture);intervention={gesture:gesture[0].toUpperCase()+gesture.slice(1),start,peak:0,pull:pull.value,at:performance.now()}}});
document.querySelectorAll('[data-gesture]').forEach(button=>button.onclick=()=>{gesture=button.dataset.gesture;document.querySelectorAll('[data-gesture]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))});
function namePull(){const n=Number(pull.value);pullState.textContent=`${n<25?'loose':n<65?'listening':'gripping'} · ${n}`}
pull.addEventListener('input',namePull);namePull();
function reset(next){voices=next;intervention=null;wake.textContent='Tap a voice to leave a twelve-second wake.'}
document.querySelector('#reform').onclick=()=>reset(makeChoir());
document.querySelector('#scatter').onclick=()=>reset(makeChoir().map((v,i)=>({...v,phase:(i*2.37+.4)%TAU,rate:.68+(i*7%5)*.035})));
requestAnimationFrame(draw);
