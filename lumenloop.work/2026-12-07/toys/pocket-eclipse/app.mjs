const canvas=document.querySelector('#sky'),ctx=canvas.getContext('2d');
const sun={x:480,y:300,r:108}, moon={x:350,y:250,r:82,vx:0.42,vy:0.17};
let dragging=false,drifting=false,last=null,ghosts=[];
const stars=Array.from({length:120},(_,i)=>({x:(i*487)%960,y:(i*i*83+41)%600,r:.5+(i%5)/5,a:.18+(i%7)/14}));
function fitPoint(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function overlap(){const d=Math.hypot(moon.x-sun.x,moon.y-sun.y);return Math.max(0,Math.min(1,(sun.r+moon.r-d)/(moon.r*2)))}
function rememberedRim(){
  const dx=sun.x-moon.x,dy=sun.y-moon.y,d=Math.hypot(dx,dy);
  if(d>=sun.r+moon.r)return null;
  if(d+moon.r<=sun.r)return{start:0,end:Math.PI*2};
  const half=Math.acos(Math.max(-1,Math.min(1,(d*d+moon.r*moon.r-sun.r*sun.r)/(2*d*moon.r))));
  const toward=Math.atan2(dy,dx);
  return{start:toward-half,end:toward+half};
}
function remember(){const rim=rememberedRim(),o=overlap();if(rim&&o>.02){ghosts.push({x:moon.x,y:moon.y,a:.2+.42*o,...rim});if(ghosts.length>95)ghosts.shift()}}
canvas.addEventListener('pointerdown',e=>{const p=fitPoint(e);if(Math.hypot(p.x-moon.x,p.y-moon.y)<moon.r+28){dragging=true;drifting=false;last=p;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;const p=fitPoint(e);moon.vx=(p.x-last.x)*.18;moon.vy=(p.y-last.y)*.18;moon.x=p.x;moon.y=p.y;last=p;remember()});
canvas.addEventListener('pointerup',()=>{dragging=false;last=null});
document.querySelector('#drift').onclick=()=>{drifting=!drifting;document.querySelector('#drift').textContent=drifting?'catch it':'let it drift'};
document.querySelector('#clear').onclick=()=>ghosts=[];
function corona(){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<72;i++){const a=i*Math.PI*2/72,t=Math.sin(i*91.7)*.5+.5,len=28+t*54;ctx.strokeStyle=`rgba(255,205,116,${.06+t*.11})`;ctx.lineWidth=1+t*2;ctx.beginPath();ctx.moveTo(sun.x+Math.cos(a)*sun.r,sun.y+Math.sin(a)*sun.r);ctx.quadraticCurveTo(sun.x+Math.cos(a+.04)*(sun.r+len*.65),sun.y+Math.sin(a+.04)*(sun.r+len*.65),sun.x+Math.cos(a)*(sun.r+len),sun.y+Math.sin(a)*(sun.r+len));ctx.stroke()}ctx.restore()}
function draw(){ctx.clearRect(0,0,960,600);let g=ctx.createRadialGradient(sun.x,sun.y,10,sun.x,sun.y,280);g.addColorStop(0,'#fff6c9');g.addColorStop(.32,'#ffc763');g.addColorStop(.5,'#4c2635');g.addColorStop(1,'#080711');ctx.fillStyle=g;ctx.fillRect(0,0,960,600);for(const s of stars){ctx.fillStyle=`rgba(225,223,255,${s.a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill()}corona();for(const h of ghosts){ctx.strokeStyle=`rgba(255,225,155,${h.a})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(h.x,h.y,moon.r+3,h.start,h.end);ctx.stroke();h.a*=.995}let mg=ctx.createRadialGradient(moon.x-25,moon.y-30,5,moon.x,moon.y,moon.r);mg.addColorStop(0,'#24232c');mg.addColorStop(.75,'#0d0d14');mg.addColorStop(1,'#020205');ctx.fillStyle=mg;ctx.shadowColor='#000';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(moon.x,moon.y,moon.r,0,7);ctx.fill();ctx.shadowBlur=0;const o=overlap();document.querySelector('#readout').textContent=o>.86?'near totality':o>.35?'deep eclipse':o>.02?'partial eclipse':'sun and moon apart';if(drifting&&!dragging){moon.x+=moon.vx;moon.y+=moon.vy;if(moon.x<moon.r||moon.x>960-moon.r)moon.vx*=-1;if(moon.y<moon.r||moon.y>600-moon.r)moon.vy*=-1;remember()}requestAnimationFrame(draw)}draw();
