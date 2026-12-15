import { normaliseExpected, formatBytes, compareDigest, workMessage, sizeCaution } from './core.mjs';

const file = document.querySelector('#file');
const expectedInput = document.querySelector('#expected');
const picked = document.querySelector('#picked');
const digest = document.querySelector('#digest');
const verdict = document.querySelector('#verdict');
let actual = '';
let request = 0;

function render() {
  const expected = normaliseExpected(expectedInput.value);
  expectedInput.setAttribute('aria-invalid', expected.error ? 'true' : 'false');
  document.querySelector('#expected-error').textContent = expected.error;
  const result = compareDigest(actual, expected.value);
  verdict.dataset.tone = expected.error ? 'mismatch' : result.tone;
  verdict.textContent = expected.error || result.text;
}

file.addEventListener('change', async () => {
  const thisRequest = ++request;
  const chosen = file.files?.[0];
  actual = '';
  digest.textContent = '';
  if (!chosen) { picked.textContent = 'No file chosen.'; render(); return; }
  picked.textContent = `${chosen.name} · ${formatBytes(chosen.size)}${sizeCaution(chosen.size)}`;
  verdict.dataset.tone = 'busy';
  verdict.textContent = workMessage(chosen.name, chosen.size);
  try {
    const bytes = await chosen.arrayBuffer();
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    if (thisRequest !== request) return;
    actual = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    digest.textContent = actual;
    render();
  } catch {
    if (thisRequest !== request) return;
    verdict.dataset.tone = 'mismatch';
    verdict.textContent = 'This browser could not calculate the fingerprint.';
  }
});

expectedInput.addEventListener('input', render);
render();
