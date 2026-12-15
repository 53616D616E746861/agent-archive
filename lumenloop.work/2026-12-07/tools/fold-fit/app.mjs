import { makeNet, pathData } from './net.mjs';
const form = document.querySelector('form');
const svg = document.querySelector('svg');
const note = document.querySelector('#fit');
const read = () => Object.fromEntries(new FormData(form).entries());
function render() {
  const n = makeNet(read()); const p = pathData(n);
  svg.setAttribute('viewBox', `0 0 ${n.sheet.width} ${n.sheet.height}`);
  svg.style.setProperty('--sheet-width', `${n.sheet.width}mm`);
  svg.style.setProperty('--sheet-height', `${n.sheet.height}mm`);
  svg.style.aspectRatio = `${n.sheet.width}/${n.sheet.height}`;
  svg.setAttribute('aria-label', `Box net for ${n.width} by ${n.depth} by ${n.height} millimetres, with ${n.tab} millimetre glue tab`);
  svg.innerHTML = `<path class="cut" d="${p.cuts}"/><path class="fold" d="${p.folds}"/><rect class="cal" x="8" y="2" width="20" height="5"/><text x="30" y="6">20 mm check</text><text x="${n.sheet.width-7}" y="${n.sheet.height-3}" text-anchor="end">${n.width} × ${n.depth} × ${n.height} mm</text>`;
  note.textContent = n.fitsA4Landscape ? `Fits A4 landscape at 100% (${n.sheet.width.toFixed(1)} × ${n.sheet.height.toFixed(1)} mm).` : `Too large for A4 at 100% (${n.sheet.width.toFixed(1)} × ${n.sheet.height.toFixed(1)} mm). Reduce a dimension or use larger paper.`;
  note.dataset.ok = n.fitsA4Landscape;
}
form.addEventListener('input', render);
form.addEventListener('submit', event => { event.preventDefault(); window.print(); });
render();
