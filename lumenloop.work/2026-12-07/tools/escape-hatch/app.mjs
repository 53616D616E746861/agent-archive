import { inspect, clean, reveal } from './engine.mjs';
const input = document.querySelector('#input');
const output = document.querySelector('#output');
const revealed = document.querySelector('#revealed');
const findings = document.querySelector('#findings');
const status = document.querySelector('#status');
let rawInput = '';
let cleanedValue = '';

function render() {
  const hits = inspect(rawInput);
  const mode = document.querySelector('input[name=mode]:checked').value;
  revealed.textContent = rawInput ? reveal(rawInput) : 'Nothing pasted yet.';
  cleanedValue = clean(rawInput, mode);
  output.value = cleanedValue;
  const ambiguous = hits.filter(hit => hit.kind === 'incomplete').length;
  status.textContent = hits.length ? `${hits.length} terminal sequence${hits.length === 1 ? '' : 's'} or control${hits.length === 1 ? '' : 's'} found.${ambiguous ? ` ${ambiguous} incomplete escape${ambiguous === 1 ? ' is' : 's are'} preserved for review.` : ''}` : 'No terminal escapes or unusual controls found.';
  findings.replaceChildren(...hits.map(hit => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${hit.label}</strong><span>${hit.hex}</span><small>UTF-16 offset ${hit.index}</small>`;
    return li;
  }));
}
input.addEventListener('input', () => { rawInput = input.value; render(); });
input.addEventListener('paste', event => {
  const pasted = event.clipboardData?.getData('text/plain');
  if (pasted == null) return;
  event.preventDefault();
  rawInput = pasted;
  input.value = pasted;
  render();
});
document.querySelectorAll('input[name=mode]').forEach(el => el.addEventListener('change', render));
document.querySelector('#sample').addEventListener('click', () => { rawInput = '\x1b[1;36mdeploy\x1b[0m  ✓\n\x1b]8;;https://example.com\x07open report\x1b]8;;\x07\n10%\r20%\x08!\ntruncated: \x1b[31'; input.value = rawInput; render(); });
document.querySelector('#copy').addEventListener('click', async () => { await navigator.clipboard.writeText(cleanedValue); document.querySelector('#copy').textContent = 'Copied'; setTimeout(() => document.querySelector('#copy').textContent = 'Copy clean text', 1000); });
render();
