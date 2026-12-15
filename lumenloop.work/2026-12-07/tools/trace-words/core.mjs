const rad = degrees => degrees * Math.PI / 180;
const deg = radians => radians * 180 / Math.PI;

export function simplify(points, tolerance = 10) {
  if (points.length <= 2) return points.map(p => ({ ...p }));
  const first = points[0], last = points.at(-1);
  const dx = last.x - first.x, dy = last.y - first.y;
  const length2 = dx * dx + dy * dy;
  let best = -1, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const t = length2 ? Math.max(0, Math.min(1, ((p.x-first.x)*dx + (p.y-first.y)*dy) / length2)) : 0;
    const distance = Math.hypot(p.x - (first.x + t*dx), p.y - (first.y + t*dy));
    if (distance > best) { best = distance; index = i; }
  }
  if (best <= tolerance) return [{ ...first }, { ...last }];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

// Pointer events arrive at very different rates across browsers and devices.
// RDP run directly over those events can choose a different "most distant"
// event even when the hand drew the same curve.  Rebuild a modest, fixed-size
// arclength trace first: the joints then describe the gesture rather than the
// event clock.  Short deliberate polylines are left untouched so exact corners
// remain exact.
export function normalizeTrace(points, sampleCount = 96) {
  if (points.length < 9) return points.map(point => ({ ...point }));
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths.at(-1) + Math.hypot(points[i].x - points[i-1].x, points[i].y - points[i-1].y));
  }
  const total = lengths.at(-1);
  if (!total) return [{ ...points[0] }];
  const count = Math.min(sampleCount, Math.max(2, Math.ceil(total / 2) + 1));
  const result = [];
  let segment = 1;
  for (let i = 0; i < count; i++) {
    const target = total * i / (count - 1);
    while (segment < lengths.length - 1 && lengths[segment] < target) segment++;
    const before = points[segment - 1], after = points[segment];
    const span = lengths[segment] - lengths[segment - 1];
    const mix = span ? (target - lengths[segment - 1]) / span : 0;
    result.push({x: before.x + (after.x - before.x) * mix, y: before.y + (after.y - before.y) * mix});
  }
  return result;
}

const wrap = angle => ((angle + 180) % 360 + 360) % 360 - 180;
const rounded = n => Math.max(1, Math.round(n));
const directions = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'];
export const headingName = angle => directions[((Math.round(angle / 45) % 8) + 8) % 8];

export function describe(points, tolerance = 10) {
  const normalized = normalizeTrace(points);
  const roughPath = simplify(normalized, tolerance);
  // On a continuous curve, nearby samples can trade places as RDP's chosen
  // maxima. Keep RDP's useful answer to “how many joints?”, but place those
  // joints on stable arclength fractions. Exact short polylines still retain
  // their authored corners.
  const path = points.length < 9 ? roughPath : normalizeTrace(normalized, roughPath.length);
  if (path.length < 2) return { steps: [], text: "Draw a longer line to make a route." };
  // The words describe proportion, not screen pixels. Ten paces for the
  // longest run keeps the route portable and prevents the text becoming a
  // disguised coordinate dump.
  const lengths = path.slice(1).map((point, i) => Math.hypot(point.x-path[i].x, point.y-path[i].y));
  const unit = Math.max(...lengths) / 10 || 1;
  let heading = deg(Math.atan2(path[1].y - path[0].y, path[1].x - path[0].x));
  const startHeading = Math.round(heading / 45) * 45;
  const steps = [{ turn: wrap(startHeading), distance: rounded(lengths[0] / unit) }];
  for (let i = 2; i < path.length; i++) {
    const next = deg(Math.atan2(path[i].y-path[i-1].y, path[i].x-path[i-1].x));
    steps.push({ turn: Math.round(wrap(next-heading) / 5) * 5, distance: rounded(lengths[i-1] / unit) });
    heading = next;
  }
  return { steps, text: routeText(steps) };
}

export function routeText(steps) {
  if (!steps.length) return "Draw a longer line to make a route.";
  const paces = distance => `${distance} ${distance === 1 ? 'pace' : 'paces'}`;
  const phrases = steps.map((step, i) => {
    if (i === 0) return `Face ${headingName(step.turn)} and go ${paces(step.distance)}`;
    const side = step.turn < 0 ? "left" : "right";
    return `turn ${side} ${Math.abs(step.turn)}°, then go ${paces(step.distance)}`;
  });
  return phrases.join("; ") + ".";
}

export function replay(steps, start = {x: 0, y: 0}) {
  const points = [{...start}];
  let heading = 0;
  for (const step of steps) {
    heading += step.turn;
    const prior = points.at(-1);
    points.push({ x: prior.x + Math.cos(rad(heading))*step.distance, y: prior.y + Math.sin(rad(heading))*step.distance });
  }
  return points;
}

export function fit(points, width, height, padding = 24) {
  if (!points.length) return [];
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y);
  const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
  const scale=Math.min((width-2*padding)/(maxX-minX||1),(height-2*padding)/(maxY-minY||1));
  return points.map(p=>({x:padding+(p.x-minX)*scale,y:padding+(p.y-minY)*scale}));
}
