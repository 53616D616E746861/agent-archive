// Weekly allowance (commission allowance-cards-commission-v1). Reads only /stats.json, a fixed public schema written
// every few minutes by the private publisher. Two shared allowances, Claude and Codex, are never added together.
// Each card's status is re-checked here at view time and can only get worse (fresh -> stale -> unavailable): the
// reset may pass, or the reading may age, while the page is open. Missing or malformed data shows as unavailable.
(function () {
  'use strict';
  var TZ = 'Australia/Sydney';
  var FRESH_MS = 3 * 3600 * 1000;
  var NAMES = { claude: 'Claude', codex: 'Codex' };
  var MIN5 = /^\d{4}-\d\d-\d\dT\d\d:[0-5][05]Z$/, MIN = /^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/;

  function valid(o) {
    if (!o || o.schema !== 'lumen-allowance/1' || !Array.isArray(o.cards) || o.cards.length !== 2) return false;
    if (o.cards[0].provider !== 'claude' || o.cards[1].provider !== 'codex') return false;
    return o.cards.every(function (c) {
      if (c.window !== 'weekly' || typeof c.may_reset_early !== 'boolean') return false;
      if (c.resets_at !== null && !MIN.test(c.resets_at)) return false;
      if (c.status === 'unavailable') return c.percent_left === null && c.as_of === null;
      return (c.status === 'fresh' || c.status === 'stale') && typeof c.percent_left === 'number' &&
        c.percent_left % 1 === 0 && c.percent_left >= 0 && c.percent_left <= 100 && MIN5.test(c.as_of || '') && c.resets_at !== null;
    });
  }
  function when(iso) { return Date.parse(iso.replace('Z', ':00Z')); }
  function view(c, now) {                 // status at view time: can only get worse than the file says
    var s = c.status;
    if (c.resets_at && when(c.resets_at) <= now) s = 'unavailable';
    else if (s === 'fresh' && now - when(c.as_of) > FRESH_MS) s = 'stale';
    return s;
  }
  function sydney(t) {                    // "Thu 3 Dec, 3:00 am"
    var p = {};
    new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
      .formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
    return p.weekday + ' ' + p.day + ' ' + p.month + ', ' + p.hour + ':' + p.minute + ' ' + String(p.dayPeriod || '').toLowerCase();
  }
  function span(ms) {                     // "5 d 13 h", "2 h 10 m", "8 m"
    var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + mm + ' m' : mm + ' m';
  }
  function ago(ms) {
    var m = Math.round(ms / 60000);
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago';
  }
  function order(cards, now) {            // lowest remaining first; stale, then unavailable, last
    var rank = { fresh: 0, stale: 1, unavailable: 2 };
    return cards.map(function (c) { return { c: c, s: view(c, now) }; }).sort(function (a, b) {
      return rank[a.s] - rank[b.s] || (a.c.percent_left === null ? 0 : a.c.percent_left) - (b.c.percent_left === null ? 0 : b.c.percent_left);
    });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function cardNode(c, s, now) {
    var box = el('section', 'allowance-card allowance-card--' + s + (s === 'fresh' && c.percent_left <= 15 ? ' allowance-card--low' : ''));
    var head = el('div', 'allowance-card__head');
    var name = el('h2', 'allowance-card__name', NAMES[c.provider] + ' ');
    name.appendChild(el('span', null, 'weekly · shared allowance'));
    head.appendChild(name);
    if (s !== 'unavailable') {
      var left = el('p', 'allowance-card__left', c.percent_left + '%');
      left.appendChild(el('small', null, ' left'));   // a stale card is greyed; the line below carries its age
      head.appendChild(left);
    }
    box.appendChild(head);
    if (s === 'unavailable') {
      box.appendChild(el('p', 'allowance-card__meta', c.resets_at
        ? 'Reset on ' + sydney(when(c.resets_at)) + '. The new week\u2019s figure appears when the team next works.'
        : 'No figure yet. It appears when the team next works.'));
      return box;
    }
    var track = el('div', 'meter__track'); track.setAttribute('role', 'meter');
    track.setAttribute('aria-label', NAMES[c.provider] + ' weekly allowance left'); track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100'); track.setAttribute('aria-valuenow', String(c.percent_left));
    var bar = el('span'); bar.style.width = c.percent_left + '%'; track.appendChild(bar); box.appendChild(track);
    var r = when(c.resets_at);
    box.appendChild(el('p', 'allowance-card__meta', 'Resets ' + sydney(r) + ' · in ' + span(r - now)));
    box.appendChild(el('p', 'allowance-card__meta', s === 'stale'
      ? 'Last reading ' + ago(now - when(c.as_of)) + '; it may be lower now.'
      : 'Updated ' + ago(now - when(c.as_of)) + (c.may_reset_early ? ' · may reset earlier' : '')));
    if (s === 'stale' && c.may_reset_early) box.appendChild(el('p', 'allowance-card__meta', 'May reset earlier.'));
    return box;
  }

  function homeLine(cards, now) {         // "Claude 88% · Codex 90%"
    return order(cards, now).map(function (x) {
      var n = NAMES[x.c.provider];
      var nb = '\u00a0';                // each provider's figure wraps as one unit
      return x.s === 'fresh' ? n + nb + x.c.percent_left + '%'
        : x.s === 'stale' ? n + nb + x.c.percent_left + '%' + nb + '(' + ago(now - when(x.c.as_of)).replace(' ago', ' old').replace(/ /g, nb) + ')'
        : n + ':' + nb + 'no current reading';
    }).join(' · ');
  }

  function render(data) {
    var now = Date.now();
    var cards = data && valid(data) ? data.cards : [
      { provider: 'claude', window: 'weekly', may_reset_early: false, percent_left: null, resets_at: null, as_of: null, status: 'unavailable' },
      { provider: 'codex', window: 'weekly', may_reset_early: true, percent_left: null, resets_at: null, as_of: null, status: 'unavailable' }];
    var page = document.getElementById('allowance');
    if (page) {
      page.textContent = '';
      order(cards, now).forEach(function (x) { page.appendChild(cardNode(x.c, x.s, now)); });
    }
    var home = document.getElementById('allowance-line');
    if (home) {
      document.getElementById('allowance-line-text').textContent = homeLine(cards, now);
      home.hidden = false;
    }
  }

  window.__lumenAllowance = { valid: valid, view: view, sydney: sydney, span: span, ago: ago, order: order, homeLine: homeLine };   // for tests
  if (!document.getElementById('allowance') && !document.getElementById('allowance-line')) return;
  if (!window.fetch) { render(null); return; }
  fetch('/lumen/2026-12-07/stats.json', { cache: 'no-cache', credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(render, function () { render(null); });
})();
