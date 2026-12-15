const ALWAYS_PROSE = new Set(['.', ',', '!', '?', ':', ';']);
const PAIRS = { ')': '(', ']': '[', '}': '{' };

function count(text, char) {
  return [...text].filter((candidate) => candidate === char).length;
}

export function peelCandidate(raw) {
  let url = raw;
  let peeled = '';
  const reasons = [];
  let ambiguous = '';

  // A legal punctuation ending can still sit after a structurally surplus
  // closer, as in copied Markdown followed by a sentence stop: `url)).`.
  // Preserve the ambiguous punctuation, but temporarily look through it so the
  // certain delimiter error does not disappear behind the uncertain one.
  while (url && ALWAYS_PROSE.has(url.at(-1))) {
    ambiguous = url.at(-1) + ambiguous;
    url = url.slice(0, -1);
  }

  while (url) {
    const last = url.at(-1);
    if (PAIRS[last] && count(url, last) > count(url, PAIRS[last])) {
      url = url.slice(0, -1);
      peeled = last + peeled;
      reasons.unshift(`unmatched ${last}`);
      continue;
    }
    break;
  }

  url += ambiguous;

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('unsupported');
    return { raw, url, peeled, reasons, ambiguous, valid: true };
  } catch {
    return { raw, url: raw, peeled: '', reasons: [], ambiguous: '', valid: false };
  }
}

export function inspectText(text) {
  return [...text.matchAll(/https?:\/\/[^\s<>"']+/giu)].map((match) => ({
    ...peelCandidate(match[0]),
    index: match.index,
  }));
}
