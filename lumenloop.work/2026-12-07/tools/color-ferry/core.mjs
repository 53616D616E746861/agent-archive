const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export function parseHex(value) {
  const match = String(value).trim().match(/^#?([\da-f]{6})$/i);
  if (!match) throw new Error('Use a six-digit hex colour.');
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export function toHex(rgb) {
  return `#${rgb.map(channel => Math.round(clamp(channel) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
const linear = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gamma = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
export function rgbToOklab(rgb) {
  const [r, g, b] = rgb.map(linear);
  const l = 0.4122214708*r + 0.5363325363*g + 0.0514459929*b, m = 0.2119034982*r + 0.6806995451*g + 0.1073969566*b, s = 0.0883024619*r + 0.2817188376*g + 0.6299787005*b;
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  return [0.2104542553*l_ + 0.793617785*m_ - 0.0040720468*s_, 1.9779984951*l_ - 2.428592205*m_ + 0.4505937099*s_, 0.0259040371*l_ + 0.7827717662*m_ - 0.808675766*s_];
}
export function oklabToRgb([L, a, b]) {
  const l_ = L + 0.3963377774*a + 0.2158037573*b, m_ = L - 0.1055613458*a - 0.0638541728*b, s_ = L - 0.0894841775*a - 1.291485548*b;
  const l = l_**3, m = m_**3, s = s_**3;
  return [gamma(4.0767416621*l - 3.3077115913*m + 0.2309699292*s), gamma(-1.2684380046*l + 2.6097574011*m - 0.3413193965*s), gamma(-0.0041960863*l - 0.7034186147*m + 1.707614701*s)];
}
export function bridge(aHex, bHex, count = 7, mode = 'oklab') {
  return bridgeDetails(aHex, bHex, count, mode).map(stop => stop.hex);
}
export function bridgeDetails(aHex, bHex, count = 7, mode = 'oklab') {
  const a = parseHex(aHex), b = parseHex(bHex), steps = Math.max(2, Math.min(15, Math.round(count)));
  const left = mode === 'oklab' ? rgbToOklab(a) : a, right = mode === 'oklab' ? rgbToOklab(b) : b;
  return Array.from({length: steps}, (_, i) => {
    const t = i / (steps - 1), mixed = left.map((v, j) => v + (right[j] - v) * t);
    const raw = mode === 'oklab' ? oklabToRgb(mixed) : mixed;
    return {hex: toHex(raw), clipped: i > 0 && i < steps - 1 && raw.some(channel => channel < -1e-6 || channel > 1 + 1e-6)};
  });
}
export function cssGradient(stops, mode = 'oklab') {
  const space = mode === 'oklab' ? ' in oklab' : '';
  return `linear-gradient(90deg${space}, ${stops.join(', ')})`;
}
