import { lineEnds, lineGroups, previewWidths, words } from './core.mjs';

const text = document.querySelector('#text');
const centre = document.querySelector('#centre');
const out = document.querySelector('#centre-out');
const maps = document.querySelector('#maps');
const summary = document.querySelector('#summary');

function render() {
  const tokens = words(text.value);
  const widths = previewWidths(centre.value);
  out.value = `${widths[1]} px`;
  maps.replaceChildren(...widths.map(width => {
    const card = document.createElement('article'); card.className = 'sample';
    const title = document.createElement('h2'); title.textContent = `${width} px column`;
    const passage = document.createElement('p'); passage.className = 'passage'; passage.style.width = `${width}px`;
    passage.append(...tokens.flatMap((token, i) => {
      const span = document.createElement('span'); span.textContent = token; span.dataset.word = i;
      return i ? [document.createTextNode(' '), span] : [span];
    }));
    const meta = document.createElement('p'); meta.className = 'meta';
    card.append(title, passage, meta); return card;
  }));
  requestAnimationFrame(() => {
    const counts = [];
    maps.querySelectorAll('.sample').forEach(card => {
      const spans = [...card.querySelectorAll('[data-word]')];
      const rects = spans.map(span => span.getBoundingClientRect());
      const ends = lineEnds(rects);
      const lines = lineGroups(rects);
      ends.slice(0, -1).forEach(i => spans[i].classList.add('end'));
      const singleton = lines.length > 1 && lines.at(-1).length === 1 ? lines.at(-1)[0] : -1;
      if (singleton >= 0) spans[singleton].classList.add('widow');
      const warning = singleton >= 0 ? ` · one-word final line: ${spans[singleton].textContent}` : '';
      card.querySelector('.meta').textContent = `${ends.length || 0} line${ends.length === 1 ? '' : 's'} · ends ${ends.slice(0,-1).map(i => spans[i].textContent).join(' / ') || '—'}${warning}`;
      counts.push(ends.length);
    });
    summary.textContent = tokens.length ? `This passage occupies ${counts.join(', ')} lines across the three widths.` : 'Type a passage to map its breaks.';
  });
}
text.addEventListener('input', render); centre.addEventListener('input', render); render();
