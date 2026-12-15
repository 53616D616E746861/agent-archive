export function makeCircle(names) {
  const clean = names.map(name => name.trim()).filter(Boolean);
  if (clean.length < 2) throw new Error('Add at least two names.');
  const seen = new Set();
  for (const name of clean) {
    const identity = name.normalize('NFKC').toLocaleLowerCase();
    if (seen.has(identity)) throw new Error(`Each person needs a distinct name. “${name}” appears more than once.`);
    seen.add(identity);
  }
  return { people: clean.map((name, i) => ({ id: i + 1, name, away: false })), cursor: 0, history: [] };
}

export function takeTurn(state) {
  const n = state.people.length;
  for (let step = 0; step < n; step++) {
    const index = (state.cursor + step) % n;
    if (!state.people[index].away) {
      return {
        ...state,
        cursor: (index + 1) % n,
        history: [...state.history, { personId: state.people[index].id, previousCursor: state.cursor }]
      };
    }
  }
  throw new Error('Everyone is away. Bring back one pebble.');
}

export function toggleAway(state, id) {
  return { ...state, people: state.people.map(person => person.id === id ? { ...person, away: !person.away } : person) };
}

export function undoTurn(state) {
  if (!state.history.length) return state;
  const last = state.history[state.history.length - 1];
  return { ...state, cursor: last.previousCursor, history: state.history.slice(0, -1) };
}

export function currentName(state) {
  const last = state.history.at(-1);
  return last ? state.people.find(person => person.id === last.personId)?.name ?? '' : '';
}

export function nextName(state) {
  const n = state.people.length;
  for (let step = 0; step < n; step++) {
    const person = state.people[(state.cursor + step) % n];
    if (!person.away) return person.name;
  }
  return '';
}
