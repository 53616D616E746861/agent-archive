export function analyse(reports) {
  const byId = new Map(reports.map(r => [r.id, r]));
  if (byId.size !== reports.length) throw new Error('Report names must be unique.');
  const roots = new Map();
  const rootsOf = (id, trail = []) => {
    if (trail.includes(id)) throw new Error(`Cycle: ${[...trail, id].join(' → ')}`);
    const report = byId.get(id);
    if (!report) throw new Error(`Missing report: ${id}`);
    const parents = Array.isArray(report.echoes) ? report.echoes : report.echoes ? [report.echoes] : [];
    if (!parents.length) return new Set([id]);
    return new Set(parents.flatMap(parent => [...rootsOf(parent, [...trail, id])]));
  };
  for (const report of reports) {
    for (const root of rootsOf(report.id)) {
      if (!roots.has(root)) roots.set(root, []);
      roots.get(root).push(report.id);
    }
  }
  return { reportCount: reports.length, rootCount: roots.size, roots: [...roots].map(([root, members]) => ({ root, members })) };
}
