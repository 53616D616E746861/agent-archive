export const EMPTY = 0, SAND = 1, STONE = 2;

export function makeWorld(width, height) {
  return { width, height, cells: new Uint8Array(width * height), phase: 0 };
}

export function tideState(world) {
  const crossing = Math.floor(world.phase / (world.width * 2));
  const offset = Math.floor(world.phase / 2) % world.width;
  const direction = crossing % 2 === 0 ? 1 : -1;
  return { direction, column: direction === 1 ? offset : world.width - 1 - offset };
}

export function paint(world, x, y, material, radius = 2) {
  for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
    if (dx * dx + dy * dy > radius * radius) continue;
    const px = x + dx, py = y + dy;
    if (px >= 0 && py >= 0 && px < world.width && py < world.height) world.cells[py * world.width + px] = material;
  }
}

export function step(world) {
  const { width: w, height: h, cells } = world;
  const tide = tideState(world);
  // Gravity settles loose sand first. Alternating scan direction avoids a fixed lean.
  const leftFirst = world.phase % 2 === 0;
  for (let y = h - 2; y >= 0; y--) for (let n = 0; n < w; n++) {
    const x = leftFirst ? n : w - 1 - n, i = y * w + x;
    if (cells[i] !== SAND) continue;
    const below = i + w;
    if (cells[below] === EMPTY) { cells[below] = SAND; cells[i] = EMPTY; continue; }
    const dirs = leftFirst ? [-1, 1] : [1, -1];
    for (const d of dirs) {
      if (x + d >= 0 && x + d < w && cells[below + d] === EMPTY) {
        cells[below + d] = SAND; cells[i] = EMPTY; break;
      }
    }
  }
  // The visible wavefront carries only exposed surface grains. It crosses the
  // whole shore before returning, so change has a location and a readable beat.
  if (world.phase % 2 === 0) for (let y = 1; y < h; y++) {
    const x = tide.column, nx = x + tide.direction;
    if (nx < 0 || nx >= w) continue;
    const i = y * w + x, target = y * w + nx;
    if (cells[i] !== SAND || cells[i - w] !== EMPTY || cells[target] !== EMPTY) continue;
    cells[target] = SAND; cells[i] = EMPTY;
  }
  world.phase++;
  return world;
}

export function counts(world) {
  let sand = 0, stone = 0;
  for (const c of world.cells) { if (c === SAND) sand++; else if (c === STONE) stone++; }
  return { sand, stone };
}
