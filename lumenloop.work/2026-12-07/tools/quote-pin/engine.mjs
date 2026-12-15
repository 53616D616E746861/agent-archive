const WINDOW = 28;

export function makePin(text, start, end) {
  text = String(text);
  start = Math.max(0, Math.min(text.length, Number(start)));
  end = Math.max(start, Math.min(text.length, Number(end)));
  if (end === start) throw new Error('Select some text first.');
  return {
    quote: text.slice(start, end),
    before: text.slice(Math.max(0, start - WINDOW), start),
    after: text.slice(end, end + WINDOW)
  };
}

const occurrences = (text, needle) => {
  const out = [];
  if (!needle) return out;
  for (let at = 0; (at = text.indexOf(needle, at)) !== -1; at += Math.max(1, needle.length)) out.push(at);
  return out;
};

function contextScore(text, at, pin) {
  const left = text.slice(Math.max(0, at - pin.before.length), at);
  const right = text.slice(at + pin.quote.length, at + pin.quote.length + pin.after.length);
  let n = 0;
  while (n < left.length && n < pin.before.length && left[left.length - 1 - n] === pin.before[pin.before.length - 1 - n]) n++;
  let m = 0;
  while (m < right.length && m < pin.after.length && right[m] === pin.after[m]) m++;
  return n + m;
}

export function locatePin(text, pin) {
  text = String(text);
  const exact = occurrences(text, pin.quote);
  if (exact.length === 1) {
    const available = pin.before.length + pin.after.length;
    const score = contextScore(text, exact[0], pin);
    if (!available || score >= Math.min(8, available)) return { status: 'exact', start: exact[0], end: exact[0] + pin.quote.length, text: pin.quote };
    // A lone verbatim quote can still be the wrong duplicate after the pinned
    // occurrence was edited. Let the neighbouring fragments try first.
  }
  if (exact.length > 1) {
    const ranked = exact.map(start => ({ start, score: contextScore(text, start, pin) })).sort((a,b) => b.score - a.score);
    if (ranked[0].score > 0 && ranked[0].score > ranked[1].score) return { status: 'exact-context', start: ranked[0].start, end: ranked[0].start + pin.quote.length, text: pin.quote };
    return { status: 'ambiguous', count: exact.length };
  }
  const lefts = occurrences(text, pin.before), rights = occurrences(text, pin.after);
  const gaps = [];
  for (const left of lefts) {
    const start = left + pin.before.length;
    // Pair a left neighbour only with the next right neighbour. Pairing it
    // across an earlier right invents nested “places” when a whole context is
    // repeated, inflating two real candidates into three or more.
    const right = rights.find(at => at >= start);
    if (right !== undefined && right - start <= Math.max(500, pin.quote.length * 3)) gaps.push({ start, end: right, text: text.slice(start, right) });
  }
  if (gaps.length === 1) return { status: 'changed', ...gaps[0] };
  return gaps.length ? { status: 'ambiguous', count: gaps.length } : { status: 'missing' };
}

export function encodePin(pin) { return JSON.stringify(pin); }
export function decodePin(raw) {
  const pin = JSON.parse(raw);
  if (!pin || typeof pin.quote !== 'string' || typeof pin.before !== 'string' || typeof pin.after !== 'string') throw new Error('That is not a Quote Pin.');
  return pin;
}
