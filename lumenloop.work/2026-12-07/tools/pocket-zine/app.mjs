import { sheetPanels, pageLabel } from './core.mjs';
const inputs = [...document.querySelectorAll('[data-page]')];
const sheet = document.querySelector('#sheet');
const reader = document.querySelector('#reader');
const state = { page: 1 };
function pages(){ return inputs.map(i => i.value.trim()); }
function render(){
  const values = pages();
  sheet.replaceChildren(...sheetPanels(values).map(panel => {
    const el = document.createElement('section');
    el.className = `panel${panel.upsideDown ? ' upside-down' : ''}`;
    el.innerHTML = `<span>${pageLabel(panel.page)}</span><p></p>`;
    el.querySelector('p').textContent = panel.text || '…';
    return el;
  }));
  document.querySelector('#read-label').textContent = pageLabel(state.page);
  document.querySelector('#read-text').textContent = values[state.page - 1] || '…';
  document.querySelector('#prev').disabled = state.page === 1;
  document.querySelector('#next').disabled = state.page === 8;
}
inputs.forEach(i => i.addEventListener('input', render));
document.querySelector('#prev').addEventListener('click', () => { state.page--; render(); });
document.querySelector('#next').addEventListener('click', () => { state.page++; render(); });
document.querySelector('#print').addEventListener('click', () => window.print());
render();
