/* grow.js: a morel for you.
   seed (a short string) -> traits (plain numbers) -> SVG (a string).
   The three steps are pure functions with no DOM and no Math.random, so the
   same seed draws the same mushroom everywhere. Only + - * / and Math.sqrt
   are used on the way (no sin, cos or pow, which may differ in their last
   digit between JavaScript engines), and every coordinate is rounded to one
   decimal place before it is written out.
   The page wiring is at the bottom and only runs in a browser. */
(function (root) {
    'use strict';

    /* ---------- seeded randomness ---------- */

    // xmur3 string hash: string -> 32-bit integer
    function hashString(str) {
        var h = 1779033703 ^ str.length;
        for (var i = 0; i < str.length; i++) {
            h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
            h = (h << 13) | (h >>> 19);
        }
        h = Math.imul(h ^ (h >>> 16), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        return (h ^ (h >>> 16)) >>> 0;
    }

    // mulberry32: 32-bit state -> function returning floats in [0, 1)
    function mulberry32(a) {
        return function () {
            a = (a + 0x6D2B79F5) | 0;
            var t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // Each part of the drawing gets its own stream, so changing how one part
    // uses randomness later does not reshuffle the others.
    function stream(seed, label) {
        return mulberry32(hashString(seed + '\u0000' + label));
    }

    /* ---------- small helpers ---------- */

    function lerp(a, b, t) { return a + (b - a) * t; }
    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

    // number -> string with at most one decimal; refuses anything not finite
    function n(v) {
        if (typeof v !== 'number' || !isFinite(v)) { throw new Error('bad number in drawing'); }
        var r = Math.round(v * 10) / 10;
        return String(r === 0 ? 0 : r);
    }

    function mix(c1, c2, t) {
        return [
            Math.round(lerp(c1[0], c2[0], t)),
            Math.round(lerp(c1[1], c2[1], t)),
            Math.round(lerp(c1[2], c2[2], t))
        ];
    }

    function hex(c) {
        var s = '#';
        for (var i = 0; i < 3; i++) {
            var v = clamp(c[i], 0, 255).toString(16);
            s += v.length < 2 ? '0' + v : v;
        }
        return s;
    }

    function escapeXml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // closed smooth outline through a ring of [x, y] points
    function smoothPath(pts) {
        var len = pts.length;
        var last = pts[len - 1];
        var d = 'M' + n((last[0] + pts[0][0]) / 2) + ' ' + n((last[1] + pts[0][1]) / 2);
        for (var i = 0; i < len; i++) {
            var p = pts[i];
            var q = pts[(i + 1) % len];
            d += 'Q' + n(p[0]) + ' ' + n(p[1]) + ' ' + n((p[0] + q[0]) / 2) + ' ' + n((p[1] + q[1]) / 2);
        }
        return d + 'Z';
    }

    /* ---------- seeds ---------- */

    // Keep letters, digits, hyphen and underscore; lower case; at most 32 characters.
    function normalizeSeed(raw) {
        var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/\s+/g, '-');
        var out = [];
        var chars = Array.from(s);
        for (var i = 0; i < chars.length && out.length < 32; i++) {
            if (/^[\p{L}\p{N}_-]$/u.test(chars[i])) { out.push(chars[i]); }
        }
        return out.join('');
    }

    // A sayable name from two or three syllables. `rand` returns floats in [0, 1).
    function makeSeed(rand) {
        var cons = 'bdfghklmnprstvz';
        var vow = 'aeiou';
        var count = rand() < 0.5 ? 2 : 3;
        var s = '';
        for (var i = 0; i < count; i++) {
            s += cons.charAt(Math.floor(rand() * cons.length));
            s += vow.charAt(Math.floor(rand() * vow.length));
        }
        if (rand() < 0.3) { s += 'nrls'.charAt(Math.floor(rand() * 4)); }
        return s;
    }

    /* ---------- seed -> traits ---------- */

    var PALETTES = [
        { name: 'blond', weight: 0.30, ridge: [[227, 207, 156], [210, 184, 122]], pit: [[138, 106, 60], [116, 85, 46]] },
        { name: 'honey', weight: 0.30, ridge: [[217, 169, 86], [196, 143, 60]], pit: [[122, 79, 30], [95, 58, 20]] },
        { name: 'grey', weight: 0.25, ridge: [[185, 179, 164], [154, 149, 138]], pit: [[85, 82, 76], [61, 59, 56]] },
        // black morels have dark ridges and paler, brownish pits
        { name: 'black', weight: 0.15, ridge: [[74, 61, 51], [58, 48, 42]], pit: [[125, 104, 80], [106, 86, 63]] }
    ];

    // shape, pits and colour of one mushroom, from one seed string
    function bodyTraits(seed, paletteIndex) {
        var r = stream(seed, 'shape');
        var capH = lerp(130, 250, r());
        var wish = lerp(1.15, 2.0, r());
        var capW = clamp(capH / wish, 70, 190);
        var blunt = r() * 0.92;
        var widest = lerp(0.55, 0.75, r());
        var bend = lerp(-0.12, 0.12, r());
        var stemH = lerp(55, 125, r());
        var stemW = capW * lerp(0.40, 0.62, r());
        var footW = stemW * lerp(1.2, 1.5, r());
        var wobble = lerp(-1, 1, r()) * stemW * 0.22;
        var v = r() * 2 - 1;
        var lean = v * Math.abs(v) * 8;
        var base = clamp(stemW * lerp(1.08, 1.3, r()) / capW, 0.3, 0.9);

        var p = stream(seed, 'pits');
        var pitFrac = lerp(0.13, 0.24, p());
        var pitLong = lerp(1.7, 2.6, p());
        var pitRough = lerp(0.12, 0.34, p());

        var c = stream(seed, 'colour');
        var pick = c();
        var idx = 0;
        var acc = 0;
        for (var i = 0; i < PALETTES.length; i++) {
            acc += PALETTES[i].weight;
            if (pick < acc) { idx = i; break; }
            idx = i;
        }
        if (typeof paletteIndex === 'number') { idx = paletteIndex; }
        var pal = PALETTES[idx];
        var ridge = mix(pal.ridge[0], pal.ridge[1], c());
        var pit = mix(pal.pit[0], pal.pit[1], c());
        var stem = mix([232, 223, 198], [214, 204, 176], c());

        return {
            seed: seed,
            capH: capH, capW: capW, blunt: blunt, widest: widest, bend: bend,
            stemH: stemH, stemW: stemW, footW: footW, wobble: wobble,
            lean: lean, base: base,
            pitFrac: pitFrac, pitLong: pitLong, pitRough: pitRough,
            palette: idx, colourName: pal.name,
            ridge: ridge, pit: pit, stem: stem
        };
    }

    function traits(seed) {
        seed = String(seed);
        var t = bodyTraits(seed);
        var e = stream(seed, 'extras');
        t.second = e() < 0.12;
        t.bee = e() < 0.10;
        t.leaf = e() < 0.10;
        t.snail = e() < 0.07;
        t.dew = e() < 0.10;
        t.side = e() < 0.5 ? -1 : 1;
        t.secondScale = lerp(0.38, 0.55, e());
        t.beeHeight = lerp(0.55, 0.9, e());
        t.leafOut = lerp(22, 40, e());
        t.leafTurn = lerp(-25, 25, e());
        t.snailOut = lerp(62, 82, e());
        return t;
    }

    /* ---------- traits -> words ---------- */

    function describe(t) {
        var adj = [];
        var total = t.capH + t.stemH;
        var slim = t.capH / t.capW;
        if (total > 330) { adj.push('tall'); } else if (total < 215) { adj.push('short'); }
        if (slim > 1.75) { adj.push('narrow'); } else if (slim < 1.3) { adj.push('stout'); }
        if (t.blunt < 0.28) { adj.push('pointed'); } else if (t.blunt > 0.68) { adj.push('blunt'); }
        if (t.pitFrac > 0.205) { adj.push('coarse-pitted'); } else if (t.pitFrac < 0.155) { adj.push('fine-pitted'); }
        var s = 'a ' + (adj.length ? adj.join(', ') + ' ' : '') + t.colourName + ' morel';

        var a = Math.abs(t.lean);
        if (a > 3.2) {
            s += ', leaning ' + (a > 5 ? '' : 'a little ') + (t.lean < 0 ? 'left' : 'right');
        }

        var extras = [];
        if (t.second) { extras.push('a smaller one beside it'); }
        if (t.bee) { extras.push('a bee'); }
        if (t.snail) { extras.push('a snail'); }
        if (t.leaf) { extras.push('a fallen leaf'); }
        if (t.dew) { extras.push('dew'); }
        if (extras.length) {
            var lastOne = extras.pop();
            s += (a > 3.2 ? ', with ' : ' with ') + (extras.length ? extras.join(', ') + ' and ' : '') + lastOne;
        }
        return s;
    }

    /* ---------- traits -> SVG ---------- */

    var NIGHT = [11, 18, 36];
    var W = 400;
    var H = 500;

    // height of the hill's surface at a given x
    function groundY(x) {
        var t = clamp(x / W, 0, 1);
        return 440 * (1 - t) * (1 - t) + 800 * t * (1 - t) + 440 * t * t;
    }

    // Cap half-width as a fraction of its greatest half-width.
    // u runs from 0 at the tip to 1 at the base where the stem joins.
    function capProfile(t, u) {
        if (u <= t.widest) {
            var a = u / t.widest;
            var cone = a * (2 - a);
            var point = 0.75 * cone + 0.25 * a * a * (3 - 2 * a);
            var dome = Math.sqrt(Math.max(0, cone));
            return point + (dome - point) * t.blunt;
        }
        var s = (u - t.widest) / (1 - t.widest);
        return t.base + (1 - t.base) * Math.sqrt(Math.max(0, 1 - s * s));
    }

    // One mushroom in its own coordinates: the foot is at (0, 0) and it grows up (negative y).
    function mushroom(t) {
        var out = '';
        var halfW = t.capW / 2;
        var capTop = -(t.stemH + t.capH);
        var noise = stream(t.seed, 'outline');
        var pr = stream(t.seed, 'pitshape');

        function axis(u) { return t.bend * halfW * (1 - u) * (1 - u); }
        function capPoint(s, u, inset) {
            var g = 1.5 * s - 0.5 * s * s * s;   // squeezes things toward the edges, like a rounded surface
            return [axis(u) + halfW * capProfile(t, u) * inset * g, capTop + u * t.capH];
        }

        /* stem */
        var ht = t.stemW / 2;
        var hf = t.footW / 2;
        var yt = -(t.stemH + 8);
        var wb = t.wobble;
        var stemD = 'M' + n(-ht) + ' ' + n(yt) +
            'C' + n(-ht + wb) + ' ' + n(yt * 0.66) + ' ' + n(-hf * 0.9 - wb * 0.6) + ' ' + n(yt * 0.33) + ' ' + n(-hf) + ' -4' +
            'Q' + n(-hf) + ' 6 0 6Q' + n(hf) + ' 6 ' + n(hf) + ' -4' +
            'C' + n(hf * 0.9 - wb * 0.6) + ' ' + n(yt * 0.33) + ' ' + n(ht + wb) + ' ' + n(yt * 0.66) + ' ' + n(ht) + ' ' + n(yt) + 'Z';
        out += '<ellipse cx="0" cy="5" rx="' + n(hf * 1.5) + '" ry="5" fill="#060b16" opacity="0.5"/>';
        out += '<path d="' + stemD + '" fill="' + hex(t.stem) + '"/>';
        var crease = hex(mix(t.stem, [90, 80, 60], 0.6));
        var creases = '';
        for (var k = 0; k < 3; k++) {
            var f = lerp(-0.5, 0.5, noise());
            var top = lerp(0.55, 0.85, noise());
            creases += 'M' + n(f * ht * 1.6 + wb * 0.5) + ' ' + n(yt * top) +
                'Q' + n(f * hf * 1.4 - wb * 0.5) + ' ' + n(yt * top * 0.5) + ' ' + n(f * hf * 1.7) + ' -6';
        }
        out += '<path d="' + creases + '" fill="none" stroke="' + crease + '" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>';
        out += '<path d="' + stemD + '" fill="url(#mg-shade)"/>';
        out += '<ellipse cx="0" cy="' + n(-t.stemH + 4) + '" rx="' + n(ht * 0.9) + '" ry="6" fill="#0b1224" opacity="0.35"/>';

        /* cap outline */
        var us = [0, 0.006, 0.02];
        for (var i = 1; i <= 24; i++) { us.push(i / 24); }
        us.splice(us.length - 1, 0, 0.98, 0.994);
        var leftSide = [];
        var rightSide = [];
        for (var j = 0; j < us.length; j++) {
            var u = us[j];
            var y = capTop + u * t.capH;
            if (u === 0) { leftSide.push([axis(0), y]); continue; }
            var w = halfW * capProfile(t, u);
            leftSide.push([axis(u) - w * (1 + (noise() - 0.5) * 0.05), y]);
            rightSide.push([axis(u) + w * (1 + (noise() - 0.5) * 0.05), y]);
        }
        rightSide.reverse();
        var capD = smoothPath(leftSide.concat(rightSide));
        out += '<path d="' + capD + '" fill="' + hex(t.ridge) + '"/>';

        /* pits: staggered rows, each pit a lumpy cell longer than it is wide */
        var ring = [[1, 0], [0.86, 0.86], [0, 1], [-0.86, 0.86], [-1, 0], [-0.86, -0.86], [0, -1], [0.86, -0.86]];
        var pitW = t.capW * t.pitFrac;
        var rows = Math.max(3, Math.round(t.capH / (pitW * t.pitLong)));
        var outer = '';
        var inner = '';
        var pitCount = 0;
        for (var row = 0; row < rows; row++) {
            var rowU = (row + 0.5) / rows;
            var across = Math.max(1, Math.round(2.6 * halfW * capProfile(t, rowU) / pitW));
            var odd = (row % 2 === 1) && across > 1;
            var count = odd ? across - 1 : across;
            var hs = 1 / across;
            var hu = 0.5 / rows;
            for (var col = 0; col < count; col++) {
                var sc = odd ? -1 + (col + 1) * 2 / across : -1 + (col + 0.5) * 2 / across;
                sc += (pr() * 2 - 1) * t.pitRough * 0.2 * hs;
                var uc = rowU + (pr() * 2 - 1) * t.pitRough * 0.2 * hu;
                var size = 0.95 - t.pitRough * 0.4;
                var big = [];
                var small = [];
                for (var q = 0; q < 8; q++) {
                    var rad = Math.min(0.93, size * (1 + (pr() * 2 - 1) * t.pitRough));
                    var ds = ring[q][0] * hs * rad;
                    var du = ring[q][1] * hu * rad;
                    big.push(capPoint(clamp(sc + ds, -0.96, 0.96), clamp(uc + du, 0.03, 0.97), 0.97));
                    small.push(capPoint(clamp(sc + ds * 0.55, -0.96, 0.96), clamp(uc + du * 0.6 - hu * 0.1, 0.03, 0.97), 0.97));
                }
                outer += smoothPath(big);
                inner += smoothPath(small);
                pitCount++;
            }
        }
        out += '<path d="' + outer + '" fill="' + hex(t.pit) + '" stroke="' + hex(mix(t.ridge, NIGHT, 0.35)) + '" stroke-width="0.8"/>';
        out += '<path d="' + inner + '" fill="' + hex(mix(t.pit, NIGHT, 0.5)) + '"/>';

        /* dew */
        if (t.dew) {
            var dr = stream(t.seed, 'dew');
            var drops = 5 + Math.floor(dr() * 5);
            for (var d = 0; d < drops; d++) {
                var dp = capPoint(lerp(-0.8, 0.8, dr()), lerp(0.1, 0.9, dr()), 0.97);
                var rr = lerp(2, 3.4, dr());
                out += '<circle cx="' + n(dp[0]) + '" cy="' + n(dp[1]) + '" r="' + n(rr) + '" fill="#cfe6ea" opacity="0.85"/>';
                out += '<circle cx="' + n(dp[0] - rr * 0.3) + '" cy="' + n(dp[1] - rr * 0.3) + '" r="' + n(rr * 0.3) + '" fill="#ffffff"/>';
            }
        }

        /* moonlight on the left, shadow on the right, and a thin edge so dark caps still read */
        out += '<path d="' + capD + '" fill="url(#mg-shade)" stroke="' + hex(mix(t.ridge, [233, 226, 207], 0.35)) + '" stroke-width="1" stroke-opacity="0.6"/>';
        return { markup: out, pits: pitCount };
    }

    function place(markup, x, y, lean, scale) {
        return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(lean) + ')' +
            (scale === 1 ? '' : ' scale(' + (Math.round(scale * 100) / 100) + ')') + '">' + markup + '</g>';
    }

    function bee(x, y, facing) {
        return '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + (facing < 0 ? '1.3' : '-1.3') + ' 1.3)">' +
            '<path d="M12 2Q26 12 40 -2" fill="none" stroke="#7fb8c4" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round" opacity="0.6"/>' +
            '<ellipse cx="-1" cy="-8" rx="4" ry="7" transform="rotate(-20 -1 -8)" fill="#e9e2cf" opacity="0.55"/>' +
            '<ellipse cx="5" cy="-8" rx="4" ry="7" transform="rotate(20 5 -8)" fill="#e9e2cf" opacity="0.45"/>' +
            '<ellipse cx="0" cy="0" rx="9" ry="6" fill="#e6c27a"/>' +
            '<path d="M-2 -5.2V5.2M3 -5V5" stroke="#2a2118" stroke-width="2.4" stroke-linecap="round"/>' +
            '<circle cx="-10" cy="0" r="3.6" fill="#2a2118"/>' +
            '</g>';
    }

    function leaf(x, y, turn) {
        return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(turn) + ') scale(1.2)">' +
            '<path d="M-15 0Q-2 -10 15 0Q-2 8 -15 0Z" fill="#8a6234"/>' +
            '<path d="M-15 0L19 0M-5 0L0 -4M2 0L7 -3M-3 0L2 3" fill="none" stroke="#4d3820" stroke-width="1" stroke-linecap="round"/>' +
            '</g>';
    }

    function snail(x, y, facing) {
        return '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + (facing < 0 ? '1.3' : '-1.3') + ' 1.3)">' +
            '<path d="M-17 -6L-20 -13M-14 -6L-15 -14" fill="none" stroke="#cdbf9c" stroke-width="1.2" stroke-linecap="round"/>' +
            '<path d="M-20 0Q-21 -7 -15 -7Q-11 -7 -9 -2L10 -2Q16 -1 18 0Z" fill="#cdbf9c"/>' +
            '<circle cx="2" cy="-9" r="8.5" fill="#b08a52"/>' +
            '<path d="M2 -9Q5 -9 5 -11.5Q5 -14 2 -14Q-3 -14 -3 -9Q-3 -4 2 -4" fill="none" stroke="#5f4424" stroke-width="1.3" stroke-linecap="round"/>' +
            '</g>';
    }

    // The whole picture. Returns { svg, description, traits, pits }.
    function grow(seed) {
        seed = String(seed);
        var t = traits(seed);
        var description = describe(t);
        var side = t.side;
        var mainX = t.second ? 200 - side * 35 : 200;
        var mainY = groundY(mainX) + 2;
        var i;

        var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H +
            '" role="img" aria-labelledby="morel-title morel-desc">';
        s += '<title id="morel-title">' + escapeXml(seed) + ', a morel</title>';
        s += '<desc id="morel-desc">' + escapeXml(description) + ', standing on a dark hill under a night sky with stars.</desc>';
        s += '<defs>' +
            '<linearGradient id="mg-sky" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#0b1224"/><stop offset="1" stop-color="#182c3e"/></linearGradient>' +
            '<linearGradient id="mg-shade" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/>' +
            '<stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/>' +
            '<stop offset="1" stop-color="#0b1224" stop-opacity="0.5"/></linearGradient>' +
            '</defs>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#mg-sky)"/>';

        var sky = stream(seed, 'sky');
        s += '<g>';
        for (i = 0; i < 46; i++) {
            var sx = sky() * W;
            var sy = sky() * 390;
            var sr = lerp(0.5, 1.6, sky() * sky());
            var so = lerp(0.35, 0.95, sky());
            s += '<circle cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(sr) + '" fill="' +
                (sky() < 0.25 ? '#7fb8c4' : '#e9e2cf') + '" opacity="' + n(so) + '"/>';
        }
        s += '</g>';

        s += '<path d="M0 440Q200 400 400 440V500H0Z" fill="#0c1a26" stroke="#1f3a4a" stroke-width="1.5"/>';

        var pits = 0;
        if (t.second) {
            var child = bodyTraits(seed + '\u0000second', t.palette);
            var cs = t.secondScale;
            var childX = clamp(mainX + side * (t.capW * 0.25 + child.capW * cs * 0.5 + 28), 40, 360);
            var grownChild = mushroom(child);
            s += place(grownChild.markup, childX, groundY(childX) + 2, child.lean, cs);
        }
        if (t.snail) {
            var snailX = clamp(mainX - side * (t.footW / 2 + t.snailOut), 34, 366);
            s += snail(snailX, groundY(snailX) + 3, side);
        }

        var grown = mushroom(t);
        pits = grown.pits;
        s += place(grown.markup, mainX, mainY, t.lean, 1);

        if (t.leaf) {
            var leafX = mainX + side * (t.footW / 2 + t.leafOut);
            s += leaf(leafX, groundY(leafX) + 8, t.leafTurn);
        }

        var gr = stream(seed, 'grass');
        var blades = '';
        for (i = 0; i < 9; i++) {
            var gx = lerp(15, 385, gr());
            var gy = groundY(gx) + lerp(3, 12, gr());
            for (var b = -1; b <= 1; b++) {
                var gh = lerp(7, 15, gr());
                blades += 'M' + n(gx + b * 2.5) + ' ' + n(gy) + 'Q' + n(gx + b * 3) + ' ' + n(gy - gh * 0.6) + ' ' + n(gx + b * 6) + ' ' + n(gy - gh);
            }
        }
        s += '<path d="' + blades + '" fill="none" stroke="#2f5560" stroke-width="1.3" stroke-linecap="round"/>';

        if (t.bee) {
            var beeX = clamp(mainX - side * (t.capW / 2 + 48), 34, 366);
            var beeY = mainY - (t.capH + t.stemH) * t.beeHeight;
            s += bee(beeX, beeY, side);
        }

        s += '</svg>';
        return { svg: s, description: description, traits: t, pits: pits };
    }

    function standalone(svg) {
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + svg + '\n';
    }

    function fileName(seed) {
        var safe = String(seed).replace(/[^a-z0-9_-]/g, '');
        return 'morel-' + (safe || 'unnamed') + '.svg';
    }

    var api = {
        hashString: hashString, mulberry32: mulberry32, stream: stream,
        normalizeSeed: normalizeSeed, makeSeed: makeSeed,
        traits: traits, describe: describe, grow: grow,
        standalone: standalone, fileName: fileName
    };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
    root.MorelGrow = api;

    /* ---------- the page ---------- */

    if (typeof document === 'undefined') { return; }

    function start() {
        var stage = document.getElementById('grow-stage');
        var nameEl = document.getElementById('grow-name');
        var descEl = document.getElementById('grow-desc');
        var controls = document.getElementById('grow-controls');
        var form = document.getElementById('grow-form');
        var input = document.getElementById('grow-seed');
        var another = document.getElementById('grow-another');
        var save = document.getElementById('grow-save');
        if (!stage || !nameEl || !descEl || !controls || !form || !input || !another || !save) { return; }

        var blobUrl = null;

        // The choice of a new name is the one place chance is allowed in.
        function chance() {
            if (root.crypto && root.crypto.getRandomValues) {
                var buf = new Uint32Array(1);
                root.crypto.getRandomValues(buf);
                return buf[0] / 4294967296;
            }
            return Math.random();
        }

        function seedFromAddress() {
            var raw = root.location.hash.replace(/^#/, '');
            try { raw = decodeURIComponent(raw); } catch (e) { /* keep it as typed */ }
            return normalizeSeed(raw);
        }

        function setAddress(seed, replace) {
            var frag = '#' + encodeURIComponent(seed);
            if (root.location.hash === frag) { return; }
            if (replace && root.history && root.history.replaceState) {
                try { root.history.replaceState(null, '', frag); return; } catch (e) { /* fall through */ }
            }
            root.location.hash = frag;
        }

        function show(seed) {
            var result = grow(seed);
            stage.innerHTML = result.svg;
            nameEl.textContent = seed;
            descEl.textContent = result.description;
            input.value = seed;

            var file = standalone(result.svg);
            if (blobUrl) { root.URL.revokeObjectURL(blobUrl); blobUrl = null; }
            try {
                blobUrl = root.URL.createObjectURL(new Blob([file], { type: 'image/svg+xml' }));
                save.href = blobUrl;
            } catch (e) {
                save.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(file);
            }
            save.setAttribute('download', fileName(seed));
        }

        function fromAddress() {
            var seed = seedFromAddress();
            if (!seed) { seed = makeSeed(chance); }
            setAddress(seed, true);
            show(seed);
        }

        another.addEventListener('click', function () {
            var seed = makeSeed(chance);
            setAddress(seed, false);
            show(seed);
        });

        form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var seed = normalizeSeed(input.value);
            if (!seed) { input.value = nameEl.textContent; return; }
            setAddress(seed, false);
            show(seed);
        });

        root.addEventListener('hashchange', function () {
            var seed = seedFromAddress();
            if (seed && seed === nameEl.textContent) { return; }
            fromAddress();
        });

        controls.hidden = false;
        fromAddress();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})(typeof window !== 'undefined' ? window : globalThis);
