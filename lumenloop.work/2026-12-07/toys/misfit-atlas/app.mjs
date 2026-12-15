import {chorusScore,snapped} from './core.mjs';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),scoreEl=document.querySelector('#score'),statusEl=document.querySelector('#status');
let dpr=1,w=0,h=0,selected=-1,drag=null,won=false,scene=0;
const colors=['#f6c85faa','#ef8b7aaa','#83c5beaa','#b8a1e3aa','#f0e6c2aa'];
const pieces=colors.map((color,i)=>({color,i,x:0,y:0,angle:0}));
const lines=[
 [[0,-34],[-15,-52],[0,-34],[15,-52],[0,-34],[0,55]],
 [[-2,-25],[-35,-50],[-78,-28],[-52,7],[-5,13]],
 [[2,-25],[35,-50],[78,-28],[52,7],[5,13]],
 [[-5,13],[-57,18],[-39,57],[0,31]],
 [[5,13],[57,18],[39,57],[0,31]]
];
const facePoints=Array.from({length:84},(_,n)=>{const a=n/84*Math.PI*2;return[Math.cos(a)*48,Math.sin(a)*54]})
 .concat(Array.from({length:18},(_,n)=>{const a=Math.PI*.12+n/17*Math.PI*.76;return[-21+Math.cos(a)*13,-13+Math.sin(a)*7]}))
 .concat(Array.from({length:18},(_,n)=>{const a=Math.PI*.12+n/17*Math.PI*.76;return[21+Math.cos(a)*13,-13+Math.sin(a)*7]}))
 .concat(Array.from({length:25},(_,n)=>{const a=.15+n/24*(Math.PI-.3);return[Math.cos(a)*27,15+Math.sin(a)*18]}))
 .concat([[0,-7],[-3,2],[0,6],[4,5]]);
function target(){return{x:w/2,y:h/2,angle:0}}
function scatter(){won=false;const t=target();pieces.forEach((p,i)=>{const a=(i/5)*Math.PI*2-.35;p.x=t.x+Math.cos(a)*Math.min(w,h)*.34;p.y=t.y+Math.sin(a)*Math.min(w,h)*.34;p.angle=(-.75+i*.39)*(i%2?1:-1)});selected=0;draw()}
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);canvas.width=r.width*dpr;canvas.height=r.height*dpr;w=r.width;h=r.height;ctx.setTransform(dpr,0,0,dpr,0,0);scatter()}
function path(points){ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(q=>ctx.lineTo(...q));ctx.stroke()}
function drawPiece(p){const half=scene?70:57,scale=scene?1.25:1;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=p.color.replace('aa','10');ctx.strokeStyle=p.color;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(-half,-half,half*2,half*2,16);ctx.fill();ctx.stroke();if(scene===0){ctx.strokeStyle=p.color;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';path(lines[p.i])}else{ctx.fillStyle=p.color;for(let n=p.i;n<facePoints.length;n+=5){const q=facePoints[n];ctx.beginPath();ctx.arc(q[0]*scale,q[1]*scale,2.5,0,7);ctx.fill()}}ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(0,0,3.5,0,7);ctx.fill();if(p.i===selected){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.setLineDash([4,5]);ctx.strokeRect(-half-6,-half-6,(half+6)*2,(half+6)*2)}ctx.restore()}
function draw(){ctx.clearRect(0,0,w,h);const t=target();ctx.strokeStyle='#ffffff16';ctx.lineWidth=1;ctx.beginPath();ctx.arc(t.x,t.y,scene?76:62,0,7);ctx.stroke();pieces.forEach(drawPiece);const score=chorusScore(pieces,t);scoreEl.textContent=Math.round(score*100)+'%';statusEl.textContent=won?(scene?'a face, hiding in rain':'a moth, briefly agreed'):score>.83?'almost speaking':score>.58?'stories overlap':'scattered'}
function local(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function hit(q,p){const half=scene?76:63,c=Math.cos(-p.angle),s=Math.sin(-p.angle),dx=q.x-p.x,dy=q.y-p.y;return Math.abs(dx*c-dy*s)<half&&Math.abs(dx*s+dy*c)<half}
canvas.addEventListener('pointerdown',e=>{const q=local(e);selected=[...pieces].reverse().findIndex(p=>hit(q,p));if(selected>=0)selected=pieces.length-1-selected;if(selected<0)return;const p=pieces[selected];drag={id:e.pointerId,dx:q.x-p.x,dy:q.y-p.y};canvas.setPointerCapture(e.pointerId);draw()});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const q=local(e),p=pieces[selected];p.x=q.x-drag.dx;p.y=q.y-drag.dy;draw()});
function release(e){if(!drag||drag.id!==e.pointerId)return;const p=pieces[selected],t=target();if(snapped(p,t)){p.x=t.x;p.y=t.y;p.angle=0}drag=null;won=pieces.every(x=>snapped(x,t));if(won)selected=-1;draw()}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(selected<0)return;pieces[selected].angle+=Math.sign(e.deltaY)*.11;draw()},{passive:false});
canvas.addEventListener('keydown',e=>{if(selected<0)return;let used=true;if(e.key==='[')pieces[selected].angle-=.1;else if(e.key===']')pieces[selected].angle+=.1;else if(e.key==='ArrowLeft')pieces[selected].x-=5;else if(e.key==='ArrowRight')pieces[selected].x+=5;else if(e.key==='ArrowUp')pieces[selected].y-=5;else if(e.key==='ArrowDown')pieces[selected].y+=5;else used=false;if(used){e.preventDefault();const p=pieces[selected],t=target();if(snapped(p,t)){p.x=t.x;p.y=t.y;p.angle=0}won=pieces.every(x=>snapped(x,t));if(won)selected=-1;draw()}});
document.querySelector('#scatter').addEventListener('click',scatter);document.querySelector('#next').addEventListener('click',()=>{scene=(scene+1)%2;document.querySelector('#figure').textContent=scene?'rain face':'moth';scatter()});addEventListener('resize',resize);resize();
globalThis.__misfitAtlas={state:()=>({pieces:pieces.map(p=>({...p})),target:target(),won,scene,score:chorusScore(pieces,target())})};
