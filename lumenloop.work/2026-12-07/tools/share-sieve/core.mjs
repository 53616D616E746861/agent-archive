const RULES = [
  { id: 'private-key', severity: 'high', label: 'private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { id: 'credential', severity: 'high', label: 'credential-shaped assignment', re: /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*["']?[^\s"']{8,}/gi },
  { id: 'access-code', severity: 'high', label: 'invite or recovery code', re: /\b(?:invite|invitation|recovery|one[- ]time)\s+code(?:\s*\([^\n)]{1,30}\))?\s*[:=]\s*["']?[A-Z0-9][A-Z0-9_-]{7,}/gi },
  { id: 'bearer-token', severity: 'high', label: 'Authorization bearer token', re: /\bauthorization\s*:\s*bearer\s+[A-Z0-9._~+\/-]{12,}={0,2}/gi },
  { id: 'credential-uri', severity: 'high', label: 'connection URL with embedded credentials', re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp(?:s)?)\:\/\/[^\s/:@]+:[^\s/@]+@[^\s"'<>]+/gi },
  { id: 'github-token', severity: 'high', label: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { id: 'aws-key', severity: 'high', label: 'AWS access key', re: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g },
  { id: 'email', severity: 'medium', label: 'email address', re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi },
  { id: 'home-path', severity: 'medium', label: 'personal home path', re: /(?:\/home\/[^/\s]+|\/Users\/[^/\s]+)(?:\/[^\s]*)?/g },
  { id: 'ipv4', severity: 'low', label: 'IPv4 address', re: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
];

function lineNumberAt(text, offset) {
  let line = 1;
  for (let i = 0; i < offset; i += 1) if (text[i] === '\n') line += 1;
  return line;
}

function mask(value) {
  if (value.length < 8) return '•'.repeat(value.length);
  return `${value.slice(0, 3)}…${value.slice(-3)}`;
}

export function scanText(text) {
  const findings = [];
  for (const rule of RULES) {
    for (const match of text.matchAll(rule.re)) {
      findings.push({
        id: rule.id,
        severity: rule.severity,
        label: rule.label,
        line: lineNumberAt(text, match.index),
        start: match.index,
        end: match.index + match[0].length,
        preview: mask(match[0]),
      });
    }
  }
  const rank = { high: 0, medium: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || a.start - b.start);
  return findings.filter((item, index) => !findings.some((cover, coverIndex) => (
    coverIndex !== index
    && rank[cover.severity] < rank[item.severity]
    && cover.start <= item.start
    && cover.end >= item.end
  )));
}

export function summary(findings) {
  return findings.reduce((out, item) => {
    out[item.severity] += 1;
    return out;
  }, { high: 0, medium: 0, low: 0 });
}

export function describeFinding(item) {
  return `${item.severity.toUpperCase()} — Line ${item.line}: ${item.label} (${item.preview})`;
}
