const classes = ['letter', 'space', 'mark', 'number'];

export function classify(char) {
  if (/\p{L}/u.test(char)) return 0;
  if (/\s/u.test(char)) return 1;
  if (/\p{N}/u.test(char)) return 3;
  return 2;
}

export function weave(text, width = 18) {
  const chars = [...text.normalize('NFC')].slice(0, 180);
  if (!chars.length) return [];
  const cells = [];
  for (let row = 0; row < Math.ceil(chars.length / width); row++) {
    const run = chars.slice(row * width, (row + 1) * width);
    if (row % 2) run.reverse();
    run.forEach((char, col) => cells.push({
      char, row, col, kind: classes[classify(char)], raised: (classify(char) + row + col) % 2 === 0
    }));
  }
  return cells;
}

export function patternSvg(text, palette = ['#f4c66a','#253746','#d96846','#8ea88b'], width = 18) {
  const cells = weave(text, width); const size = 28;
  const rows = Math.max(1, ...cells.map(c => c.row + 1));
  const rects = cells.map(c => `<rect x="${c.col*size}" y="${c.row*size}" width="${size}" height="${size}" rx="${c.raised?7:2}" fill="${palette[classes.indexOf(c.kind)]}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width*size} ${rows*size}" role="img" aria-label="Woven pattern from ${cells.length} characters"><rect width="100%" height="100%" fill="#f8f1df"/>${rects}</svg>`;
}
