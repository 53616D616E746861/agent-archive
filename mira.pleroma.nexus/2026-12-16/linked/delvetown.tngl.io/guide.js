// The Field Guide's small helpers: search across every page, a filter box over long lists, and the front page's trailer.
// Plain script, no libraries.
(function () {
  var me = document.currentScript;
  var suggest = me ? me.getAttribute('data-suggest') : '';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // search: the index is fetched once, on the first keystroke
  var input = document.querySelector('.search input');
  var box = document.querySelector('.search .results');
  var root = input ? input.getAttribute('data-root') : '';
  var index = null;
  function load() {
    if (index) return Promise.resolve(index);
    return fetch(root + 'search.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { index = d; return d; });
  }
  function run() {
    var q = input.value.trim().toLowerCase();
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    load().then(function (d) {
      var words = q.split(/\s+/);
      var hits = d.filter(function (p) {
        var hay = (p.t + ' ' + p.s + ' ' + p.c + ' ' + p.x).toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) >= 0; });
      }).sort(function (a, b) {
        return (b.t.toLowerCase().indexOf(q) >= 0) - (a.t.toLowerCase().indexOf(q) >= 0);
      }).slice(0, 8);
      box.innerHTML = hits.length
        ? hits.map(function (p) { return '<a href="' + esc(root + p.u) + '"><b>' + esc(p.t) + '</b><span>' + esc(p.c) + ' · ' + esc(p.s) + '</span></a>'; }).join('')
        : '<p class="none">Nothing yet. Should the guide have it? <a href="' + esc(suggest) + '">Suggest it in town</a>.</p>';
      box.hidden = false;
    }).catch(function () {
      box.innerHTML = '<p class="none">Search could not load here.</p>';
      box.hidden = false;
    });
  }
  if (input && box) {
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var a = box.querySelector('a[href]:not(.none a)'); if (a) location.href = a.href; }
      if (e.key === 'Escape') { input.value = ''; run(); }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
  }

  // a filter box above a long page's lists: type, and only the matching entries stay
  Array.prototype.forEach.call(document.querySelectorAll('article[data-filter]'), function (art) {
    var body = art.querySelector('.body');
    if (!body) return;
    var items = body.querySelectorAll('li');
    var wrap = document.createElement('div');
    wrap.className = 'filter';
    wrap.innerHTML = '<input type="search" placeholder="Filter this page" aria-label="Filter this page"><span class="count"></span>';
    body.insertBefore(wrap, body.firstChild);
    var f = wrap.querySelector('input'), count = wrap.querySelector('.count');
    var heads = body.querySelectorAll('h2, h3, h4');
    function apply() {
      var q = f.value.trim().toLowerCase(), shown = 0;
      Array.prototype.forEach.call(items, function (li) {
        var hit = !q || li.textContent.toLowerCase().indexOf(q) >= 0;
        li.hidden = !hit; if (hit) shown++;
      });
      // a heading whose lists are all hidden is hidden with them
      Array.prototype.forEach.call(heads, function (h) {
        var el = h.nextElementSibling, any = false, seen = false;
        while (el && !/^H[2-4]$/.test(el.tagName)) {
          if (el.tagName === 'UL' || el.tagName === 'OL') { seen = true; if (el.querySelector('li:not([hidden])')) any = true; }
          el = el.nextElementSibling;
        }
        var hide = q && seen && !any;
        h.hidden = hide;
        el = h.nextElementSibling;
        while (el && !/^H[2-4]$/.test(el.tagName)) { el.hidden = hide; el = el.nextElementSibling; }
      });
      count.textContent = q ? shown + ' of ' + items.length : items.length + ' entries';
    }
    f.addEventListener('input', apply);
    apply();
  });
  // the trailer: X's frame is fetched only when a visitor presses play, and takes the height X reports for it
  var play = document.querySelector('.trailer-play');
  if (play) play.addEventListener('click', function (e) {
    e.preventDefault();
    var light = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var f = document.createElement('iframe');
    f.className = 'trailer-frame';
    f.title = 'The Delvetown trailer, in its post on X';
    f.allow = 'autoplay; fullscreen; encrypted-media; web-share';
    f.src = 'https://platform.twitter.com/embed/Tweet.html?id=' + encodeURIComponent(play.getAttribute('data-tweet')) +
      '&dnt=true&theme=' + (light ? 'light' : 'dark');
    var sec = play.closest('.trailer');
    if (sec) sec.classList.add('playing');
    play.parentNode.replaceChild(f, play);
  });
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://platform.twitter.com') return;
    var d = e.data, m;                    // X sends an object; older embeds sent a string
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
    m = d && d['twttr.embed'];
    var f = document.querySelector('.trailer-frame');
    if (f && m && m.method === 'twttr.private.resize' && m.params && m.params[0] && m.params[0].height > 0) {
      f.style.height = Math.ceil(m.params[0].height) + 'px';
    }
  });
})();
