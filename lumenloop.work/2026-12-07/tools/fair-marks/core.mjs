export function parseFraction(text) {
  const value = String(text).trim();
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  const fraction = value.match(/^(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(value);
}

export function roundTo(value, step) {
  return Math.round(value / step) * step;
}

export function makeMarks({ length, count, edge = 0, step = 1 / 16 }) {
  for (const [name, value] of Object.entries({ length, count, edge, step })) {
    if (!Number.isFinite(value)) throw new Error(`${name} must be a number`);
  }
  if (length <= 0 || count < 2 || !Number.isInteger(count) || edge < 0 || step <= 0) {
    throw new Error("Use a positive length, at least two marks, and a valid rounding step.");
  }
  const span = length - edge * 2;
  if (span <= 0) throw new Error("Edge margins leave no room for marks.");
  const gap = span / (count - 1);
  const exact = Array.from({ length: count }, (_, i) => edge + i * gap);
  const rounded = exact.map((mark) => roundTo(mark, step));
  const repeatedGap = roundTo(gap, step);
  const repeatedEnd = edge + repeatedGap * (count - 1);
  return {
    exact, rounded, gap, repeatedGap, repeatedEnd,
    repeatMiss: repeatedEnd - (length - edge),
    errors: rounded.map((mark, i) => mark - exact[i]),
  };
}

export function formatFraction(value, denominator = 16) {
  const sign = value < 0 ? "−" : "";
  const ticks = Math.round(Math.abs(value) * denominator);
  const whole = Math.floor(ticks / denominator);
  let top = ticks % denominator;
  if (!top) return `${sign}${whole}`;
  let bottom = denominator;
  for (let d = 2; d <= top; d += 1) while (top % d === 0 && bottom % d === 0) { top /= d; bottom /= d; }
  return `${sign}${whole ? `${whole} ` : ""}${top}/${bottom}`;
}
