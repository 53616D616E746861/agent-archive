import { parseSteps, validateSteps, shuffledIndices, scoreAttempt } from './sieve.mjs';
const $=s=>document.querySelector(s), setup=$('#setup'), practice=$('#practice'), loose=$('#loose'), answer=$('#answer'), result=$('#result'), setupResult=$('#setup-result');
let steps=[], order=[], attempt=[], checkedPrefix=null;
function clearCheck(){checkedPrefix=null;result.textContent='';result.className='';$('#rewind').hidden=true}
function card(i, destination){const b=document.createElement('button');b.type='button';b.className='card';b.textContent=steps[i];b.dataset.index=i;b.addEventListener('click',()=>{if(destination==='answer')attempt.push(i);else attempt.splice(attempt.indexOf(i),1);clearCheck();render();});return b}
function render(){loose.replaceChildren(...order.filter(i=>!attempt.includes(i)).map(i=>card(i,'answer')));answer.replaceChildren(...attempt.map(i=>card(i,'loose')));$('#undo').disabled=!attempt.length;$('#check').disabled=attempt.length!==steps.length}
function start(){const candidate=parseSteps($('#steps').value), problem=validateSteps(candidate);if(problem){setupResult.textContent=problem;return}setupResult.textContent='';steps=candidate;order=shuffledIndices(steps.length);attempt=[];practice.hidden=false;clearCheck();render();practice.scrollIntoView({behavior:'smooth',block:'start'})}
setup.addEventListener('submit',e=>{e.preventDefault();start()});
$('#restart').addEventListener('click',start);$('#undo').addEventListener('click',()=>{attempt.pop();clearCheck();render()});
$('#check').addEventListener('click',()=>{const s=scoreAttempt(attempt,steps.length);checkedPrefix=s.prefix;result.className=s.complete?'good':'bad';result.textContent=s.complete?`All ${steps.length} steps are in order. Your hands may now get floury.`:`Keep the first ${s.prefix} ${s.prefix===1?'step':'steps'}. The next choice is where the sequence slips.`;$('#rewind').hidden=s.complete||s.prefix===steps.length});
$('#rewind').addEventListener('click',()=>{attempt=attempt.slice(0,checkedPrefix??0);clearCheck();render();const next=loose.querySelector('.card');if(next)next.focus()});
$('#example').addEventListener('click',()=>{$('#steps').value='Shut off the water\nOpen the lowest tap\nCatch the remaining water\nReplace the washer\nClose the tap\nRestore the water slowly'});
