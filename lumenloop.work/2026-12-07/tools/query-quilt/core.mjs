export function inspectQuery(input) {
  const raw = extractQuery(String(input ?? '').trim());
  if (!raw) return { raw: '', rows: [], warnings: ['No query parameters found.'] };
  const warnings = [];
  const rows = raw.split('&').map((part, index) => {
    const cut = part.indexOf('=');
    const rawKey = cut < 0 ? part : part.slice(0, cut);
    const rawValue = cut < 0 ? '' : part.slice(cut + 1);
    const key = decode(rawKey, false, warnings, index);
    const value = decode(rawValue, false, warnings, index);
    const formKey = decode(rawKey, true, warnings, index);
    const formValue = decode(rawValue, true, warnings, index);
    return { index: index + 1, rawKey, rawValue, key, value, formKey, formValue, hasEquals: cut >= 0,
      emptySegment: part === '',
      plusAmbiguous: /\+/.test(rawKey + rawValue) && (key !== formKey || value !== formValue) };
  });
  const literalCounts = new Map(), formCounts = new Map();
  for (const row of rows) {
    if (row.emptySegment) continue;
    literalCounts.set(row.key, (literalCounts.get(row.key) || 0) + 1);
    formCounts.set(row.formKey, (formCounts.get(row.formKey) || 0) + 1);
  }
  for (const row of rows) {
    row.duplicate = !row.emptySegment && literalCounts.get(row.key) > 1;
    row.formDuplicate = !row.emptySegment && formCounts.get(row.formKey) > 1;
  }
  if (rows.some(r => r.plusAmbiguous)) warnings.push('A + can mean a literal plus or a space in form encoding; both readings are shown.');
  if (rows.some(r => r.duplicate)) warnings.push('Duplicate keys are preserved in source order.');
  if (rows.some(r => r.formDuplicate && !r.duplicate)) warnings.push('Some distinct literal keys collide under form-style decoding; both readings are shown.');
  if (rows.some(r => r.emptySegment)) warnings.push('Empty query segments between or beside & separators are shown, but many parsers ignore them.');
  if (rows.some(r => !r.hasEquals && !r.emptySegment)) warnings.push('A bare key is distinct from an explicit empty value.');
  return { raw, rows, warnings: [...new Set(warnings)] };
}

function extractQuery(text) {
  const q = text.indexOf('?');
  if (q < 0 && /^[a-z][a-z\d+.-]*:\/\//i.test(text)) return '';
  let value = q >= 0 ? text.slice(q + 1) : text.replace(/^\?/, '');
  const hash = value.indexOf('#');
  if (hash >= 0) value = value.slice(0, hash);
  return value;
}

function decode(value, form, warnings, index) {
  try { return decodeURIComponent(form ? value.replace(/\+/g, ' ') : value); }
  catch { warnings.push(`Part ${index + 1} contains invalid percent encoding; undecoded text is shown.`); return form ? value.replace(/\+/g, ' ') : value; }
}
