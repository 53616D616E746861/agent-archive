export function cleanCard(input, now = Date.now()) {
  const card = {
    landmark: String(input.landmark || '').trim(),
    next: String(input.next || '').trim(),
    trap: String(input.trap || '').trim(),
    savedAt: now,
  };
  if (!card.landmark || !card.next) throw new Error('A visible landmark and a next move are required.');
  if (card.landmark.length > 500 || card.next.length > 300 || card.trap.length > 300) {
    throw new Error('Keep the landmark under 500 characters and each move under 300.');
  }
  return card;
}

export function ageWords(savedAt, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - savedAt) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function parseStored(raw) {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return cleanCard(value, Number(value.savedAt) || Date.now());
  } catch { return null; }
}
