const SCALE = 1000;

function units(value, name) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be greater than zero.`);
  return Math.round(n * SCALE);
}

export function findStacks({ target, thicknesses, maxPieces = 12 }) {
  const goal = units(target, 'Target gap');
  const inventory = new Map();
  thicknesses.forEach((item) => {
    const value = units(typeof item === 'object' ? item.thickness : item, 'Shim thickness');
    const count = typeof item === 'object' ? Number(item.count) : maxPieces;
    if (!Number.isInteger(count) || count < 1 || count > 99) throw new Error('Each shim count must be from 1 to 99.');
    inventory.set(value, (inventory.get(value) || 0) + count);
  });
  const pieces = [...inventory.keys()].sort((a, b) => b - a);
  if (!pieces.length) throw new Error('Add at least one shim thickness.');
  if (!Number.isInteger(maxPieces) || maxPieces < 1 || maxPieces > 30) throw new Error('Maximum pieces must be from 1 to 30.');

  const ceiling = goal + Math.max(...pieces);
  const best = new Map([[0, []]]);
  for (let count = 1; count <= maxPieces; count += 1) {
    const snapshot = [...best.entries()];
    for (const [sum, stack] of snapshot) {
      if (stack.length !== count - 1) continue;
      for (const piece of pieces) {
        if (stack.filter((v) => v === piece).length >= inventory.get(piece)) continue;
        const next = sum + piece;
        if (next > ceiling || best.has(next)) continue;
        best.set(next, [...stack, piece]);
      }
    }
  }

  const candidates = [...best.entries()].filter(([sum]) => sum > 0);
  const select = (side) => candidates
    .filter(([sum]) => side === 'under' ? sum <= goal : sum >= goal)
    .sort((a, b) => {
      const da = Math.abs(a[0] - goal), db = Math.abs(b[0] - goal);
      return da - db || a[1].length - b[1].length || b[0] - a[0];
    })[0];
  const format = (entry) => entry && ({
    total: entry[0] / SCALE,
    error: (entry[0] - goal) / SCALE,
    pieces: entry[1].map((v) => v / SCALE),
  });
  return { target: goal / SCALE, under: format(select('under')), over: format(select('over')) };
}
