export const WIDTH = 18;
export const HEIGHT = 12;
export const MAX_ROCKS = 5;

export function key(x, y) { return `${x},${y}`; }

export function isLee(x, y, rocks, plants = new Set()) {
  if (x <= 0) return false;
  if (rocks.has(key(x - 1, y))) return true;
  // Stones make a narrow wake. Living shelter keeps that straight lee and
  // throws one predictable diagonal: even columns bend down, odd columns up.
  // The alternating fork can braid across rows without doubling its canopy
  // on every generation and flooding a sparse garden.
  const px = x - 1;
  if (plants.has(key(px, y))) return true;
  const sourceY = y - (px % 2 === 0 ? 1 : -1);
  if (sourceY >= 0 && sourceY < HEIGHT && plants.has(key(px, sourceY))) return true;
  return false;
}

export function scatterSeeds(random = Math.random, count = 18) {
  // Give every row one arrival before adding extras. Otherwise a scarce stone
  // can be made irrelevant by the scatter, obscuring rather than testing the
  // player's shelter choice.
  const cells = [], guaranteed = [];
  for (let y = 0; y < HEIGHT; y++) {
    const chosen = Math.floor(random() * 4);
    guaranteed.push({ x: chosen, y, age: 0 });
    for (let x = 0; x < 4; x++) if (x !== chosen) cells.push({ x, y, age: 0 });
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  if (count <= guaranteed.length) return guaranteed.slice(0, Math.max(0, count));
  return [...guaranteed, ...cells.slice(0, Math.min(count - guaranteed.length, cells.length))];
}

export function tick(state) {
  const plants = new Set(state.plants);
  const nextSeeds = [];
  let sprouted = 0;
  for (const seed of state.seeds) {
    if (plants.has(key(seed.x, seed.y))) continue;
    if (isLee(seed.x, seed.y, state.rocks, plants)) {
      const age = seed.age + 1;
      if (age >= 3) { const p = key(seed.x, seed.y); if (!plants.has(p)) { plants.add(p); sprouted++; } }
      else nextSeeds.push({ ...seed, age });
      continue;
    }
    let nx = seed.x + 1;
    if (nx >= WIDTH) continue;
    let destination = key(nx, seed.y);
    // A gust curls over an obstacle and drops the seed into its lee.
    while (nx < WIDTH && (state.rocks.has(destination) || plants.has(destination))) {
      nx += 1; destination = key(nx, seed.y);
    }
    if (nx < WIDTH && !state.rocks.has(destination) && !plants.has(destination)) {
      nextSeeds.push({ x: nx, y: seed.y, age: 0 });
    }
  }
  return { ...state, plants, seeds: nextSeeds, beat: state.beat + 1, sprouted: state.sprouted + sprouted };
}

export function seededState() {
  return {
    rocks: new Set(),
    plants: new Set(), seeds: [], beat: 0, sprouted: 0
  };
}
