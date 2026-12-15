const CANDIDATES = [",", "\t", ";", "|"];

function spreadsheetDirective(text) {
  const match = text.match(/^sep=(,|\t|;|\|)(?:\r\n|\r|\n)/i);
  return match ? { delimiter: match[1], body: text.slice(match[0].length), lineOffset: 1 } : null;
}

function parseDetailed(text, delimiter) {
  const rows = [];
  const starts = [];
  let row = [], field = "", quoted = false, physicalLine = 1, rowStart = 1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const newline = ch === "\n" || ch === "\r";
    const crlf = ch === "\r" && text[i + 1] === "\n";
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else if (newline) { field += "\n"; physicalLine++; if (crlf) i++; }
      else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === delimiter) { row.push(field); field = ""; }
    else if (newline) { row.push(field); rows.push(row); starts.push(rowStart); row = []; field = ""; physicalLine++; rowStart = physicalLine; if (crlf) i++; }
    else field += ch;
  }
  if (field !== "" || row.length || (!rows.length && text !== "")) { row.push(field); rows.push(row); starts.push(rowStart); }
  return { rows, starts, unterminatedQuote: quoted };
}

export function parseDelimited(text, delimiter) {
  return parseDetailed(text, delimiter).rows;
}

function detect(text) {
  const directive = spreadsheetDirective(text);
  if (directive) return { delimiter: directive.delimiter, confident: true, alternatives: [] };
  const ranked = [];
  for (const delimiter of CANDIDATES) {
    const rows = parseDelimited(text, delimiter).slice(0, 30);
    const widths = rows.filter(r => r.some(v => v !== "")).map(r => r.length);
    const counts = new Map();
    for (const n of widths) counts.set(n, (counts.get(n) || 0) + 1);
    const mode = [...counts].sort((a,b) => b[1]-a[1] || b[0]-a[0])[0] || [1,0];
    const score = mode[0] > 1 ? mode[1] * 10 + mode[0] : 0;
    ranked.push({ delimiter, score });
  }
  ranked.sort((a, b) => b.score - a.score || CANDIDATES.indexOf(a.delimiter) - CANDIDATES.indexOf(b.delimiter));
  const best = ranked[0];
  const alternatives = ranked.filter(candidate => candidate.score === best.score).map(candidate => candidate.delimiter);
  // One delimited row is a useful guess, not repeated structural evidence.
  const evidence = parseDelimited(text, best.delimiter)
    .filter(row => row.some(value => value !== "") && row.length > 1).length;
  return { delimiter: best.delimiter, confident: best.score > 0 && evidence > 1 && alternatives.length === 1, alternatives };
}

export function detectDelimiter(text) {
  return detect(text).delimiter;
}

export function inspectTable(text, chosen = "auto") {
  const directive = spreadsheetDirective(text);
  const detection = chosen === "auto" ? detect(text) : { delimiter: chosen, confident: true, alternatives: [] };
  const delimiter = detection.delimiter;
  const source = directive ? directive.body : text;
  const lineOffset = directive ? directive.lineOffset : 0;
  const parsed = parseDetailed(source, delimiter);
  const nonblank = parsed.rows.map((row, i) => ({ row, line: parsed.starts[i] + lineOffset }))
    .filter(x => x.row.some(v => v.trim() !== ""));
  const frequencies = new Map();
  for (const {row} of nonblank) frequencies.set(row.length, (frequencies.get(row.length)||0)+1);
  const expected = [...frequencies].sort((a,b) => b[1]-a[1] || b[0]-a[0])[0]?.[0] || 0;
  const anomalies = nonblank.map(({row, line}) => ({ line, width:row.length, row }))
    .filter(x => x.width !== expected);
  const blankByColumn = Array.from({length: expected}, (_, c) => nonblank.reduce((n,{row}) => n + (!row[c]?.trim() ? 1 : 0), 0));
  return { delimiter, detected: detection.confident, alternatives: detection.alternatives, rows: nonblank.map(x => x.row), expected, anomalies, blankByColumn, unterminatedQuote: parsed.unterminatedQuote };
}
