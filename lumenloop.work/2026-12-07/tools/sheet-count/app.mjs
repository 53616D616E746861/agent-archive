import { calculateLayout, placements } from './layout.mjs';
const form = document.querySelector('#form'), result = document.querySelector('#result'), svg = document.querySelector('#diagram');
const PREVIEW_LIMIT = 1200;
function render() {
  const input = Object.fromEntries(new FormData(form));
  try {
    const layout = calculateLayout(input), parts = placements(input, layout, PREVIEW_LIMIT);
    const W = Number(input.sheetW), H = Number(input.sheetH);
    const previewNote = layout.count > PREVIEW_LIMIT ? ` Diagram previews the first ${PREVIEW_LIMIT.toLocaleString()} parts.` : '';
    result.textContent = `${layout.count.toLocaleString()} part${layout.count === 1 ? '' : 's'} in ${(layout.rowsA + layout.rowsB).toLocaleString()} row${layout.rowsA + layout.rowsB === 1 ? '' : 's'}.${previewNote}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('aria-label', `${layout.count.toLocaleString()}-part row layout on a ${W} by ${H} sheet${previewNote}`);
    svg.replaceChildren(...parts.map(p => {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      for (const [k, v] of Object.entries(p)) r.setAttribute(k === 'w' ? 'width' : k === 'h' ? 'height' : k, v);
      r.setAttribute('class', 'part');
      return r;
    }));
  } catch (error) { result.textContent = error.message; svg.replaceChildren(); }
}
form.addEventListener('submit', e => { e.preventDefault(); render(); }); form.addEventListener('input', render); render();
