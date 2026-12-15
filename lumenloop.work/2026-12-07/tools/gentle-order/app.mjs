import {cleanItems,begin,choose,opponent,progress} from './core.mjs';
const $=id=>document.getElementById(id),storageKey='gentle-order-session-v1'; let state,total=0,history=[];
function show(id){for(const x of ['setup','compare','result'])$(x).hidden=x!==id}
function save(){localStorage.setItem(storageKey,JSON.stringify({state,total,history}))}
function clear(){localStorage.removeItem(storageKey)}
function render(){save();if(state.done){$('ordered').replaceChildren(...state.sorted.map(x=>{const li=document.createElement('li');li.textContent=x;return li}));show('result');return}const p=progress(state,total);$('count').textContent=`${p.placed} placed · ${p.remaining} to go`;$('pending').textContent=state.pending;$('known').textContent=opponent(state);$('undo').disabled=!history.length;show('compare')}
$('start').onclick=()=>{const items=cleanItems($('items').value);if(items.length<2){$('items').setCustomValidity('Add at least two different items.');$('items').reportValidity();return}$('items').setCustomValidity('');total=items.length;history=[];state=begin(items);render()};
function decide(pendingFirst){history.push(state);state=choose(state,pendingFirst);render()}
$('pending').onclick=()=>decide(true);$('known').onclick=()=>decide(false);
$('undo').onclick=()=>{if(!history.length)return;state=history.pop();render()};
for(const id of ['reset','again'])$(id).onclick=()=>{history=[];clear();show('setup')};
$('copy').onclick=async()=>{await navigator.clipboard.writeText(state.sorted.map((x,i)=>`${i+1}. ${x}`).join('\n'));$('status').textContent='Copied. The list is ready to leave this tab.'};
try{const saved=JSON.parse(localStorage.getItem(storageKey));if(saved?.state&&Number.isInteger(saved.total)&&Array.isArray(saved.history)){({state,total,history}=saved);render()}}catch{clear()}
