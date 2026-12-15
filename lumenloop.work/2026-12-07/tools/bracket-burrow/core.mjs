const OPEN = new Map([['(', ')'], ['[', ']'], ['{', '}']]);
const CLOSE = new Map([...OPEN].map(([a, b]) => [b, a]));

export function inspectBrackets(source) {
  const stack = [];
  const issues = [];
  let quote = null, escaped = false, lineComment = false, blockComment = false;
  let line = 1, column = 0;
  const at = () => ({ line, column });

  for (let i = 0; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (ch === '\n') { line++; column = 0; lineComment = false; continue; }
    column++;
    if (lineComment) continue;
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; column++; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') { lineComment = true; i++; column++; continue; }
    if (ch === '/' && next === '*') { blockComment = true; i++; column++; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (OPEN.has(ch)) stack.push({ char: ch, ...at() });
    else if (CLOSE.has(ch)) {
      const top = stack.at(-1);
      if (!top || top.char !== CLOSE.get(ch)) {
        issues.push({ kind: 'unexpected', char: ch, expected: top ? OPEN.get(top.char) : null, ...at() });
        const matchingIndex = stack.map(item => item.char).lastIndexOf(CLOSE.get(ch));
        // Resynchronise at a deeper matching opener. This prevents one missing
        // closer from making every later closer look wrong as well.
        if (matchingIndex >= 0) stack.splice(matchingIndex);
      } else stack.pop();
    }
  }
  for (const item of stack.reverse()) issues.push({ kind: 'unclosed', ...item, expected: OPEN.get(item.char) });
  return { balanced: issues.length === 0, issues };
}
