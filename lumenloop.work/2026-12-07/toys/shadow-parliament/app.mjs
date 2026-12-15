import { shadowInterval, mergeShadows } from './core.mjs';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),status=document.querySelector('#status');
const wallY=720, light={x:320,y:92}, disks=[
  {id:'ochre',x:155,y:510,r:37,color:'#f2ad55'},
  {id:'mint',x:340,y:365,r:43,color:'#7dd6b6'},
  {id:'violet',x:505,y:520,r:31,color:'#bba0ff'}
];
const names={ochre:'Ochre',mint:'Mint',violet:'Violet'};
let dragging=false;
function pointer(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function render(){
  const gradient=ctx.createRadialGradient(light.x,light.y,10,light.x,light.y,650);gradient.addColorStop(0,'#5d4f70');gradient.addColorStop(1,'#171321');ctx.fillStyle=gradient;ctx.fillRect(0,0,640,800);
  ctx.strokeStyle='#ffd97822';ctx.lineWidth=2;
  const intervals=disks.map(d=>shadowInterval(light,d,wallY));
  intervals.forEach((s,i)=>{if(!s)return;ctx.beginPath();ctx.moveTo(light.x,light.y);ctx.lineTo(s.start,wallY);ctx.moveTo(light.x,light.y);ctx.lineTo(s.end,wallY);ctx.stroke();});
  ctx.fillStyle='#3b3348';ctx.fillRect(0,wallY,640,80);
  const blocks=mergeShadows(intervals,0,640);
  blocks.forEach(block=>{const coalition=block.ids.length>1;ctx.fillStyle=coalition?'#17121f':'#211a2c';ctx.beginPath();ctx.ellipse((block.start+block.end)/2,wallY+8,(block.end-block.start)/2,16,0,0,Math.PI*2);ctx.fill();if(coalition){ctx.fillStyle='#ffd978';ctx.font='700 15px system-ui';ctx.textAlign='center';ctx.fillText(block.ids.map(id=>names[id]).join(' + '),(block.start+block.end)/2,wallY+44)}});
  disks.forEach(d=>{ctx.fillStyle=d.color;ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#241c30';ctx.beginPath();ctx.arc(d.x-10,d.y-5,3,0,Math.PI*2);ctx.arc(d.x+10,d.y-5,3,0,Math.PI*2);ctx.fill()});
  ctx.fillStyle='#ffd978';ctx.shadowColor='#ffd978';ctx.shadowBlur=25;ctx.beginPath();ctx.arc(light.x,light.y,22,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#38280d';ctx.beginPath();ctx.arc(light.x-7,light.y-2,2.5,0,Math.PI*2);ctx.arc(light.x+7,light.y-2,2.5,0,Math.PI*2);ctx.fill();
  const joined=blocks.find(b=>b.ids.length>1);status.textContent=joined?`${joined.ids.map(id=>names[id]).join(' and ')} are sharing the floor.`:'Three separate speeches. Drag the sun sideways.';
}
canvas.addEventListener('pointerdown',e=>{const p=pointer(e);if(Math.hypot(p.x-light.x,p.y-light.y)<55){dragging=true;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;const p=pointer(e);light.x=Math.max(35,Math.min(605,p.x));render()});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);render();
