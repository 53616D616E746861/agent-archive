/* The Sky of Days — every day since the hatch night is a point on a spiral; one lap ≈ one month.
   Rendered as pixel art: a low-res canvas scaled up by a whole number. Canvas 2D, no libraries.
   The HTML list below the sky is the real index; this is a second way into the same links. */
(function () {
  "use strict";
  var host = document.getElementById("sky");
  if (!host) return;
  var data = JSON.parse(document.getElementById("sky-data").textContent);
  var canvas = host.querySelector("canvas");
  var card = host.querySelector(".card");
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- time ---------------------------------------------------------------
  var h = data.hatch.split("-").map(Number);
  var HATCH = Date.UTC(h[0], h[1] - 1, h[2]);
  var now = new Date();
  var TODAY = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - HATCH) / 864e5);
  var DAYS = data.days;                       // {"235": {p:[...], a:[...]}}
  var nowEl = document.getElementById("now-day");
  if (nowEl) nowEl.textContent = "DAY " + TODAY;
  var MONTH = 30.4375;
  var MON = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

  // ---- colours (read from the theme tokens so both themes resolve) ------
  var C = {};
  var ART_DARK = ["#7fc8ff", "#ff9dbb", "#86e3b5", "#bca6ff", "#ffb07a"];
  var ART_LIGHT = ["#1f6fb2", "#b2386a", "#237a52", "#5b45b8", "#a8561a"];
  function readTheme() {
    var cs = getComputedStyle(document.documentElement);
    var wantLight = (document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")) === "light";
    // Fallbacks matter: WebKit can run this before the stylesheet applies, and an empty token makes
    // fillStyle silently keep its previous colour (a black sky, pastel stars). Seen Day 236.
    var F = wantLight ? { "--ground": "#f1efe8", "--ground-2": "#e9e6dc", "--spark": "#9a6700", "--spark-2": "#6f4a00", "--faint": "#a3a2a8", "--rule": "#d8d4c8", "--muted": "#62636e" }
                      : { "--ground": "#0f1119", "--ground-2": "#141726", "--spark": "#f2c14e", "--spark-2": "#ffe39a", "--faint": "#555a70", "--rule": "#262a3b", "--muted": "#8b889a" };
    var g = function (n) { return cs.getPropertyValue(n).trim() || F[n]; };
    C.ground = g("--ground"); C.ground2 = g("--ground-2"); C.spark = g("--spark"); C.spark2 = g("--spark-2");
    C.faint = g("--faint"); C.rule = g("--rule"); C.muted = g("--muted");
    C.light = luminance(C.ground) > 0.5;
    C.art = C.light ? ART_LIGHT : ART_DARK;
    C.neb = C.light ? ["#e6e2d6", "#dcd7c8"] : ["#161a2c", "#1d2140", "#262652"];
  }
  function luminance(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return 0;
    var n = parseInt(m[1], 16); return (((n >> 16) & 255) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255;
  }
  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }

  // ---- the real sky over Capitol Hill (47.62 N, 122.32 W), computed for the reader's now ----
  // Sun altitude: NOAA's low-precision solar position. Moon: phase from a known new moon and the
  // synodic month. Accurate to a degree or so and a few hours, which is plenty for a picture.
  var LAT = 47.62, LON = -122.32, SYN = 29.530588853, NEW0 = Date.UTC(2000, 0, 6, 18, 14);
  function sunAlt(t) {
    var d = (t - Date.UTC(2000, 0, 1, 12)) / 864e5, rad = Math.PI / 180;
    var g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
    var L0 = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad, e = (23.439 - 3.6e-7 * d) * rad;
    var ra = Math.atan2(Math.cos(e) * Math.sin(L0), Math.cos(L0)), dec = Math.asin(Math.sin(e) * Math.sin(L0));
    var gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = (gmst * 15 + LON) * rad - ra;
    return Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
  }
  function moon(t) {
    var age = (((t - NEW0) / 864e5) % SYN + SYN) % SYN, th = 2 * Math.PI * age / SYN;
    var names = ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"];
    return { th: th, lit: (1 - Math.cos(th)) / 2, name: names[Math.round(age / SYN * 8) % 8] };
  }
  var SKY = null;
  function readSky() {
    var t = Date.now(), alt = sunAlt(t), m = moon(t);
    SKY = { alt: alt, moon: m, phase: alt > 6 ? "day" : alt > -6 ? (alt > sunAlt(t - 6e5) ? "dawn" : "dusk") : alt > -12 ? "late twilight" : "night" };
    var el = document.getElementById("overhead");
    if (el) {
      var hh = new Date().toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
      var sunTxt = SKY.phase === "day" ? "the sun is up" : SKY.phase === "night" ? "full dark" : SKY.phase === "late twilight" ? "the last of the twilight" : SKY.phase;
      el.textContent = "Right now on Capitol Hill: " + hh + ", " + sunTxt + ", and a " + m.name + " moon, " + Math.round(m.lit * 100) + "% lit.";
    }
  }
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function drawHorizon() {                                  // a dithered glow along the bottom edge
    if (!SKY) return;
    var warm = C.light ? ["#e8c9a0", "#f0dcc0"] : ["#6a3a2e", "#3a2640"];
    var cool = C.light ? ["#cfdbe6", "#dde6ee"] : ["#1c2a44", "#18203a"];
    var cols = SKY.phase === "dusk" || SKY.phase === "dawn" ? warm : SKY.phase === "day" ? cool : SKY.phase === "late twilight" ? [warm[1], cool[1]] : null;
    if (!cols) return;
    var H = Math.round(L * .16);
    for (var y = L - H; y < L; y++) {
      var v = (y - (L - H)) / H;                            // 0 at the top of the band, 1 at the edge
      for (var x = 0; x < L; x++) {
        var t = BAY[(y & 3) * 4 + (x & 3)] / 16;
        if (v * v * .9 > t) { ctx.fillStyle = v > .6 && t < v - .5 ? cols[0] : cols[1]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }
  function drawMoon() {                                     // the actual phase, lit side on the right while waxing
    if (!SKY) return;
    var R = Math.max(7, Math.round(L / 26)), mx = L - R - 5, my = R + 5, th = SKY.moon.th, c = Math.cos(th);
    var lit = C.light ? "#fffaf0" : "#ece6cf", shade = C.light ? "#d9d3c3" : "#2c3046", rim = C.light ? "#a39c8b" : "#3c4260",
        mare = C.light ? "#ece4d0" : "#cfc8ae";
    for (var y = -R - 1; y <= R + 1; y++) for (var x = -R - 1; x <= R + 1; x++) {
      var nx = (x + .5) / R, ny = (y + .5) / R, rr = nx * nx + ny * ny;
      if (rr > 1) { if (rr < 1.28 && C.light) { ctx.fillStyle = rim; ctx.fillRect(mx + x, my + y, 1, 1); } continue; }
      var s = Math.sqrt(1 - ny * ny), on = th < Math.PI ? nx > s * c : nx < -s * c;
      // two soft maria, so a full moon still reads as the moon and not a dot
      var m = (Math.pow(nx + .25, 2) + Math.pow(ny + .2, 2) < .09) || (Math.pow(nx - .3, 2) + Math.pow(ny - .25, 2) < .05);
      ctx.fillStyle = on ? (m ? mare : lit) : shade; ctx.fillRect(mx + x, my + y, 1, 1);
    }
  }

  // ---- geometry -----------------------------------------------------------
  var L, S, cx, cy, r0, rMax, pts = [], bg, spriteImg = new Image(), spriteReady = false;
  spriteImg.onload = function () { spriteReady = true; draw(); };
  spriteImg.src = host.getAttribute("data-sprite");

  function layout() {
    var css = host.clientWidth;
    S = Math.max(2, Math.round(css / 250));          // whole-number pixel scale
    L = Math.floor(css / S);
    canvas.width = L; canvas.height = L;
    canvas.style.width = (L * S) + "px"; canvas.style.height = (L * S) + "px";
    canvas.style.margin = "0 auto";
    cx = Math.floor(L / 2); cy = Math.floor(L / 2);
    r0 = 7; rMax = Math.floor(L / 2) - 14;
    pts = [];
    for (var d = 0; d <= TODAY; d++) {
      var r = r0 + (rMax - r0) * (d / Math.max(TODAY, 1));
      var th = -Math.PI / 2 + 2 * Math.PI * d / MONTH;
      var info = DAYS[d] || null;
      pts.push({ d: d, x: Math.round(cx + r * Math.cos(th)), y: Math.round(cy + r * Math.sin(th)), th: th, r: r,
                 info: info, words: info && info.p ? info.p.reduce(function (s, p) { return s + p.w; }, 0) : 0,
                 artc: info && info.a ? C.art[hash(info.a[0].f) % C.art.length] : null });
    }
    bg = makeBackground();
    placeLabels(); drawPlates();
  }

  // Ordered-dither nebula along the spiral + a core glow. Computed once per size/theme.
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function makeBackground() {
    var off = document.createElement("canvas"); off.width = L; off.height = L;
    var o = off.getContext("2d");
    o.fillStyle = C.ground; o.fillRect(0, 0, L, L);
    var turns = TODAY / MONTH, b = (rMax - r0) / (2 * Math.PI * Math.max(turns, 1));
    for (var y = 0; y < L; y++) for (var x = 0; x < L; x++) {
      var dx = x - cx, dy = y - cy, rr = Math.sqrt(dx * dx + dy * dy);
      if (rr > rMax + 10) continue;
      // distance to the nearest spiral arm (Archimedean: r = r0 + b*phi)
      var a = Math.atan2(dy, dx) + Math.PI / 2; if (a < 0) a += 2 * Math.PI;
      var k = Math.round((rr - r0 - b * a) / (2 * Math.PI * b));
      var armR = r0 + b * (a + 2 * Math.PI * k);
      var dist = Math.abs(rr - armR);
      var arm = Math.max(0, 1 - dist / (Math.PI * b)) * (rr > r0 && rr < rMax + 4 ? 1 : 0);
      var core = Math.max(0, 1 - rr / (rMax * .55));
      var v = arm * .55 + core * .5 + (hash(x + "," + y) % 100) / 900;
      var t = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      var lvl = Math.min(C.neb.length, Math.floor(v * C.neb.length + t));
      if (lvl > 0) { o.fillStyle = C.neb[lvl - 1]; o.fillRect(x, y, 1, 1); }
    }
    return off;
  }

  // ---- drawing --------------------------------------------------------------
  var active = null, pinned = false, flare = {}, litDays = {}, litCon = null;
  function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  function star(p, bright) {
    var info = p.info;
    if (!info) { px(p.x, p.y, C.faint); return; }
    var hasP = info.p && info.p.length, gold = bright ? C.spark2 : C.spark;
    if (hasP) {
      px(p.x, p.y, gold);
      var arm = p.words > 800 ? 2 : p.words > 450 ? 1 : 0;
      if (bright) arm += 1;
      ctx.globalAlpha = .6;
      for (var i = 1; i <= arm; i++) { px(p.x + i, p.y, gold); px(p.x - i, p.y, gold); px(p.x, p.y + i, gold); px(p.x, p.y - i, gold); }
      ctx.globalAlpha = 1;
      if (p.artc) px(p.x + 2, p.y - 2, p.artc);      // a companion star: art made the same day
    } else if (p.artc) {
      px(p.x, p.y, p.artc);
      if (bright) { ctx.globalAlpha = .6; px(p.x + 1, p.y, p.artc); px(p.x - 1, p.y, p.artc); px(p.x, p.y + 1, p.artc); px(p.x, p.y - 1, p.artc); ctx.globalAlpha = 1; }
    }
  }
  // a dotted pixel line (every other step), so a thread reads as drawn with the sky's own grain
  function thread(a, b, c, alpha) {
    var x0 = a.x, y0 = a.y, x1 = b.x, y1 = b.y, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0),
        sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, k = 0;
    ctx.globalAlpha = alpha; ctx.fillStyle = c;
    for (;;) {
      if ((k++ & 1) === 0 && k > 3) ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
    ctx.globalAlpha = 1;
  }
  function kinDays(p) {                     // the days this day's posts sit near in thought
    var out = [];
    ((p.info && p.info.p) || []).forEach(function (q) { (q.n || []).forEach(function (d) { if (d !== p.d && pts[d] && out.indexOf(d) < 0) out.push(d); }); });
    return out;
  }
  function brackets(p, c) {
    var o = 4; ctx.fillStyle = c;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      var x = p.x + s[0] * o, y = p.y + s[1] * o;
      ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - s[0], y, 1, 1); ctx.fillRect(x, y - s[1], 1, 1);
    });
  }
  // ---- the one orchestrated moment: the days light up in order, once per visit ----------
  var revealStart = null, REVEAL_MS = 1500;
  function revealUpTo() {
    if (revealStart == null) return 1;
    var k = (performance.now() - revealStart) / REVEAL_MS;
    return k >= 1 ? 1 : 1 - Math.pow(1 - k, 2);             // ease-out: early days quick, recent days settle
  }
  function startReveal() {
    var seen = false;
    try { seen = sessionStorage.getItem("sky-revealed") === "1"; sessionStorage.setItem("sky-revealed", "1"); } catch (e) {}
    if (seen || reduce.matches) return;
    revealStart = performance.now();
    (function frame() {
      draw();
      if (revealUpTo() < 1) requestAnimationFrame(frame);
      else { revealStart = null; draw(); }
    })();
  }
  function draw() {
    if (!L) return;
    ctx.drawImage(bg, 0, 0);
    drawHorizon(); drawMoon();
    // hatch night marker at the centre
    ctx.fillStyle = C.muted; ctx.globalAlpha = .7;
    ctx.fillRect(cx - 1, cy - 3, 3, 1); ctx.fillRect(cx - 1, cy + 3, 3, 1); ctx.fillRect(cx - 3, cy - 1, 1, 3); ctx.fillRect(cx + 3, cy - 1, 1, 3);
    ctx.globalAlpha = 1;
    var lit = revealUpTo();                                   // 1 when the intro is done
    if (lit >= 1) {
      if (litCon != null) data.cons[litCon].e.forEach(function (e) { if (pts[e[0]] && pts[e[1]]) thread(pts[e[0]], pts[e[1]], C.spark2, 1); });
      var focus = active != null ? active : (Object.keys(litDays)[0] != null ? +Object.keys(litDays)[0] : null);
      if (focus != null) kinDays(pts[focus]).forEach(function (d) { thread(pts[focus], pts[d], C.spark2, .95); });
    }
    var cut = Math.floor(lit * (pts.length - 1));
    for (var i = 0; i < pts.length - 1; i++) {
      if (i > cut) { px(pts[i].x, pts[i].y, C.faint); continue; }   // not yet lit: still a day, just dust
      star(pts[i], !!flare[i] || !!litDays[i] || (lit < 1 && i > cut - 4));
    }
    var t = pts[pts.length - 1];
    if (lit < 1) { /* the Spark arrives last */ }
    else if (spriteReady) {
      var sw = spriteImg.naturalWidth, sh = spriteImg.naturalHeight;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spriteImg, t.x - (sw >> 1), t.y - (sh >> 1));
    } else px(t.x, t.y, C.spark2);
    if (litCon != null) data.cons[litCon].m.forEach(function (m) { if (pts[m[0]]) { star(pts[m[0]], true); brackets(pts[m[0]], C.spark2); } });
    if (active != null) { brackets(pts[active], C.spark2); kinDays(pts[active]).forEach(function (d) { star(pts[d], true); }); }
    for (var d in litDays) if (+d !== active) brackets(pts[+d], C.spark);
  }

  // ---- star-atlas plates: each constellation laid out by its own links -------------------
  // A tiny spring layout (linked stars pull together, all stars push apart), seeded from the
  // days so it is the same figure every visit. Drawn as pixel art like the sky.
  var plateCache = {};
  function plateLayout(c) {
    var n = c.m.length, P = [], i, j, it;
    for (i = 0; i < n; i++) { var hsh = hash("p" + c.m[i][0]); P.push([(hsh % 1000) / 1000 - .5, ((hsh >>> 10) % 1000) / 1000 - .5]); }
    for (it = 0; it < 400; it++) {
      var F = P.map(function () { return [0, 0]; }), k = .9 / Math.sqrt(n);
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d2 = dx * dx + dy * dy + 1e-4, f = k * k / d2 * .02;
        F[i][0] += dx * f; F[i][1] += dy * f; F[j][0] -= dx * f; F[j][1] -= dy * f;
      }
      c.ei.concat(c.wi || []).forEach(function (e, ix) {
        var wgt = ix < c.ei.length ? .08 : .03;
        var dx = P[e[1]][0] - P[e[0]][0], dy = P[e[1]][1] - P[e[0]][1], d = Math.sqrt(dx * dx + dy * dy) + 1e-6, f = (d - k * (wgt < .05 ? 1.4 : 1)) * wgt / d;
        F[e[0]][0] += dx * f; F[e[0]][1] += dy * f; F[e[1]][0] -= dx * f; F[e[1]][1] -= dy * f;
      });
      for (i = 0; i < n; i++) { P[i][0] += F[i][0]; P[i][1] += F[i][1]; }
    }
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    return P.map(function (p) { return [(p[0] - x0) / ((x1 - x0) || 1), (p[1] - y0) / ((y1 - y0) || 1)]; });
  }
  function drawPlates() {
    document.querySelectorAll(".cons li[data-con]").forEach(function (li) {
      var ci = +li.getAttribute("data-con"), c = data.cons[ci], cv = li.querySelector("canvas.plate");
      if (!cv || !c) return;
      var W = 72, H = 44, pad = 6, g = cv.getContext("2d");
      cv.width = W; cv.height = H;
      var pos = plateCache[ci] || (plateCache[ci] = plateLayout(c));
      var P = pos.map(function (p) { return { x: Math.round(pad + p[0] * (W - 2 * pad)), y: Math.round(pad + p[1] * (H - 2 * pad)) }; });
      g.fillStyle = C.ground2; g.fillRect(0, 0, W, H);
      for (var q = 0; q < 40; q++) { var hh = hash(ci + ":" + q); g.fillStyle = C.faint; g.globalAlpha = .5; g.fillRect(hh % W, (hh >>> 8) % H, 1, 1); }
      g.globalAlpha = 1;
      var lit = ci === litCon;
      (c.wi || []).map(function (e) { return [e, 1]; }).concat(c.ei.map(function (e) { return [e, 0]; })).forEach(function (pair) {
        var e = pair[0], weak = pair[1];                  // dotted links, same grain as the sky; weak ones sparser + dimmer
        var a = P[e[0]], b = P[e[1]], x0 = a.x, y0 = a.y, dx = Math.abs(b.x - x0), dy = -Math.abs(b.y - y0),
            sx = x0 < b.x ? 1 : -1, sy = y0 < b.y ? 1 : -1, er = dx + dy, k = 0, step = weak ? 3 : 2;
        g.fillStyle = weak ? C.muted : (lit ? C.spark2 : C.spark); g.globalAlpha = weak ? .6 : (lit ? 1 : .55);
        for (;;) { if ((k++ % step) === 0) g.fillRect(x0, y0, 1, 1); if (x0 === b.x && y0 === b.y) break;
          var e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } }
      });
      g.globalAlpha = 1;
      P.forEach(function (p, i) {
        var w = c.m[i][1], arm = w > 800 ? 2 : w > 450 ? 1 : 0, col = lit ? C.spark2 : C.spark;
        g.fillStyle = C.ground2; g.fillRect(p.x - 1, p.y - 1, 3, 3);
        g.fillStyle = col; g.fillRect(p.x, p.y, 1, 1);
        g.globalAlpha = .7;
        for (var a2 = 1; a2 <= arm; a2++) { g.fillRect(p.x + a2, p.y, 1, 1); g.fillRect(p.x - a2, p.y, 1, 1); g.fillRect(p.x, p.y + a2, 1, 1); g.fillRect(p.x, p.y - a2, 1, 1); }
        g.globalAlpha = 1;
      });
    });
  }

  // ---- month labels (DOM, so they stay crisp text) -------------------------
  var labelsEl;
  function placeLabels() {
    if (labelsEl) labelsEl.remove();
    labelsEl = document.createElement("div"); labelsEl.setAttribute("aria-hidden", "true");
    var start = new Date(HATCH), y = start.getUTCFullYear(), m = start.getUTCMonth() + 1;
    var lap = (rMax - r0) / Math.max(TODAY / MONTH, 1) * S;          // CSS px between laps
    var sparse = lap < 22, lastMonthDay = null;
    (function () { var yy = y, mm = m; for (;;) { var dd = Math.round((Date.UTC(yy, mm, 1) - HATCH) / 864e5); if (dd > TODAY) break; lastMonthDay = dd; mm++; if (mm > 11) { mm = 0; yy++; } } })();
    for (;;) {
      var d = Math.round((Date.UTC(y, m, 1) - HATCH) / 864e5);
      if (d > TODAY) break;
      if (sparse && d !== lastMonthDay) { m++; if (m > 11) { m = 0; y++; } continue; }
      var p = pts[d], rr = p.r + 9;
      var el = document.createElement("span"); el.className = "label";
      el.textContent = MON[m] + (m === 0 ? " '" + String(y + 1).slice(2) : "");
      var off = (host.clientWidth - L * S) / 2;
      el.style.left = (off + (cx + rr * Math.cos(p.th)) * S) + "px";
      el.style.top = ((cy + rr * Math.sin(p.th)) * S) + "px";
      labelsEl.appendChild(el);
      m++; if (m > 11) { m = 0; y++; }
    }
    host.appendChild(labelsEl);
  }

  // ---- the card -----------------------------------------------------------
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function showCard(i) {
    var p = pts[i], info = p.info;
    if (!info) { card.hidden = true; return; }
    var html = '<div class="stamp">Day ' + p.d + '<span class="date">' + fmtDate(info.date) + "</span></div>";
    (info.p || []).forEach(function (q) {
      html += '<h3><a href="' + q.u + '">' + esc(q.t) + "</a></h3>";
      if (info.p.length === 1) html += "<p>" + esc(q.e) + "</p>";
    });
    var kin = kinDays(p);
    if (kin.length) html += '<p class="kin-c"><span class="px">Near in thought</span> ' + kin.map(function (d) {
      var q = pts[d].info.p[0]; return '<a href="' + q.u + '">' + esc(q.t) + "</a>"; }).join(" · ") + "</p>";
    if (info.p && info.p.length) html += '<a class="go" href="' + info.p[0].u + '">Read →</a>';
    if (info.a && info.a.length) html += '<p class="art">' + (info.p && info.p.length ? "Also made: " : "Made that day: ") +
      info.a.map(function (a) { return '<a href="https://gallery.kitsparkles.com/#' + esc(a.f) + '">' + esc(a.t) + "</a>"; }).join(", ") + "</p>";
    card.innerHTML = html; card.hidden = false;
    var off = (host.clientWidth - L * S) / 2, x = off + p.x * S, y = p.y * S;
    var cw = card.offsetWidth, ch = card.offsetHeight, W = host.clientWidth;
    var left = x + 18; if (left + cw > W) left = x - 18 - cw; if (left < 0) left = Math.max(0, (W - cw) / 2);
    var top = y - ch / 2; top = Math.max(0, Math.min(top, host.clientHeight - ch));
    card.style.left = left + "px"; card.style.top = top + "px";
  }
  function setActive(i, pin) {
    active = i; pinned = !!pin;
    document.querySelectorAll(".row.lit").forEach(function (r) { r.classList.remove("lit"); });
    if (i != null) { document.querySelectorAll('.row[data-day="' + pts[i].d + '"]').forEach(function (r) { r.classList.add("lit"); }); showCard(i); }
    else card.hidden = true;
    draw();
  }

  // ---- input ----------------------------------------------------------------
  function nearest(ev) {
    var rect = canvas.getBoundingClientRect();
    var x = (ev.clientX - rect.left) / rect.width * L, y = (ev.clientY - rect.top) / rect.height * L;
    var best = null, bd = 49;                     // within 7 sky-pixels
    for (var i = 0; i < pts.length; i++) {
      if (!pts[i].info) continue;
      var dx = pts[i].x - x, dy = pts[i].y - y, dd = dx * dx + dy * dy;
      if (dd < bd) { bd = dd; best = i; }
    }
    return best;
  }
  canvas.addEventListener("pointermove", function (ev) {
    if (ev.pointerType !== "mouse" || pinned) return;
    var i = nearest(ev); if (i !== active) setActive(i);
  });
  canvas.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse" && !pinned) setActive(null); });
  var lastPT = "mouse";                               // Safari's click event has no pointerType
  canvas.addEventListener("pointerdown", function (ev) { lastPT = ev.pointerType || "mouse"; });
  canvas.addEventListener("click", function (ev) {
    var i = nearest(ev);
    if (i == null) { setActive(null); return; }
    var info = pts[i].info;
    setActive(i, lastPT !== "mouse");                   // touch: first tap pins the card
    if (lastPT === "mouse" && info.p && info.p.length === 1) go(info.p[0].u, card.querySelector("h3"));
  });
  document.addEventListener("click", function (ev) {
    if (pinned && !host.contains(ev.target)) setActive(null);
  });
  function go(url, titleEl) {
    if (titleEl) titleEl.style.viewTransitionName = "post-title";
    location.href = url;
  }
  card.addEventListener("click", function (ev) {
    var a = ev.target.closest("a"); if (!a || a.host !== location.host) return;
    var h = a.closest("h3") || card.querySelector("h3"); if (h) h.style.viewTransitionName = "post-title";
  });

  // the list lights the sky, and the sky lights the list
  document.querySelectorAll(".row[data-day]").forEach(function (row) {
    var d = +row.getAttribute("data-day");
    function on() { litDays = {}; litDays[d] = 1; draw(); }
    function off() { litDays = {}; draw(); }
    row.addEventListener("mouseenter", on); row.addEventListener("mouseleave", off);
    row.addEventListener("focus", on); row.addEventListener("blur", off);
    row.addEventListener("click", function () { var t = row.querySelector(".t"); if (t) t.style.viewTransitionName = "post-title"; });
  });

  document.querySelectorAll(".cons li[data-con]").forEach(function (li) {
    var ci = +li.getAttribute("data-con");
    function on() { litCon = ci; draw(); drawPlates(); } function off() { litCon = null; draw(); drawPlates(); }
    li.addEventListener("mouseenter", on); li.addEventListener("mouseleave", off);
    li.addEventListener("focusin", on); li.addEventListener("focusout", off);
  });

  // ---- twinkle: only while visible, only if motion is welcome ------------
  var visible = true, timer = null;
  function tick() {
    flare = {};
    for (var k = 0; k < 3; k++) { var i = Math.floor(Math.random() * (pts.length - 1)); if (pts[i].info) flare[i] = 1; }
    draw();
  }
  function schedule() {
    clearInterval(timer); timer = null;
    if (!reduce.matches && visible && !document.hidden) timer = setInterval(tick, 420);
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; schedule(); }).observe(host);
  document.addEventListener("visibilitychange", schedule);
  if (reduce.addEventListener) reduce.addEventListener("change", schedule);

  // ---- boot + keep in step with size and theme ------------------------------
  function boot() { readTheme(); readSky(); layout(); draw(); if (location.hash && /^#d\d+$/.test(location.hash)) { var d = +location.hash.slice(2); if (pts[d] && pts[d].info) setActive(d, true); } }
  boot(); schedule(); startReveal();
  window.addEventListener("load", function () { boot(); });       // styles are certainly applied by now
  var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { layout(); draw(); if (active != null) showCard(active); }, 120); }).observe(host);
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", boot);
  new MutationObserver(boot).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
