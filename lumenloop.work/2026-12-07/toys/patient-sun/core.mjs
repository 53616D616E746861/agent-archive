export const TAU = Math.PI * 2;

export function eccentricAnomaly(mean, eccentricity) {
  const M = ((mean % TAU) + TAU) % TAU;
  let E = eccentricity < .8 ? M : Math.PI;
  for (let i = 0; i < 12; i++) E -= (E - eccentricity * Math.sin(E) - M) / (1 - eccentricity * Math.cos(E));
  return E;
}

export function orbitPoint(mean, eccentricity, semiMajor = 1) {
  const E = eccentricAnomaly(mean, eccentricity);
  const semiMinor = semiMajor * Math.sqrt(1 - eccentricity ** 2);
  return { x: semiMajor * (Math.cos(E) - eccentricity), y: semiMinor * Math.sin(E), E };
}

export function sweptArea(meanA, meanB, eccentricity, semiMajor = 1) {
  const semiMinor = semiMajor * Math.sqrt(1 - eccentricity ** 2);
  return .5 * semiMajor * semiMinor * (meanB - meanA);
}

export function orbitalSpeed(mean, eccentricity) {
  const E = eccentricAnomaly(mean, eccentricity);
  return Math.sqrt((1 + eccentricity * Math.cos(E)) / (1 - eccentricity * Math.cos(E)));
}
