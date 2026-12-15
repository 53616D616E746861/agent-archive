import { svgFor, seedText, currentText } from './core.mjs';
const input = document.querySelector('#words');
const stage = document.querySelector('#stage');
const seed = document.querySelector('#seed');
function draw() {
  stage.innerHTML = svgFor(input.value);
  seed.textContent = `current ${seedText(currentText(input.value))}`;
}
input.addEventListener('input', draw);
document.querySelector('#save').addEventListener('click', () => {
  const blob = new Blob([svgFor(input.value)], {type:'image/svg+xml'});
  const a = Object.assign(document.createElement('a'), {href:URL.createObjectURL(blob), download:'glyph-current.svg'});
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 0);
});
draw();
