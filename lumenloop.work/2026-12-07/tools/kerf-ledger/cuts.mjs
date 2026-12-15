function finiteNonnegative(value, name, allowZero = true) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || (!allowZero && n === 0)) throw new Error(`${name} must be ${allowZero ? 'zero or greater' : 'greater than zero'}.`);
  return n;
}

export function parsePieces(text) {
  const tokens = String(text).split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) throw new Error('Enter at least one piece length.');
  return tokens.map((token, i) => finiteNonnegative(token, `Piece ${i + 1}`, false));
}

export function planCuts({ stock, kerf, trim = 0, pieces }) {
  const stockLength = finiteNonnegative(stock, 'Stock length', false);
  const blade = finiteNonnegative(kerf, 'Kerf');
  const reserved = finiteNonnegative(trim, 'Reserved trim');
  const requested = Array.isArray(pieces) ? pieces.map((v, i) => finiteNonnegative(v, `Piece ${i + 1}`, false)) : parsePieces(pieces);
  if (reserved >= stockLength) throw new Error('Reserved trim must be shorter than the stock.');
  let remaining = stockLength - reserved;
  let failureIndex = null;
  const steps = requested.map((length, i) => {
    const before = remaining;
    const cost = length + blade;
    const possible = failureIndex === null && cost <= remaining + 1e-9;
    if (possible) remaining = Math.max(0, remaining - cost);
    else if (failureIndex === null) failureIndex = i;
    return { index: i, length, kerf: blade, before, after: possible ? remaining : before, cost, possible };
  });
  const completed = failureIndex === null ? requested.length : failureIndex;
  return { stock: stockLength, trim: reserved, kerf: blade, requested, steps, completed, failureIndex, remaining, used: stockLength - reserved - remaining };
}
