import {TAU, orbitPoint, orbitalSpeed} from './core.mjs';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),time=document.querySelector('#time'),shape=document.querySelector('#shape'),beat=document.querySelector('#beat'),pace=document.querySelector('#pace'),ecc=document.querySelector('#ecc');
const N=12,cx=350,cy=400,a=190;
const screen=p=>({x:cx+p.x,y:cy-p.y});
function pathTo(mean,e){const pts=[];for(let i=0;i<=40;i++)pts.push(screen(orbitPoint(mean*i/40,e,a)));return pts}
function render(){
 const e=+shape.value/100,M=+time.value/1200*TAU,current=Math.min(N-1,Math.floor(M/TAU*N));
 ctx.fillStyle='#081522';ctx.fillRect(0,0,640,800);
 for(let i=0;i<N;i++){const p=pathTo(TAU/N,e).map((_,j)=>screen(orbitPoint((i+j/40)*TAU/N,e,a)));ctx.beginPath();ctx.moveTo(cx,cy);for(const q of p)ctx.lineTo(q.x,q.y);ctx.closePath();ctx.fillStyle=`hsla(${38+i*21} 78% 60% / ${i===current?.42:.13})`;ctx.fill();ctx.strokeStyle=`hsla(${38+i*21} 80% 70% / .42)`;ctx.lineWidth=1;ctx.stroke()}
 ctx.beginPath();for(let i=0;i<=240;i++){const q=screen(orbitPoint(i/240*TAU,e,a));i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}ctx.strokeStyle='#b5d9e7';ctx.lineWidth=3;ctx.stroke();
 const sun={x:cx,y:cy};ctx.shadowColor='#ffd36b';ctx.shadowBlur=26;ctx.fillStyle='#ffd36b';ctx.beginPath();ctx.arc(sun.x,sun.y,15,0,TAU);ctx.fill();ctx.shadowBlur=0;
 const p=screen(orbitPoint(M,e,a)),speed=orbitalSpeed(M,e);ctx.fillStyle='#f7f0db';ctx.beginPath();ctx.arc(p.x,p.y,9,0,TAU);ctx.fill();ctx.strokeStyle='#fff';ctx.globalAlpha=.65;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,14+speed*3,0,TAU);ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#c7d9df';ctx.font='16px system-ui';ctx.fillText('same area',24,42);ctx.fillStyle='#7fa5b7';ctx.fillText('every beat',24,64);
 beat.value=`beat ${current+1} of ${N}`;pace.value=`${speed.toFixed(2)}× circular`;ecc.value=e.toFixed(2);canvas.dataset.beat=String(current+1);canvas.dataset.speed=speed.toFixed(3);
}
time.addEventListener('input',render);shape.addEventListener('input',render);render();
