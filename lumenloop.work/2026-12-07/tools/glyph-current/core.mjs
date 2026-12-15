const TAU = Math.PI * 2;

export function glyphs(text) {
  const value = String(text ?? '');
  if (typeof Intl?.Segmenter === 'function') {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)]
      .map(part => part.segment);
  }
  return [...value];
}

export function seedText(text) {
  return [...text.trim()].reduce((n, ch) => ((n * 33) ^ ch.codePointAt(0)) >>> 0, 5381);
}

export function glyphCode(glyph) {
  const codes = [...glyph].map(ch => ch.codePointAt(0));
  if (codes.length === 1) return codes[0];
  return codes.reduce((n, code) => ((n * 33) ^ code) >>> 0, 5381);
}

export function currentText(text) {
  return (String(text || '').trim() || '?').normalize('NFC');
}

export function currentPath(text, width = 800, height = 420) {
  const normalized = currentText(text);
  const chars = glyphs(normalized);
  const seed = seedText(normalized);
  const points = chars.map((ch, i) => {
    const t = chars.length === 1 ? .5 : i / (chars.length - 1);
    const code = glyphCode(ch);
    const x = 54 + t * (width - 108);
    const wave = Math.sin(t * TAU * (2 + seed % 4) + code * .13);
    const y = height / 2 + wave * (58 + code % 72);
    return { x, y, r: 3 + code % 9, code };
  });
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  return { seed, points, d };
}

export function svgFor(text, width = 800, height = 420) {
  const safe = currentText(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const { points, d } = currentPath(text, width, height);
  const beads = points.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r}" fill="hsl(${(p.code * 7 + i * 19) % 360} 78% 66%)"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Glyph Current drawing for ${safe}"><rect width="100%" height="100%" fill="#071923"/><path d="${d}" fill="none" stroke="#a9e8ef" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".72"/>${beads}</svg>`;
}
