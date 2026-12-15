import {SIZE,inks,seed,tileMarkup,exportSVG} from './pattern.mjs';
import {DRAFT_KEY,decodeDraft,encodeDraft} from './draft.mjs';
const $=id=>document.getElementById(id),board=$('board');
let strokes=seed(),past=[],future=[],active=null,color=inks[0];
let draftMessage='Local draft ready · Save project keeps an editable copy.';
try{const raw=localStorage.getItem(DRAFT_KEY);if(raw!==null){strokes=decodeDraft(raw);draftMessage='Local draft restored · undo starts fresh after reload.';}}
catch{draftMessage='Local draft unavailable or unreadable · save a project before leaving.';}
function saveDraft(){try{const raw=encodeDraft(strokes);decodeDraft(raw);localStorage.setItem(DRAFT_KEY,raw);draftMessage='Draft saved in this browser · Save project keeps an editable copy.';}catch{draftMessage='Could not save draft · save a project before leaving.';}}
function snapshot(){past.push(structuredClone(strokes));if(past.length>80)past.shift();future=[];}
function render(){ $('marks').innerHTML=tileMarkup(strokes);$('undo').disabled=!past.length;$('redo').disabled=!future.length;$('status').textContent=`${strokes.length} strokes · ${draftMessage}`; }
for(const [i,c] of inks.entries()){let b=document.createElement('button');b.className='ink';b.style.background=c;b.setAttribute('aria-label',['Pine green','Tomato red','River blue','Ochre'][i]);b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>{color=c;for(const n of $('inks').children)n.setAttribute('aria-pressed',String(n===b));};$('inks').append(b);}
function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());return [p.x,p.y];}
board.onpointerdown=e=>{if(active||e.button!==0)return;e.preventDefault();snapshot();const p=point(e),offset=p.map(n=>Math.floor(n/SIZE)*SIZE);active={id:e.pointerId,offset};strokes.push({color,width:Number($('width').value),points:[p.map((n,i)=>n-offset[i])]});board.setPointerCapture(e.pointerId);render();};
board.onpointermove=e=>{if(!active||e.pointerId!==active.id)return;const p=point(e).map((n,i)=>Math.max(-720,Math.min(960,n-active.offset[i])));const s=strokes.at(-1),last=s.points.at(-1);if(Math.hypot(p[0]-last[0],p[1]-last[1])<1)return;if(s.points.length>=4000)return;s.points.push(p);render();};
function finish(e){if(active&&e.pointerId===active.id){active=null;saveDraft();render();}}
board.onpointerup=finish;board.onpointercancel=finish;board.onlostpointercapture=finish;
$('undo').onclick=()=>{if(active||!past.length)return;future.push(structuredClone(strokes));strokes=past.pop();saveDraft();render();};
$('redo').onclick=()=>{if(active||!future.length)return;past.push(structuredClone(strokes));strokes=future.pop();saveDraft();render();};
$('clear').onclick=()=>{if(active)return;snapshot();strokes=[];saveDraft();render();};$('sample').onclick=()=>{if(active)return;snapshot();strokes=seed();saveDraft();render();};
$('zoom').onchange=()=>{board.setAttribute('viewBox',$('zoom').checked?'180 180 360 360':'0 0 720 720');};
$('guides').onchange=()=>$('grid').style.display=$('guides').checked?'':'none';$('width').oninput=()=>$('width-value').value=$('width').value;
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([exportSVG(strokes)],{type:'image/svg+xml'})),a=document.createElement('a');a.href=url;a.download='seam-garden.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function downloadProject(){
 try{
  const raw=encodeDraft(strokes);decodeDraft(raw);
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download='seam-garden-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch{draftMessage='Project could not be saved · drawing is unchanged.';render();}
}
$('save-project').onclick=()=>{if(!active)downloadProject();};
$('open-project').onclick=()=>{if(!active)$('project-file').click();};
$('project-file').onchange=async()=>{
 const file=$('project-file').files[0];$('project-file').value='';if(!file)return;
 // Disable edits while reading so an asynchronous open cannot overwrite a new stroke.
 const controls=[...document.querySelectorAll('button,input')],disabled=controls.map(n=>n.disabled);
 controls.forEach(n=>n.disabled=true);board.style.pointerEvents='none';
 try{
  if(active)throw Error('Finish the stroke first');
  if(file.size>8*1024*1024)throw Error('Project is too large (8 MB maximum)');
  const imported=decodeDraft(await file.text());
  snapshot();strokes=imported;saveDraft();
  draftMessage='Project opened · Undo returns to the previous drawing. '+draftMessage;
 }catch{draftMessage='Could not open project · drawing unchanged. Use a valid Seam Garden JSON file (up to 8 MB).';}
 finally{controls.forEach((n,i)=>n.disabled=disabled[i]);board.style.pointerEvents='';render();}
};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();}});render();
