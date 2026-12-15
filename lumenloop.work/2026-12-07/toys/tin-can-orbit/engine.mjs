export const TAU = Math.PI * 2;

export function wrapAngle(angle) {
  return ((angle % TAU) + TAU) % TAU;
}

export function polarPoint(cx, cy, radius, angle) {
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
}

export function snapAngle(angle, steps = 16) {
  const step = TAU / steps;
  return Math.round(angle / step) * step;
}

export function sameAngle(a, b, epsilon = 1e-9) {
  const distance = Math.abs(wrapAngle(a) - wrapAngle(b));
  return Math.min(distance, TAU - distance) <= epsilon;
}

export function noteFromRadius(radius, minRadius, maxRadius) {
  const t = Math.max(0, Math.min(1, (radius - minRadius) / (maxRadius - minRadius)));
  // Three octaves of A-minor pentatonic: dragging stays exploratory without
  // turning a dense orbit into an accidental chromatic cluster.
  const scale = [48, 51, 53, 55, 58, 60, 63, 65, 67, 70, 72, 75, 77, 79, 82, 84];
  return scale[Math.round((1 - t) * (scale.length - 1))];
}

export function crossed(previous, current, target) {
  // A backgrounded tab can return with more than a whole orbit of elapsed
  // time. In that case every can was crossed at least once; wrapping the two
  // endpoints first would otherwise make most of them disappear from the bar.
  if (current - previous >= TAU) return true;
  previous = wrapAngle(previous);
  current = wrapAngle(current);
  target = wrapAngle(target);
  if (current >= previous) return target > previous && target <= current;
  return target > previous || target <= current;
}

export function nearestBell(bells, x, y, maxDistance = 24) {
  let best = null;
  let distance = maxDistance;
  bells.forEach((bell, index) => {
    const d = Math.hypot(bell.x - x, bell.y - y);
    if (d < distance) { best = index; distance = d; }
  });
  return best;
}
