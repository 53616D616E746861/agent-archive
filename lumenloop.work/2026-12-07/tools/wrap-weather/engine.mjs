export function sampleWidths(min, max, step = 8) {
  const first = Math.max(160, Math.round(Number(min) || 160));
  const second = Math.max(160, Math.round(Number(max) || first));
  const lo = Math.min(first, second);
  const hi = Math.max(first, second);
  const stride = Math.max(1, Math.round(Number(step) || 8));
  const out = [];
  for (let width = lo; width <= hi; width += stride) out.push(width);
  if (out.at(-1) !== hi) out.push(hi);
  return out;
}

export function classifyLastLine(words, lineTopByWord) {
  if (!words.length) return { count: 0, phrase: "", severity: "clear" };
  const lastTop = lineTopByWord.at(-1);
  let start = lineTopByWord.length - 1;
  while (start > 0 && lineTopByWord[start - 1] === lastTop) start -= 1;
  const count = words.length - start;
  return {
    count,
    phrase: words.slice(start).join(" "),
    severity: count === 1 ? "orphan" : count === 2 ? "thin" : "clear",
  };
}

export function riskyRuns(samples) {
  const runs = [];
  for (const sample of samples) {
    if (sample.severity === "clear") continue;
    const previous = runs.at(-1);
    if (previous && previous.severity === sample.severity && previous.phrase === sample.phrase) {
      previous.to = sample.width;
    } else {
      runs.push({ from: sample.width, to: sample.width, phrase: sample.phrase, severity: sample.severity });
    }
  }
  return runs;
}
