export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n)));

export function makeNet({ width = 45, depth = 28, height = 70, tab = 10 } = {}) {
  width = clamp(width, 10, 140);
  depth = clamp(depth, 10, 140);
  height = clamp(height, 15, 180);
  tab = clamp(tab, 6, 18);
  const panels = [width, depth, width, depth];
  const flap = Math.min(24, Math.max(8, depth * 0.62));
  const margin = 8;
  let x = margin;
  const faces = panels.map((panelWidth, index) => {
    const face = { x, y: margin + flap, width: panelWidth, height, index };
    x += panelWidth;
    return face;
  });
  const sheet = { width: margin * 2 + panels.reduce((a, b) => a + b, 0) + tab,
    height: margin * 2 + height + flap * 2 };
  const fitsA4Landscape = sheet.width <= 297 && sheet.height <= 210;
  return { width, depth, height, tab, flap, margin, panels, faces, sheet, fitsA4Landscape };
}

export function pathData(net) {
  const { margin: m, flap: f, height: h, tab: t, faces, sheet } = net;
  const left = m, right = sheet.width - m - t, top = m + f, bottom = top + h;
  const cuts = [];
  for (const face of faces) {
    cuts.push(`M${face.x} ${top}V${m}H${face.x + face.width}V${top}`);
    cuts.push(`M${face.x} ${bottom}V${bottom + f}H${face.x + face.width}V${bottom}`);
  }
  cuts.push(`M${left} ${top}V${bottom}`, `M${right} ${top}L${right+t} ${top+t/2}V${bottom-t/2}L${right} ${bottom}`);
  const folds = faces.slice(1).map(face => `M${face.x} ${top}V${bottom}`);
  folds.push(`M${left} ${top}H${right}`, `M${left} ${bottom}H${right}`, `M${right} ${top}V${bottom}`);
  return { cuts: cuts.join(' '), folds: folds.join(' ') };
}
