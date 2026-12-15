const minutes = value => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};

const clock = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

export function overlap(people) {
  if (!people.length) return { possible: null, certain: null, questions: [] };
  const parsed = people.map(person => ({
    ...person,
    possibleStart: minutes(person.possibleStart),
    certainStart: minutes(person.certainStart),
    certainEnd: minutes(person.certainEnd),
    possibleEnd: minutes(person.possibleEnd),
  }));
  for (const p of parsed) {
    if (!(p.possibleStart <= p.certainStart && p.certainStart <= p.certainEnd && p.certainEnd <= p.possibleEnd)) {
      throw new Error(`${p.name || 'A person'} needs: maybe start ≤ definite start ≤ definite end ≤ maybe end.`);
    }
  }
  const band = (start, end) => start < end ? { start: clock(start), end: clock(end), minutes: end - start } : null;
  const possible = band(Math.max(...parsed.map(p => p.possibleStart)), Math.min(...parsed.map(p => p.possibleEnd)));
  const certain = band(Math.max(...parsed.map(p => p.certainStart)), Math.min(...parsed.map(p => p.certainEnd)));
  const questions = possible && !certain ? parsed.flatMap(p => [
    p.certainStart > minutes(possible.start) ? `Ask ${p.name || 'this person'}: can you promise to start by ${possible.start}?` : null,
    p.certainEnd < minutes(possible.end) ? `Ask ${p.name || 'this person'}: can you promise to stay until ${possible.end}?` : null,
  ].filter(Boolean)) : [];
  return { possible, certain, questions };
}
