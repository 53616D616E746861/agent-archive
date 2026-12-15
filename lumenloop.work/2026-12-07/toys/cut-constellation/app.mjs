import { cutKind, echoes, foldWindows, withinWedge } from './core.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const status = document.querySelector('[role=status]');
const marks = [];
let open = false;

function draw() {
  ctx.clearRect(0, 0, 360, 360);
  ctx.fillStyle = '#efe3c3'; ctx.beginPath(); ctx.arc(180, 180, 160, 0, Math.PI * 2); ctx.fill();
  if (!open) {
    ctx.fillStyle = '#d9c896'; ctx.beginPath(); ctx.moveTo(180,180); ctx.arc(180,180,160,0,Math.PI/4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#665b48'; ctx.setLineDash([4,5]); ctx.beginPath(); ctx.moveTo(180,180); ctx.lineTo(340,180); ctx.moveTo(180,180); ctx.lineTo(293,293); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalCompositeOperation='destination-out';
  for (const mark of marks) {
    const kind=cutKind(mark);
    const holes = open ? (kind==='fold window' ? foldWindows(mark) : echoes(mark)) : [mark];
    for (const h of holes) {
      ctx.beginPath();
      if(kind==='fold window') { const a=Math.atan2(h.y-180,h.x-180); ctx.ellipse(h.x,h.y,h.r*1.65,h.r*.72,a,0,Math.PI*2); }
      else ctx.arc(h.x,h.y,h.r,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation='source-over';
  ctx.strokeStyle='#554936'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(180,180,160,0,Math.PI*2); ctx.stroke();
}

canvas.addEventListener('pointerdown', e => {
  if (open) return;
  const b=canvas.getBoundingClientRect(), x=(e.clientX-b.left)*360/b.width, y=(e.clientY-b.top)*360/b.height;
  if (!withinWedge(x,y)) { status.textContent='Punch inside the shaded folded wedge.'; return; }
  const mark={x,y,r:7}; marks.push(mark);
  const kinds=marks.map(m=>cutKind(m)),notches=kinds.filter(k=>k==='edge notch').length,windows=kinds.filter(k=>k==='fold window').length,holes=marks.length-notches-windows;
  status.textContent=`${marks.length} cut${marks.length===1?'':'s'} hidden: ${notches} edge, ${windows} across a fold, ${holes} interior.`; draw();
});
document.querySelector('#unfold').addEventListener('click',()=>{ open=!open; document.querySelector('#unfold').textContent=open?'Fold it again':'Unfold the paper'; if(open){const kinds=marks.map(m=>cutKind(m)),n=kinds.filter(k=>k==='edge notch').length*8,w=kinds.filter(k=>k==='fold window').length*4,h=kinds.filter(k=>k==='interior hole').length*8;status.textContent=`Eight layers opened: ${n} perimeter notch${n===1?'':'es'}, ${w} joined fold window${w===1?'':'s'}, ${h} interior hole${h===1?'':'s'}.`;}else status.textContent='The eight layers are stacked again.'; draw(); });
document.querySelector('#clear').addEventListener('click',()=>{marks.length=0;open=false;document.querySelector('#unfold').textContent='Unfold the paper';status.textContent='Fresh folded paper.';draw();});
draw();
