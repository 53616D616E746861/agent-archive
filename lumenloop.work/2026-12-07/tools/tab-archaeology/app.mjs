const source = document.querySelector('#source');
const report = document.querySelector('#report');

function accessibleName(el) {
  const labelled = el.getAttribute('aria-label')?.trim();
  if (labelled) return labelled;
  const ids = el.getAttribute('aria-labelledby')?.trim().split(/\s+/).filter(Boolean) || [];
  const byIds = ids.map(id => el.ownerDocument.getElementById(id)?.textContent?.trim()).filter(Boolean).join(' ');
  if (byIds) return byIds;
  if (el.id) {
    const label = [...el.ownerDocument.querySelectorAll('label')].find(node => node.htmlFor === el.id);
    if (label?.textContent.trim()) return label.textContent.trim();
  }
  const wrappingLabel = el.closest('label');
  if (wrappingLabel?.textContent.trim()) return wrappingLabel.textContent.trim();
  if (el.tagName === 'INPUT' && ['button', 'submit', 'reset'].includes((el.type || '').toLowerCase())) {
    return (el.value || (el.type === 'reset' ? 'Reset' : 'Submit')).trim();
  }
  if (el.tagName === 'IMG' && el.alt) return el.alt.trim();
  return (el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ');
}

function excludedBecause(el) {
  if (el.matches('input[type="hidden"]')) return 'input type="hidden"';
  if (el.hasAttribute('disabled')) return 'disabled';
  if (el.getAttribute('tabindex') === '-1') return 'tabindex -1';
  if (el.closest('[hidden]')) return 'inside hidden content';
  if (el.closest('[inert]')) return 'inside inert content';
  if (el.closest('[aria-hidden="true"]')) return 'inside aria-hidden content';
  if ([...el.closest('details:not([open])')?.children || []].length && el.tagName !== 'SUMMARY') return 'inside closed details';
  const disabledFieldset = el.closest('fieldset[disabled]');
  if (disabledFieldset && !disabledFieldset.querySelector(':scope > legend')?.contains(el)) return 'inside disabled fieldset';
  const inlineHidden = [...function* () { for (let n=el; n; n=n.parentElement) yield n; }()]
    .some(n => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\s*(?:;|$)/i.test(n.getAttribute('style') || ''));
  if (inlineHidden) return 'hidden by inline style';
  return '';
}

function stylesheetHidden(el, view) {
  for (let node = el; node; node = node.parentElement) {
    const style = view.getComputedStyle(node);
    if (style.display === 'none') return 'hidden by stylesheet (display: none)';
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return `hidden by stylesheet (visibility: ${style.visibility})`;
  }
  return '';
}

function inertDocument(html) {
  return new Promise(resolve => {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    parsed.querySelectorAll('script,object,embed').forEach(node => node.remove());
    parsed.querySelectorAll('*').forEach(node => [...node.attributes]
      .filter(attr => attr.name.toLowerCase().startsWith('on'))
      .forEach(attr => node.removeAttribute(attr.name)));
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-same-origin'); // CSS runs; pasted scripts cannot.
    frame.srcdoc = parsed.documentElement.outerHTML;
    frame.addEventListener('load', () => resolve({ doc: frame.contentDocument, view: frame.contentWindow, frame }), { once: true });
    document.body.append(frame);
  });
}

async function excavate(html) {
  const { doc, view, frame } = await inertDocument(html);
  const selectors = 'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"],audio[controls],video[controls]';
  const candidates = [...doc.querySelectorAll(selectors)];
  const reasonFor = el => excludedBecause(el) || stylesheetHidden(el, view);
  const omitted = candidates.map(el => ({ el, reason: reasonFor(el) })).filter(row => row.reason);
  const nodes = candidates.filter(el => !reasonFor(el));
  const rows = nodes.map((el, sourceIndex) => ({
    el, sourceIndex, tabindex: Number.parseInt(el.getAttribute('tabindex') || '0', 10) || 0,
    name: accessibleName(el),
    nested: Boolean(el.parentElement?.closest(selectors)),
  })).sort((a,b) => (a.tabindex > 0 ? 0 : 1) - (b.tabindex > 0 ? 0 : 1) || (a.tabindex > 0 ? a.tabindex - b.tabindex : a.sourceIndex - b.sourceIndex));
  frame.remove();
  return { rows, omitted };
}

function esc(value) { const span=document.createElement('span'); span.textContent=String(value); return span.innerHTML; }
async function render() {
  const { rows, omitted } = await excavate(source.value);
  const unnamed = rows.filter(row => !row.name).length;
  const traps = rows.filter(row => row.nested || row.tabindex > 0).length;
  report.innerHTML = `<div class="summary"><strong>${rows.length} Tab stop${rows.length === 1 ? '' : 's'}</strong> · ${unnamed} unnamed · ${traps} structure/order warning${traps === 1 ? '' : 's'} · ${omitted.length} omitted</div>` +
    (rows.length ? `<ol>${rows.map((row,i) => `<li class="step"><span class="n">${i+1}</span><div><div><code>&lt;${row.el.tagName.toLowerCase()}&gt;</code> <span class="name">${esc(row.name || 'No accessible name found')}</span></div><div class="muted">source position ${row.sourceIndex+1}${row.tabindex ? ` · tabindex ${row.tabindex}` : ''}</div>${row.tabindex > 0 ? '<div class="warning">Positive tabindex jumps ahead of source order.</div>' : ''}${row.nested ? '<div class="warning">Interactive element nested inside another interactive element; browser and assistive-technology behavior may diverge.</div>' : ''}${!row.name ? '<div class="warning">No name detected.</div>' : ''}</div></li>`).join('')}</ol>` : '<p class="empty">No likely Tab stops found.</p>') +
    (omitted.length ? `<details class="omitted"><summary>${omitted.length} candidate${omitted.length === 1 ? '' : 's'} omitted from the route</summary><ul>${omitted.map(row => `<li><code>&lt;${row.el.tagName.toLowerCase()}&gt;</code> — ${esc(row.reason)}</li>`).join('')}</ul></details>` : '');
}
document.querySelector('#dig').addEventListener('click', render);
render();
