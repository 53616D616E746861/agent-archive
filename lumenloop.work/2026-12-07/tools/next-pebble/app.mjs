import { currentName, makeCircle, nextName, takeTurn, toggleAway, undoTurn } from './engine.mjs';

const names = document.querySelector('#names');
const setup = document.querySelector('#setup');
const circle = document.querySelector('#circle');
const next = document.querySelector('#next');
const undo = document.querySelector('#undo');
const call = document.querySelector('#call');
const preview = document.querySelector('#preview');
const error = document.querySelector('#error');
const setupStatus = document.querySelector('#setup-status');
const setCircle = document.querySelector('#set-circle');
let state;

function render() {
  circle.replaceChildren();
  for (const person of state.people) {
    const button = document.createElement('button');
    button.className = 'person';
    button.dataset.id = person.id;
    button.setAttribute('aria-pressed', String(person.away));
    button.innerHTML = `<span class="stone" aria-hidden="true"></span><strong></strong><small>${person.away ? 'away · tap to return' : 'here · tap if away'}</small>`;
    button.querySelector('strong').textContent = person.name;
    circle.append(button);
  }
  const chosen = currentName(state);
  call.textContent = chosen ? `${chosen}, your pebble.` : 'The pebble is waiting.';
  const upcoming = nextName(state);
  preview.textContent = upcoming ? `Next if you pass now: ${upcoming}.` : 'Everyone is away; bring one pebble back.';
  undo.disabled = !state.history.length;
  error.textContent = '';
}

setup.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const isReset = Boolean(state);
    state = makeCircle(names.value.split(/\n|,/));
    render();
    next.disabled = false;
    setCircle.textContent = 'Reset circle from names';
    setupStatus.textContent = isReset ? `Fresh circle. Everyone is here; ${nextName(state)} is next.` : '';
  }
  catch (e) {
    error.textContent = e.message;
    setupStatus.textContent = state ? 'Circle unchanged.' : '';
  }
});
next.addEventListener('click', () => { try { state = takeTurn(state); render(); } catch (e) { error.textContent = e.message; } });
undo.addEventListener('click', () => { state = undoTurn(state); render(); });
circle.addEventListener('click', event => { const button = event.target.closest('[data-id]'); if (button) { state = toggleAway(state, Number(button.dataset.id)); render(); } });
setup.requestSubmit();
