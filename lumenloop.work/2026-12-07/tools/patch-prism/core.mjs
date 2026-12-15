const MAX_BYTES = 1_000_000;
const MAX_FILES = 500;

export function isLikelyNoise(path) {
  return /(^|\/)(logs?|dist|build|coverage|vendor|node_modules)(\/|$)|\.log$|(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/i.test(path);
}

function cleanPath(raw = '') {
  const path = raw.split('\t')[0].trim().replace(/^"|"$/g, '');
  return path.replace(/^[ab]\//, '') || '(unknown file)';
}

export function parseDiff(source) {
  if (typeof source !== 'string' || !source.trim()) throw new Error('Paste a unified diff first.');
  if (new TextEncoder().encode(source).length > MAX_BYTES) throw new Error('Diff is over the 1 MB local preview limit.');
  const files = [];
  let current = null;
  const begin = path => {
    if (files.length >= MAX_FILES) throw new Error(`Diff contains more than ${MAX_FILES} files.`);
    const cleaned = cleanPath(path);
    current = { path: cleaned, additions: 0, deletions: 0, addedChars: 0, deletedChars: 0, hunks: 0, binary: false, likelyNoise: isLikelyNoise(cleaned), mirrorOf: null, changeKind: 'modified', sourcePath: null };
    Object.defineProperty(current, '_changeLines', { value: [], enumerable: false });
    files.push(current);
  };
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (line.startsWith('diff --git ')) {
      const match = line.match(/^diff --git (?:"a\/(.*?)"|a\/(\S+)) (?:"b\/(.*?)"|b\/(\S+))$/);
      const payload = line.slice(11).trim();
      const secondPath = payload.lastIndexOf(' b/');
      begin(match ? (match[3] || match[4] || match[1] || match[2]) : secondPath >= 0 ? payload.slice(secondPath + 3) : payload);
    } else if (line.startsWith('--- ') && lines[index + 1]?.startsWith('+++ ') && lines[index + 2]?.startsWith('@@')) {
      const oldPath = line.slice(4);
      const newPath = lines[index + 1].slice(4);
      if (!current || cleanPath(newPath) !== current.path) begin(newPath.startsWith('/dev/null') ? oldPath : newPath);
      index++;
    } else if (line.startsWith('+++ ') && current && current.path === '(unknown file)') {
      current.path = cleanPath(line.slice(4));
    } else if (current && line.startsWith('rename from ')) {
      current.changeKind = 'renamed';
      current.sourcePath = cleanPath(line.slice(12));
    } else if (current && line.startsWith('rename to ')) {
      current.path = cleanPath(line.slice(10));
      current.likelyNoise = isLikelyNoise(current.path);
    } else if (current && line.startsWith('copy from ')) {
      current.changeKind = 'copied';
      current.sourcePath = cleanPath(line.slice(10));
    } else if (current && line.startsWith('copy to ')) {
      current.path = cleanPath(line.slice(8));
      current.likelyNoise = isLikelyNoise(current.path);
    } else if (current && line.startsWith('new file mode ')) {
      current.changeKind = 'added';
    } else if (current && line.startsWith('deleted file mode ')) {
      current.changeKind = 'deleted';
    } else if (current && line.startsWith('@@')) {
      current.hunks++;
    } else if (current && (line.startsWith('Binary files ') || line === 'GIT binary patch')) {
      current.binary = true;
    } else if (current && line.startsWith('+') && !line.startsWith('+++')) {
      current.additions++;
      current.addedChars += line.length - 1;
      current._changeLines.push(line);
    } else if (current && line.startsWith('-') && !line.startsWith('---')) {
      current.deletions++;
      current.deletedChars += line.length - 1;
      current._changeLines.push(line);
    }
  }
  if (!files.length) throw new Error('No file patches found. Use unified diff or git diff text.');
  const firstByChange = new Map();
  for (const file of files) {
    if (file.binary || !file._changeLines.length) continue;
    const signature = file._changeLines.join('\n');
    if (firstByChange.has(signature)) file.mirrorOf = firstByChange.get(signature);
    else firstByChange.set(signature, file.path);
  }
  const changed = files.reduce((sum, file) => sum + file.additions + file.deletions, 0);
  return {
    files,
    additions: files.reduce((sum, file) => sum + file.additions, 0),
    deletions: files.reduce((sum, file) => sum + file.deletions, 0),
    changed,
    largest: [...files].sort((a, b) => (b.additions + b.deletions) - (a.additions + a.deletions))[0]
  };
}

export function share(total, amount) {
  return total ? Math.max(1, amount / total * 100) : 100 / Math.max(1, total);
}

export function reviewOrder(files, threshold = 0.8, metric = 'lines') {
  const size = metric === 'chars'
    ? file => file.addedChars + file.deletedChars
    : file => file.additions + file.deletions;
  const ordered = [...files].sort((a, b) =>
    size(b) - size(a) || a.path.localeCompare(b.path));
  const total = ordered.reduce((sum, file) => sum + size(file), 0);
  let covered = 0;
  let count = 0;
  while (count < ordered.length && (total === 0 || covered / total < threshold)) {
    covered += size(ordered[count]);
    count++;
  }
  return { ordered, total, count, covered, fraction: total ? covered / total : 0 };
}

export function movementCounts(files) {
  const movements = files.filter(file => file.changeKind === 'renamed' || file.changeKind === 'copied');
  return {
    total: movements.length,
    zeroArea: movements.filter(file => file.additions + file.deletions === 0).length
  };
}
