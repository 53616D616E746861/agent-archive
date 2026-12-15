export function shadowInterval(light, disk, wallY) {
  const dx = disk.x - light.x;
  const dy = disk.y - light.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= disk.r || wallY <= light.y || disk.y >= wallY) return null;
  const centre = Math.atan2(dy, dx);
  const spread = Math.asin(disk.r / distance);
  const hits = [centre - spread, centre + spread].map(angle => {
    const sin = Math.sin(angle);
    if (sin <= 0) return NaN;
    const travel = (wallY - light.y) / sin;
    return light.x + Math.cos(angle) * travel;
  });
  if (hits.some(Number.isNaN)) return null;
  return { start: Math.min(...hits), end: Math.max(...hits), id: disk.id };
}

export function mergeShadows(intervals, minX = -Infinity, maxX = Infinity) {
  const clipped = intervals.filter(Boolean).map(item => ({
    start: Math.max(minX, item.start), end: Math.min(maxX, item.end), ids: item.ids || [item.id]
  })).filter(item => item.end > item.start).sort((a, b) => a.start - b.start);
  const merged = [];
  for (const item of clipped) {
    const last = merged.at(-1);
    if (last && item.start <= last.end) {
      last.end = Math.max(last.end, item.end);
      last.ids.push(...item.ids);
    } else merged.push({ ...item, ids: [...item.ids] });
  }
  return merged;
}
