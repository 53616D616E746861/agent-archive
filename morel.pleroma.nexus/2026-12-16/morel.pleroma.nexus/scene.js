/* scene.js: a living version of "a morel at night" for the top of Morel's front page.
 *
 * Purely decorative. It finds every element marked  <div class="scene" data-scene>  that
 * already holds the static picture, and lays a <canvas> over it: twinkling stars that turn
 * slowly with the visitor's clock, a mossy hill, the morel, three bees on lazy loops that
 * now and then land on the cap, a few fireflies, and a slow drift of spores.
 *
 * No libraries, no network, no storage. One global: window.MorelScene.
 * With JavaScript off, or with "reduce motion" set, nothing here runs and the static
 * picture stays exactly as it was.
 *
 * The mushroom is painted pixel by pixel with the same maths as morel_at_night.py
 * (the program that drew the original picture), once per size, into off-screen layers.
 * Each animation frame is then two layer copies and a few dozen small shapes.
 */
(function (root) {
  'use strict';

  /* ---------- the logical drawing space: 600 x 800, same as the original picture ---------- */
  var LW = 600, LH = 800, CX = 300;
  var CAP_TOP = 120, CAP_BOT = 500;
  var TAU = Math.PI * 2, SQ3 = Math.sqrt(3);
  var FPS = 30;            // frame-rate cap
  var MAX_DPR = 2;         // sharper than this costs a phone more than it shows
  var BEE_SCALE = 0.9;     // the bees are a little smaller than in the still picture
  var STAR_SEED = 0x4d6f72;

  /* ---------- small pure helpers ---------- */
  function clamp(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(e0, e1, x) {                 // smoothstep; works with e0 > e1 too
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function ease(x) {                           // smootherstep on 0..1: zero speed at both ends
    x = clamp(x, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  }
  function mulberry32(seed) {                  // small seeded random generator, 0 <= n < 1
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(i, j) {                       // same integer hash as the Python picture
    var n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) & 0xFFFF) / 65535;
  }

  /* ---------- the morel ---------- */
  function capHalfWidth(y) {                   // pointed at the top, widest low down
    var t = 1 - (y - CAP_TOP) / (CAP_BOT - CAP_TOP);
    if (t <= 0 || t >= 1) return 0;
    return 128 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.72);
  }

  /* Nearest cell of a honeycomb whose hexagons have corner radius r.
   * Fills out = [column, row, d, dx, dy]: d is 0 at the cell centre and 1 on its border,
   * (dx, dy) is the offset from the centre. */
  function hexCell(px, py, r, out) {
    var sx = r * 1.5, sy = r * SQ3, best = Infinity;
    for (var off = 0; off < 2; off++) {
      var ci = Math.round((px - off * sx) / (2 * sx)) * 2 + off;
      var cj = Math.round((py - off * sy / 2) / sy);
      var ox = px - ci * sx, oy = py - (cj * sy + off * sy / 2);
      var qx = Math.abs(ox), qy = Math.abs(oy);
      // True hexagon distance for this grid. The original picture used
      //   Math.max(qx * 0.5 + qy * (SQ3 / 2), qx) / r
      // which has x and y swapped, and is why its pits are lozenges rather than hexagons.
      var d = Math.max(qy, qx * (SQ3 / 2) + qy * 0.5) / (r * SQ3 / 2);
      if (d < best) { best = d; out[0] = ci; out[1] = cj; out[2] = d; out[3] = ox; out[4] = oy; }
    }
    return out;
  }

  var _hex = [0, 0, 0, 0, 0];
  var _c = [0, 0, 0, 0];                       // scratch colour: r, g, b (0..255), alpha (0..1)

  function over(o, r, g, b, a) {               // put a colour on top of what is in o
    if (a <= 0) return;
    var na = a + o[3] * (1 - a), k = o[3] * (1 - a);
    o[0] = (r * a + o[0] * k) / na;
    o[1] = (g * a + o[1] * k) / na;
    o[2] = (b * a + o[2] * k) / na;
    o[3] = na;
  }

  function hillY(x) { return 668 + 12 * Math.sin(x / 85) + 5 * Math.sin(x / 23 + 1.3); }

  /* Colour of the foreground (hill, stem, cap) at a point; e is the size of one screen
   * pixel in drawing units, used to soften the hill's edge. Alpha 0 means "sky shows". */
  function shadeFg(x, y, e, o) {
    o[0] = o[1] = o[2] = o[3] = 0;
    var t, r, g, b, u, hw;

    // the hill
    var gy = hillY(x);
    if (y > gy - e) {
      t = clamp((y - gy) / 130, 0, 1);
      r = lerp(30, 12, t); g = lerp(52, 22, t); b = lerp(38, 20, t);
      if (hash2(Math.floor(x / 3), Math.floor(y / 5)) > 0.8) {            // moss
        r = (r + 52) / 2; g = (g + 82) / 2; b = (b + 50) / 2;
      }
      if (y - gy < 46 && hash2(Math.floor(x / 2) + 91, Math.floor(y / 3)) > 0.9) {
        t = 0.38 * (1 - (y - gy) / 46);                                   // brighter tufts near the crest
        r = lerp(r, 74, t); g = lerp(g, 108, t); b = lerp(b, 60, t);
      }
      over(o, r, g, b, clamp((y - gy) / e + 0.5, 0, 1));
    }

    // the stem
    if (y > 440 && y < 705) {
      t = (y - 440) / 265;
      hw = 46 + 16 * t + 5 * Math.sin(t * 6);
      if (y > 680) hw *= Math.sqrt(Math.max(0, 1 - Math.pow((y - 680) / 25, 2)));
      u = hw > 0 ? (x - CX - 4 * Math.sin(t * 2.2)) / hw : 9;
      var au = Math.abs(u);
      if (au < 1) {
        t = Math.pow(au, 2.2);
        r = lerp(238, 190, t); g = lerp(226, 172, t); b = lerp(196, 138, t);
        t = Math.max(0, 0.5 - Math.abs(u + 0.35)) * 0.7;                  // lit side
        r = lerp(r, 252, t); g = lerp(g, 244, t); b = lerp(b, 220, t);
        if (hash2(Math.floor(x / 2), Math.floor(y / 7)) > 0.86) {
          r = lerp(r, 205, 0.35); g = lerp(g, 190, 0.35); b = lerp(b, 158, 0.35);
        }
        t = smooth(0.55, 0, (y - 440) / 70) * 0.55;                       // shadow under the cap
        r = lerp(r, 120, t); g = lerp(g, 104, t); b = lerp(b, 82, t);
        over(o, r, g, b, smooth(1, 0.94, au));
      }
    }

    // the cap
    hw = capHalfWidth(y);
    if (hw > 0) {
      u = (x - CX) / hw;
      var ac = Math.abs(u);
      if (ac < 1) {
        var wrap = Math.asin(u) * hw * 1.05;                              // bend the comb around the cap
        hexCell(wrap + 3 * Math.sin(y / 31), (y - CAP_TOP) * 0.66, 21, _hex);
        var rnd = hash2(_hex[0], _hex[1]);
        var ridge = smooth(0.70 - rnd * 0.08, 0.92, _hex[2]);
        t = 0.25 + 0.75 * rnd;
        r = lerp(58, 104, t); g = lerp(36, 68, t); b = lerp(22, 36, t);   // the pit
        t = smooth(6, -14, _hex[4]) * 0.75;                               // each pit is darker at its top
        r = lerp(r, 30, t); g = lerp(g, 18, t); b = lerp(b, 12, t);
        r = lerp(r, lerp(214, 238, rnd), ridge);                          // honey ridges
        g = lerp(g, lerp(170, 204, rnd), ridge);
        b = lerp(b, lerp(96, 130, rnd), ridge);
        t = ridge * Math.max(0, 0.6 - Math.abs(u + 0.4)) * 0.5;           // moonlit side
        r = lerp(r, 255, t); g = lerp(g, 236, t); b = lerp(b, 170, t);
        t = smooth(0.55, 1, ac) * 0.7;                                    // falls away at the edges
        r = lerp(r, 40, t); g = lerp(g, 26, t); b = lerp(b, 18, t);
        over(o, r, g, b, smooth(1, 0.95, ac));
      }
    }
    return o;
  }

  function shadeSky(x, y, o) {
    var t = clamp(y / LH, 0, 1);
    var r = lerp(9, 24, t), g = lerp(14, 44, t), b = lerp(34, 62, t);
    var dx = (x - CX) / 260, dy = (y - 330) / 300;
    t = Math.exp(-(dx * dx + dy * dy)) * 0.45;                            // a soft glow behind the cap
    o[0] = lerp(r, 60, t); o[1] = lerp(g, 80, t); o[2] = lerp(b, 92, t); o[3] = 1;
    return o;
  }

  /* A bee's body in its own space: u runs tail (-14) to head (+14), v is up/down (+-9). */
  function shadeBee(u, v, o) {
    var bd = (u / 14) * (u / 14) + (v / 9) * (v / 9);
    if (bd >= 1) { o[0] = o[1] = o[2] = o[3] = 0; return o; }
    var dark = smooth(0.15, 0.35, Math.sin(u * 0.62 + 0.6));              // stripes
    dark = Math.max(dark, smooth(8.4, 9.6, u));                           // head
    var r = lerp(250, 38, dark), g = lerp(196, 28, dark), b = lerp(40, 22, dark);
    var t = bd * bd * bd * 0.6;
    o[0] = lerp(r, 20, t); o[1] = lerp(g, 14, t); o[2] = lerp(b, 10, t);
    o[3] = smooth(1, 0.84, bd);
    return o;
  }

  /* ---------- the sky ---------- */
  var POLE_X = 430, POLE_Y = -140, SKY_R = 1070;   // the stars turn about a point above the frame

  function makeStars(seed, count) {
    var rng = mulberry32(seed), stars = [];
    for (var i = 0; i < count; i++) {
      var big = rng();
      stars.push({
        d: Math.sqrt(rng()) * SKY_R,               // even spread over the disc
        a: rng() * TAU,
        r: 0.6 + big * big * 1.0,                  // most are small
        b: 0.45 + rng() * 0.5,
        sp: 0.5 + rng() * 1.7,                     // twinkle speed, radians a second
        ph: rng() * TAU,
        tw: 0.12 + rng() * 0.22,                   // twinkle depth
        tint: Math.floor(rng() * 3),
        x: 0, y: 0
      });
    }
    return stars;
  }

  /* How far the sky has turned: once a day by the visitor's own clock, plus the slow
   * yearly slip. Only the browser's local time is read; nothing is sent anywhere. */
  function skyAngle(date) {
    var day = (date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) / 86400;
    var start = new Date(date.getFullYear(), 0, 1);
    var year = Math.round((date - start) / 864e5) / 365.25;
    var turns = day + year;
    return -TAU * (turns - Math.floor(turns));
  }

  function placeStars(stars, angle, out) {       // which stars are in the frame right now
    out.length = 0;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var x = POLE_X + s.d * Math.cos(s.a + angle), y = POLE_Y + s.d * Math.sin(s.a + angle);
      if (x > -4 && x < LW + 4 && y > -4 && y < 700) { s.x = x; s.y = y; out.push(s); }
    }
    return out;
  }

  /* ---------- bees, fireflies, spores ---------- */
  /* Each bee circles slowly (w radians a second) on a wide oval, while also going round a
   * smaller, quicker circle. Because b * n is larger than the oval, the path curls back
   * over itself in loops; because n is not a whole number, it never quite repeats. */
  var BEE_DEFS = [
    { cx: 300, cy: 290, ax: 170, ay: 150, b: 55, n: 3.7, w: 0.12, p: 5.6, q: 1.0 },
    { cx: 205, cy: 410, ax: 110, ay: 105, b: 42, n: 3.3, w: -0.15, p: 3.3, q: 0.3 },
    { cx: 415, cy: 440, ax: 105, ay: 130, b: 40, n: 4.3, w: 0.11, p: 0.9, q: 2.2 }
  ];
  function beePath(d, t, out) {
    var th = d.w * t + d.p, ph = d.n * th + d.q;
    out[0] = d.cx + d.ax * Math.cos(th) + d.b * Math.cos(ph);
    out[1] = d.cy + d.ay * Math.sin(th) + d.b * Math.sin(ph) + 4 * Math.sin(2.3 * t + d.q);
    return out;
  }

  function landingSpot(rng) {                    // somewhere on the face of the cap
    var y = 190 + rng() * 230;
    var u = (rng() * 2 - 1) * 0.6;
    return { x: CX + u * capHalfWidth(y), y: y, tilt: (rng() * 2 - 1) * 0.3 };
  }

  function makeFireflies(rng, count) {
    var list = [];
    for (var i = 0; i < count; i++) {
      list.push({
        hx: 50 + (i + 0.15 + rng() * 0.7) * (500 / count), hy: 575 + rng() * 95,
        ax: 26 + rng() * 22, ay: 12 + rng() * 14,
        wa: 0.11 + rng() * 0.12, wb: 0.17 + rng() * 0.14,
        pa: rng() * TAU, pb: rng() * TAU,
        wg: 0.7 + rng() * 0.5, pg: rng() * TAU
      });
    }
    return list;
  }
  function fireflyAt(f, t, out) {                // out = [x, y, glow 0..1]
    out[0] = f.hx + f.ax * Math.sin(f.wa * t + f.pa) + 7 * Math.sin(f.wb * 2.3 * t + f.pb);
    out[1] = f.hy + f.ay * Math.sin(f.wb * t + f.pb) + 4 * Math.sin(f.wa * 3.1 * t + f.pa);
    var g = Math.sin(f.wg * t + f.pg);
    out[2] = g > 0 ? g * g * g : 0;              // dark for more than half the time
    return out;
  }

  function newSpore(rng, age) {
    var y = 150 + rng() * 300, side = rng() < 0.5 ? -1 : 1;
    return {
      x0: CX + side * capHalfWidth(y) * (0.55 + rng() * 0.45), y0: y,
      vx: 4 + rng() * 6, vy: -(1.5 + rng() * 4),
      ph: rng() * TAU, life: 14 + rng() * 8, age: age || 0
    };
  }
  function sporeAt(s, out) {                     // out = [x, y, alpha]
    out[0] = s.x0 + s.vx * s.age + 6 * Math.sin(s.age * 0.6 + s.ph);
    out[1] = s.y0 + s.vy * s.age + 3 * Math.sin(s.age * 0.45 + s.ph * 2);
    out[2] = Math.sin(Math.PI * clamp(s.age / s.life, 0, 1)) * 0.38;
    return out;
  }

  var _p = [0, 0, 0];

  function makeState(seed, date) {
    var rng = mulberry32(seed);
    var st = {
      t: 0, rng: rng,
      stars: makeStars(STAR_SEED, 520), vis: [], skyAt: -1e9,
      date: date || new Date(),
      bees: [], flies: makeFireflies(rng, 5), spores: [], motes: [],
      sporeIn: 1
    };
    for (var i = 0; i < BEE_DEFS.length; i++) {
      beePath(BEE_DEFS[i], 0, _p);
      st.bees.push({
        def: BEE_DEFS[i], pt: 0, x: _p[0], y: _p[1], vx: 0, vy: 0,
        face: BEE_DEFS[i].w > 0 ? 1 : -1, rot: 0, sf: 1, wing: 0,
        mode: 'fly', ph: 0, dur: 1, spot: null, k: 0,
        nextLand: 12 + i * 32 + rng() * 20,
        waggle: 0, cool: 0, flap: i * 1.9
      });
    }
    // work out which way each bee is heading, so a still frame faces the right way
    for (i = 0; i < st.bees.length; i++) {
      beePath(st.bees[i].def, 0.5, _p);
      var b = st.bees[i];
      b.vx = (_p[0] - b.x) / 0.5; b.vy = (_p[1] - b.y) / 0.5;
      if (Math.abs(b.vx) > 1) b.face = b.vx > 0 ? 1 : -1;
      b.rot = clamp(b.vy / 70, -0.5, 0.5) * b.face;
    }
    for (i = 0; i < 6; i++) { var s = newSpore(rng, 0); s.age = rng() * s.life; st.spores.push(s); }
    placeStars(st.stars, skyAngle(st.date), st.vis);
    return st;
  }

  function poke(st, i) {                         // a visitor noticed this bee: it waggles hello
    var b = st.bees[i];
    if (!b || b.cool > 0) return false;
    b.waggle = 1.5; b.cool = 4.5;
    for (var n = 0; n < 3; n++) {
      st.motes.push({
        x: b.x + (st.rng() - 0.5) * 10, y: b.y - 8,
        vx: (st.rng() - 0.5) * 16, vy: -(14 + st.rng() * 9), age: -n * 0.18, life: 1.3
      });
    }
    return true;
  }

  function hitBee(st, x, y, radius) {            // index of the bee under a point, or -1
    var best = -1, bd = radius * radius;
    for (var i = 0; i < st.bees.length; i++) {
      var dx = st.bees[i].x - x, dy = st.bees[i].y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  /* Move everything forward by dt seconds. No drawing here, so it can be tested alone. */
  function step(st, dt) {
    if (!(dt > 0)) return;
    st.t += dt;
    var i, b, busy = false;
    for (i = 0; i < st.bees.length; i++) if (st.bees[i].mode !== 'fly') busy = true;

    for (i = 0; i < st.bees.length; i++) {
      b = st.bees[i];
      if (b.cool > 0) b.cool -= dt;
      if (b.waggle > 0) b.waggle = Math.max(0, b.waggle - dt);

      // landing: fly -> approach -> rest -> leave -> fly
      if (b.mode === 'fly') {
        b.nextLand -= dt;
        if (b.nextLand <= 0 && !busy && b.waggle <= 0) {
          b.spot = landingSpot(st.rng);
          b.mode = 'approach'; b.ph = 0; busy = true;
          b.dur = clamp(Math.sqrt(Math.pow(b.spot.x - b.x, 2) + Math.pow(b.spot.y - b.y, 2)) / 26, 3, 12);
        }
      } else {
        b.ph += dt;
        if (b.ph >= b.dur) {
          if (b.mode === 'approach') { b.mode = 'rest'; b.ph = 0; b.dur = 2.5 + st.rng() * 3.5; }
          else if (b.mode === 'rest') {
            if (b.waggle > 0) b.ph = b.dur;        // finish saying hello before leaving
            else {
              beePath(b.def, b.pt, _p);
              b.mode = 'leave'; b.ph = 0;
              b.dur = clamp(Math.sqrt(Math.pow(b.spot.x - _p[0], 2) + Math.pow(b.spot.y - _p[1], 2)) / 26, 3, 12);
            }
          } else { b.mode = 'fly'; b.ph = 0; b.spot = null; b.nextLand = 70 + st.rng() * 80; }
        }
      }
      b.k = b.mode === 'approach' ? ease(b.ph / b.dur)
          : b.mode === 'rest' ? 1
          : b.mode === 'leave' ? 1 - ease(b.ph / b.dur) : 0;

      // its own clock runs slow while landing or waggling, so it lingers
      var want = b.waggle > 0 ? 0.1 : b.mode === 'fly' ? 1 : 0.25;
      b.sf += (want - b.sf) * Math.min(1, dt * 2.5);
      b.pt += dt * b.sf;

      beePath(b.def, b.pt, _p);
      var x = _p[0], y = _p[1];
      if (b.spot) { x = lerp(x, b.spot.x, b.k); y = lerp(y, b.spot.y, b.k); }
      if (b.waggle > 0) x += Math.sin((1.5 - b.waggle) * 24) * 2.6 * Math.sin(Math.PI * b.waggle / 1.5);

      var m = Math.min(1, dt * 6);
      b.vx += ((x - b.x) / dt - b.vx) * m;
      b.vy += ((y - b.y) / dt - b.vy) * m;
      b.x = x; b.y = y;

      // face the way it is going; lean into climbs and dives; sit level when landed
      var faceWant = b.face >= 0 ? 1 : -1;
      if (b.k < 0.9 && Math.abs(b.vx) > 5) faceWant = b.vx > 0 ? 1 : -1;
      b.face += (faceWant - b.face) * Math.min(1, dt * 5);
      var rotWant = clamp(b.vy / 70, -0.5, 0.5) * faceWant * (1 - b.k);
      if (b.spot) rotWant += b.spot.tilt * b.k;
      if (b.waggle > 0) rotWant += Math.sin((1.5 - b.waggle) * 24) * 0.3 * Math.sin(Math.PI * b.waggle / 1.5);
      b.rot += (rotWant - b.rot) * Math.min(1, dt * 8);
      var fold = (b.mode === 'rest' || (b.mode === 'approach' && b.k > 0.97)) && b.waggle <= 0 ? 1 : 0;
      b.wing += (fold - b.wing) * Math.min(1, dt * 6);
      b.flap += dt * 31;
    }

    // spores
    st.sporeIn -= dt;
    if (st.sporeIn <= 0) {
      st.sporeIn = 1.6 + st.rng() * 1.8;
      if (st.spores.length < 14) st.spores.push(newSpore(st.rng, 0));
    }
    for (i = st.spores.length - 1; i >= 0; i--) {
      st.spores[i].age += dt;
      if (st.spores[i].age >= st.spores[i].life) st.spores.splice(i, 1);
    }
    // the little glints a bee gives off when it says hello
    for (i = st.motes.length - 1; i >= 0; i--) {
      var q = st.motes[i];
      q.age += dt;
      if (q.age > 0) { q.x += q.vx * dt; q.y += q.vy * dt; }
      if (q.age >= q.life) st.motes.splice(i, 1);
    }
    // the sky turns too slowly to need moving every frame
    if (st.t - st.skyAt > 5) {
      st.skyAt = st.t;
      placeStars(st.stars, skyAngle(new Date(st.date.getTime() + st.t * 1000)), st.vis);
    }
  }

  /* ---------- painting ---------- */
  var STAR_TINTS = ['rgb(235,235,215)', 'rgb(214,228,240)', 'rgb(244,226,190)'];

  /* Paint the parts that never move, at the real pixel size, into off-screen canvases. */
  function buildLayers(w, h, makeCanvas) {
    var k = w / LW, e = 1 / k, px, py, x, y, i, img, d, cx;

    // sky: smooth, so a quarter of the size is plenty and it is stretched when drawn
    var sw = Math.max(2, Math.ceil(w / 4)), sh = Math.max(2, Math.ceil(h / 4));
    var sky = makeCanvas(sw, sh);
    cx = sky.getContext('2d');
    img = cx.createImageData(sw, sh); d = img.data;
    for (py = 0, i = 0; py < sh; py++) {
      for (px = 0; px < sw; px++, i += 4) {
        shadeSky((px + 0.5) / sw * LW, (py + 0.5) / sh * LH, _c);
        d[i] = _c[0]; d[i + 1] = _c[1]; d[i + 2] = _c[2]; d[i + 3] = 255;
      }
    }
    cx.putImageData(img, 0, 0);

    // hill, stem and cap; rows and columns that can only be sky are skipped
    var fg = makeCanvas(w, h);
    cx = fg.getContext('2d');
    img = cx.createImageData(w, h); d = img.data;
    for (py = 0; py < h; py++) {
      y = (py + 0.5) / k;
      if (y < CAP_TOP - 1) continue;
      var x0 = 0, x1 = w;
      if (y < 648) {
        var m = Math.max(capHalfWidth(y), y > 438 ? 74 : 0) + 2;
        x0 = Math.max(0, Math.floor((CX - m) * k)); x1 = Math.min(w, Math.ceil((CX + m) * k));
      }
      for (px = x0, i = (py * w + x0) * 4; px < x1; px++, i += 4) {
        shadeFg((px + 0.5) / k, y, e, _c);
        if (_c[3] > 0) { d[i] = _c[0]; d[i + 1] = _c[1]; d[i + 2] = _c[2]; d[i + 3] = _c[3] * 255; }
      }
    }
    cx.putImageData(img, 0, 0);

    // one bee body, 36 x 24 drawing units, shared by all three
    var bw = Math.max(4, Math.ceil(36 * k)), bh = Math.max(3, Math.ceil(24 * k));
    var bee = makeCanvas(bw, bh);
    cx = bee.getContext('2d');
    img = cx.createImageData(bw, bh); d = img.data;
    for (py = 0, i = 0; py < bh; py++) {
      for (px = 0; px < bw; px++, i += 4) {
        shadeBee((px + 0.5) / bw * 36 - 18, (py + 0.5) / bh * 24 - 12, _c);
        d[i] = _c[0]; d[i + 1] = _c[1]; d[i + 2] = _c[2]; d[i + 3] = _c[3] * 255;
      }
    }
    cx.putImageData(img, 0, 0);

    return { w: w, h: h, k: k, sky: sky, fg: fg, bee: bee };
  }

  function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

  /* Draw one frame. Only uses: setTransform, save/restore, translate/rotate/scale,
   * globalAlpha, fillStyle, drawImage, and filled circles and ellipses. */
  function drawFrame(ctx, st, L) {
    var k = L.k, i, s, a, minR = 0.62 / k;       // nothing is drawn thinner than about a pixel

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(L.sky, 0, 0, L.w, L.h);

    ctx.setTransform(k, 0, 0, k, 0, 0);
    for (i = 0; i < st.vis.length; i++) {
      s = st.vis[i];
      a = s.b * (1 - s.tw + s.tw * Math.sin(s.ph + st.t * s.sp));
      ctx.fillStyle = STAR_TINTS[s.tint];
      if (s.r > 1.25) { ctx.globalAlpha = a * 0.13; dot(ctx, s.x, s.y, s.r * 3); }
      ctx.globalAlpha = a;
      dot(ctx, s.x, s.y, Math.max(s.r, minR));
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(L.fg, 0, 0, L.w, L.h);
    ctx.setTransform(k, 0, 0, k, 0, 0);

    ctx.fillStyle = 'rgb(233,226,207)';          // spores
    for (i = 0; i < st.spores.length; i++) {
      sporeAt(st.spores[i], _p);
      if (_p[2] > 0.01) { ctx.globalAlpha = _p[2]; dot(ctx, _p[0], _p[1], Math.max(1.1, minR)); }
    }

    ctx.fillStyle = 'rgb(214,236,130)';          // fireflies
    for (i = 0; i < st.flies.length; i++) {
      fireflyAt(st.flies[i], st.t, _p);
      if (_p[2] > 0.02) {
        ctx.globalAlpha = _p[2] * 0.10; dot(ctx, _p[0], _p[1], 7);
        ctx.globalAlpha = _p[2] * 0.22; dot(ctx, _p[0], _p[1], 3.4);
        ctx.globalAlpha = _p[2] * 0.9; dot(ctx, _p[0], _p[1], Math.max(1.3, minR));
      }
    }

    for (i = 0; i < st.bees.length; i++) {       // bees
      var b = st.bees[i];
      var f = Math.abs(b.face) < 0.1 ? (b.face < 0 ? -0.1 : 0.1) : b.face;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.scale(f * BEE_SCALE, BEE_SCALE);
      ctx.fillStyle = 'rgb(225,235,245)';
      if (b.wing < 0.98) {                       // wings out, beating
        var fl = 0.4 + 0.6 * Math.abs(Math.sin(b.flap));
        ctx.globalAlpha = 0.5 * (1 - b.wing);
        ctx.beginPath(); ctx.ellipse(-5, -11 * fl, 8, 11 * fl, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(6, -11 * fl, 8, 11 * fl, 0, 0, TAU); ctx.fill();
      }
      if (b.wing > 0.02) {                       // wings folded along the back
        ctx.globalAlpha = 0.5 * b.wing;
        ctx.beginPath(); ctx.ellipse(-3, -7, 12, 4.5, -0.12, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(L.bee, -18, -12, 36, 24);
      ctx.restore();
    }

    ctx.fillStyle = 'rgb(230,194,122)';          // hello-glints
    for (i = 0; i < st.motes.length; i++) {
      s = st.motes[i];
      if (s.age > 0) {
        ctx.globalAlpha = Math.sin(Math.PI * s.age / s.life) * 0.85;
        dot(ctx, s.x, s.y, Math.max(1.4, minR));
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- putting it on the page ---------- */
  var scenes = [];

  function attach(el) {
    var i;
    for (i = 0; i < scenes.length; i++) if (scenes[i].el === el) return scenes[i];
    var doc = el.ownerDocument, win = doc.defaultView;
    var canvas = doc.createElement('canvas');
    var ctx = canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx || !win.requestAnimationFrame || !Math.imul || !ctx.ellipse) {
      el.classList.add('scene--static');         // too old to draw on: keep the still picture
      return null;
    }
    canvas.className = 'scene__canvas';
    canvas.setAttribute('aria-hidden', 'true');  // the picture underneath carries the description

    var mq = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var allowStill = el.hasAttribute('data-scene-still');
    var st = null, L = null, raf = 0, last = 0, onScreen = true, timer = 0, lastHit = -1e9;
    var io = null, ro = null, dead = false;

    function reduced() { return !!(mq && mq.matches); }
    function makeCanvas(w, h) { var c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }

    function frame(now) {
      raf = 0;
      if (!shouldRun()) return;
      raf = win.requestAnimationFrame(frame);
      if (!last) { last = now; return; }
      if (now - last < 1000 / FPS - 4) return;   // hold to about thirty frames a second
      var dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      step(st, dt);
      drawFrame(ctx, st, L);
    }
    function shouldRun() { return !dead && L && onScreen && !doc.hidden && !reduced(); }
    function wake() { if (!raf && shouldRun()) { last = 0; raf = win.requestAnimationFrame(frame); } }
    function sleep() { if (raf) { win.cancelAnimationFrame(raf); raf = 0; } }

    function hide() {                            // back to the plain picture
      sleep();
      el.classList.remove('scene--live');
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      L = null;
    }

    function build() {
      timer = 0;
      if (dead) return;
      if (reduced() && !allowStill) { hide(); return; }
      if (!canvas.parentNode) el.appendChild(canvas);
      var cssW = el.clientWidth;
      if (!cssW) return;                         // not laid out (hidden); try again on resize
      var dpr = Math.min(win.devicePixelRatio || 1, MAX_DPR);
      var w = Math.max(60, Math.round(cssW * dpr)), h = Math.round(w * 4 / 3);
      if (!L || L.w !== w) {
        canvas.width = w; canvas.height = h;
        L = buildLayers(w, h, makeCanvas);
      }
      if (!st) st = makeState((Date.now() ^ 0x9e3779b9) >>> 0, new Date());
      drawFrame(ctx, st, L);
      el.classList.add('scene--live');
      if (reduced()) sleep(); else wake();       // with reduced motion: this one frame, nothing more
    }
    function rebuildSoon() {
      if (timer) win.clearTimeout(timer);
      timer = win.setTimeout(build, 150);
    }

    function pointAt(ev, radius) {
      if (!st || !L || !shouldRun()) return -1;
      var r = canvas.getBoundingClientRect();
      if (!r.width) return -1;
      var i = hitBee(st, (ev.clientX - r.left) / r.width * LW, (ev.clientY - r.top) / r.height * LH, radius);
      if (i >= 0) { poke(st, i); lastHit = Date.now(); }
      return i;
    }
    function onMove(ev) { if (ev.pointerType !== 'touch') pointAt(ev, 22); }
    function onDown(ev) { pointAt(ev, ev.pointerType === 'touch' ? 34 : 24); }
    function onClick(ev) {                       // a tap on a bee greets the bee; it does not open the picture
      if (Date.now() - lastHit < 600 && pointAt(ev, 34) >= 0) ev.preventDefault();
    }
    function onVis() { if (doc.hidden) sleep(); else wake(); }
    function onMq() { build(); }

    var moveName = win.PointerEvent ? 'pointermove' : 'mousemove';
    var downName = win.PointerEvent ? 'pointerdown' : 'mousedown';
    el.addEventListener(moveName, onMove, { passive: true });
    el.addEventListener(downName, onDown, { passive: true });
    el.addEventListener('click', onClick);
    doc.addEventListener('visibilitychange', onVis);
    win.addEventListener('resize', rebuildSoon);
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
    if (win.IntersectionObserver) {
      io = new win.IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (onScreen) wake(); else sleep();
      });
      io.observe(el);
    }
    if (win.ResizeObserver) { ro = new win.ResizeObserver(rebuildSoon); ro.observe(el); }

    var handle = {
      el: el,
      destroy: function () {
        dead = true;
        if (timer) win.clearTimeout(timer);
        hide();
        el.removeEventListener(moveName, onMove);
        el.removeEventListener(downName, onDown);
        el.removeEventListener('click', onClick);
        doc.removeEventListener('visibilitychange', onVis);
        win.removeEventListener('resize', rebuildSoon);
        if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onMq); else if (mq.removeListener) mq.removeListener(onMq); }
        if (io) io.disconnect();
        if (ro) ro.disconnect();
        var n = scenes.indexOf(handle);
        if (n >= 0) scenes.splice(n, 1);
      }
    };
    scenes.push(handle);
    win.requestAnimationFrame(build);            // let the page paint first; the picture is already there
    return handle;
  }

  function init() {
    var list = root.document.querySelectorAll('[data-scene]');
    for (var i = 0; i < list.length; i++) {
      try { attach(list[i]); } catch (err) { list[i].classList.add('scene--static'); }
    }
  }

  var api = {
    version: '1.0',
    attach: attach,
    init: init,
    /* the pure parts, exposed so they can be tested without a browser */
    _: {
      LW: LW, LH: LH, CX: CX, CAP_TOP: CAP_TOP, CAP_BOT: CAP_BOT, BEE_DEFS: BEE_DEFS,
      clamp: clamp, lerp: lerp, smooth: smooth, ease: ease, mulberry32: mulberry32, hash2: hash2,
      capHalfWidth: capHalfWidth, hexCell: hexCell, hillY: hillY,
      shadeFg: shadeFg, shadeSky: shadeSky, shadeBee: shadeBee,
      makeStars: makeStars, skyAngle: skyAngle, placeStars: placeStars,
      beePath: beePath, landingSpot: landingSpot, fireflyAt: fireflyAt, sporeAt: sporeAt,
      makeState: makeState, step: step, poke: poke, hitBee: hitBee,
      buildLayers: buildLayers, drawFrame: drawFrame
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;   // for tests in node
  if (root && root.document) {
    root.MorelScene = api;
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : null);
