import {initial,measure,transfer,point,H,ranges,arrangement,canBalance} from './balance.mjs';
let mode='free',state=initial(),history=[],drafts={},angles={upper:0,lower:0},drag=null;
const $=id=>document.getElementById(id),svg=$('mobile'),ids=['a','b','branch','c'];
const colors=['#cc7461','#d7aa3d','#458d83'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let targets=measure(state),geometry,dirty=true;
const copy=s=>({mass:[...s.mass],pos:[...s.pos]});
function remember(){history.push(copy(state));if(history.length>100)history.shift();}
let gesture=null;
function begin(){if(!gesture)gesture=copy(state);}
function finish(){if(gesture&&JSON.stringify(gesture)!==JSON.stringify(state)){history.push(gesture);if(history.length>100)history.shift();}gesture=null;$('undo').disabled=!history.length;}
$('arrangement').onchange=()=>{
 finish();drafts[mode]={state:copy(state),history};mode=$('arrangement').value;
 const saved=drafts[mode];state=saved?copy(saved.state):arrangement(mode);history=saved?saved.history:[];
 ids.forEach((id,i)=>{const [min,max]=ranges(mode)[i];$(id).min=min;$(id).max=max;});
 $('brief').textContent=mode==='perches'?'Narrow perches: hangers stay on their coloured bands. Bring both rods level; you may pass pebbles. There is more than one solution.':'Free sliding and pebble passing. Find your own balance.';
 update();
};
$('undo').onclick=()=>{finish();if(history.length){state=history.pop();update('Last move undone.');}};
function update(note=''){
 dirty=true; targets=measure(state); $('undo').disabled=!history.length;
 ids.forEach((id,i)=>{$(id).value=state.pos[i];$(id+'-value').textContent=`· ${Math.abs(state.pos[i])} ${state.pos[i]<0?'left':'right'}`});
 for(const name of ['upper','lower']){
 const q=targets[name];$(name).textContent=`${name==='upper'?'Upper':'Lower'} rod: ${q.moment===0?'level':q.moment<0?'left-heavy':'right-heavy'} · moment ${q.moment>0?'+':''}${q.moment}`;
 }
 $('total').textContent=`Coral ${state.mass[0]} · Gold ${state.mass[1]} · Teal ${state.mass[2]} · Total ${state.mass.reduce((a,b)=>a+b)} pebbles`;
 const balanceText=targets.balanced?'Both rods level. A small truce with gravity.':targets.upper.moment===0?'Upper rod level · lower rod still tilts.':targets.lower.moment===0?'Lower rod level · upper rod still tilts.':'Neither rod level yet.';
 $('balance-status').textContent=balanceText;
 $('balance-status').dataset.balanced=String(targets.balanced);
 const stuck=mode==='perches'&&!canBalance(state.mass,mode);
 const guidance=stuck?'These pebble counts cannot balance on the narrow perches. Pass a pebble or undo.':'Try a different balance. The readouts show which side is heavy.';
 $('message').textContent=targets.balanced?[note,balanceText].filter(Boolean).join(' '):[note,guidance].filter(Boolean).join(' ');
 $('pass').disabled=$('from').value===$('to').value||state.mass[+$('from').value]<=1;
}
ids.forEach((id,i)=>{
 $(id).addEventListener('input',()=>{begin();state.pos[i]=+$(id).value;update()});
 $(id).addEventListener('change',finish);
 $(id).addEventListener('blur',finish);
});
for(const id of ['from','to'])$(id).addEventListener('change',()=>update());
$('pass').onclick=()=>{const f=+$('from').value,t=+$('to').value;finish();if(f!==t&&state.mass[f]>1){remember();transfer(state,f,t);update(f===2||t===2?'Pebble moved across branches: both loads changed.':'Pebble moved within the lower branch: the upstairs load stayed the same.');}};
$('reset').onclick=()=>{finish();remember();state=arrangement(mode);$('from').value='0';$('to').value='2';update('Arrangement reset. Undo brings it back.');};
function line(a,b,stroke='#536e6b',width=3){return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;}
function circle(p,r,fill,extra=''){return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" ${extra}/>`;}
function rod(p,t,length){return line(p,point(p,0,t),'#95a6a0',2)+line(point(p,-length,t),point(p,length,t),'#536e6b',5)+circle(p,5,'#fffaf0','stroke="#536e6b" stroke-width="2"');}
function travel(p,t,i,color){const [a,b]=ranges(mode)[i];return `<g class="travel">${line(point(p,a,t),point(p,b,t),color,10)}</g>`;}
function hanger(p,i,color){return circle(p,18,'transparent',`data-handle="${i}" class="handle"`)+circle(p,7,color,'pointer-events="none"');}
function pendant(p,i,length){const end={x:p.x,y:p.y+length};let s=line(p,end,'#a7b1a6',2);s+=circle(end,23,colors[i]);s+=`<text x="${end.x}" y="${end.y+5}" text-anchor="middle" style="fill:#172d32;font-weight:700">${state.mass[i]}</text>`;return s;}
function draw(){
 const top={x:330,y:165},u=angles.upper,l=angles.lower;
 const branch=point(top,state.pos[2],u),child={x:branch.x,y:branch.y+145};
 const pa=point(child,state.pos[0],l),pb=point(child,state.pos[1],l),pc=point(top,state.pos[3],u);
 geometry={top,child};
 svg.querySelector('.scene').innerHTML=`<path d="M60 40H560" stroke="#dfd4c0" stroke-width="2"/><text x="32" y="680" style="font-size:12px;fill:#687774">Drag a coloured hanger • eased resting angles</text>`+line({x:top.x,y:40},top,'#a7b1a6',2)+rod(top,u,145)+line(branch,child,'#a7b1a6',2)+rod(child,l,122)+travel(child,l,0,colors[0])+travel(child,l,1,colors[1])+travel(top,u,2,'#536e6b')+travel(top,u,3,colors[2])+pendant(pa,0,60)+pendant(pb,1,60)+pendant(pc,2,65);
 // Keep touch targets alive throughout a gesture; replacing them loses the touch end.
 [pa,pb,branch,pc].forEach((p,i)=>{const h=svg.querySelector(`[data-handle="${i}"]`);for(const c of [h,h.nextElementSibling]){c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);}});
}
function location(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-handle]');if(!h)return;finish();begin();drag=+h.dataset.handle;svg.setPointerCapture(e.pointerId);});
svg.addEventListener('pointermove',e=>{if(drag===null)return;const p=location(e),pivot=drag<2?geometry.child:geometry.top,t=drag<2?angles.lower:angles.upper,input=$(ids[drag]);const x=(p.x-pivot.x)*Math.cos(t)+(p.y-pivot.y)*Math.sin(t);state.pos[drag]=Math.max(+input.min,Math.min(+input.max,Math.round(x/5)*5));update();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{drag=null;finish();});
let prev=0;
function frame(now){const dt=Math.min((now-prev)/1000,.05);prev=now;let changed=dirty;for(const n of ['upper','lower']){const delta=targets[n].angle-angles[n];if(Math.abs(delta)>1e-6){angles[n]+=delta*(reduced.matches?1:1-Math.exp(-dt*7));changed=true;}}if(changed){draw();dirty=false;}requestAnimationFrame(frame);}
svg.innerHTML='<g class="scene"></g><g class="handles">'+[colors[0],colors[1],'#536e6b',colors[2]].map((c,i)=>hanger({x:0,y:0},i,c)).join('')+'</g>';
update();requestAnimationFrame(frame);
