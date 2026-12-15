import { SIZE, DIRECTIONS, PLANTS, shadowCells, runDay } from './sim.mjs';
const $=id=>document.getElementById(id), posts=new Set();
let beat=-1, day=null, activePost=null;
const plantAt=i=>PLANTS.find(p=>p.cell===i);
function rayFrom(post,i){
  if(post===null||post===i)return '';
  const a={x:post%SIZE,y:Math.floor(post/SIZE)},b={x:i%SIZE,y:Math.floor(i/SIZE)};
  return a.y===b.y?(b.x>a.x?'E':'W'):a.x===b.x?(b.y>a.y?'S':'N'):'';
}
function render(){
  const shade=beat>=0&&beat<4?day.beats[beat].shaded:new Set();
  const forecast=beat<0?runDay([...posts],PLANTS):day;
  $('board').replaceChildren();
  for(let i=0;i<SIZE*SIZE;i++){
    const b=document.createElement('button'),p=plantAt(i);
    const ray=beat<0?rayFrom(activePost,i):'';
    b.className='cell'+(shade.has(i)?' shade':'')+(posts.has(i)?' post':'')+(p?' plant':'')+(ray?' ray ray-'+ray.toLowerCase():'')+(activePost===i?' active-post':'');
    if(ray)b.dataset.ray=ray;
    b.textContent=posts.has(i)?'▰':p?(p.kind==='fern'?'☘':'✹'):'';
    b.setAttribute('aria-label',`row ${Math.floor(i/SIZE)+1}, column ${i%SIZE+1}${p?', '+(p.kind==='fern'?'fern':'sunbloom'):''}${posts.has(i)?', shade post':''}${shade.has(i)?', shaded':''}`);
    b.disabled=beat>=0||!!p;
    b.onpointerenter=()=>{if(beat<0&&posts.has(i)&&activePost!==i){activePost=i;render()}};
    b.onfocus=()=>{if(beat<0&&posts.has(i)&&activePost!==i){activePost=i;render()}};
    b.onclick=()=>{if(posts.has(i)){posts.delete(i);if(activePost===i)activePost=null}else if(posts.size<4){posts.add(i);activePost=i}render()};
    $('board').append(b);
  }
  $('turn').disabled=posts.size!==4;
  $('turn').textContent=beat<0?'Begin the day':beat<3?'Turn the sun':'Read the orchard';
  $('clear').disabled=beat>=0&&beat<4;
  if(beat<0)$('status').textContent=`${posts.size} / 4 posts planted. Click a post to lift it.`;
  else if(beat<4)$('status').textContent=`${DIRECTIONS[beat].name}: shadow stretches ${['east','south','west','north'][beat]}.`;
  else $('status').textContent=day.won?'Every plant lives. The orchard found a truce.':'Somebody got the wrong day. Lift the posts and try a different compromise.';
  $('meters').replaceChildren();
  PLANTS.forEach((p,n)=>{
    const result=forecast.results[n],el=document.createElement('p');
    el.className='meter'+(beat===4?(result.alive?' alive':' dead'):'');
    if(beat===4) el.textContent=`${p.kind==='fern'?'☘ Fern':'✹ Sunbloom'} ${n+1}: ${result.shaded} shade · ${result.sun} sun — ${result.alive?'lives':'wilts'}`;
    else if(beat<0){
      const sequence=forecast.beats.map((b,i)=>`${['E','S','W','N'][i]}${b.shaded.has(p.cell)?'●':'○'}`).join(' ');
      const good=p.kind==='fern'?result.shaded:result.sun, need=p.need, unit=p.kind==='fern'?'shade':'sun';
      el.innerHTML=`<strong>${p.kind==='fern'?'☘ Fern':'✹ Sunbloom'} ${n+1}</strong><br><span class="forecast">${sequence}</span> · ${good} ${unit} forecast · needs ${need}`;
    } else el.textContent=`${p.kind==='fern'?'☘ Fern':'✹ Sunbloom'} ${n+1}: ${p.kind==='fern'?'needs 2 shade':'needs 3 sun'}`;
    $('meters').append(el)
  });
}
$('turn').onclick=()=>{if(beat<0){day=runDay([...posts],PLANTS);beat=0}else beat++;render()};
$('clear').onclick=()=>{posts.clear();beat=-1;day=null;activePost=null;render()};
render();
