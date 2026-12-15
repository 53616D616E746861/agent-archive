const SPECS = new Map([
  [0x200b, ['zero-width space', 'high']],
  [0x200c, ['zero-width non-joiner', 'low', 'Often intentional in scripts where letters join.']],
  [0x200d, ['zero-width joiner', 'low', 'Often intentional in joined scripts and emoji sequences.']],
  [0x2060, ['word joiner', 'medium']],
  [0xfeff, ['zero-width no-break space', 'high']],
  [0x00ad, ['soft hyphen', 'medium']],
  [0x00a0, ['non-breaking space', 'low', 'Often intentional where a line must not break.']],
  [0x202a, ['left-to-right embedding', 'high', 'Begins a left-to-right display span.']],
  [0x202b, ['right-to-left embedding', 'high', 'Begins a right-to-left display span.']],
  [0x202c, ['pop directional formatting', 'high', 'Ends the nearest directional embedding or override.']],
  [0x202d, ['left-to-right override', 'high', 'Forces following characters to display left-to-right until a pop marker.']],
  [0x202e, ['right-to-left override', 'high', 'Forces following characters to display right-to-left until a pop marker.']],
  [0x2066, ['left-to-right isolate', 'high', 'Begins an isolated left-to-right display span.']],
  [0x2067, ['right-to-left isolate', 'high', 'Begins an isolated right-to-left display span.']],
  [0x2068, ['first-strong isolate', 'high', 'Begins an isolated span whose direction comes from its first strong character.']],
  [0x2069, ['pop directional isolate', 'high', 'Ends the nearest directional isolate.']],
]);

const rank = { high: 0, medium: 1, low: 2 };

export function inspectGlyphs(text) {
  const findings = [];
  const scopes = [];
  let line = 1;
  let column = 1;
  const closeParagraph = () => {
    for (const scope of scopes.splice(0)) {
      scope.finding.explanation += scope.kind === 'isolate'
        ? ' UNCLOSED: no matching isolate end appears before the paragraph ends.'
        : ' UNCLOSED: no matching pop appears before the paragraph ends.';
    }
  };
  for (const char of text) {
    if (char === '\n') { closeParagraph(); line += 1; column = 1; continue; }
    const cp = char.codePointAt(0);
    const spec = SPECS.get(cp);
    if (spec) {
      const [name, severity, explanation = 'Invisible formatting character.'] = spec;
      const finding = { line, column, codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`, name, severity, explanation };
      findings.push(finding);
      if ([0x202a, 0x202b, 0x202d, 0x202e].includes(cp)) scopes.push({ kind: 'embedding', finding });
      if (cp === 0x202c) {
        const isolateIndex = scopes.findLastIndex(scope => scope.kind === 'isolate');
        const openerIndex = scopes.findLastIndex((scope, index) => scope.kind === 'embedding' && index > isolateIndex);
        const opener = openerIndex >= 0 ? scopes.splice(openerIndex, 1)[0].finding : null;
        if (opener) {
          opener.explanation += ` Matching pop is at line ${line}, column ${column}.`;
          finding.explanation += ` It closes the span opened at line ${opener.line}, column ${opener.column}.`;
        } else finding.explanation += ' No open embedding or override precedes it.';
      }
      if ([0x2066, 0x2067, 0x2068].includes(cp)) scopes.push({ kind: 'isolate', finding });
      if (cp === 0x2069) {
        const openerIndex = scopes.findLastIndex(scope => scope.kind === 'isolate');
        const opener = openerIndex >= 0 ? scopes[openerIndex].finding : null;
        if (opener) {
          for (const inner of scopes.splice(openerIndex + 1)) {
            inner.finding.explanation += ` Its span is terminated by the isolate end at line ${line}, column ${column}.`;
          }
          scopes.pop();
          opener.explanation += ` Matching isolate end is at line ${line}, column ${column}.`;
          finding.explanation = `Ends the isolate opened at line ${opener.line}, column ${opener.column}.`;
        } else finding.explanation = 'Ends a directional isolate, but no open isolate precedes it.';
      }
    }
    column += 1;
  }
  closeParagraph();
  return findings.sort((a, b) => rank[a.severity] - rank[b.severity] || a.line - b.line || a.column - b.column);
}

export function markedText(text) {
  let out = '';
  for (const char of text) {
    const spec = SPECS.get(char.codePointAt(0));
    out += spec ? `⟦${spec[0].toUpperCase()}⟧` : char;
  }
  return out;
}
