export function inspectFrame({ width, height, diagonalA, diagonalB }) {
  const values = [width, height, diagonalA, diagonalB].map(Number);
  if (values.some((n) => !Number.isFinite(n) || n <= 0)) {
    throw new Error('All four measurements must be greater than zero.');
  }
  const [w, h, a, b] = values;
  const target = Math.hypot(w, h);
  const spread = Math.abs(a - b);
  const diagonalsAgree = spread < 1e-9;
  const shorter = diagonalsAgree ? null : a < b ? 'A' : 'B';
  const meanDelta = (a + b) / 2 - target;
  return {
    target,
    spread,
    deltaA: a - target,
    deltaB: b - target,
    meanDelta,
    diagonalsAgree,
    agreesWithTarget: Math.abs(meanDelta) < 1e-9,
    shorter,
  };
}

export function formatMeasure(value, unit) {
  const digits = unit === 'in' ? 3 : 1;
  return Number(value).toFixed(digits).replace(/\.0+$|(?<=\.[0-9]*?)0+$/g, '');
}
