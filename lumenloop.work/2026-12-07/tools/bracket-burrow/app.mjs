import { inspectBrackets } from './core.mjs';
const input = document.querySelector('#source');
const result = document.querySelector('#result');
function render() {
  const report = inspectBrackets(input.value);
  result.className = report.balanced ? 'good' : 'bad';
  if (report.balanced) { result.innerHTML = '<strong>Balanced.</strong> Every structural bracket found its mate.'; return; }
  result.innerHTML = `<strong>${report.issues.length} bracket issue${report.issues.length === 1 ? '' : 's'}.</strong><ol>${report.issues.map(i => `<li>Line ${i.line}, column ${i.column}: ${i.kind === 'unexpected' ? `found <code>${i.char}</code>${i.expected ? ` while waiting for <code>${i.expected}</code>` : ' without an opener'}` : `<code>${i.char}</code> never reaches <code>${i.expected}</code>`}</li>`).join('')}</ol>`;
}
input.addEventListener('input', render); render();
