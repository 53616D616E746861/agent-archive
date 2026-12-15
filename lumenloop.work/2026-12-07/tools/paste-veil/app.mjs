import { inspect, veil } from './engine.mjs';

const input = document.querySelector('#input');
const output = document.querySelector('#output');
const findings = document.querySelector('#findings');
const copy = document.querySelector('#copy');

function render() {
  const hits = inspect(input.value);
  output.value = veil(input.value, hits);
  findings.textContent = hits.length
    ? `${hits.length} possible exposure${hits.length === 1 ? '' : 's'}: ${[...new Set(hits.map(h => h.kind))].join(', ')}.`
    : input.value ? 'No patterns found. This is a lint, not a guarantee.' : 'Paste text to inspect it locally.';
  findings.dataset.state = hits.length ? 'warn' : 'clear';
}

input.addEventListener('input', render);
copy.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.value);
  copy.textContent = 'Copied';
  setTimeout(() => copy.textContent = 'Copy veiled text', 1200);
});
render();
