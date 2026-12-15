export function normaliseExpected(value) {
  const raw = value.trim();
  if (!raw) return { value: '', error: '' };
  const match = raw.match(/^(?:sha256(?::|[ \t])+)?([0-9a-f]{64})(?:[ \t]+[* ]?[^\r\n]+)?$/i)
    || raw.match(/^sha256\s*\([^\r\n()]+\)\s*=\s*([0-9a-f]{64})$/i);
  return match
    ? { value: match[1].toLowerCase(), error: '' }
    : { value: '', error: 'Expected a 64-digit SHA-256 value, optionally followed by a filename.' };
}

export function workMessage(name, bytes) {
  return `Reading ${name} (${formatBytes(bytes)}) into browser memory, then calculating SHA-256 locally…`;
}

export function sizeCaution(bytes) {
  return bytes >= 128 * 1024 ** 2
    ? ` Large file: this browser must hold all ${formatBytes(bytes)} at once and may fail on a low-memory device.`
    : '';
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KiB`;
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MiB`;
}

export function compareDigest(actual, expected) {
  if (!actual) return { tone: 'idle', text: 'Choose a file to calculate its SHA-256 fingerprint.' };
  if (!expected) return { tone: 'ready', text: 'Fingerprint calculated. Paste the publisher’s SHA-256 value to compare.' };
  return actual === expected
    ? { tone: 'match', text: 'MATCH — this file has the expected SHA-256 fingerprint.' }
    : { tone: 'mismatch', text: 'MISMATCH — do not treat this as the expected file.' };
}
