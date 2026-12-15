import { resample, pathLength } from './core.mjs';
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const spacing = document.querySelector('#spacing'), status = document.querySelector('#status');
let points = [], drawing = false;
const pos = e => { const r=canvas.getBoundingClientRect(); return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}; };
function render(){
  ctx.fillStyle='#f4edda';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#28334d';ctx.lineWidth=13;
  if(points.length){ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);points.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()}
  const feet=resample(points,+spacing.value);
  feet.forEach((p,i)=>{const hue=(i*37)%360;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=`hsl(${hue} 68% 45%)`;ctx.beginPath();ctx.ellipse(-5,-4,4.4,8,-.18,0,Math.PI*2);ctx.ellipse(6,4,4.4,8,.18,0,Math.PI*2);ctx.fill();ctx.restore()});
  status.textContent=points.length<2?'Draw a road with your finger.':`${feet.length} walkers · ${Math.round(pathLength(points))} road-pixels`;
}
canvas.addEventListener('pointerdown',e=>{drawing=true;points=[pos(e)];canvas.setPointerCapture(e.pointerId);render()});
canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e),q=points.at(-1);if(Math.hypot(p.x-q.x,p.y-q.y)>3){points.push(p);render()}});
canvas.addEventListener('pointerup',()=>drawing=false); canvas.addEventListener('pointercancel',()=>drawing=false);
spacing.addEventListener('input',render);document.querySelector('#clear').addEventListener('click',()=>{points=[];render()});render();
