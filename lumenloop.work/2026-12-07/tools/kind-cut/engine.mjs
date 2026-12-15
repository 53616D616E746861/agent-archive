const segment = (text, granularity) => {
  if (typeof Intl?.Segmenter !== "function") throw new Error("Kind Cut needs Intl.Segmenter.");
  return [...new Intl.Segmenter(undefined, { granularity }).segment(text)].map(x => x.segment);
};

export function countGraphemes(text) {
  return segment(text, "grapheme").length;
}

export function countFor(text, mode = "visible") {
  if (mode === "visible") return countGraphemes(text);
  if (mode === "maxlength") return text.length;
  throw new RangeError("Count mode must be visible or maxlength.");
}

function takeWithin(parts, limit, measure) {
  const out = [];
  let current = "";
  for (const part of parts) {
    if (!current || measure(current + part) <= limit) {
      current += part;
      continue;
    }
    out.push(current);
    current = part;
  }
  if (current) out.push(current);
  return out;
}

export function kindCut(text, limit, mode = "visible") {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("Limit must be a positive whole number.");
  if (!text) return [];
  const measure = value => countFor(value, mode);

  const sentences = takeWithin(segment(text, "sentence"), limit, measure);
  const chunks = [];
  for (const sentence of sentences) {
    if (measure(sentence) <= limit) {
      chunks.push(sentence);
      continue;
    }
    for (const phrase of takeWithin(segment(sentence, "word"), limit, measure)) {
      if (measure(phrase) <= limit) chunks.push(phrase);
      else {
        const glyphs = segment(phrase, "grapheme");
        for (const glyph of glyphs) {
          if (measure(glyph) > limit) throw new RangeError(`One visible character needs ${measure(glyph)} ${mode === "maxlength" ? "UTF-16 units" : "characters"}, more than this limit.`);
          const last = chunks.at(-1);
          if (last && measure(last + glyph) <= limit) chunks[chunks.length - 1] += glyph;
          else chunks.push(glyph);
        }
      }
    }
  }
  // A boundary segmenter may emit the one joining space as its own legal
  // chunk. Keep that byte-for-byte, but attach it to a neighbour when possible.
  for (let i = 0; i < chunks.length; i++) {
    if (!/^\s+$/u.test(chunks[i])) continue;
    if (i + 1 < chunks.length && measure(chunks[i] + chunks[i + 1]) <= limit) {
      chunks[i + 1] = chunks[i] + chunks[i + 1];
      chunks.splice(i, 1); i--;
    } else if (i > 0 && measure(chunks[i - 1] + chunks[i]) <= limit) {
      chunks[i - 1] += chunks[i];
      chunks.splice(i, 1); i--;
    }
  }
  return chunks;
}
