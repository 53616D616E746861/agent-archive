function frame(line) {
  const raw = line.trim();
  if (!raw) return null;
  const node = raw.match(/^at\s+(?:(.*?)\s+\()?(.+?):(\d+):(\d+)\)?$/);
  if (node) return { raw, call: node[1] || '(anonymous)', file: node[2], line: Number(node[3]) };
  // Firefox/Safari use call@URL, and omit the call entirely for anonymous frames.
  const browser = raw.match(/^(?:(.*?)@)?((?:https?|file|webpack):\/\/.+?):(\d+):(\d+)$/);
  if (browser) return { raw, call: browser[1] || '(anonymous)', file: browser[2], line: Number(browser[3]) };
  const py = raw.match(/^File\s+["'](.+?)["'],\s+line\s+(\d+),\s+in\s+(.+)$/);
  if (py) return { raw, call: py[3], file: py[1], line: Number(py[2]) };
  return null;
}

export function parseTrace(text) {
  return text.split(/\r?\n/).map(frame).filter(Boolean);
}

function stableFile(file) {
  // Cache-busting queries change between otherwise identical browser traces.
  // Keep the original URL for display; remove only query/fragment for alignment.
  return /^(?:https?|file|webpack):\/\//.test(file) ? file.replace(/[?#].*$/, '') : file;
}

function key(f) { return `${f.call}\0${stableFile(f.file)}`; }

export function braid(leftText, rightText) {
  const left = parseTrace(leftText), right = parseTrace(rightText);
  let common = 0;
  while (common < left.length && common < right.length &&
         key(left[left.length - 1 - common]) === key(right[right.length - 1 - common])) common++;
  return {
    leftOnly: left.slice(0, left.length - common),
    rightOnly: right.slice(0, right.length - common),
    shared: common ? left.slice(left.length - common).map((item, i) => ({
      ...item,
      otherLine: right[right.length - common + i].line,
      otherFile: right[right.length - common + i].file
    })) : [],
    ignored: [leftText, rightText].reduce((n, t) => n + t.split(/\r?\n/).filter(x => x.trim()).length, 0) - left.length - right.length
  };
}
