export function spacedMarks(length, count, startInset = 0, endInset = startInset) {
  length = Number(length); count = Number(count); startInset = Number(startInset); endInset = Number(endInset);
  if (!Number.isFinite(length) || length <= 0) throw new RangeError('Length must be positive');
  if (!Number.isInteger(count) || count < 2 || count > 1000) throw new RangeError('Count must be between 2 and 1,000');
  if (![startInset, endInset].every(Number.isFinite) || startInset < 0 || endInset < 0 || startInset + endInset >= length) throw new RangeError('Insets must leave usable length');
  const gap = (length - startInset - endInset) / (count - 1);
  return { gap, marks: Array.from({ length: count }, (_, i) => startInset + gap * i) };
}
export function roundTo(value, step) {
  step = Number(step);
  if (!Number.isFinite(step) || step <= 0) throw new RangeError('Rounding step must be positive');
  return Math.round((Number(value) + Number.EPSILON) / step) * step;
}
export const formatMm = (n, step = 0.01) => `${Number(roundTo(n, step).toFixed(2))} mm`;
