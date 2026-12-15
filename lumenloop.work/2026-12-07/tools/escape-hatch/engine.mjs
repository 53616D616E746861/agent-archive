function hex(raw) {
  return [...raw].map(char => char.codePointAt(0).toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

function tokenAt(text, index) {
  const code = text.charCodeAt(index);
  if (code === 0x1b) {
    if (index + 1 >= text.length) return { kind: 'incomplete', label: 'Incomplete escape — preserved', raw: text[index] };
    const introducer = text[index + 1];
    if (introducer === ']') {
      for (let end = index + 2; end < text.length; end++) {
        if (text.charCodeAt(end) === 0x07) return { kind: 'osc', label: 'OSC command', raw: text.slice(index, end + 1) };
        if (text.charCodeAt(end) === 0x1b && text[end + 1] === '\\') return { kind: 'osc', label: 'OSC command', raw: text.slice(index, end + 2) };
      }
      return { kind: 'incomplete', label: 'Incomplete OSC — preserved', raw: text.slice(index) };
    }
    if (introducer === '[') {
      let end = index + 2;
      while (end < text.length && text.charCodeAt(end) >= 0x30 && text.charCodeAt(end) <= 0x3f) end++;
      while (end < text.length && text.charCodeAt(end) >= 0x20 && text.charCodeAt(end) <= 0x2f) end++;
      if (end < text.length && text.charCodeAt(end) >= 0x40 && text.charCodeAt(end) <= 0x7e) return { kind: 'csi', label: 'CSI sequence', raw: text.slice(index, end + 1) };
      return { kind: 'incomplete', label: 'Incomplete CSI — preserved', raw: text.slice(index, end) };
    }
    if (text.charCodeAt(index + 1) >= 0x40 && text.charCodeAt(index + 1) <= 0x5f) return { kind: 'escape', label: 'Escape sequence', raw: text.slice(index, index + 2) };
    return { kind: 'incomplete', label: 'Unrecognised escape — preserved', raw: text[index] };
  }
  if (code === 0x08 || code === 0x0d) return { kind: 'cursor', label: code === 0x08 ? 'Backspace / overstrike' : 'Carriage return / overwrite', raw: text[index] };
  if ((code >= 0x00 && code <= 0x07) || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1a) || (code >= 0x1c && code <= 0x1f) || code === 0x7f) return { kind: 'control', label: 'Control character', raw: text[index] };
  return null;
}

export function inspect(text) {
  const hits = [];
  for (let index = 0; index < text.length;) {
    const token = tokenAt(text, index);
    if (token) { hits.push({ ...token, index, hex: hex(token.raw) }); index += token.raw.length; }
    else { const char = [...text.slice(index)][0]; index += char?.length || 1; }
  }
  return hits;
}

export function clean(text, mode = 'terminal') {
  let out = '';
  for (let index = 0; index < text.length;) {
    const token = tokenAt(text, index);
    if (!token) { const char = [...text.slice(index)][0]; out += char; index += char.length; continue; }
    const formatting = token.kind === 'csi' || token.kind === 'osc' || token.kind === 'escape';
    const selectedControl = mode === 'all' && (token.kind === 'control' || token.kind === 'cursor');
    if (!formatting && !selectedControl) out += token.raw;
    index += token.raw.length;
  }
  return out;
}

export function reveal(text) {
  const names = { csi: 'CSI', osc: 'OSC', escape: 'ESC', incomplete: 'INCOMPLETE', cursor: 'CURSOR', control: 'CTRL' };
  let out = '', cursor = 0;
  for (const hit of inspect(text)) { out += text.slice(cursor, hit.index) + `⟦${names[hit.kind]} ${hit.hex}⟧`; cursor = hit.index + hit.raw.length; }
  return out + text.slice(cursor);
}
