export const SIZE = 5;

export function dist(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function isLit(cell, lantern) {
  return dist(cell, lantern) <= 1;
}

export function chooseStep(creature, seed, lantern, wantsLight = false) {
  const acceptable = cell => isLit(cell, lantern) === wantsLight;
  if (!seed || !acceptable(creature)) return { ...creature, refused: true };
  const candidates = [
    { x: creature.x + 1, y: creature.y }, { x: creature.x - 1, y: creature.y },
    { x: creature.x, y: creature.y + 1 }, { x: creature.x, y: creature.y - 1 },
  ].filter(p => p.x >= 0 && p.y >= 0 && p.x < SIZE && p.y < SIZE && acceptable(p));
  candidates.sort((a, b) => dist(a, seed) - dist(b, seed));
  const next = candidates[0];
  if (!next || dist(next, seed) >= dist(creature, seed)) return { ...creature, refused: true };
  return { ...next, refused: false };
}

export function advance(state) {
  const creature = chooseStep(state.creature, state.seed, state.lantern);
  const ate = creature.x === state.seed.x && creature.y === state.seed.y;
  return { ...state, creature, ate, score: state.score + (ate ? 1 : 0) };
}

export function advancePair(state) {
  const darkling = chooseStep(state.darkling, state.seed, state.lantern, false);
  const moth = chooseStep(state.moth, state.seed, state.lantern, true);
  const darklingAte = darkling.x === state.seed.x && darkling.y === state.seed.y;
  const mothAte = !darklingAte && moth.x === state.seed.x && moth.y === state.seed.y;
  return {
    ...state, darkling, moth, eater: darklingAte ? 'darkling' : mothAte ? 'moth' : null,
    fed: {...state.fed, darkling: state.fed.darkling + +darklingAte, moth: state.fed.moth + +mothAte},
  };
}
