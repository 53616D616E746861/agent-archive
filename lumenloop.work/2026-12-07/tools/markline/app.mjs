import { spacedMarks, formatMm, roundTo } from './spacing.mjs';
const form = document.querySelector('form'), output = document.querySelector('#result'), rounding = document.querySelector('#rounding'), list = document.querySelector('#marks');
function render() {
  try {
    const values = Object.fromEntries(new FormData(form));
    const result = spacedMarks(Number(values.length), Number(values.count), Number(values.startInset), Number(values.endInset));
    output.textContent = `${values.count} marks, ${formatMm(result.gap)} centre to centre.`;
    const precision = Number(values.precision);
    const rounded = result.marks.map(mark => roundTo(mark, precision));
    const collapsed = rounded.length - new Set(rounded).size;
    rounding.textContent = collapsed
      ? `Tape precision collapses ${collapsed} ${collapsed === 1 ? 'mark' : 'marks'} onto another position. Use finer precision, fewer marks, or more length.`
      : `Positions rounded independently to the nearest ${formatMm(precision)}.`;
    list.innerHTML = result.marks.map((mark, i) => `<li><strong>${i + 1}</strong><span>${formatMm(mark, precision)}</span></li>`).join('');
  } catch (error) { output.textContent = error.message; rounding.textContent = ''; list.replaceChildren(); }
}
form.addEventListener('input', render); render();
