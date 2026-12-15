export const CARD_MM = 85.6;

export function pixelsPerMillimetre(cardPixels) {
  const pixels = Number(cardPixels);
  if (!Number.isFinite(pixels)) return 3.5;
  return Math.min(8, Math.max(1.8, pixels / CARD_MM));
}

export function rulerTicks(lengthMm, pxPerMm) {
  const length = Math.max(10, Math.min(200, Math.floor(Number(lengthMm) || 100)));
  return Array.from({ length: length + 1 }, (_, mm) => ({
    mm,
    x: mm * pxPerMm,
    kind: mm % 10 === 0 ? 'cm' : mm % 5 === 0 ? 'half' : 'mm',
  }));
}
