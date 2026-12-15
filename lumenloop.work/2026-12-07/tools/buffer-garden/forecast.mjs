const MINUTES_IN_DAY = 1440;
const MAX_TASKS = 200;
const MAX_TASK_MINUTES = 365 * MINUTES_IN_DAY;

export function parseTasks(text) {
  const tasks = text.split(/\n/).map((line, index) => {
    const parts = line.split('|').map(part => part.trim());
    if (!parts.some(Boolean)) return null;
    if (parts.length !== 4) throw new Error(`Line ${index + 1}: use name | hopeful | likely | stormy.`);
    const [name, ...raw] = parts;
    const times = raw.map(Number);
    if (!name || times.some(n => !Number.isFinite(n) || n <= 0)) throw new Error(`Line ${index + 1}: give a name and three positive minute values.`);
    if (times.some(n => n > MAX_TASK_MINUTES)) throw new Error(`Line ${index + 1}: keep each estimate to one year or less.`);
    const [hopeful, likely, stormy] = times;
    if (!(hopeful <= likely && likely <= stormy)) throw new Error(`Line ${index + 1}: minutes must rise from hopeful to likely to stormy.`);
    return { name, hopeful, likely, stormy };
  }).filter(Boolean);
  if (tasks.length > MAX_TASKS) throw new Error(`Keep the plan to ${MAX_TASKS} tasks or fewer.`);
  return tasks;
}

function random(seed) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 2 ** 32);
}

export function triangular(task, unit) {
  const { hopeful: a, likely: c, stormy: b } = task;
  if (a === b) return a;
  const split = (c - a) / (b - a);
  return unit < split
    ? a + Math.sqrt(unit * (b - a) * (c - a))
    : b - Math.sqrt((1 - unit) * (b - a) * (b - c));
}

export function forecast(tasks, { runs = 6000, seed = 1701, sharedWeather = null } = {}) {
  if (!tasks.length) throw new Error('Plant at least one task.');
  const next = random(seed);
  const totals = Array.from({ length: runs }, () => {
    const work = tasks.reduce((sum, task) => sum + triangular(task, next()), 0);
    const delay = sharedWeather && next() < sharedWeather.chance ? triangular(sharedWeather, next()) : 0;
    return work + delay;
  }).sort((a, b) => a - b);
  const quantile = p => totals[Math.min(totals.length - 1, Math.floor(p * totals.length))];
  return { p50: quantile(.5), p80: quantile(.8), p95: quantile(.95), hopeful: tasks.reduce((n,t)=>n+t.hopeful,0), likely: tasks.reduce((n,t)=>n+t.likely,0), stormy: tasks.reduce((n,t)=>n+t.stormy,0), sharedWeather };
}

export function duration(minutes) {
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded} min`;
  if (rounded < MINUTES_IN_DAY) return `${Math.floor(rounded / 60)}h ${rounded % 60}m`;
  return `${Math.floor(rounded / MINUTES_IN_DAY)}d ${Math.floor((rounded % MINUTES_IN_DAY) / 60)}h`;
}

export function interpretation(result, clear = null) {
  const buffer = Math.max(0, Math.round(result.p80 - result.likely));
  const front = result.sharedWeather && clear
    ? ` Compared with clear weather, the shared risk adds about ${duration(result.p50 - clear.p50)} at 50%, ${duration(result.p80 - clear.p80)} at 80%, and ${duration(result.p95 - clear.p95)} at 95%.`
    : result.sharedWeather ? ' This includes the chosen whole-plan disruption.' : '';
  return `The likely guesses add to ${duration(result.likely)}. An 80% garden needs about ${duration(buffer)} of weather room.${front}`;
}

