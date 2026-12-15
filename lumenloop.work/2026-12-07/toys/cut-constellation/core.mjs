export function echoes(mark, folds = 3, cx = 180, cy = 180) {
  const sectors = 2 ** folds;
  const dx = mark.x - cx;
  const dy = mark.y - cy;
  const radius = Math.hypot(dx, dy);
  const local = Math.atan2(dy, dx);
  const step = Math.PI * 2 / sectors;
  return Array.from({ length: sectors }, (_, i) => {
    const angle = i * step + (i % 2 ? -local : local);
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, r: mark.r };
  });
}


export function foldWindows(mark, cx = 180, cy = 180) {
  const radius = Math.hypot(mark.x - cx, mark.y - cy);
  const angle = Math.atan2(mark.y - cy, mark.x - cx);
  const seam = angle < Math.PI / 8 ? 0 : Math.PI / 4;
  return Array.from({ length: 4 }, (_, i) => ({
    x: cx + Math.cos(seam + i * Math.PI / 2) * radius,
    y: cy + Math.sin(seam + i * Math.PI / 2) * radius,
    r: mark.r
  }));
}

export function withinWedge(x, y, cx = 180, cy = 180, folds = 3) {
  const a = Math.atan2(y - cy, x - cx);
  return Math.hypot(x - cx, y - cy) < 160 && a >= 0 && a <= Math.PI * 2 / (2 ** folds);
}

export function cutKind(mark, cx = 180, cy = 180, paperRadius = 160) {
  const dx = mark.x - cx, dy = mark.y - cy;
  const radius = Math.hypot(dx, dy);
  if (radius + mark.r >= paperRadius) return 'edge notch';
  const angle = Math.atan2(dy, dx), wedge = Math.PI / 4;
  const distanceToFold = Math.min(Math.abs(angle), Math.abs(wedge - angle)) * radius;
  return distanceToFold <= mark.r ? 'fold window' : 'interior hole';
}
