const UNITS = [
  ['seconds', 1_000_000_000n],
  ['milliseconds', 1_000_000n],
  ['microseconds', 1_000n],
  ['nanoseconds', 1n],
];

function decimalParts(text) {
  const negative = text.startsWith('-');
  const unsigned = negative ? text.slice(1) : text;
  const [whole, fraction = ''] = unsigned.split('.');
  const denominator = 10n ** BigInt(fraction.length);
  const numerator = BigInt(whole + fraction) * (negative ? -1n : 1n);
  return { numerator, denominator };
}

// BigInt division truncates toward zero. Dates need floor division so their
// positive sub-second remainder also works before 1970.
function divmodFloor(numerator, denominator) {
  let quotient = numerator / denominator;
  let remainder = numerator % denominator;
  if (remainder < 0n) {
    quotient -= 1n;
    remainder += denominator;
  }
  return [quotient, remainder];
}

function exactIso(nanoseconds) {
  const [milliseconds, subMillisecondNs] = divmodFloor(nanoseconds, 1_000_000n);
  const numericMs = Number(milliseconds);
  const date = new Date(numericMs);
  if (!Number.isSafeInteger(numericMs) || Number.isNaN(date.valueOf())) return null;
  const millisecondsDigits = String(date.getUTCMilliseconds()).padStart(3, '0');
  const nanoDigits = millisecondsDigits + subMillisecondNs.toString().padStart(6, '0');
  return date.toISOString().replace(/\.\d{3}Z$/, `.${nanoDigits}Z`);
}

export function inspectEpoch(raw) {
  const text = String(raw).trim().replaceAll(',', '').replaceAll('_', '');
  if (!/^-?\d+(?:\.\d+)?$/.test(text)) return { raw: String(raw), error: 'Not a number' };
  const value = decimalParts(text);

  const candidates = UNITS.map(([unit, nanosecondsPerUnit]) => {
    const scaled = value.numerator * nanosecondsPerUnit;
    if (scaled % value.denominator !== 0n) {
      return { unit, iso: null, plausible: false, note: 'Needs precision finer than one nanosecond' };
    }
    const iso = exactIso(scaled / value.denominator);
    const year = iso ? Number(iso.slice(0, 4)) : null;
    const plausible = iso !== null && year >= 2000 && year <= 2100;
    return {
      unit,
      iso,
      plausible,
      note: iso === null ? 'Outside JavaScript’s date range' :
        plausible ? `Year ${year} is inside the 2000–2100 clue window` :
        `Year ${year} is outside the 2000–2100 clue window`,
    };
  });
  const plausible = candidates.filter(candidate => candidate.plausible);
  return {
    raw: String(raw),
    normalized: text,
    candidates,
    verdict: plausible.length === 1 ? `Likely ${plausible[0].unit}` :
      plausible.length > 1 ? 'Ambiguous: more than one unit looks contemporary' :
      'No interpretation lands between 2000 and 2100',
  };
}

export function inspectLines(text) {
  return String(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const direct = inspectEpoch(line);
    if (!direct.error) return direct;
    const tokens = line.match(/(?<![\w.])-?\d[\d_,]*(?:\.\d+)?(?![\w.])/g) ?? [];
    return tokens.length ? {
      raw: line,
      tokens: [...new Set(tokens)],
      error: tokens.length === 1 ? 'Choose the extracted number' : 'Choose a number; the lens will not guess',
    } : direct;
  });
}
