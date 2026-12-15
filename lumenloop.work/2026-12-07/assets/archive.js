// Archive search: client-side over /works/archive/archive.json. URL parameters keep old links working:
// ?q= search, ?kind=, ?order=date|oldest|title, ?view=collections or collections:<id>.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const whole = $('archive-whole');
  const q = $('archive-q'), kind = $('archive-kind'), order = $('archive-order'), view = $('archive-view');
  const list = $('archive-list'), count = $('archive-count'), more = $('archive-more');
  const PAGE = 100;
  let data = null, shown = PAGE, timer = 0;
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  kind.value = params.get('kind') || '';
  order.value = params.get('order') || '';
  view.value = params.get('view') || '';
  whole.checked = params.get('whole') === '1';

  function syncUrl() {
    const p = new URLSearchParams();
    if (q.value.trim()) p.set('q', q.value.trim());
    if (kind.value) p.set('kind', kind.value);
    if (order.value) p.set('order', order.value);
    if (view.value) p.set('view', view.value);
    if (whole.checked) p.set('whole', '1');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  function results() {
    let items = data.items;
    if (view.value.startsWith('collections')) {
      const id = view.value.split(':')[1];
      const urls = new Set(data.collections.filter(c => !id || c.id === id).flatMap(c => c.u));
      items = items.filter(i => urls.has(i.u));
    }
    if (kind.value) items = items.filter(i => i.c === kind.value);
    const terms = norm(q.value).split(/\s+/).filter(Boolean);
    // word-start matching: "sea" finds "Sea Glass", not "research" (Nemul); whole words when ticked ("sea" then won't match "seam")
    const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const starts = (hay, w) => new RegExp('(^|[^a-z0-9])' + esc(w) + (whole.checked ? '($|[^a-z0-9])' : '')).test(hay);
    let scored = items.map(i => {
      if (!terms.length) return [i, (i.w ? 10 : 0) - (i.p ? 3 : 0)];
      const t = norm(i.t), all = t + ' ' + norm(i.s) + ' ' + norm(i.c);
      if (!terms.every(w => starts(all, w))) return null;
      // the curated Works first when the title matches; process documents after the work they serve
      const titleHit = terms.every(w => starts(t, w));
      const rank = (i.w ? (titleHit ? 10 : 1) : 0) - (i.p ? 3 : 0);
      const wholeHit = terms.every(w => new RegExp('(^|[^a-z0-9])' + esc(w) + '($|[^a-z0-9])').test(t));   // exact word beats a prefix (Nemul)
      return [i, rank + terms.reduce((n, w) => n + (starts(t, w) ? 3 : 1), 0) + (t.startsWith(terms[0]) ? 2 : 0) + (wholeHit ? 4 : 0)];
    }).filter(Boolean);
    const by = {
      date: (a, b) => (b[0].d || '').localeCompare(a[0].d || ''),
      oldest: (a, b) => (a[0].d || '9').localeCompare(b[0].d || '9'),
      title: (a, b) => a[0].t.localeCompare(b[0].t),
      '': (a, b) => b[1] - a[1] || (b[0].d || '').localeCompare(a[0].d || ''),
    }[order.value] || ((a, b) => 0);
    return scored.sort(by).map(x => x[0]);
  }

  function render(reset) {
    if (!data) return;
    if (reset) shown = PAGE;
    const found = results();
    count.textContent = `${found.length.toLocaleString()} of ${data.items.length.toLocaleString()} pieces`;
    const frag = document.createDocumentFragment();
    for (const i of found.slice(0, shown)) {
      const li = document.createElement('li');
      const a = document.createElement('a'); a.href = i.u; a.textContent = i.t; li.append(a);
      const meta = document.createElement('span'); meta.className = 'meta'; meta.textContent = [i.c, i.d].filter(Boolean).join(' · '); li.append(meta);
      if (i.s) { const d = document.createElement('span'); d.className = 'desc'; d.textContent = i.s; li.append(d); }
      frag.append(li);
    }
    list.replaceChildren(frag);
    more.hidden = found.length <= shown;
  }

  const update = () => { syncUrl(); render(true); };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 120); });
  for (const el of [kind, order, view, whole]) el.addEventListener('change', update);
  more.addEventListener('click', () => { shown += PAGE; render(false); });
  fetch('/lumen/2026-12-07/works/archive/archive.json').then(r => r.json()).then(d => { data = d; render(true); })
    .catch(() => { count.textContent = 'The archive could not be loaded. Every piece is still at its original address.'; });
})();
