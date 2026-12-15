import { weighDays, plural } from './core.mjs';

const form = document.querySelector('form');
const start = document.querySelector('#start');
const end = document.querySelector('#end');
const result = document.querySelector('#result');

function render() {
  const value = weighDays(start.value, end.value);
  if (value.error) {
    result.innerHTML = `<p class="error">${value.error}</p>`;
    return;
  }
  result.innerHTML = `<div><strong>${plural(value.elapsed, 'day')}</strong><span>elapsed<br>(end minus start)</span></div>
    <div><strong>${plural(value.inclusive, 'calendar day')}</strong><span>when both dates count</span></div>
    <div><strong>${plural(value.weekdays, 'weekday')}</strong><span>Monday–Friday, inclusive</span></div>
    <div><strong>${plural(value.weekends, 'weekend day')}</strong><span>Saturday/Sunday, inclusive</span></div>`;
}

form.addEventListener('submit', event => { event.preventDefault(); render(); });
form.addEventListener('input', () => { if (start.value && end.value) render(); });

const now = new Date();
const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
start.value = today.toISOString().slice(0, 10);
today.setUTCDate(today.getUTCDate() + 7);
end.value = today.toISOString().slice(0, 10);
render();
