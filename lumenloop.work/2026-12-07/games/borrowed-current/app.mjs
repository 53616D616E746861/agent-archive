import { initialState, levels, step, won } from './core.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const status = document.querySelector('.status');
let levelIndex = 0;
let level = levels[levelIndex];
let state = initialState(level);
let history = [];
let lastPermission = '';
const size = canvas.width / level.width;
const colors = ['#ff8b77', '#ffd36a'];

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#1d4a58'; ctx.lineWidth = 2;
  for (let i=1;i<level.width;i++){ctx.beginPath();ctx.moveTo(i*size,0);ctx.lineTo(i*size,canvas.height);ctx.stroke()}
  for (let i=1;i<level.height;i++){ctx.beginPath();ctx.moveTo(0,i*size);ctx.lineTo(canvas.width,i*size);ctx.stroke()}
  level.docks.forEach(([x,y],i)=>{ctx.strokeStyle=colors[i];ctx.lineWidth=8;ctx.strokeRect(x*size+14,y*size+14,size-28,size-28)});
  level.rocks.forEach(([x,y])=>{ctx.fillStyle='#789095';ctx.beginPath();ctx.arc((x+.5)*size,(y+.5)*size,32,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a9bab8';ctx.beginPath();ctx.arc((x+.42)*size,(y+.4)*size,11,0,Math.PI*2);ctx.fill()});
  state.boats.forEach(([x,y],i)=>{const cx=(x+.5)*size,cy=(y+.5)*size;ctx.fillStyle=colors[i];ctx.beginPath();ctx.ellipse(cx,cy,34,20,-.18,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#071c25';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx-23,cy+5);ctx.quadraticCurveTo(cx,cy+20,cx+25,cy-5);ctx.stroke()});
  status.textContent = won(state, level) ? `Both home in ${state.turns} currents. The river has signed your paperwork.` : `${level.name} · ${state.turns} current${state.turns===1?'':'s'} · coral → coral dock · gold → gold dock${lastPermission ? ` · ${lastPermission}` : ''}`;
}
function reset(){state=initialState(level);history=[];lastPermission='';draw()}
function push(direction){if(won(state,level))return;const next=step(state,direction,level);if(next!==state){const moved=next.boats.map((boat,i)=>boat[0]!==state.boats[i][0]||boat[1]!==state.boats[i][1]);lastPermission=moved[0]&&!moved[1]?'gold held; coral borrowed it':moved[1]&&!moved[0]?'coral held; gold borrowed it':'';history.push(state);state=next;draw()}}
document.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',()=>push(b.dataset.d)));
document.querySelectorAll('[data-level]').forEach(button=>button.addEventListener('click',()=>{levelIndex=Number(button.dataset.level);level=levels[levelIndex];document.querySelectorAll('[data-level]').forEach((b,i)=>{b.classList.toggle('active',i===levelIndex);b.setAttribute('aria-pressed',i===levelIndex)});reset()}));
addEventListener('keydown',event=>{const map={ArrowUp:'N',ArrowRight:'E',ArrowDown:'S',ArrowLeft:'W'};if(map[event.key]){event.preventDefault();push(map[event.key])}if(event.key.toLowerCase()==='r')reset();if((event.ctrlKey||event.metaKey)&&event.key==='z'&&history.length){state=history.pop();draw()}});
draw();
