const GLYPHS = new Map([
  ['\u00a0', ['NBSP', 'non-breaking space', 'spacing']],
  ['\u00ad', ['SHY', 'soft hyphen', 'conditional']],
  ['\u200b', ['ZWSP', 'zero-width space', 'invisible']],
  ['\u200c', ['ZWNJ', 'zero-width non-joiner', 'invisible']],
  ['\u200d', ['ZWJ', 'zero-width joiner', 'joiner']],
  ['\u2060', ['WJ', 'word joiner', 'invisible']],
  ['\ufeff', ['BOM', 'byte-order mark', 'invisible']],
  ['\u200e', ['LRM', 'left-to-right mark', 'direction']],
  ['\u200f', ['RLM', 'right-to-left mark', 'direction']],
  ['\u202a', ['LRE', 'left-to-right embedding', 'direction']],
  ['\u202b', ['RLE', 'right-to-left embedding', 'direction']],
  ['\u202c', ['PDF', 'pop directional formatting', 'direction']],
  ['\u202d', ['LRO', 'left-to-right override', 'direction']],
  ['\u202e', ['RLO', 'right-to-left override', 'direction']],
  ['\u2066', ['LRI', 'left-to-right isolate', 'direction']],
  ['\u2067', ['RLI', 'right-to-left isolate', 'direction']],
  ['\u2068', ['FSI', 'first-strong isolate', 'direction']],
  ['\u2069', ['PDI', 'pop directional isolate', 'direction']],
]);

export function inspect(text) {
  let utf16Index = 0;
  return Array.from(text).flatMap((char, index) => {
    const data = GLYPHS.get(char);
    const hit = data ? [{ index, utf16Index, utf16Length: char.length, char, code: `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`, short: data[0], name: data[1], kind: data[2] }] : [];
    utf16Index += char.length;
    return hit;
  });
}

export function visibleText(text) {
  return Array.from(text).map(char => {
    const data = GLYPHS.get(char);
    return data ? `⟦${data[0]}⟧` : char;
  }).join('');
}

export function clean(text, { spacing = true, invisible = true, direction = false, conditional = false } = {}) {
  return Array.from(text).map(char => {
    const data = GLYPHS.get(char);
    if (!data) return char;
    if (data[2] === 'spacing' && spacing) return ' ';
    if (data[2] === 'invisible' && invisible) return '';
    if (data[2] === 'direction' && direction) return '';
    if (data[2] === 'conditional' && conditional) return '';
    return char; // Joiners are never removed automatically: they can shape emoji and scripts.
  }).join('');
}
