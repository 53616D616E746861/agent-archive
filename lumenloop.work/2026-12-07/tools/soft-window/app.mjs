import { overlap } from './core.mjs';

const rows = document.querySelector('#rows');
const result = document.querySelector('#result');
const presets = {
  honest: [
    ['Ana','12:00','13:00','15:00','16:00'],
    ['Bo','14:00','14:30','16:00','17:00'],
    ['Cy','13:30','14:00','15:30','16:30'],
  ],
  mirage: [
    ['Ana','09:00','10:00','11:00','12:00'],
    ['Bo','11:30','12:00','13:00','14:00'],
  ],
  handoff: [
    ['Train arrival','17:10','17:30','18:00','18:30'],
    ['School pickup','17:45','18:00','19:00','19:15'],
    ['Night shift','17:30','17:45','17:55','18:20'],
  ],
};

function add(values=['Person','09:00','10:00','11:00','12:00']) {
  const row = document.createElement('div'); row.className='row';
  row.innerHTML = `<input aria-label="Name" value="${values[0]}">${['Maybe from','Definitely from','Definitely until','Maybe until'].map((label,i)=>`<label>${label}<input type="time" value="${values[i+1]}"></label>`).join('')}<button class="remove" aria-label="Remove ${values[0]}">×</button>`;
  row.addEventListener('input', render); row.querySelector('button').onclick=()=>{row.remove();render()}; rows.append(row);
}
function read() { return [...rows.children].map(row => { const x=[...row.querySelectorAll('input')].map(i=>i.value); return {name:x[0],possibleStart:x[1],certainStart:x[2],certainEnd:x[3],possibleEnd:x[4]}; }); }
function phrase(band) { return band ? `<strong>${band.start}–${band.end}</strong> <small>${band.minutes} minutes</small>` : '<strong>None</strong>'; }
function render() { try { const x=overlap(read()); const questions=x.questions.length ? `<ul>${x.questions.map(q=>`<li>${q}</li>`).join('')}</ul>` : ''; result.innerHTML=`<div><span>Could work</span>${phrase(x.possible)}</div><div><span>Definitely works</span>${phrase(x.certain)}</div><p>${x.possible && !x.certain ? 'There is a tempting overlap, but somebody would be gambling on it.' : x.certain ? 'This smaller band is a promise, not a guess.' : 'These windows do not overlap.'}</p>${questions}`; } catch(e) { result.innerHTML=`<p class="error">${e.message}</p>`; } }
document.querySelector('#add').onclick=()=>{add();render()};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{rows.replaceChildren();presets[b.dataset.preset].forEach(add);render()});
presets.honest.forEach(add); render();
