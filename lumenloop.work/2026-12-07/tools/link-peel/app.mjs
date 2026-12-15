import { inspectText } from './engine.mjs';

const source = document.querySelector('#source');
const results = document.querySelector('#results');
const count = document.querySelector('#count');

async function copy(value, button) {
  await navigator.clipboard.writeText(value);
  const old = button.textContent;
  button.textContent = 'Copied';
  setTimeout(() => { button.textContent = old; }, 900);
}

function render() {
  const links = inspectText(source.value);
  count.textContent = links.length ? `${links.length} link${links.length === 1 ? '' : 's'} found` : 'No links yet';
  results.replaceChildren(...links.map((link) => {
    const card = document.createElement('article');
    card.className = 'card';
    const label = document.createElement('p');
    label.className = 'label';
    label.textContent = link.peeled
      ? `Suggested peel: ${JSON.stringify(link.peeled)}`
      : link.ambiguous
        ? `Ambiguous ending: ${JSON.stringify(link.ambiguous)} kept`
        : 'No peel suggested';
    const output = document.createElement('a');
    output.href = link.url;
    output.textContent = link.url;
    output.target = '_blank';
    output.rel = 'noreferrer';
    const why = document.createElement('p');
    why.textContent = link.peeled
      ? `${link.reasons.join(', ')}. Original remains untouched below.`
      : link.ambiguous
        ? 'Punctuation is legal in paths, queries and fragments. It may belong to the prose, but Link Peel leaves it intact.'
      : 'The ending looks balanced, so it is preserved.';
    const original = document.createElement('code');
    original.textContent = link.raw;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = link.peeled ? 'Copy suggested link' : 'Copy unchanged link';
    button.addEventListener('click', () => copy(link.url, button));
    card.append(label, output, why, original, button);
    return card;
  }));
}

source.addEventListener('input', render);
document.querySelector('#sample').addEventListener('click', () => {
  source.value = 'A safe surplus closer: (https://example.org/reference_(guide)) and ambiguous punctuation: https://example.org/releases/v2.0!';
  render();
});
render();
