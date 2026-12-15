import { WIDTH, HEIGHT, MAX_ROCKS, key, isLee, tick, seededState, scatterSeeds } from './core.mjs';
const canvas = document.querySelector('#garden'), ctx = canvas.getContext('2d');
const status = document.querySelector('#status'); let state = seededState(), timer = null;
function draw(){
  const w=canvas.width/WIDTH,h=canvas.height/HEIGHT; ctx.fillStyle='#111812';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle='#263128';ctx.lineWidth=1;
  for(let x=1;x<WIDTH;x++){ctx.beginPath();ctx.moveTo(x*w,0);ctx.lineTo(x*w,canvas.height);ctx.stroke()}
  for(let y=1;y<HEIGHT;y++){ctx.beginPath();ctx.moveTo(0,y*h);ctx.lineTo(canvas.width,y*h);ctx.stroke()}
  // Show the permission created by each obstacle. Rock lee is warm and finite;
  // inherited plant lee is green, so a later sowing can be read as a chain.
  ctx.fillStyle='rgba(221,120,96,.18)';
  for(const p of state.rocks){const[x,y]=p.split(',').map(Number);if(x+1<WIDTH)ctx.fillRect((x+1)*w+2,y*h+2,w-4,h-4)}
  // Paint only cells the rule will actually shelter. The earlier three-cell
  // stripe advertised both diagonals even though the fork alternates, making
  // deliberate placement impossible to read before a sowing.
  ctx.fillStyle='rgba(131,212,131,.20)';
  for(let y=0;y<HEIGHT;y++)for(let x=1;x<WIDTH;x++){
    const rockLee=state.rocks.has(key(x-1,y));
    if(!rockLee&&isLee(x,y,state.rocks,state.plants))ctx.fillRect(x*w+2,y*h+2,w-4,h-4);
  }
  for(const p of state.rocks){const[x,y]=p.split(',').map(Number);ctx.fillStyle='#dd7860';ctx.beginPath();ctx.roundRect(x*w+5,y*h+5,w-10,h-10,8);ctx.fill()}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${h*.62}px Georgia`;
  ctx.fillStyle='#83d483';for(const p of state.plants){const[x,y]=p.split(',').map(Number);ctx.fillText('✦',(x+.5)*w,(y+.52)*h)}
  const clusters=new Map();for(const s of state.seeds){const p=key(s.x,s.y);if(!clusters.has(p))clusters.set(p,[]);clusters.get(p).push(s)}
  ctx.fillStyle='#f6c85f';for(const seeds of clusters.values()){const s=seeds[0],n=seeds.length,r=4+s.age*2;for(let i=0;i<Math.min(n,5);i++){const a=i/n*Math.PI*2,d=n===1?0:5;ctx.beginPath();ctx.arc((s.x+.5)*w+Math.cos(a)*d,(s.y+.5)*h+Math.sin(a)*d,r,0,Math.PI*2);ctx.fill()}if(n>5){ctx.fillStyle='#111812';ctx.font=`bold ${h*.34}px system-ui`;ctx.fillText(n,(s.x+.5)*w,(s.y+.52)*h);ctx.fillStyle='#f6c85f'}}
  const resting=state.seeds.filter(s=>isLee(s.x,s.y,state.rocks,state.plants)).length;
  canvas.dataset.plantRows=String(new Set([...state.plants].map(p=>p.split(',')[1])).size);
  canvas.dataset.plants=[...state.plants].sort().join(' ');
  status.textContent=`gust ${state.beat} · ${state.sprouted} rooted · ${resting} resting in lee · ${state.seeds.length} aloft · ${state.rocks.size}/${MAX_ROCKS} stones`;
}
function gust(){state=tick(state);draw()}
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*WIDTH),y=Math.floor((e.clientY-r.top)/r.height*HEIGHT),p=key(x,y);if(state.plants.has(p))return;if(state.rocks.has(p))state.rocks.delete(p);else if(state.rocks.size<MAX_ROCKS)state.rocks.add(p);draw()});
document.querySelector('#scatter').onclick=()=>{state.seeds.push(...scatterSeeds());draw()};
document.querySelector('#step').onclick=gust;
document.querySelector('#run').onclick=e=>{if(timer){clearInterval(timer);timer=null;e.currentTarget.textContent='Let it blow'}else{timer=setInterval(gust,420);e.currentTarget.textContent='Hold the wind'}};
document.querySelector('#reset').onclick=()=>{if(timer){clearInterval(timer);timer=null;document.querySelector('#run').textContent='Let it blow'}state=seededState();draw()};draw();
