export function resample(points, spacing = 28) {
  if (!Array.isArray(points) || points.length < 2 || spacing <= 0) return [];
  const firstDx = points[1].x - points[0].x, firstDy = points[1].y - points[0].y;
  const out = [{ ...points[0], distance: 0, angle: Math.atan2(firstDy, firstDx) }];
  let walked = 0;
  let next = spacing;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    while (next <= walked + length + 1e-9) {
      const t = (next - walked) / length;
      out.push({ x: a.x + dx * t, y: a.y + dy * t, distance: next, angle: Math.atan2(dy, dx) });
      next += spacing;
    }
    walked += length;
  }
  return out;
}

export function pathLength(points) {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
}
