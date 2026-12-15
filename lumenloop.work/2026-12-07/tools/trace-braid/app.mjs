import { braid } from './engine.mjs';
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function list(items, side) {
  if (!items.length) return '<p class="empty">none</p>';
  return `<ol>${items.map(f => {
    const other = side && f.otherFile !== f.file ? ` ↔ ${esc(f.otherFile)}:${f.otherLine}`
      : side && f.otherLine !== f.line ? ` ↔ ${f.otherLine}` : '';
    return `<li><b>${esc(f.call)}</b><span>${esc(f.file)}:${f.line}${other}</span></li>`;
  }).join('')}</ol>`;
}
function render() {
  const x = braid($('left').value, $('right').value);
  $('result').innerHTML = `<section><h2>Only A</h2>${list(x.leftOnly)}</section><section><h2>Shared tail</h2>${list(x.shared, true)}</section><section><h2>Only B</h2>${list(x.rightOnly)}</section>`;
  $('status').textContent = `${x.shared.length} shared frame${x.shared.length===1?'':'s'} · ${x.leftOnly.length + x.rightOnly.length} divergent · ${x.ignored} non-frame line${x.ignored===1?'':'s'} ignored`;
}
for (const id of ['left','right']) $(id).addEventListener('input', render);
render();
