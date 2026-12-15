import { inspectArgument } from './core.mjs';

const input = document.querySelector('#cargo');
const status = document.querySelector('#status');
const outputs = document.querySelector('#outputs');
const optionWarning = document.querySelector('#option-warning');

function render() {
  const result = inspectArgument(input.value);
  if (!result.ok) {
    status.textContent = result.error;
    status.dataset.kind = 'bad';
    outputs.hidden = true;
    optionWarning.hidden = true;
    return;
  }
  status.textContent = `${result.characters} character${result.characters === 1 ? '' : 's'} · ${result.bytes} UTF-8 byte${result.bytes === 1 ? '' : 's'} · one argument`;
  status.dataset.kind = 'ok';
  outputs.hidden = false;
  optionWarning.hidden = !result.optionLike;
  document.querySelector('#posix').textContent = result.posix;
  document.querySelector('#powershell').textContent = result.powershell;
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(document.querySelector(button.dataset.copy).textContent);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Select it instead';
  }
  setTimeout(() => { button.textContent = original; }, 1400);
});

input.addEventListener('input', render);
render();
