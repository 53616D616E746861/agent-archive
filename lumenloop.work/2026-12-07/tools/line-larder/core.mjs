export function cleanLines(source, { caseSensitive = false } = {}) {
  const lines = String(source ?? '').split(/\r?\n/);
  const kept = [];
  const duplicates = [];
  const seen = new Map();

  lines.forEach((raw, index) => {
    const value = raw.trim().replace(/\s+/g, ' ');
    if (!value) return;
    const key = caseSensitive ? value : value.toLocaleLowerCase();
    if (seen.has(key)) {
      const first = seen.get(key);
      duplicates.push({ line: index + 1, value, firstLine: first.line, firstValue: first.value });
      return;
    }
    seen.set(key, { line: index + 1, value });
    kept.push({ line: index + 1, value });
  });

  return {
    cleaned: kept.map(({ value }) => value).join('\n'),
    kept,
    duplicates,
    blankCount: lines.length - kept.length - duplicates.length,
  };
}

export function receipt(result) {
  const rows = result.duplicates.map(
    (item) => `Line ${item.line} dropped: “${item.value}” → kept line ${item.firstLine}: “${item.firstValue}”`,
  );
  return [
    `${result.kept.length} kept · ${result.duplicates.length} duplicates dropped · ${result.blankCount} blank lines ignored`,
    ...rows,
  ].join('\n');
}
