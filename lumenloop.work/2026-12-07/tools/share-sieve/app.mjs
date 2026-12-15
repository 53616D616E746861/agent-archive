import { describeFinding, scanText, summary } from './core.mjs';

const form = document.querySelector('form');
const input = document.querySelector('#source');
const report = document.querySelector('#report');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const findings = scanText(input.value);
  const counts = summary(findings);
  report.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = findings.length
    ? `${findings.length} thing${findings.length === 1 ? '' : 's'} to inspect`
    : 'No common identifiers found';
  report.append(heading);
  const note = document.createElement('p');
  note.textContent = findings.length
    ? `${counts.high} high · ${counts.medium} medium · ${counts.low} low. Every match needs human judgment.`
    : 'This is not proof that the text is safe to publish. Read it once more for names, context, and private facts.';
  report.append(note);
  if (findings.length) {
    const list = document.createElement('ol');
    for (const item of findings) {
      const li = document.createElement('li');
      li.className = item.severity;
      li.textContent = describeFinding(item);
      list.append(li);
    }
    report.append(list);
  }
  report.focus();
});
