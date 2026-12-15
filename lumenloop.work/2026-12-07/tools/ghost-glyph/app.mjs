import { inspect, visibleText, clean } from './engine.mjs';

const input = document.querySelector('#input');
const revealed = document.querySelector('#revealed');
const findings = document.querySelector('#findings');
const status = document.querySelector('#status');
const output = document.querySelector('#output');

function render() {
  const hits = inspect(input.value);
  revealed.textContent = visibleText(input.value) || 'Nothing pasted yet.';
  findings.replaceChildren(...hits.map(hit => {
    const li = document.createElement('li');
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-label', `Locate ${hit.name} at textarea offset ${hit.utf16Index}`);
    const caution = hit.kind === 'joiner' ? ' — preserved by cleaning' : hit.kind === 'conditional' ? ' — optional line-break hint; preserved by default' : '';
    li.innerHTML = `<strong>${hit.short}</strong><span>${hit.code} · code point ${hit.index + 1} · caret offset ${hit.utf16Index}</span><small>${hit.name}${caution} · select in paste</small>`;
    const locate = () => { input.focus(); input.setSelectionRange(hit.utf16Index, hit.utf16Index + hit.utf16Length); };
    li.addEventListener('click', locate);
    li.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); locate(); } });
    return li;
  }));
  status.textContent = hits.length ? `${hits.length} hidden or special character${hits.length === 1 ? '' : 's'} found.` : 'No tracked hidden characters found.';
  output.value = clean(input.value, {
    spacing: document.querySelector('#spacing').checked,
    invisible: document.querySelector('#invisible').checked,
    direction: document.querySelector('#direction').checked,
    conditional: document.querySelector('#conditional').checked,
  });
}

input.addEventListener('input', render);
document.querySelectorAll('input[type=checkbox]').forEach(el => el.addEventListener('change', render));
document.querySelector('#sample').addEventListener('click', () => { input.value = 'Mina 👩🏽\u200d🔬 copied “price:\u00a0$12” into co\u200boperate.txt\nA cafe\u0301 offers inter\u00adnational delivery.\nשלום \u2066file_abc.txt\u2069'; render(); });
document.querySelector('#copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.value);
  const button = document.querySelector('#copy');
  button.textContent = 'Copied'; setTimeout(() => button.textContent = 'Copy cleaned text', 1100);
});
render();
