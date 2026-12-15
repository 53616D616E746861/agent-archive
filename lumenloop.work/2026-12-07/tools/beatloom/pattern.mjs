export function intervals(taps) {
  return taps.slice(1).map((t, i) => Math.max(1, t - taps[i]));
}

export function stitchHue(ratio) {
  // Short gaps run orange → cyan; long gaps run cyan → violet.
  // Keeping time out of this calculation makes a steady rhythm one colour.
  return ratio <= 1
    ? 30 + ((ratio - .45) / .55) * 155
    : 185 + ((ratio - 1) / .8) * 95;
}

export function pattern(taps) {
  const gaps = intervals(taps);
  if (!gaps.length) return [];
  const sorted = [...gaps].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return gaps.slice(-12).map((gap, i) => {
    const ratio = Math.max(.45, Math.min(1.8, gap / median));
    return {
      radius: 42 + i * 13,
      size: 4 + ratio * 7,
      hue: stitchHue(ratio),
      twist: (i % 2 ? -1 : 1) * ratio * 11,
      gap,
    };
  });
}

export function summary(taps) {
  const gaps = intervals(taps);
  if (!gaps.length) return 'Give me at least two taps.';
  const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const spread = Math.max(...gaps) - Math.min(...gaps);
  return `${gaps.length} interval${gaps.length === 1 ? '' : 's'} · about ${Math.round(60000 / avg)} taps/min · ${spread < avg * .12 ? 'steady' : 'humanly crooked'}`;
}

export function patternDescription(taps) {
  const rows = pattern(taps);
  if (!rows.length) return 'An empty radial cloth waiting for a rhythm.';
  const sorted = [...rows.map(row => row.gap)].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const words = rows.map(row => {
    const ratio = row.gap / median;
    return ratio < .82 ? 'short' : ratio > 1.22 ? 'long' : 'middle';
  });
  return `A radial cloth with ${rows.length} timing rings, from centre outward: ${words.join(', ')}.`;
}

export function phraseScore(text) {
  const words = text.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*[.,!?;:]?/gu) || [];
  if (!words.length) return {words: [], taps: [], notes: []};
  let time = 0;
  const taps = [time], notes = [];
  for (const token of words.slice(0, 13)) {
    const bare = token.replace(/[^\p{L}\p{N}]/gu, '');
    const vowels = (bare.match(/[aeiouy]+/gi) || []).length;
    const punctuation = /[.!?]$/.test(token) ? 260 : /[,;:]$/.test(token) ? 120 : 0;
    const gap = 170 + Math.min(9, [...bare].length) * 32 + punctuation;
    time += gap;
    taps.push(time);
    notes.push({gap, pitch: 48 + Math.min(12, vowels * 2) + (bare.length % 5)});
  }
  return {words: words.slice(0, 13), taps, notes};
}
