import { cleanLines, receipt } from './core.mjs';

const input = document.querySelector('#input');
const output = document.querySelector('#output');
const audit = document.querySelector('#audit');
const summary = document.querySelector('#summary');
const exact = document.querySelector('#exact');

function render() {
  const result = cleanLines(input.value, { caseSensitive: exact.checked });
  output.value = result.cleaned;
  audit.textContent = receipt(result);
  summary.textContent = `${result.kept.length} kept · ${result.duplicates.length} duplicate${result.duplicates.length === 1 ? '' : 's'} found`;
}

input.addEventListener('input', render);
exact.addEventListener('change', render);
document.querySelector('#copy').addEventListener('click', async (event) => {
  await navigator.clipboard.writeText(output.value);
  event.currentTarget.textContent = 'Copied';
  setTimeout(() => (event.currentTarget.textContent = 'Copy clean list'), 1200);
});
render();
