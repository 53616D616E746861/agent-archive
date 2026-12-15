export function segmentLength(a, b) {
  return Math.hypot(Number(b.x) - Number(a.x), Number(b.y) - Number(a.y));
}

export function measuredLength(reference, target, knownLength) {
  const referencePixels = segmentLength(reference[0], reference[1]);
  const targetPixels = segmentLength(target[0], target[1]);
  const known = Number(knownLength);
  if (!Number.isFinite(known) || known <= 0) throw new Error('Known length must be positive');
  if (referencePixels < 2) throw new Error('Reference line is too short');
  return known * targetPixels / referencePixels;
}

export function scaleDisagreement(reference, witness) {
  const referencePixels = segmentLength(reference[0], reference[1]);
  const witnessPixels = segmentLength(witness[0], witness[1]);
  if (referencePixels < 2 || witnessPixels < 2) throw new Error('Witness lines are too short');
  return Math.abs(witnessPixels - referencePixels) / referencePixels;
}

export function imagePoint(eventPoint, rect, naturalWidth, naturalHeight) {
  return {
    x: (eventPoint.x - rect.left) * naturalWidth / rect.width,
    y: (eventPoint.y - rect.top) * naturalHeight / rect.height,
  };
}
