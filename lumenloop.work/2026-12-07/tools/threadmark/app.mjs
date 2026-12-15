import { ageWords, cleanCard, parseStored } from './logic.mjs';

const KEY = 'threadmark-active-v1';
const $ = id => document.getElementById(id);
let card = parseStored(localStorage.getItem(KEY));

function render() {
  $('make').hidden = !!card;
  $('return').hidden = !card;
  if (!card) return;
  $('landmark-card').textContent = card.landmark;
  $('next-card').textContent = card.next;
  $('trap-card').textContent = card.trap || 'No wrong turn recorded.';
  $('age').textContent = `Left ${ageWords(card.savedAt)}.`;
  $('decision').hidden = false;
  $('move').hidden = true;
  $('stale').hidden = true;
}

$('card-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const candidate = cleanCard({landmark:$('landmark').value, next:$('next').value, trap:$('trap').value});
    localStorage.setItem(KEY, JSON.stringify(candidate));
    card = candidate;
    $('error').textContent = '';
    render();
  } catch (error) { $('error').textContent = error.message; }
});

$('still-true').addEventListener('click', () => {
  $('decision').hidden = true;
  $('move').hidden = false;
  $('next-card').focus();
});

$('changed').addEventListener('click', () => {
  $('decision').hidden = true;
  $('stale').hidden = false;
});

function rewrite() {
  $('landmark').value = card?.landmark || '';
  $('next').value = card?.next || '';
  $('trap').value = card?.trap || '';
  card = null;
  localStorage.removeItem(KEY);
  render();
  $('landmark').focus();
}
$('rewrite').addEventListener('click', rewrite);
$('rewrite-stale').addEventListener('click', rewrite);
$('done').addEventListener('click', () => { card = null; localStorage.removeItem(KEY); $('card-form').reset(); render(); $('landmark').focus(); });

render();
