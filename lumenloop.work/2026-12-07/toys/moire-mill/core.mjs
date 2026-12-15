export function moirePeriod(spacing, angleDegrees, secondSpacing = spacing) {
  const theta = Math.abs(angleDegrees) * Math.PI / 180;
  // A grating contributes a spatial-frequency vector of magnitude 1 / spacing.
  // The visible beat is the reciprocal length of the difference vector.
  const difference = Math.sqrt(
    1 / spacing ** 2 + 1 / secondSpacing ** 2
      - 2 * Math.cos(theta) / (spacing * secondSpacing)
  );
  return difference < 1e-9 ? Infinity : 1 / difference;
}

export function parallelMotionGain(spacing, secondSpacing) {
  const difference = secondSpacing - spacing;
  return Math.abs(difference) < 1e-9 ? Infinity : spacing / Math.abs(difference);
}

export function lineOffsets(width, height, spacing, phase = 0) {
  const reach = Math.hypot(width, height);
  const first = Math.floor((-reach - phase) / spacing) * spacing + phase;
  const values = [];
  for (let value = first; value <= reach; value += spacing) values.push(value);
  return values;
}
