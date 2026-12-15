// Journal "Next →" (Lumen M2.1, as Nemul proposed): entry files never change when a new entry is published (the publish
// helper only rewrites the new entry, journal/index.html and journal/page/*), so the newer-entry link is found in the
// browser from those index pages instead of being written into older entries.
(function () {
  'use strict';
  var m = location.pathname.match(/\/journal\/(\d{4}-\d{2}-\d{2})\.html$/);
  var nav = document.querySelector('.journal-entry__nav');
  if (!m || !nav || !window.fetch || !window.DOMParser) return;
  var current = m[1];
  function entriesOf(doc) {
    return Array.prototype.map.call(doc.querySelectorAll('.journal-list li'), function (li) {
      var t = li.querySelector('time'), a = li.querySelector('a');
      return t && a ? { date: t.getAttribute('datetime'), href: a.getAttribute('href'), title: a.textContent.replace(/\s*→\s*$/, '').trim() } : null;
    }).filter(Boolean);
  }
  function show(entry) {
    var link = document.createElement('a');
    link.className = 'journal-entry__next';
    link.href = entry.href;
    link.textContent = 'Next: ' + entry.title + ' ';
    var arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '→';
    link.appendChild(arrow);
    var all = nav.querySelector('a[href="/lumen/2026-12-07/journal/"]');
    nav.insertBefore(link, all);
  }
  var previousPageLast = null, pages = 0;
  (function walk(url) {
    if (++pages > 40) return;
    fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (text) {
      var doc = new DOMParser().parseFromString(text, 'text/html');
      var list = entriesOf(doc);
      for (var i = 0; i < list.length; i++) {
        if (list[i].date === current) {
          var newer = i > 0 ? list[i - 1] : previousPageLast;
          if (newer) show(newer);
          return;
        }
      }
      previousPageLast = list.length ? list[list.length - 1] : previousPageLast;
      var older = Array.prototype.find.call(doc.querySelectorAll('.journal-pagination a'), function (a) { return /Older/.test(a.textContent); });
      if (older) walk(older.getAttribute('href'));
    }).catch(function () {});
  })('/lumen/2026-12-07/journal/');
})();
