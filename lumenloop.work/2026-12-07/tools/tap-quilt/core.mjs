export function learnBeat(taps) {
  if (!Array.isArray(taps) || taps.length < 4) throw new Error('Tap four steady beats first.');
  const gaps = taps.slice(1).map((t, i) => t - taps[i]);
  if (gaps.some(g => !Number.isFinite(g) || g < 180 || g > 2000)) throw new Error('Keep teaching taps between 180 ms and 2 s apart.');
  const sorted = [...gaps].sort((a,b)=>a-b);
  const beatMs = sorted[Math.floor(sorted.length/2)];
  const spread = Math.max(...gaps) - Math.min(...gaps);
  return { beatMs, bpm: Math.round(60000 / beatMs), spread, steady: spread <= beatMs * .28 };
}

export function quilt(patternTaps, beatMs, subdivisions = 2) {
  if (!patternTaps?.length) return { cells: [], text: '', feel: [], feelText: '' };
  if (!(beatMs > 0)) throw new Error('Teach a pulse first.');
  const stepMs = beatMs / subdivisions;
  const origin = patternTaps[0];
  const events = patternTaps.map(t => {
    const raw = (t - origin) / stepMs;
    const step = Math.round(raw);
    return { step, offsetMs: Math.round((raw - step) * stepMs) };
  });
  const lastStep = Math.max(...events.map(e => e.step));
  const cells = Array(lastStep + 1).fill('·');
  for (const e of events) cells[e.step] = cells[e.step] === '·' ? 'x' : '✦';
  const bars = [];
  for (let i=0; i<cells.length; i += subdivisions) bars.push(cells.slice(i,i+subdivisions).join(' '));
  const feel = events.map(e => ({...e, mark: e.offsetMs > 18 ? 'late' : e.offsetMs < -18 ? 'early' : 'on'}));
  const feelCells = Array(lastStep + 1).fill('·');
  for (const e of feel) feelCells[e.step] = e.mark === 'late' ? '>' : e.mark === 'early' ? '<' : 'o';
  const feelBars = [];
  for (let i=0; i<feelCells.length; i += subdivisions) feelBars.push(feelCells.slice(i,i+subdivisions).join(' '));
  return { cells, text: bars.join(' | '), feel, feelText: feelBars.join(' | '), subdivisions };
}

export function shareText(beat, result) {
  if (!result.text) return '';
  const offsets = result.feel.map(e => `${e.step}:${e.offsetMs >= 0 ? '+' : ''}${e.offsetMs}ms`).join(' ');
  return `${beat.bpm} bpm · 1/${result.subdivisions}-beat grid\n${result.text}\ntiming ${result.feelText}  (< early · o on · > late)\noffsets ${offsets}`;
}
