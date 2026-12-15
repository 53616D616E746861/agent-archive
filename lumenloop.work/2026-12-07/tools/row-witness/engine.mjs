export function parseTable(text) {
  const rows = text.replace(/\r\n?/g, '\n').split('\n');
  if (rows.at(-1) === '') rows.pop();
  return rows.map((line, index) => ({ index: index + 1, cells: line.split('\t') }));
}

export function compareTables(beforeText, afterText, keyColumn = 0) {
  const before = parseTable(beforeText), after = parseTable(afterText);
  const index = rows => {
    const map = new Map(), duplicates = [];
    for (const row of rows) {
      const key = row.cells[keyColumn] ?? '';
      if (!key) duplicates.push({ key: '(blank)', row: row.index });
      else if (map.has(key)) duplicates.push({ key, row: row.index });
      else map.set(key, row);
    }
    return { map, duplicates };
  };
  const a = index(before), b = index(after), changed = [], removed = [], added = [];
  const valid = a.duplicates.length === 0 && b.duplicates.length === 0;
  if (!valid) return { beforeCount: before.length, afterCount: after.length, valid, duplicates: { before: a.duplicates, after: b.duplicates }, changed, removed, added };
  for (const [key, oldRow] of a.map) {
    const newRow = b.map.get(key);
    if (!newRow) { removed.push({ key, row: oldRow.index }); continue; }
    const width = Math.max(oldRow.cells.length, newRow.cells.length);
    const cells = [];
    for (let column = 0; column < width; column++) {
      const beforePresent = column < oldRow.cells.length, afterPresent = column < newRow.cells.length;
      const oldValue = oldRow.cells[column] ?? '', newValue = newRow.cells[column] ?? '';
      if (oldValue !== newValue || beforePresent !== afterPresent) cells.push({ column: column + 1, before: oldValue, after: newValue, beforePresent, afterPresent });
    }
    if (cells.length) changed.push({ key, beforeRow: oldRow.index, afterRow: newRow.index, cells });
  }
  for (const [key, row] of b.map) if (!a.map.has(key)) added.push({ key, row: row.index });
  return { beforeCount: before.length, afterCount: after.length, valid, duplicates: { before: a.duplicates, after: b.duplicates }, changed, removed, added };
}
