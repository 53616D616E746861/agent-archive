import { inspectLines } from './core.mjs';

const input = document.querySelector('#epochs');
const output = document.querySelector('#results');

function render() {
  const rows = inspectLines(input.value);
  output.replaceChildren();
  if (!rows.length) {
    output.innerHTML = '<p class="empty">Paste one timestamp per line. Nothing leaves this page.</p>';
    return;
  }
  for (const row of rows) {
    const article = document.createElement('article');
    const heading = document.createElement('h2');
    heading.textContent = row.raw;
    article.append(heading);
    if (row.tokens) {
      article.append(Object.assign(document.createElement('p'), { className: 'error', textContent: row.error }));
      const choices = Object.assign(document.createElement('div'), { className: 'choices' });
      for (const token of row.tokens) {
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = token;
        button.addEventListener('click', () => renderInspection(article, inspectLines(token)[0]));
        choices.append(button);
      }
      article.append(choices);
    } else if (row.error) {
      article.append(Object.assign(document.createElement('p'), { className: 'error', textContent: row.error }));
    } else {
      renderInspection(article, row, false);
    }
    output.append(article);
  }
}

function renderInspection(article, row, replace = true) {
  if (replace) article.replaceChildren(Object.assign(document.createElement('h2'), { textContent: row.raw }));
  article.append(Object.assign(document.createElement('p'), { className: 'verdict', textContent: row.verdict }));
  const list = document.createElement('dl');
  for (const candidate of row.candidates) {
    const dt = document.createElement('dt'); dt.textContent = candidate.unit;
    const dd = document.createElement('dd');
    const value = document.createElement('span'); value.textContent = candidate.iso ?? 'No exact date';
    const reason = document.createElement('small'); reason.textContent = candidate.note;
    dd.append(value, reason);
    if (candidate.plausible) dd.className = 'plausible';
    list.append(dt, dd);
  }
  article.append(list);
}

input.addEventListener('input', render);
render();
