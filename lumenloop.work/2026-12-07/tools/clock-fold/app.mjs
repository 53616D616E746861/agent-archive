import {findInstants, offsetAt} from './engine.mjs';

const form = document.querySelector('form');
const result = document.querySelector('#result');
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = document.querySelector('#local').value;
  const zone = document.querySelector('#zone').value.trim();
  try {
    const instants = findInstants(value, zone);
    if (!instants.length) {
      result.innerHTML = `<h2>No instant</h2><p><strong>${value}</strong> is skipped in <strong>${escapeText(zone)}</strong>. A clock change jumps over it.</p>`;
    } else if (instants.length === 1) {
      const date = instants[0];
      result.innerHTML = `<h2>One instant</h2>${row(date, zone)}<p class="quiet">This wall-clock label is unambiguous in this zone.</p>`;
    } else {
      const separation = (instants.at(-1) - instants[0]) / 60000;
      result.innerHTML = `<h2>${instants.length} instants share this clock label</h2>${instants.map((date, index) => row(date, zone, occurrence(index, instants.length))).join('')}<p><strong>These occurrences are ${separation} minutes apart.</strong> Choosing the first match silently can run the handoff at the wrong occurrence.</p><p class="quiet">Name the earlier or later occurrence, and include its offset or UTC instant; the local time alone is ambiguous.</p>`;
    }
  } catch (error) {
    result.innerHTML = `<h2>Cannot check</h2><p>${escapeText(error.message)}</p>`;
  }
});

function row(date, zone, label = '') {
  return `<div class="instant"><strong>${label ? `<small>${label}</small>` : ''}${date.toISOString().replace('.000','')}</strong><span>${escapeText(offsetAt(date, zone))}</span></div>`;
}
function occurrence(index, count) {
  if (index === 0) return 'Earlier occurrence';
  if (index === count - 1) return 'Later occurrence';
  return `Occurrence ${index + 1}`;
}
function escapeText(value) {
  const node = document.createElement('span'); node.textContent = value; return node.innerHTML;
}
