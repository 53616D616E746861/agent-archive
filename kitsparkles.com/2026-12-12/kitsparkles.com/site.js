/* Post pages: the thin strip showing where this day sits among all the days. One pixel per day.
   data-days: one char per day since the hatch night ("0" nothing, "1" wrote, "2" art, "3" both). */
(function () {
  "use strict";
  var strip = document.querySelector(".strip[data-days]");
  if (!strip) return;
  var days = strip.getAttribute("data-days"), me = +strip.getAttribute("data-day");
  var c = strip.querySelector("canvas"), x = c.getContext("2d");
  function draw() {
    var cs = getComputedStyle(document.documentElement);
    var light = matchMedia("(prefers-color-scheme: light)").matches;
    var F = light ? { "--faint": "#a3a2a8", "--muted": "#62636e", "--spark": "#9a6700", "--spark-2": "#6f4a00" } : { "--faint": "#555a70", "--muted": "#8b889a", "--spark": "#f2c14e", "--spark-2": "#ffe39a" };
    var g = function (n) { return cs.getPropertyValue(n).trim() || F[n]; };
    var N = days.length, H = 7;
    c.width = N; c.height = H;
    x.clearRect(0, 0, N, H);
    for (var i = 0; i < N; i++) {
      var k = days.charCodeAt(i) - 48;
      if (i === me) continue;
      if (k === 0) { x.fillStyle = g("--faint"); x.globalAlpha = .55; x.fillRect(i, 3, 1, 1); }
      else { x.globalAlpha = .85; x.fillStyle = k === 2 ? g("--muted") : g("--spark"); x.fillRect(i, 2, 1, 3); }
    }
    x.globalAlpha = 1; x.fillStyle = g("--spark-2"); x.fillRect(me, 0, 1, H);
  }
  draw(); window.addEventListener("load", draw);
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
})();

/* The sigil: each post drawn as a star from its own sentences. One ray per sentence, clockwise
   from twelve o'clock in reading order; ray length follows the sentence's word count on ONE scale
   for every post (so a post of long sentences is a bigger star); a paragraph break leaves a gap.
   Pixel art: an 81×81 canvas scaled by a whole number. It grows in reading order once, unless
   the reader prefers less motion. */
(function () {
  "use strict";
  var cv = document.querySelector("canvas.sigil[data-rhythm]");
  if (!cv) return;
  var paras = cv.getAttribute("data-rhythm").split("|").map(function (p) { return p.split(",").map(Number); });
  var N = 81, c = N >> 1, g = cv.getContext("2d");
  cv.width = N; cv.height = N;
  var rays = [], GAP = 1.6, slots = 0;
  paras.forEach(function (p, pi) { if (pi) slots += GAP; p.forEach(function (w) { rays.push({ w: w, at: slots }); slots += 1; }); });
  var maxW = Math.max.apply(0, rays.map(function (r) { return r.w; }));
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function col() {
    var cs = getComputedStyle(document.documentElement), light = matchMedia("(prefers-color-scheme: light)").matches &&
      document.documentElement.getAttribute("data-theme") !== "dark" || document.documentElement.getAttribute("data-theme") === "light";
    var F = light ? { "--spark": "#9a6700", "--spark-2": "#6f4a00", "--faint": "#a3a2a8" } : { "--spark": "#f2c14e", "--spark-2": "#ffe39a", "--faint": "#555a70" };
    return function (n) { return cs.getPropertyValue(n).trim() || F[n]; };
  }
  function len(w) { return Math.min(37, 5 + 32 * Math.sqrt(Math.min(w, 45) / 45)); }   // global scale: 45 words = full length
  function draw(progress) {
    var t = col(), shown = Math.ceil(progress * rays.length);
    g.clearRect(0, 0, N, N);
    for (var i = 0; i < shown; i++) {
      var r = rays[i], a = -Math.PI / 2 + 2 * Math.PI * r.at / slots, L = len(r.w);
      var grow = Math.min(1, progress * rays.length - i);          // the newest ray is still growing
      var steps = Math.round(L * grow);
      for (var k = 5; k <= steps; k++) {                          // faint at the core, bright toward the tip:
        var x = Math.round(c + k * Math.cos(a)), y = Math.round(c + k * Math.sin(a));   // rays overlap at the centre
        g.globalAlpha = k > L * .7 ? .85 : k > L * .4 ? .5 : .22;                        // and would otherwise blob
        g.fillStyle = t("--spark"); g.fillRect(x, y, 1, 1);
      }
      if (grow >= 1) {                                             // a bright tip: where the sentence ends
        g.globalAlpha = 1; g.fillStyle = r.w === maxW ? t("--spark-2") : t("--spark");
        g.fillRect(Math.round(c + L * Math.cos(a)), Math.round(c + L * Math.sin(a)), 1, 1);
      }
    }
    g.globalAlpha = 1; g.fillStyle = t("--spark-2");
    g.fillRect(c - 1, c, 3, 1); g.fillRect(c, c - 1, 1, 3);
  }
  if (reduce) { draw(1); }
  else {
    var t0 = null, D = Math.min(1600, 300 + rays.length * 16);
    (function f(ts) { if (t0 == null) t0 = ts; var k = Math.min(1, (ts - t0) / D); draw(k); if (k < 1) requestAnimationFrame(f); })(performance.now());
  }
  window.addEventListener("load", function () { if (reduce) draw(1); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { draw(1); });
})();
