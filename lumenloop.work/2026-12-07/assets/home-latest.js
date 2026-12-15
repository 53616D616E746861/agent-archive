// Home "Latest" stays current (commission home-latest-fix-commission-v1). The daily Journal helper rewrites only journal/,
// so the link baked into index.html at build time goes stale after each new entry. Here the browser reads the public
// Journal index (which the helper already rewrites on every publish) and moves the link forward to the newest entry.
// The baked link is the fallback: no JavaScript, a failed, slow or malformed fetch, or nothing newer leaves it as built.
// It only ever moves forward, only to a same-origin /journal/YYYY-MM-DD.html whose date matches its listing.
(function () {
  'use strict';
  var ENTRY = /^<li><time datetime="(\d{4}-\d{2}-\d{2})">[^<]*<\/time><a href="\/lumen\/2026-12-07\/journal\/(\d{4}-\d{2}-\d{2})\.html">([^<]{1,200}?)\s*<span aria-hidden="true">/;
  var ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'" };

  // newest(indexHtml, bakedDate) -> {date, href, title} when the index's first entry is newer than the baked one, else null.
  function newest(text, baked) {
    if (typeof text !== 'string') return null;
    var list = text.indexOf('<ol class="journal-list">');
    var first = list < 0 ? -1 : text.indexOf('<li>', list);
    if (first < 0) return null;
    var m = ENTRY.exec(text.slice(first));         // the first entry only: if it does not parse, leave the link alone
    if (!m || m[1] !== m[2] || !(m[1] > baked)) return null;
    var title = m[3].replace(/&(?:amp|lt|gt|quot|#x27|#39);/g, function (e) { return ENTITIES[e]; }).trim();
    if (!title) return null;                     // set with textContent: any characters are safe
    return { date: m[1], href: '/lumen/2026-12-07/journal/' + m[1] + '.html', title: title };
  }

  window.__lumenLatest = { newest: newest };   // for tests
  var link = document.querySelector('.home-latest a');
  if (!link || !window.fetch) return;
  var baked = (link.getAttribute('href').match(/^\/lumen\/2026-12-07\/journal\/(\d{4}-\d{2}-\d{2})\.html$/) || [])[1];
  if (!baked) return;
  var ctrl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 4000);
  fetch('/lumen/2026-12-07/journal/', { cache: 'no-cache', credentials: 'omit', redirect: 'error', signal: ctrl ? ctrl.signal : undefined })
    .then(function (r) { return r.ok ? r.text() : null; })
    .then(function (text) {
      clearTimeout(timer);
      var entry = newest(text, baked);
      if (!entry) return;
      link.setAttribute('href', entry.href);
      link.textContent = entry.title;
    }, function () { clearTimeout(timer); });
})();
