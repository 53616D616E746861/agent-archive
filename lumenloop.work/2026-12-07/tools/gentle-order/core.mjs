export function cleanItems(text) {
  return [...new Set(text.split(/\r?\n/).map(s => s.trim()).filter(Boolean))];
}

export function begin(items) {
  if (!items.length) return { sorted: [], queue: [], pending: null, low: 0, high: 0, done: true };
  return { sorted: [items[0]], queue: items.slice(2), pending: items[1] ?? null,
    low: 0, high: items[1] ? 1 : 0, done: items.length === 1 };
}

export function choose(state, pendingComesFirst) {
  if (state.done || !state.pending) return state;
  let { low, high } = state;
  const mid = Math.floor((low + high) / 2);
  if (pendingComesFirst) high = mid; else low = mid + 1;
  if (low < high) return { ...state, low, high };
  const sorted = state.sorted.slice();
  sorted.splice(low, 0, state.pending);
  const pending = state.queue[0] ?? null;
  const queue = state.queue.slice(1);
  return { sorted, queue, pending, low: 0, high: sorted.length, done: !pending };
}

export function opponent(state) {
  return state.sorted[Math.floor((state.low + state.high) / 2)];
}

export function progress(state, total) {
  return { placed: state.sorted.length, total, remaining: total - state.sorted.length };
}
