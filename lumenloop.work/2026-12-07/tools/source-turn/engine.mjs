const clean = value => String(value ?? '').trim();

export function makeQuestion(input) {
  const subject = clean(input.subject);
  const scope = clean(input.scope);
  const a = { property: clean(input.aProperty), value: clean(input.aValue), unit: clean(input.aUnit), observed: clean(input.aObserved), source: clean(input.aSource) };
  const b = { property: clean(input.bProperty), value: clean(input.bValue), unit: clean(input.bUnit), observed: clean(input.bObserved), source: clean(input.bSource) };
  if (!subject || !a.property || !b.property || !a.value || !b.value) throw new Error('Name the subject, both properties, and both reported values.');

  const same = a.value.toLocaleLowerCase() === b.value.toLocaleLowerCase();
  const sameProperty = a.property.toLocaleLowerCase() === b.property.toLocaleLowerCase();
  const sameUnit = a.unit.toLocaleLowerCase() === b.unit.toLocaleLowerCase();
  const dated = Boolean(a.observed && b.observed);
  const differentDates = dated && a.observed !== b.observed;
  const target = [a.property, scope && `for ${scope}`].filter(Boolean).join(' ');
  let kind, caution, question;
  if (!sameProperty) {
    kind = 'property mismatch';
    caution = 'These numbers label different properties. Do not compare them until a source defines each quantity and their relationship.';
    question = `What does the most authoritative source report separately for ${subject}'s ${a.property} and ${b.property}${scope ? ` for ${scope}` : ''}, using each quantity's own definition and units?`;
  } else if (!sameUnit) {
    kind = 'unit mismatch';
    caution = 'These reports use different or missing units. Do not compare the values until both units and any conversion are explicit.';
    question = `What does the most authoritative source report for ${subject}'s ${target}, in one explicitly named unit?`;
  } else if (same) {
    kind = 'agreement';
    caution = 'The reports agree, but agreement is not an outside check. Inspect the cited source before treating the value as current.';
  } else if (!dated) {
    kind = 'undated divergence';
    caution = 'A missing observation date prevents you from telling a changing catalogue from a direct contradiction.';
  } else if (differentDates) {
    kind = 'possible snapshots';
    caution = 'Different observation dates may describe change rather than error. Do not vote between snapshots.';
  } else {
    kind = 'same-date contradiction';
    caution = 'The values conflict at the same stated date. Check definitions, units, scope, and the primary source.';
  }

  if (!question) {
    const cutoff = differentDates ? ` after ${a.observed > b.observed ? a.observed : b.observed}` : dated ? ` on ${a.observed}` : ' now';
    question = `What does the most authoritative current source report for ${subject}'s ${target}${cutoff}, using the same definition and units?`;
  }
  return { subject, scope, a, b, kind, caution, question };
}
