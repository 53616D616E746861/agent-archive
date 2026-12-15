export function sampleAt(points, ageMs) {
  if (!points.length) return null;
  if (ageMs <= points[0].t) return points[0];
  const last = points[points.length - 1];
  if (ageMs >= last.t) return last;
  let hi = points.findIndex((point) => point.t >= ageMs);
  const a = points[hi - 1], b = points[hi];
  const mix = (ageMs - a.t) / (b.t - a.t || 1);
  return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix, t: ageMs };
}

export function transformPoint(point, copy, mode, width, height, wake = 0) {
  if (!point) return null;
  // The second wake answers rather than merely sharing a rigid transform.
  // That makes the treatment change where the two gestures can meet.
  if (mode === "mirror" && copy % 2 && wake === 1) return { ...point, x: width - point.x };
  if (mode === "turn") {
    const angle = copy * Math.PI / 3 * (wake ? -1 : 1);
    const x = point.x - width / 2, y = point.y - height / 2;
    return {
      ...point,
      x: width / 2 + x * Math.cos(angle) - y * Math.sin(angle),
      y: height / 2 + x * Math.sin(angle) + y * Math.cos(angle),
    };
  }
  return point;
}

export function conversePoints(a, b, reach = 54, push = 18) {
  if (!a || !b) return { a, b, closeness: 0 };
  const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy);
  if (distance >= reach) return { a, b, closeness: 0 };
  const closeness = 1 - distance / reach;
  const nx = distance ? dx / distance : 0, ny = distance ? dy / distance : 1;
  const offset = push * closeness;
  return { a: { ...a, x:a.x-nx*offset, y:a.y-ny*offset }, b: { ...b, x:b.x+nx*offset, y:b.y+ny*offset }, closeness };
}
