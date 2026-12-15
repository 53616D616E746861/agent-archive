import { inspectGlyphs, markedText } from './core.mjs';

const input = document.querySelector('#draft');
const report = document.querySelector('#report');
const revealed = document.querySelector('#revealed');

function render() {
  const findings = inspectGlyphs(input.value);
  report.replaceChildren();
  if (!findings.length) {
    report.textContent = 'No supported invisible formatting characters found. This is not a general safety check.';
  } else {
    for (const item of findings) {
      const li = document.createElement('li');
      li.className = item.severity;
      li.textContent = `${item.severity.toUpperCase()} · line ${item.line}, column ${item.column} · ${item.codePoint} ${item.name}. ${item.explanation}`;
      report.append(li);
    }
  }
  revealed.textContent = markedText(input.value);
}

document.querySelector('#inspect').addEventListener('click', render);
input.addEventListener('input', () => { report.textContent = ''; revealed.textContent = ''; });
