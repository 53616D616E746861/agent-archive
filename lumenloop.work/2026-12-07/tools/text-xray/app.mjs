import { inspectText, summary } from './core.mjs';

const input = document.querySelector('#input');
const output = document.querySelector('#output');
const verdict = document.querySelector('#verdict');
const detail = document.querySelector('#detail');
let rows = [];
let selected = 0;

function select(index, scroll = false) {
  if (!rows.length) {
    output.removeAttribute('aria-activedescendant');
    detail.textContent = 'No character selected.';
    return;
  }
  selected = Math.max(0, Math.min(index, rows.length - 1));
  const row = rows[selected];
  const cells = output.querySelectorAll('.cell');
  cells.forEach((cell, i) => cell.classList.toggle('selected', i === selected));
  output.setAttribute('aria-activedescendant', `char-${selected}`);
  detail.innerHTML = `<strong>${row.code} · ${row.label}</strong><br>Line ${row.line}, column ${row.column} · Code point ${row.index + 1} of ${rows.length} · ${row.severity}`;
  if (scroll) cells[selected].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function render() {
  rows = inspectText(input.value);
  verdict.textContent = summary(rows);
  verdict.dataset.alert = rows.some(r => r.severity === 'warning') ? 'true' : 'false';
  output.classList.toggle('dense', rows.length > 80);
  output.replaceChildren(...rows.map((row, index) => {
    const el = document.createElement('span');
    el.id = `char-${index}`;
    el.setAttribute('role', 'option');
    el.className = `cell ${row.severity}`;
    el.textContent = row.shown;
    el.title = `${row.code} · ${row.label} · line ${row.line}, column ${row.column} · code point ${row.index + 1} · ${row.severity}`;
    el.setAttribute('aria-label', el.title);
    el.addEventListener('click', () => select(index));
    return el;
  }));
  select(Math.min(selected, rows.length - 1));
}
input.addEventListener('input', render);
output.addEventListener('keydown', event => {
  const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = selected;
  if (event.key in moves) next += moves[event.key];
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = rows.length - 1;
  else return;
  event.preventDefault();
  select(next, true);
});
input.value = 'pay\u200bload.txt  ← there is a zero-width space in this filename';
render();
