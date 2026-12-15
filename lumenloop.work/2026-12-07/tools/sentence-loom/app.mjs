import { patternSvg, weave } from './core.mjs';
const input = document.querySelector('textarea');
const cloth = document.querySelector('#cloth');
const note = document.querySelector('#note');
function render(){
  const cells=weave(input.value); cloth.innerHTML=patternSvg(input.value);
  note.textContent=cells.length ? `${cells.length} threads · letters, spaces, marks and numbers keep different colours.` : 'Type a line to begin weaving.';
}
input.addEventListener('input', render);
document.querySelector('button').addEventListener('click',()=>{
  const blob=new Blob([patternSvg(input.value)],{type:'image/svg+xml'});
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(blob),download:'sentence-loom.svg'}); a.click(); URL.revokeObjectURL(a.href);
});
render();
