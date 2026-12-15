import { diffWords, countChanged } from './core.mjs';
const key='revision-weather-v1';
const draft=document.querySelector('#draft'), reading=document.querySelector('#reading'), status=document.querySelector('#status');
let previous=localStorage.getItem(key) ?? '';
function render(){
  reading.replaceChildren();
  if(!previous){ reading.textContent='Ring the bell once to make a baseline.'; status.textContent='No earlier revision yet.'; return; }
  const parts=diffWords(previous,draft.value);
  for(const part of parts){const span=document.createElement('span');span.textContent=part.text;span.className=part.kind;reading.append(span)}
  const changed=countChanged(parts); status.textContent=changed ? `${changed} changed passage${changed===1?'':'s'} in the weather.` : 'The revision matches the last bell.';
}
document.querySelector('#bell').addEventListener('click',()=>{previous=draft.value;localStorage.setItem(key,previous);render();status.textContent='Baseline saved. Change the draft to make weather.'});
document.querySelector('#clear').addEventListener('click',()=>{previous='';localStorage.removeItem(key);render();draft.focus()});
draft.addEventListener('input',render); render();
