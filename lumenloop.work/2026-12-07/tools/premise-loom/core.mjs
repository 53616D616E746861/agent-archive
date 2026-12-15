export function affectedBy(statements, doubtedIds) {
  const seeds = typeof doubtedIds === "string"
    ? [doubtedIds]
    : (doubtedIds ?? []);
  const affected = new Set(seeds);
  let changed = true;
  while (changed) {
    changed = false;
    for (const statement of statements) {
      const supports = statement.supports ?? [];
      const losesSupport = supports.length > 0 && (statement.requires === "any"
        ? supports.every(id => affected.has(id))
        : supports.some(id => affected.has(id)));
      if (losesSupport && !affected.has(statement.id)) {
        affected.add(statement.id);
        changed = true;
      }
    }
  }
  return affected;
}

export function relationLabel(statement, statements) {
  const names = (statement.supports ?? []).map(id => statements.find(item => item.id === id)?.text ?? "Missing statement");
  if (!names.length) return "Independent premise";
  return `${statement.requires === "any" ? "Needs any one of" : "Needs all of"}: ${names.join(" · ")}`;
}

export function normalise(text) {
  return text.trim().replace(/\s+/g, " ");
}
