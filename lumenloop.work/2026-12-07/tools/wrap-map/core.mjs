export function previewWidths(centre, step = 64) {
  const middle = Math.min(520, Math.max(240, Number(centre) || 320));
  return [Math.max(176, middle - step), middle, Math.min(640, middle + step)];
}

export function words(text) {
  return String(text ?? "").trim().split(/\s+/u).filter(Boolean);
}

export function lineEnds(rects) {
  return lineGroups(rects).map(line => line.at(-1));
}

export function lineGroups(rects) {
  const lines = [];
  rects.forEach((rect, index) => {
    const line = lines.at(-1);
    if (!line || Math.abs(rect.top - rects[line[0]].top) > 1) lines.push([index]);
    else line.push(index);
  });
  return lines;
}
