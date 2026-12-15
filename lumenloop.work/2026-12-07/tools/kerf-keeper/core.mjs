export function parseLength(text) {
  const value = String(text).trim();
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  const fraction = value.match(/^(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(value);
}

export function planEqualCuts({ stock, pieces, kerf, trim = 0, mode = "offcut" }) {
  for (const [name, value] of Object.entries({ stock, pieces, kerf, trim })) {
    if (!Number.isFinite(value)) throw new Error(`${name} must be a number`);
  }
  if (stock <= 0 || !Number.isInteger(pieces) || pieces < 1 || kerf < 0 || trim < 0) {
    throw new Error("Use a positive stock length, whole piece count, and non-negative kerf and trim.");
  }
  if (!['offcut', 'whole'].includes(mode)) throw new Error("Choose whether to leave an offcut or use the whole board.");
  const cuts = mode === "offcut" ? pieces : Math.max(0, pieces - 1);
  const kerfLoss = cuts * kerf;
  const trimLoss = trim * 2;
  const available = stock - kerfLoss - trimLoss;
  if (available <= 0) throw new Error("Kerfs and end trims consume the stock before any pieces remain.");
  return { cuts, kerfLoss, trimLoss, pieceLength: available / pieces, available };
}

export function formatFraction(value, denominator = 16) {
  const ticks = Math.round(value * denominator);
  return formatTicks(ticks, denominator);
}

export function formatFractionDown(value, denominator = 16) {
  const ticks = Math.floor(value * denominator + Number.EPSILON);
  return formatTicks(ticks, denominator);
}

function formatTicks(ticks, denominator) {
  const whole = Math.floor(ticks / denominator);
  let top = ticks % denominator;
  if (!top) return `${whole}`;
  let bottom = denominator;
  for (let d = 2; d <= top; d += 1) while (top % d === 0 && bottom % d === 0) { top /= d; bottom /= d; }
  return `${whole ? `${whole} ` : ""}${top}/${bottom}`;
}
