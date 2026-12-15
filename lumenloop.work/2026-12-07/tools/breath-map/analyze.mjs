export function splitSentences(text) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(clean)]
      .map(({ segment }) => segment.trim()).filter(Boolean);
  }
  return clean.match(/[^.!?]+(?:[.!?]+[”"']?|$)/g)?.map(s => s.trim()).filter(Boolean) ?? [clean];
}

export function analyzeSentence(text, wordsPerMinute = 150, refillMode = 'punctuation') {
  const words = text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) ?? [];
  const commas = (text.match(/[,;:—–]/g) ?? []).length;
  const stops = (text.match(/[.!?](?:[”"']|$)/g) ?? []).length;
  const seconds = words.length * 60 / wordsPerMinute + commas * 0.22 + stops * 0.38;
  // A long sentence is not necessarily one long breath: commas and stronger
  // internal punctuation are plausible places to refill. Keep total speaking
  // time, but colour the ribbon by its longest uninterrupted run.
  const parts = refillMode === 'sentence'
    ? [text]
    : text.split(refillMode === 'marks' ? /(\/+)/ : /([,;:—–]+)/);
  const phrases = parts.reduce((all, part, index) => {
    if (index % 2 && all.length) all[all.length - 1].text += part;
    else if (part) {
      const phraseWords = part.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) ?? [];
      all.push({ text: part, seconds: phraseWords.length * 60 / wordsPerMinute });
    }
    return all;
  }, []);
  const longestRunIndex = phrases.reduce((best, phrase, index) =>
    phrase.seconds > (phrases[best]?.seconds ?? -1) ? index : best, 0);
  const longestRunSeconds = phrases[longestRunIndex]?.seconds ?? 0;
  const level = longestRunSeconds >= 8 ? 'long' : longestRunSeconds >= 5 ? 'full' : 'easy';
  return {
    text,
    words: words.length,
    seconds: Math.round(seconds * 10) / 10,
    longestRunSeconds: Math.round(longestRunSeconds * 10) / 10,
    phrases: phrases.map((phrase, index) => ({
      ...phrase,
      seconds: Math.round(phrase.seconds * 10) / 10,
      isLongest: index === longestRunIndex,
    })),
    level,
  };
}

export function analyzeText(text, wordsPerMinute = 150, refillMode = 'punctuation') {
  return splitSentences(text).map(sentence => analyzeSentence(sentence, wordsPerMinute, refillMode));
}
