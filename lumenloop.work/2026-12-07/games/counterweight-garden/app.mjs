import { stepBeam, condition, targetAngle, totalMass, snapBeamX } from './core.mjs';
const canvas=document.querySelector('#garden'),ctx=canvas.getContext('2d');
const stateEl=document.querySelector('#state'),lineEl=document.querySelector('#line');
let beam={angle:0,velocity:0},weights=[],drag=null,branchToFill=null,branchToPlace=null,last=performance.now();
const saveKey='counterweight-garden-arrangement-v1',receiptEl=document.querySelector('#receipt');
const colors={spoon:'#c6d6cf',seed:'#d99156',moon:'#f3d87a'};
function hook(w){const c=Math.cos(beam.angle),s=Math.sin(beam.angle);return{x:450+w.x*c,y:205+w.x*s};}
function point(w){const p=hook(w);return{x:p.x,y:p.y+130};}
function add(kind,mass){
  if(branchToPlace)return;
  const branch=weights.find(w=>w.id===branchToFill);
  if(branch){
    branch.children.push({id:crypto.randomUUID(),kind,mass,x:branch.children.length?-65:65});
    if(branch.children.length===2){branchToFill=null;document.querySelector('#branch').classList.remove('filling');}
    updateBranchButton();
    return;
  }
  const side=weights.reduce((n,w)=>n+totalMass(w)*w.x,0)>0?-1:1;
  weights.push({id:crypto.randomUUID(),kind,mass,x:side*(65+Math.random()*190)});
}
function drawForm(w,p,rope=130){ctx.strokeStyle='#849f92';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y-rope);ctx.lineTo(p.x,p.y-20);ctx.stroke();ctx.fillStyle=colors[w.kind];if(w.kind==='moon'){ctx.beginPath();ctx.arc(p.x,p.y,24,0,Math.PI*2);ctx.fill();ctx.fillStyle='#10201b';ctx.beginPath();ctx.arc(p.x+10,p.y-5,22,0,Math.PI*2);ctx.fill()}else if(w.kind==='seed'){ctx.save();ctx.translate(p.x,p.y);ctx.beginPath();ctx.moveTo(0,-22);ctx.bezierCurveTo(18,-9,16,14,0,22);ctx.bezierCurveTo(-16,14,-18,-9,0,-22);ctx.fill();ctx.strokeStyle='#7b4f36';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(-4,1,0,15);ctx.stroke();ctx.restore()}else{ctx.fillRect(p.x-2,p.y-21,4,27);ctx.beginPath();ctx.ellipse(p.x,p.y+13,8,12,0,0,Math.PI*2);ctx.fill()}}
function branchGeometry(w){const h=hook(w),a=targetAngle(w.children),pivot={x:h.x,y:h.y+105};return{h,pivot,a,children:w.children.map(c=>({w:c,p:{x:pivot.x+c.x*Math.cos(a),y:pivot.y+c.x*Math.sin(a)+82}}))};}
function drawBranch(w){const g=branchGeometry(w);ctx.strokeStyle='#849f92';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(g.h.x,g.h.y);ctx.lineTo(g.pivot.x,g.pivot.y);ctx.stroke();ctx.fillStyle='#efbd68';ctx.beginPath();ctx.arc(g.pivot.x,g.pivot.y,7,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(g.pivot.x,g.pivot.y);ctx.rotate(g.a);ctx.strokeStyle='#d3bb88';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-115,0);ctx.lineTo(115,0);ctx.stroke();ctx.restore();for(const c of g.children)drawForm(c.w,c.p,82);}
function updateBranchButton(){const b=weights.find(w=>w.id===branchToFill),button=document.querySelector('#branch');button.innerHTML=branchToPlace?'Place the little branch <small>tap the long beam</small>':b?`Little branch waiting <small>choose ${2-b.children.length} more</small>`:'Hang a little branch <small>place it, then choose two things</small>';button.setAttribute('aria-pressed',String(Boolean(b||branchToPlace)));}
function addBranch(){
  if(branchToFill||branchToPlace)return;
  const id=crypto.randomUUID();
  weights.push({id,kind:'branch',x:0,children:[]});branchToPlace=id;
  document.querySelector('#branch').classList.add('filling');updateBranchButton();
}
function arrangementReceipt(){
  const forms=weights.flatMap(w=>w.children||[w]).filter(w=>!w.children);
  const counts=['spoon','seed','moon'].map(kind=>[kind,forms.filter(w=>w.kind===kind).length]).filter(([,n])=>n);
  const things=counts.map(([kind,n])=>`${n} ${kind}${n===1?'':'s'}`).join(', ');
  const branches=weights.filter(w=>w.children).length;
  return `${condition(weights).name}: ${things||'an empty beam'}${branches?` on ${branches} little branch${branches===1?'':'es'}`:''}.`;
}
function keepArrangement(){
  if(branchToPlace||branchToFill){receiptEl.textContent='Finish placing and filling the little branch before keeping this arrangement.';return}
  if(!weights.length){receiptEl.textContent='Hang something before asking the garden to remember it.';return}
  localStorage.setItem(saveKey,JSON.stringify(weights));
  receiptEl.textContent=`Kept here — ${arrangementReceipt()}`;
}
try{const saved=JSON.parse(localStorage.getItem(saveKey));if(Array.isArray(saved)&&saved.length){weights=saved;receiptEl.textContent=`Remembered here — ${arrangementReceipt()}`}}catch{localStorage.removeItem(saveKey)}
function render(now){const dt=Math.min(.033,(now-last)/1000);last=now;beam=stepBeam(beam,weights,dt);ctx.clearRect(0,0,900,620);ctx.strokeStyle='#789488';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(450,30);ctx.lineTo(450,200);ctx.stroke();ctx.fillStyle='#efbd68';ctx.beginPath();ctx.arc(450,205,7,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(450,205);ctx.rotate(beam.angle);ctx.strokeStyle='#e5d5ad';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-330,0);ctx.lineTo(330,0);ctx.stroke();if(branchToPlace){ctx.fillStyle='#efbd68';for(let x=-275;x<=275;x+=55){ctx.beginPath();ctx.arc(x,0,4,0,Math.PI*2);ctx.fill()}}ctx.restore();for(const w of weights)w.children?drawBranch(w):drawForm(w,point(w));const c=condition(weights);stateEl.textContent=c.name;lineEl.textContent=weights.length?c.line:'The empty beam is waiting for a first obligation.';requestAnimationFrame(render)}
function local(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*620/r.height};}
canvas.addEventListener('pointerdown',e=>{const q=local(e);if(branchToPlace){const c=Math.cos(beam.angle),s=Math.sin(beam.angle),dx=q.x-450,dy=q.y-205,x=dx*c+dy*s,away=Math.abs(-dx*s+dy*c);if(away>34||Math.abs(x)>315)return;const w=weights.find(w=>w.id===branchToPlace);w.x=snapBeamX(x);branchToFill=branchToPlace;branchToPlace=null;updateBranchButton();return}for(const w of [...weights].reverse()){if(w.children){const g=branchGeometry(w),child=[...g.children].reverse().find(c=>Math.hypot(q.x-c.p.x,q.y-c.p.y)<35);if(child){drag={item:child.w,branch:w};break}if(Math.hypot(q.x-g.pivot.x,q.y-g.pivot.y)<28){drag={item:w};break}}else{const p=point(w);if(Math.hypot(q.x-p.x,q.y-p.y)<35){drag={item:w};break}}}if(drag)canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const q=local(e);if(drag.branch){const g=branchGeometry(drag.branch);drag.item.x=Math.max(-105,Math.min(105,(q.x-g.pivot.x)/Math.cos(g.a)))}else drag.item.x=Math.max(-315,Math.min(315,(q.x-450)/Math.cos(beam.angle)))});
canvas.addEventListener('pointerup',()=>drag=null);
canvas.addEventListener('dblclick',e=>{const q=local(e);weights=weights.filter(w=>{const p=w.children?branchGeometry(w).pivot:point(w);return Math.hypot(q.x-p.x,q.y-p.y)>=35})});
document.querySelectorAll('[data-mass]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.kind,+b.dataset.mass)));
document.querySelector('#branch').addEventListener('click',addBranch);
document.querySelector('#keep').addEventListener('click',keepArrangement);
document.querySelector('#clear').addEventListener('click',()=>{weights=[];branchToFill=null;branchToPlace=null;beam={angle:0,velocity:0};localStorage.removeItem(saveKey);receiptEl.textContent='';document.querySelector('#branch').classList.remove('filling');updateBranchButton()});
updateBranchButton();
requestAnimationFrame(render);
