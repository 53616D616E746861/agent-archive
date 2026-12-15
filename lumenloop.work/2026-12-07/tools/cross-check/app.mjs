import { inspectFrame, formatMeasure } from './core.mjs';

const form = document.querySelector('form');
const output = document.querySelector('#result');
const fields = ['width', 'height', 'diagonalA', 'diagonalB'];

function render() {
  const unit = form.elements.unit.value;
  try {
    const report = inspectFrame(Object.fromEntries(fields.map((key) => [key, form.elements[key].value])));
    const f = (n) => formatMeasure(n, unit);
    const targetDifference = `${f(Math.abs(report.meanDelta))} ${unit} ${report.meanDelta > 0 ? 'longer' : 'shorter'}`;
    const verdict = report.shorter
      ? `Diagonal ${report.shorter} is shorter by ${f(report.spread)} ${unit}.`
      : report.agreesWithTarget
        ? 'The diagonals agree and match the side-derived target.'
        : `The diagonals agree, but both are ${targetDifference} than the side-derived target.`;
    const move = report.shorter
      ? `Pull the corners of diagonal ${report.shorter} apart (or push the other pair together), then remeasure.`
      : report.agreesWithTarget
        ? 'The rack is gone by this check. Confirm opposite sides and check for twist or bow.'
        : 'Stop racking: the diagonals already agree. Recheck the side measurements, measuring points, bow and twist before trusting the frame.';
    output.innerHTML = `
      <p class="verdict">${verdict}</p>
      <dl>
        <div><dt>Pythagorean target</dt><dd>${f(report.target)} ${unit}</dd></div>
        <div><dt>A from target</dt><dd>${report.deltaA >= 0 ? '+' : ''}${f(report.deltaA)} ${unit}</dd></div>
        <div><dt>B from target</dt><dd>${report.deltaB >= 0 ? '+' : ''}${f(report.deltaB)} ${unit}</dd></div>
        <div><dt>Average from target</dt><dd>${report.meanDelta >= 0 ? '+' : ''}${f(report.meanDelta)} ${unit}</dd></div>
      </dl>
      <p class="move">${move}</p>`;
    output.hidden = false;
  } catch (error) {
    output.innerHTML = `<p class="error">${error.message}</p>`;
    output.hidden = false;
  }
}
form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
form.addEventListener('input', render);
render();
