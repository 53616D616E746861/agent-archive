import {makeField,comb,step} from './core.mjs';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const COLS=32,ROWS=20,field=makeField(COLS,ROWS),motion=matchMedia('(prefers-reduced-motion: reduce)');let w,h,sx,sy,drag=null,last=performance.now();
// A deliberately tiny inspection surface lets the regression encounter compare
// gestures without making the cloth controls themselves feel like telemetry.
window.__threadWeather={energy:()=>field.reduce((s,p)=>s+p.dx*p.dx+p.dy*p.dy+p.vx*p.vx+p.vy*p.vy,0),reduced:()=>motion.matches};
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);w=r.width;h=r.height;sx=w/(COLS-1);sy=h/(ROWS-1)}
new ResizeObserver(resize).observe(canvas);resize();
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/sx,y:(e.clientY-r.top)/sy}}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={...point(e),id:e.pointerId,moved:false}});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=point(e);comb(field,COLS,ROWS,{...p,vx:p.x-drag.x,vy:p.y-drag.y},4);drag={...p,id:e.pointerId,moved:true}});
canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;if(!drag.moved)comb(field,COLS,ROWS,{...drag,vx:0,vy:-1.15},4);drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('keydown',e=>{const gust={ArrowLeft:[-1.15,0],ArrowRight:[1.15,0],ArrowUp:[0,-1.15],ArrowDown:[0,1.15]}[e.key];if(!gust)return;e.preventDefault();comb(field,COLS,ROWS,{x:(COLS-1)/2,y:(ROWS-1)/2,vx:gust[0],vy:gust[1]},5)});
document.querySelector('button').onclick=()=>{for(const p of field)p.dx=p.dy=p.vx=p.vy=0};
function draw(now){const dt=Math.min(2,(now-last)/16.67);last=now;step(field,COLS,ROWS,motion.matches?{spring:.09*dt,damping:.72**dt,coupling:.04*dt}:{spring:.02*dt,damping:.945**dt,coupling:.04*dt});
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f6d596');g.addColorStop(.5,'#d99d84');g.addColorStop(1,'#7db7ba');ctx.fillStyle='#101822';ctx.fillRect(0,0,w,h);ctx.strokeStyle=g;ctx.lineWidth=Math.max(1,sy*.055);ctx.globalAlpha=.72;
 for(let y=0;y<ROWS;y++){ctx.beginPath();for(let x=0;x<COLS;x++){const p=field[y*COLS+x],px=x*sx+p.dx*sx*.58,py=y*sy+p.dy*sy*.58;if(!x)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.stroke()}
 ctx.globalAlpha=.22;ctx.strokeStyle='#dce9df';for(let x=0;x<COLS;x+=2){ctx.beginPath();for(let y=0;y<ROWS;y++){const p=field[y*COLS+x],px=x*sx+p.dx*sx*.58,py=y*sy+p.dy*sy*.58;if(!y)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.stroke()}ctx.globalAlpha=1;requestAnimationFrame(draw)}requestAnimationFrame(draw);
