import { analyse } from './engine.mjs';

const presets = {
  echo: [
    { id: 'Catalogue A', echoes: '' },
    { id: 'Article B', echoes: 'Catalogue A' },
    { id: 'Assistant C', echoes: 'Article B' }
  ],
  independent: [
    { id: 'Logbook', echoes: '' },
    { id: 'Site visit', echoes: '' },
    { id: 'Instrument reading', echoes: '' }
  ],
  braided: [
    { id: 'Ledger', echoes: [] },
    { id: 'Site visit', echoes: [] },
    { id: 'Briefing', echoes: ['Ledger', 'Site visit'] },
    { id: 'Article', echoes: ['Briefing'] }
  ],
  ghosts: [
    { id: 'Catalogue 2019', echoes: [] },
    { id: 'Catalogue 2021', echoes: [] },
    { id: 'Report north', echoes: ['Catalogue 2019'] },
    { id: 'Report west', echoes: ['Catalogue 2019'] },
    { id: 'Report south', echoes: ['Catalogue 2021'] },
    { id: 'Round-up', echoes: ['Report north', 'Report south'] }
  ]
};
const rows = document.querySelector('#rows');
const result = document.querySelector('#result');

function render(data) {
  rows.replaceChildren(...data.map((r, i) => {
    const line = document.createElement('div'); line.className = 'row';
    line.innerHTML = `<label>Report <input data-id value="${r.id}"></label><label>Depends on <input data-echo value="${(Array.isArray(r.echoes) ? r.echoes : r.echoes ? [r.echoes] : []).join(', ')}" placeholder="root, or report names"></label><button aria-label="Remove report ${i + 1}" data-remove>×</button>`;
    return line;
  }));
  update();
}
function read() { return [...rows.children].map(row => ({ id: row.querySelector('[data-id]').value.trim(), echoes: row.querySelector('[data-echo]').value.split(',').map(s => s.trim()).filter(Boolean) })); }
function update() {
  try {
    const data = read().filter(r => r.id);
    const a = analyse(data);
    result.innerHTML = `<strong>${a.reportCount} reports, ${a.rootCount} independent root${a.rootCount === 1 ? '' : 's'}.</strong><div class="families">${a.roots.map(f => `<span>${f.root}: ${f.members.join(' → ')}</span>`).join('')}</div><p>Independent origin is not the same as truth—or freshness. This counts ancestry, not authority.</p>`;
  } catch (e) { result.innerHTML = `<strong>Dependency problem.</strong><p>${e.message}</p>`; }
}
document.addEventListener('input', update);
document.addEventListener('change', update);
document.addEventListener('click', e => {
  if (e.target.matches('[data-preset]')) render(structuredClone(presets[e.target.dataset.preset]));
  if (e.target.matches('#add')) render([...read(), { id: `Report ${rows.children.length + 1}`, echoes: '' }]);
  if (e.target.matches('[data-remove]')) { e.target.closest('.row').remove(); update(); }
});
render(structuredClone(presets.echo));
