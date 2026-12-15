export function parseDuration(text) {
  const source = String(text).trim().toLowerCase();
  if (!source) return null;
  if (/^\d+(?:\.\d+)?$/.test(source)) return Math.round(Number(source) * 60) || null;
  let seconds = 0, end = 0, found = false;
  const re = /(\d+(?:\.\d+)?)\s*(h|m|s)/g;
  for (const match of source.matchAll(re)) {
    if (source.slice(end, match.index).trim()) return null;
    found = true; end = match.index + match[0].length;
    seconds += Number(match[1]) * ({ h: 3600, m: 60, s: 1 }[match[2]]);
  }
  if (!found || source.slice(end).trim()) return null;
  const rounded = Math.round(seconds);
  return rounded > 0 && rounded <= 86400 ? rounded : null;
}
export function parsePlan(text) {
  const stages = [];
  for (const [index, raw] of String(text).split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    const match = raw.match(/^\s*(.*?)\s*[—–-]\s*(.+?)\s*$/);
    if (!match) throw new Error(`Line ${index + 1}: use “label — duration”.`);
    const seconds = parseDuration(match[2]);
    if (!match[1] || seconds === null) throw new Error(`Line ${index + 1}: that duration is not usable.`);
    stages.push({ label: match[1], seconds });
  }
  if (!stages.length) throw new Error('Add at least one stage.');
  return stages;
}
export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
  return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${m}:${String(s).padStart(2,'0')}`;
}
export function locate(stages, elapsedSeconds) {
  let rest = Math.max(0, elapsedSeconds);
  for (let index = 0; index < stages.length; index++) {
    if (rest < stages[index].seconds) return { index, remaining: stages[index].seconds - rest, done: false };
    rest -= stages[index].seconds;
  }
  return { index: stages.length - 1, remaining: 0, done: true };
}
