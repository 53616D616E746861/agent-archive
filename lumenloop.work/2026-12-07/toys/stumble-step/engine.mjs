export function clampTempo(value, min = 30, max = 240, fallback = min) {
  const numeric = Number(value);
  return Math.min(max, Math.max(min, Math.round(Number.isFinite(numeric) ? numeric : fallback)));
}

export function createPractice({ tempo = 72, target = 108, step = 4, streakNeeded = 3 } = {}) {
  tempo = clampTempo(tempo, 30, 240, 72);
  return {
    tempo, floor: tempo, target: Math.max(tempo, clampTempo(target, 30, 240, 108)), step,
    streakNeeded, streak: 0, turns: 0, history: []
  };
}

export function record(practice, result) {
  if (result !== 'clean' && result !== 'stumble') throw new TypeError('result must be clean or stumble');
  let { tempo, streak } = practice;
  let change = 0;
  if (result === 'clean') {
    streak += 1;
    if (streak >= practice.streakNeeded && tempo < practice.target) {
      change = Math.min(practice.step, practice.target - tempo);
      tempo += change;
      streak = 0;
    }
  } else {
    streak = 0;
    change = -Math.min(practice.step, Math.max(0, tempo - practice.floor));
    tempo += change;
  }
  let reason;
  if (result === 'stumble') {
    reason = change ? 'one rung back' : 'floor held';
  } else if (change) {
    reason = tempo === practice.target ? 'target reached' : 'rung earned';
  } else if (tempo >= practice.target) {
    reason = 'target held';
  } else {
    reason = `${streak} of ${practice.streakNeeded} clean`;
  }
  const entry = { result, from: practice.tempo, to: tempo, change, reason, turn: practice.turns + 1, streakFrom: practice.streak };
  return { ...practice, tempo, streak, turns: entry.turn, history: [entry, ...practice.history].slice(0, 8) };
}

export function undo(practice) {
  const [latest, ...history] = practice.history;
  if (!latest) return practice;
  return { ...practice, tempo: latest.from, streak: latest.streakFrom,
    turns: Math.max(0, practice.turns - 1), history };
}

// Plan against the audio clock rather than an interval callback. The browser may
// wake this function late; future beats still stay on the original grid.
export function planBeatWindow({ nextAt, beat = 0 }, now, bpm, ahead = 0.1) {
  const seconds = 60 / bpm;
  if (!Number.isFinite(nextAt)) nextAt = now;
  const beats = [];
  // Drop beats whose deadline passed instead of bunching stale clicks together.
  while (nextAt < now) { nextAt += seconds; beat += 1; }
  while (nextAt < now + ahead) {
    beats.push({ at: nextAt, beat });
    nextAt += seconds;
    beat += 1;
  }
  return { beats, nextAt, beat };
}
