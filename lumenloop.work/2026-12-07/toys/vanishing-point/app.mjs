import { markerPositions, instruction } from './core.mjs';

const stage = document.querySelector('.stage');
const cross = document.querySelector('.cross');
const dot = document.querySelector('.dot');
const gap = document.querySelector('#gap');
const gapOut = document.querySelector('#gap-out');
const eyeStep = document.querySelector('#eye-step');
const buttons = [...document.querySelectorAll('[data-eye]')];
let closedEye = 'right';

function render() {
  const p = markerPositions(stage.clientWidth, gap.value, closedEye);
  cross.style.left = `${p.cross}px`;
  dot.style.left = `${p.dot}px`;
  gapOut.value = p.gap >= 240 ? 'wide' : p.gap >= 140 ? 'middle' : 'near';
  eyeStep.textContent = instruction(closedEye);
}

gap.addEventListener('input', render);
buttons.forEach(button => button.addEventListener('click', () => {
  closedEye = button.dataset.eye;
  buttons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
  render();
}));
new ResizeObserver(render).observe(stage);
render();
