export const TOKENS = ['knock', 'glow', 'hush'];
const STEP_MS = { opening: 0, quick: 150, steady: 260, hesitant: 420 };
const BREATH_MS = 460;

export function freshNest() {
  return { openings: Object.fromEntries(TOKENS.map(t => [t, 0])), turns: {}, boundaries: {}, phrases: 0, last: [] };
}

export function teach(nest, phrase) {
  if (!Array.isArray(phrase) || phrase.length !== 4 || phrase.some(t => !TOKENS.includes(t))) throw new Error('A lesson must contain four known gestures.');
  const next = structuredClone(nest);
  next.openings[phrase[0]]++;
  for (let i = 0; i < phrase.length - 1; i++) {
    const a = phrase[i], b = phrase[i + 1];
    next.turns[a] ??= Object.fromEntries(TOKENS.map(t => [t, 0]));
    next.turns[a][b]++;
  }
  // The end teaches how the creature begins again.
  const tail = phrase[3];
  next.turns[tail] ??= Object.fromEntries(TOKENS.map(t => [t, 0]));
  next.turns[tail][phrase[0]]++;
  next.boundaries[tail] ??= Object.fromEntries(TOKENS.map(t => [t, 0]));
  next.boundaries[tail][phrase[0]]++;
  next.phrases++;
  next.last = [...phrase];
  return next;
}

export function replay(phrases) {
  if (!Array.isArray(phrases)) throw new Error('Lessons must be an array.');
  return phrases.reduce((nest, phrase) => teach(nest, phrase), freshNest());
}

function winner(scores, salt = 0) {
  const top = Math.max(...TOKENS.map(t => scores?.[t] ?? 0));
  const tied = TOKENS.filter(t => (scores?.[t] ?? 0) === top);
  return tied[salt % tied.length];
}

export function answerTrace(nest, length = 6) {
  if (!nest.phrases) return [];
  // Begin by answering the player's newest opening, then let the accumulated
  // turn counts carry the phrase. This keeps a fresh lesson audible even after
  // an earlier habit has become strong.
  const out = [{ token: nest.last[0], pace: 'opening', breath: false, count: null, total: null, at: 0 }];
  const used = {};
  while (out.length < length) {
    const from = out.at(-1).token;
    const learned = nest.turns[from];
    let next, count = 0, total = 0;
    if (learned && Object.values(learned).some(Boolean)) {
      // A reply should voice competing learned turns, not get trapped forever
      // in the locally strongest two-token loop. Within this one reply, using
      // an edge spends one tier of its evidence; nothing random or unlearned is
      // introduced.
      const max = Math.max(...TOKENS.map(t => learned[t] ?? 0));
      const scores = Object.fromEntries(TOKENS.map(t => {
        const count = learned[t] ?? 0;
        const times = used[`${from}:${t}`] ?? 0;
        return [t, count ? count - times * max : -Infinity];
      }));
      next = winner(scores, nest.phrases + out.length);
      count = learned[next] ?? 0;
      total = TOKENS.reduce((sum, token) => sum + (learned[token] ?? 0), 0);
      const edge = `${from}:${next}`;
      used[edge] = (used[edge] ?? 0) + 1;
    } else next = winner(nest.openings, nest.phrases + out.length);
    const share = total ? count / total : 0;
    const pace = share >= .75 && count >= 2 ? 'quick' : share >= .5 ? 'steady' : 'hesitant';
    // Repeatedly taught lesson seams become breaths, preserving phrase shape.
    const boundaryCount = nest.boundaries?.[from]?.[next] ?? 0;
    const breath = boundaryCount > 0 && boundaryCount * 2 >= count;
    // Absolute arrival time makes learned seams felt: later gestures inherit
    // every earlier pause rather than merely wearing a label.
    const at = out.at(-1).at + STEP_MS[pace] + (breath ? BREATH_MS : 0);
    out.push({ token: next, pace, breath, count, total, at });
  }
  return out;
}

export function answer(nest, length = 6) {
  return answerTrace(nest, length).map(step => step.token);
}

export function accent(nest) {
  if (!nest.phrases) return 'No accent yet.';
  const opening = winner(nest.openings, nest.phrases - 1);
  let best = null;
  for (const from of TOKENS) for (const to of TOKENS) {
    const count = nest.turns[from]?.[to] ?? 0;
    if (!best || count > best.count) best = { from, to, count };
  }
  return `Answers your latest ${nest.last[0]} opening; learned favorite opening is ${opening}. Strongest turn: ${best.from} → ${best.to} (${best.count}).`;
}

export function anticipate(nest, phrase) {
  if (!nest.phrases || !phrase.length) return null;
  const from = phrase.at(-1);
  const learned = nest.turns[from];
  const total = TOKENS.reduce((sum, token) => sum + (learned?.[token] ?? 0), 0);
  if (!total) return null;
  const token = winner(learned, nest.phrases + phrase.length);
  return { from, token, count: learned[token], total };
}
