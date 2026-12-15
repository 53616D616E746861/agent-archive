export function markerPositions(width, gap, closedEye = 'right') {
  const safeWidth = Math.max(240, Number(width) || 0);
  const safeGap = Math.min(Math.max(Number(gap) || 70, 70), Math.min(300, safeWidth - 44));
  const centre = safeWidth / 2;
  // The optic disc lies on the temporal side of the visible field: when the
  // left eye is closed, the open right eye needs the dot right of fixation;
  // the left-eye arrangement is the mirror image.
  const direction = closedEye === 'left' ? 1 : -1;
  return { cross: centre - direction * safeGap / 2, dot: centre + direction * safeGap / 2, gap: safeGap };
}

export function instruction(closedEye) {
  return closedEye === 'left' ? 'Close your left eye' : 'Close your right eye';
}
