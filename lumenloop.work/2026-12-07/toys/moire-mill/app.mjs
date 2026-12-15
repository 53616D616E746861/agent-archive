import {moirePeriod, parallelMotionGain, lineOffsets} from './core.mjs';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const angle=document.querySelector('#angle'),spacing=document.querySelector('#spacing'),mismatch=document.querySelector('#mismatch');
const angleOut=document.querySelector('#angleOut'),spaceOut=document.querySelector('#spaceOut'),mismatchOut=document.querySelector('#mismatchOut'),periodOut=document.querySelector('#periodOut');
const motionOut=document.querySelector('#motionOut'),scaleHint=document.querySelector('#scaleHint');
let phase=0,drag=null;

function mesh(rotation, toothSpacing, offset, colour, width){
  const {width:w,height:h}=canvas; ctx.save();ctx.translate(w/2,h/2);ctx.rotate(rotation);ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.beginPath();
  for(const y of lineOffsets(w,h,toothSpacing,offset)){ctx.moveTo(-Math.hypot(w,h),y);ctx.lineTo(Math.hypot(w,h),y)}
  ctx.stroke();ctx.restore();
}
function draw(){
  const deg=+angle.value/10, gap=+spacing.value, delta=+mismatch.value/10, upperGap=gap+delta, period=moirePeriod(gap,deg,upperGap);
  ctx.fillStyle='#e8f2d0';ctx.fillRect(0,0,canvas.width,canvas.height);
  mesh(0,gap,0,'rgba(14,36,31,.72)',1.25);mesh(deg*Math.PI/180,upperGap,phase,'rgba(117,20,85,.58)',1.25);
  angleOut.textContent=`${deg.toFixed(1)}°`;spaceOut.textContent=`${gap} px`;mismatchOut.textContent=delta?`+${delta.toFixed(1)} px`:'none';periodOut.textContent=Number.isFinite(period)?`${Math.round(period)} px`:'∞ (identical)';
  if(deg===0&&delta){
    const gain=parallelMotionGain(gap,upperGap);
    motionOut.textContent=`1 px of mesh → ${gain.toFixed(gain<10?1:0)} px of ghost, backwards`;
  }else motionOut.textContent=deg?'Drag the upper mesh: the ghost swings across the combs.':'Add a misfit to reveal the backwards gear.';
  scaleHint.textContent=period>canvas.width?' The ghost is wider than the window; add a little more misfit to see a full band.':'';
  canvas.dataset.period=Number.isFinite(period)?period.toFixed(2):'Infinity';canvas.dataset.phase=phase.toFixed(2);canvas.dataset.upperSpacing=upperGap.toFixed(1);canvas.dataset.encounter=delta?'spacing':deg?'twist':'identical';
}
angle.addEventListener('input',()=>{if(+angle.value>0)mismatch.value=0;draw()});
mismatch.addEventListener('input',()=>{if(+mismatch.value>0)angle.value=0;draw()});
spacing.addEventListener('input',draw);
canvas.addEventListener('pointerdown',e=>{drag={y:e.clientY,phase};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'});
canvas.addEventListener('pointermove',e=>{if(!drag)return;phase=drag.phase+(e.clientY-drag.y)*canvas.width/canvas.getBoundingClientRect().width;draw()});
function release(){drag=null;canvas.style.cursor='grab'} canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
draw();
