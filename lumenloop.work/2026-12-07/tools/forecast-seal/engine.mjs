export function parseInstant(value) {
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

export function scoreWindow(start, end, observed) {
  const a = parseInstant(start), b = parseInstant(end), x = parseInstant(observed);
  if (a === null || b === null || x === null || b < a) return { status: 'invalid', offsetMs: null };
  if (x < a) return { status: 'early', offsetMs: x - a };
  if (x > b) return { status: 'late', offsetMs: x - b };
  return { status: 'hit', offsetMs: 0 };
}

export function formatOffset(ms) {
  if (ms === null || ms === 0) return '';
  const sign = ms < 0 ? '\u2212' : '+';
  const minutes = Math.round(Math.abs(ms) / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  return `${sign}${days ? `${days}d ` : ''}${hours ? `${hours}h ` : ''}${mins}m`.trim();
}

export function makeRecord({ label, registeredAt, windowStart, windowEnd, rationale = '', basis = 'unknown', event = '' }) {
  if (!label.trim() || parseInstant(registeredAt) === null || scoreWindow(windowStart, windowEnd, windowStart).status === 'invalid') {
    throw new Error('A label and valid registration/window times are required.');
  }
  // Original fields are sealed by the UI; the record remains mutable so an
  // outcome can be attached later without rewriting the forecast.
  const allowed = ['mechanism', 'ledger', 'rate', 'unknown'];
  return { id: crypto.randomUUID(), label: label.trim(), registeredAt, windowStart, windowEnd, rationale: rationale.trim(), basis: allowed.includes(basis) ? basis : 'unknown', event: event.trim(), observedAt: '', note: '' };
}

export function basisLabel(value) {
  return ({ mechanism: 'mechanism state', ledger: 'prior ledger', rate: 'rate / arrival band' })[value] || 'basis not stated';
}
