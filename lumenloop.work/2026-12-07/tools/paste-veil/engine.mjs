const RULES = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g],
  ['credential-like token', /\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16})\b/g],
  ['authorization token', /\bBearer\s+[A-Za-z0-9._~+\/-]{12,}={0,2}/gi],
  ['email address', /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi],
  ['home path', /(?:\/home\/[^\s/]+|\/Users\/[^\s/]+|[A-Z]:\\Users\\[^\s\\]+)/g],
  ['IPv4 address', /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g],
];

function looksLikeLabelledVersion(text, start) {
  // Four-part product versions are syntactically valid IPv4 addresses. Only
  // suppress the match when nearby prose explicitly labels it as a version;
  // an unlabelled dotted number remains worth a human glance.
  return /(?:\bversion|\brelease|\bbuild|\bv)\s*[:=]?\s*$/i.test(text.slice(Math.max(0, start - 24), start));
}

function isNonIdentifyingIPv4(value) {
  // Unspecified and loopback addresses describe the current machine, not a
  // network endpoint. Stack traces repeat them constantly, so warning on them
  // spends attention without hiding an identifying detail.
  return value === '0.0.0.0' || value.startsWith('127.');
}

export function inspect(text) {
  const hits = [];
  for (const [kind, pattern] of RULES) {
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      if (kind === 'IPv4 address' &&
          (looksLikeLabelledVersion(text, match.index) || isNonIdentifyingIPv4(match[0]))) continue;
      hits.push({ kind, start: match.index, end: match.index + match[0].length, value: match[0] });
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  return hits.filter((hit, i, all) => !all.slice(0, i).some(old => old.start <= hit.start && old.end >= hit.end));
}

export function veil(text, hits = inspect(text)) {
  let out = '', cursor = 0;
  for (const hit of hits) {
    if (hit.start < cursor) continue;
    out += text.slice(cursor, hit.start) + `[hidden: ${hit.kind}]`;
    cursor = hit.end;
  }
  return out + text.slice(cursor);
}
