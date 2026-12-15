export const DIRECTIONS = {
  N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0],
};

export const levels = [{
  name: 'The Long Bank',
  width: 6,
  height: 6,
  starts: [[0, 0], [5, 5]],
  docks: [[5, 0], [0, 5]],
  rocks: [[0, 3], [0, 4], [2, 1], [2, 4], [3, 1], [3, 3], [4, 3]],
}, {
  name: 'Clerk Rock',
  width: 6,
  height: 6,
  starts: [[4, 4], [4, 3]],
  docks: [[2, 2], [2, 3]],
  rocks: [[4, 1], [3, 1], [2, 1], [1, 2]],
}, {
  name: 'Changing Hands',
  width: 6,
  height: 6,
  starts: [[0, 3], [1, 2]],
  docks: [[0, 1], [0, 5]],
  rocks: [[3, 3], [4, 1], [4, 4], [1, 3], [2, 4]],
}];

export const level = levels[0];

const key = ([x, y]) => `${x},${y}`;

export function step(state, direction, spec = level) {
  const delta = DIRECTIONS[direction];
  if (!delta) throw new Error(`Unknown current: ${direction}`);
  const rocks = new Set(spec.rocks.map(key));
  const moved = state.boats.map(([x, y]) => {
    const next = [x + delta[0], y + delta[1]];
    const inside = next[0] >= 0 && next[0] < spec.width && next[1] >= 0 && next[1] < spec.height;
    return inside && !rocks.has(key(next)) ? next : [x, y];
  });
  if (key(moved[0]) === key(moved[1])) return state;
  return { boats: moved, turns: state.turns + 1 };
}

export function initialState(spec = level) {
  return { boats: spec.starts.map(p => [...p]), turns: 0 };
}

export function won(state, spec = level) {
  return state.boats.every((boat, i) => key(boat) === key(spec.docks[i]));
}

export function solve(spec = level) {
  const start = initialState(spec);
  const encode = state => state.boats.map(key).join('|');
  const queue = [[start, '']];
  const seen = new Set([encode(start)]);
  for (let head = 0; head < queue.length; head++) {
    const [state, route] = queue[head];
    if (won(state, spec)) return route;
    for (const direction of Object.keys(DIRECTIONS)) {
      const next = step(state, direction, spec);
      const id = encode(next);
      if (id === encode(state) || seen.has(id)) continue;
      seen.add(id);
      queue.push([next, route + direction]);
    }
  }
  return null;
}
