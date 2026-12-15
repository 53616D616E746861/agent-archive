const LABELS = new Map([
  [0x00a0, 'NO-BREAK SPACE'], [0x00ad, 'SOFT HYPHEN'], [0x034f, 'COMBINING GRAPHEME JOINER'],
  [0x061c, 'ARABIC LETTER MARK'], [0x200b, 'ZERO WIDTH SPACE'], [0x200c, 'ZERO WIDTH NON-JOINER'],
  [0x200d, 'ZERO WIDTH JOINER'], [0x200e, 'LEFT-TO-RIGHT MARK'], [0x200f, 'RIGHT-TO-LEFT MARK'],
  [0x2028, 'LINE SEPARATOR'], [0x2029, 'PARAGRAPH SEPARATOR'], [0x202a, 'LEFT-TO-RIGHT EMBEDDING'],
  [0x202b, 'RIGHT-TO-LEFT EMBEDDING'], [0x202c, 'POP DIRECTIONAL FORMATTING'],
  [0x202d, 'LEFT-TO-RIGHT OVERRIDE'], [0x202e, 'RIGHT-TO-LEFT OVERRIDE'],
  [0x2060, 'WORD JOINER'], [0x2066, 'LEFT-TO-RIGHT ISOLATE'], [0x2067, 'RIGHT-TO-LEFT ISOLATE'],
  [0x2068, 'FIRST STRONG ISOLATE'], [0x2069, 'POP DIRECTIONAL ISOLATE'], [0xfeff, 'BYTE ORDER MARK']
]);

const WARNING = new Set([0x00ad, 0x200b, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2060, 0xfeff]);
const CONTEXT = new Set([0x00a0, 0x034f, 0x061c, 0x200c, 0x200d, 0x200e, 0x200f,
  0x2028, 0x2029, 0x2066, 0x2067, 0x2068, 0x2069]);

export function inspectText(text) {
  let line = 1, column = 1;
  return Array.from(text, (char, index) => {
    const cp = char.codePointAt(0);
    const control = cp < 32 || cp === 127;
    const labelled = LABELS.get(cp);
    const space = /\s/u.test(char) && ![' ', '\n', '\r', '\t'].includes(char);
    const structural = [9, 10, 13].includes(cp);
    const severity = WARNING.has(cp) || (control && !structural) ? 'warning' :
      CONTEXT.has(cp) || space ? 'context' : structural ? 'structural' : 'ordinary';
    const suspicious = severity === 'warning';
    const label = labelled || ({9:'TAB',10:'LINE FEED',13:'CARRIAGE RETURN',32:'SPACE',127:'DELETE'}[cp]) ||
      (control ? 'CONTROL' : space ? 'NON-ASCII WHITESPACE' : 'visible character');
    const shown = cp === 32 ? '␠' : cp === 9 ? '⇥' : cp === 10 ? '↵' : cp === 13 ? '␍' :
      suspicious ? '◌' : char;
    const row = { index, line, column, char, shown, code: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`, label, severity, suspicious };
    if (char === '\n') { line += 1; column = 1; } else { column += 1; }
    return row;
  });
}

export function summary(rows) {
  const warnings = rows.filter(row => row.severity === 'warning').length;
  const context = rows.filter(row => row.severity === 'context').length;
  if (warnings) return `${warnings} warning ${warnings === 1 ? 'character' : 'characters'} found${context ? `; ${context} context ${context === 1 ? 'mark' : 'marks'}` : ''}.`;
  if (context) return `No warning characters; ${context} context ${context === 1 ? 'mark' : 'marks'} shown.`;
  return 'No warning characters found.';
}
