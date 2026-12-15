const finitePositive = value => Number.isFinite(Number(value)) && Number(value) > 0;

function slots(span, item, kerf) {
  return Math.max(0, Math.floor((span + kerf + 1e-9) / (item + kerf)));
}

function bestRows(sheetW, sheetH, partW, partH, kerf) {
  const acrossA = slots(sheetW, partW, kerf);
  const acrossB = slots(sheetW, partH, kerf);
  let best = { count: 0, rowsA: 0, rowsB: 0, acrossA, acrossB };
  const maxA = slots(sheetH, partH, kerf);
  if (maxA > 10000) {
    throw new RangeError('This scale would require checking more than 10,000 rows. Use larger units or a larger part size.');
  }
  for (let rowsA = 0; rowsA <= maxA; rowsA++) {
    const usedA = rowsA ? rowsA * partH + (rowsA - 1) * kerf : 0;
    const join = rowsA ? kerf : 0;
    const rowsB = slots(sheetH - usedA - join, partW, kerf);
    const count = rowsA * acrossA + rowsB * acrossB;
    if (count > best.count) best = { count, rowsA, rowsB, acrossA, acrossB };
  }
  return best;
}

export function calculateLayout(input) {
  const values = ['sheetW', 'sheetH', 'partW', 'partH'].map(k => Number(input[k]));
  const kerf = Number(input.kerf ?? 0);
  if (!values.every(finitePositive) || !Number.isFinite(kerf) || kerf < 0) {
    throw new RangeError('Dimensions must be positive and kerf cannot be negative.');
  }
  const [sheetW, sheetH, partW, partH] = values;
  const horizontal = bestRows(sheetW, sheetH, partW, partH, kerf);
  const verticalRaw = bestRows(sheetH, sheetW, partW, partH, kerf);
  const vertical = { ...verticalRaw, transposed: true };
  return horizontal.count >= vertical.count ? horizontal : vertical;
}

export function placements(input, layout, limit = Infinity) {
  let { sheetW, sheetH, partW, partH, kerf = 0 } = Object.fromEntries(
    Object.entries(input).map(([k, v]) => [k, Number(v)]));
  const out = [];
  const addRows = (rows, across, w, h, y0) => {
    for (let row = 0; row < rows && out.length < limit; row++) {
      const remaining = limit - out.length;
      for (let col = 0; col < Math.min(across, remaining); col++)
        out.push({ x: col * (w + kerf), y: y0 + row * (h + kerf), w, h });
    }
    return y0 + rows * (h + kerf);
  };
  if (layout.transposed) [sheetW, sheetH] = [sheetH, sheetW];
  let y = addRows(layout.rowsA, layout.acrossA, partW, partH, 0);
  addRows(layout.rowsB, layout.acrossB, partH, partW, y);
  return out.map(p => layout.transposed ? ({ x: p.y, y: p.x, w: p.h, h: p.w }) : p);
}
