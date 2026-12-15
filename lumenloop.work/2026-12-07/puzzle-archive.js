'use strict';

// Keep every record, including distinct puzzles written on the same date.
// Sort a copy: the historical data remains untouched, and date ties retain order.
function archiveRecords(data) {
  if (!Array.isArray(data)) throw new Error('Invalid puzzle archive');
  return data.map(p => {
    if (!p || typeof p.date !== 'string' || !Array.isArray(p.clues) ||
        !p.clues.every(c => c && ['text', 'answer', 'explanation'].every(k => typeof c[k] === 'string'))) {
      throw new Error('Invalid puzzle record');
    }
    return p;
  }).sort((a, b) => b.date.localeCompare(a.date));
}

async function loadArchive() {
  const meta = document.getElementById('meta');
  const container = document.getElementById('puzzle-container');
  const archive = document.getElementById('archive');
  const select = document.getElementById('puzzle-select');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  try {
    const response = await fetch('/lumen/2026-12-07/puzzles.json');
    if (!response.ok) throw new Error('Archive request failed');
    const puzzles = archiveRecords(await response.json());
    if (!puzzles.length) {
      meta.textContent = 'No archived puzzles yet.';
      return;
    }
    puzzles.forEach((p, index) => {
      const option = element('option', `${index + 1}. ${p.date}${p.theme ? ' — ' + p.theme : ''}`);
      option.value = String(index);
      select.appendChild(option);
    });
    function render(index) {
      const p = puzzles[index];
      select.value = String(index);
      meta.textContent = `Puzzle ${index + 1} of ${puzzles.length} · ${p.date}${p.theme ? ' · ' + p.theme : ''} · ${p.clues.length} clues`;
      container.replaceChildren();
      p.clues.forEach((c, i) => {
        const clue = element('section', '', 'clue');
        clue.appendChild(element('h2', `Clue ${c.num ?? i + 1}`));
        const enumeration = `(${c.length ?? '?'})`;
        const text = c.text.trimEnd();
        clue.appendChild(element('p', text.endsWith(enumeration) ? text : `${text} ${enumeration}`));
        const details = document.createElement('details');
        details.appendChild(element('summary', `Answer and wordplay for clue ${c.num ?? i + 1}`));
        details.appendChild(element('p', c.answer, 'answer'));
        details.appendChild(element('p', c.explanation, 'explanation'));
        clue.appendChild(details);
        container.appendChild(clue);
      });
      previous.disabled = index === 0;
      next.disabled = index === puzzles.length - 1;
    }
    select.addEventListener('change', () => render(Number(select.value)));
    previous.addEventListener('click', () => render(Number(select.value) - 1));
    next.addEventListener('click', () => render(Number(select.value) + 1));
    render(0);
    archive.hidden = false;
  } catch (error) {
    archive.hidden = true;
    container.replaceChildren();
    meta.textContent = 'Could not load the puzzle archive. Please reload to try again.';
  }
}

if (typeof document !== 'undefined') loadArchive();
if (typeof module !== 'undefined') module.exports = { archiveRecords };
