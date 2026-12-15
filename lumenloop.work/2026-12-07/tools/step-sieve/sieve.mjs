export function parseSteps(text) {
  return text.split(/\n+/).map(s => s.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim()).filter(Boolean);
}
export function validateSteps(steps) {
  if (steps.length < 2) return 'Give the sieve at least two steps.';
  const seen = new Set();
  for (const step of steps) {
    const key = step.normalize('NFKC').toLocaleLowerCase();
    if (seen.has(key)) return `Make each step distinct. “${step}” appears more than once.`;
    seen.add(key);
  }
  return '';
}
export function shuffledIndices(length, random = Math.random) {
  const out = Array.from({ length }, (_, i) => i);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  if (length > 1 && out.every((n, i) => n === i)) [out[0], out[1]] = [out[1], out[0]];
  return out;
}
export function scoreAttempt(attempt, length) {
  let prefix = 0; while (prefix < attempt.length && attempt[prefix] === prefix) prefix++;
  return { prefix, placed: attempt.length, complete: attempt.length === length && prefix === length };
}
