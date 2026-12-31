/* Clinic under the banyan: a small ink diorama in real 3D that leads to the Research page.
   One file, no libraries. Use:
     <banyan-clinic href="/Research.html"></banyan-clinic>
     <script defer src="/clinic.js"></script>
   On the home page color fills it when its frame has the class "on"; elsewhere when pointed at. To remove it, delete those two lines and this file. */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('banyan-clinic')) return;

  /* ---------- things to tune ---------- */
  var NOTE = 'healthcare<br>for everyone';
  var SIZE = 280;            // px when it stands alone (it shrinks to fit narrower columns)
  var PITCH = 19;            // degrees you look down on the scene
  var FACE = -.1;            // the way it faces at rest, in radians; it drifts back here when left alone
  var CYCLE = 6500;          // ms for the doctor to take a patch, press it on and come back
  var BREEZE = 1;            // how much leaves and roots move; 0 is still
  var WOBBLE = .4;           // px, unsteadiness of the pen
  var FONT = '/fonts/reenie-beanie-latin-400-normal.woff2';
  var COLORS = { // when filled: [inside, line]
    earth: ['#ecdcbc', '#b0905f'], rim: ['#c9a77c', '#8b6a45'], bark: ['#b09478', '#6d5640'], leaf: ['#a9bf9b', '#5f7d62'], leaf2: ['#bccdaa', '#6a8769'], leaf3: ['#97b08d', '#547257'],
    wood: ['#c8935f', '#7d5a3c'], coat: ['#fbf8f1', '#5f6b76'], skin: ['#b98560', '#6b4632'], skin2: ['#a87450', '#5f3d2b'], hair: ['#4a4340', '#2b2624'], grey: ['#d3cfc8', '#85807a'],
    lip: ['#a45a52', '#7c3a36'], shine: ['#5a514d', '#665c57'], strap: ['#7d5a3c', '#5a3a26'], wine: ['#a8304c', '#5d1629'], cream: ['#f4e8cf', '#a08a63'], sage: ['#9fb59b', '#5a7560'], ochre: ['#dcb36c', '#8f6c35'], blue: ['#93aabb', '#4b6478'], steel: ['#d5e2ea', '#4b6478'], cloth: ['#e9dfcd', '#94866c']
  };
  var CSS = ':host{--ink:#111;--red:#800020;display:block;width:100%;max-width:' + SIZE + 'px;margin:0 auto}:host([dark]){--ink:#d9dde1;--red:rgb(232,143,160)}' +
    '.stage{position:relative;display:block;color:var(--ink);cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}' +
    '.stage.over{cursor:pointer}.stage:active,.stage.drag{cursor:grabbing}canvas{display:block;width:100%;aspect-ratio:1}' +
    '.note{position:absolute;right:var(--note-right,-38px);top:var(--note-top,6px);font:23px/.85 "Reenie Beanie",cursive;text-align:center;color:var(--red);transform:rotate(9deg);white-space:nowrap;transition:opacity .35s;pointer-events:none}.name{opacity:0}.over .hint{opacity:0}.over .name{opacity:1}' +
    '.stage:focus-visible{outline:2px solid var(--red);outline-offset:4px;border-radius:12px}@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  /* ---------- modelling kit: solids are points, faces and the edges worth inking (as in journey-carousel.js) ---------- */
  var PI = Math.PI, cos = Math.cos, sin = Math.sin, RAD = PI / 180;
  function kit() {
    var V = [], T = [], E = [], A = [], B = [], stack = [], K = { m: 'earth', sway: null };
    function put(p) { for (var i = stack.length - 1; i >= 0; i--) p = stack[i](p); V.push(p[0], p[1], p[2]); A.push(K.sway ? K.sway(p) : 0); B.push(0, 0, 0); return V.length / 3 - 1; }
    function solid(pts, faces, o) { // o.m color; o.c burgundy line; o.fill burgundy inside even before color; o.w 0 fine, 1 normal
      o = o || {}; var m = o.m || K.m, id = pts.map(put), seen = {}, N = faces.map(function (f) {
        var n = [0, 0, 0]; f.forEach(function (a, i) { var p = id[a] * 3, q = id[f[(i + 1) % f.length]] * 3; n[0] += (V[p + 1] - V[q + 1]) * (V[p + 2] + V[q + 2]); n[1] += (V[p + 2] - V[q + 2]) * (V[p] + V[q]); n[2] += (V[p] - V[q]) * (V[p + 1] + V[q + 1]); });
        var l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l];
      });
      var first = faces.map(function (f, k) { var t = T.length; for (var i = 2; i < f.length; i++) T.push([id[f[0]], id[f[i - 1]], id[f[i]], o.fill ? 1 : 0, m, N[k], o.round > k]); if (o.round > k) f.forEach(function (v) { for (var c = 0; c < 3; c++) B[id[v] * 3 + c] += N[k][c]; }); return t; });
      faces.forEach(function (f, k) { f.forEach(function (a, i) { var b = f[(i + 1) % f.length], key = a < b ? a + '_' + b : b + '_' + a; (seen[key] = seen[key] || [a, b]).push(k); }); });
      Object.keys(seen).forEach(function (key) { var s = seen[key], a = N[s[2]], b = s.length > 3 ? N[s[3]] : null, hard = !b || a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < (o.crease === undefined ? .6 : o.crease); if (hard && o.open) return; E.push({ a: id[s[0]], b: id[s[1]], f: hard ? null : [first[s[2]], first[s[3]]], c: o.c || 0, w: o.w === undefined ? 1 : o.w, m: m }); });
    }
    function line(pts, o) { o = o || {}; var id = pts.map(put); for (var i = 1; i < id.length; i++) E.push({ a: id[i - 1], b: id[i], f: null, c: o.c || 0, w: o.w || 0, m: o.m || K.m }); }
    function rings(R, o) { // skin over a stack of closed rings, capped at both ends
      var P = [], F = [], n = R[0].length; R.forEach(function (r) { P = P.concat(r); });
      for (var i = 1; i < R.length; i++) for (var j = 0; j < n; j++) { var k = (j + 1) % n; F.push([(i - 1) * n + j, (i - 1) * n + k, i * n + k, i * n + j]); }
      var a = [], b = []; o = Object.assign({}, o, { round: n > 5 ? F.length : 0 }); for (j = 0; j < n; j++) { a.push(n - 1 - j); b.push((R.length - 1) * n + j); } F.push(a, b); solid(P, F, o);
    }
    function loft(rows, n, o) { rings(rows.map(function (q) { var r = []; for (var j = 0; j < n; j++) { var t = j / n * 2 * PI; r.push([q[0] * sin(t) + (q[3] || 0), q[2], q[1] * cos(t) + (q[4] || 0)]); } return r; }), o); } // rows: [half width, half depth, height, x, z]
    function lathe(prof, n, o) { loft(prof.map(function (q) { return [q[0] || .0005, q[0] || .0005, q[1]]; }), n, o); }
    function ball(x, y, z, a, b, c, o, n) { var r = [], m = o && o.rows || 6; for (var i = 0; i <= m; i++) { var t = -PI / 2 + PI * i / m; r.push([a * Math.max(.02, cos(t)), c * Math.max(.02, cos(t)), y + b * sin(t), x, z]); } loft(r, n || 10, Object.assign({ crease: -1 }, o)); }
    function tube(path, rad, n, o) { // through points in space; rad is a number or one per point
      var m = path.length, d = path[m - 1].map(function (v, i) { return Math.abs(v - path[0][i]); }), ref = o && o.ref || (d[1] >= d[0] && d[1] >= d[2] ? [0, 0, 1] : [0, 1, 0]);
      rings(path.map(function (p, i) { var a = path[Math.max(0, i - 1)], b = path[Math.min(m - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = unit(cross(t, ref)), v = cross(t, u), r = rad.length ? rad[i] : rad, q = []; for (var j = 0; j < n; j++) { var h = j / n * 2 * PI; q.push([0, 1, 2].map(function (k) { return p[k] + r * (u[k] * cos(h) + v[k] * sin(h)); })); } return q; }), Object.assign({ crease: .2 }, o));
    }
    function box(x0, x1, y0, y1, z0, z1, o) { rings([[[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]], o); }
    function within(f, g) { stack.push(f); g(); stack.pop(); }
    return { K: K, B: B, V: V, T: T, E: E, A: A, solid: solid, line: line, loft: loft, lathe: lathe, ball: ball, tube: tube, box: box, within: within };
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function place(x, y, z, turn, s) { var c = cos((turn || 0) * RAD), n = sin((turn || 0) * RAD); s = s || 1; return function (p) { return [s * (p[0] * c + p[2] * n) + x, s * p[1] + y, s * (-p[0] * n + p[2] * c) + z]; }; }
  function lean(d) { var c = cos(d * RAD), s = sin(d * RAD); return function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }; }
  function curve(a, b, c, n) { var r = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; r.push([0, 1, 2].map(function (k) { return u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]; })); } return r; }
  function dice(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  /* ---------- people: they face +z; x is their left; a grown-up is .6 tall ---------- */
  function near(v, at, wide) { v = (v - at) / wide; return Math.exp(-v * v); }
  function face(u, v, g, o) { // a point on the head: u around from the nose, v up from the ears, g 1 on the skin
    var a = Math.abs(u), y = sin(v), f = Math.max(0, cos(u)), low = Math.max(0, -y), x = cos(v) * sin(u) * .0365, z = cos(v) * cos(u) * .0425;
    x *= 1 - (o.man ? .16 : .24) * Math.pow(low, 1.3) + .05 * near(v, -.28, .3); // cheeks, then the jaw
    z += .011 * f * Math.pow(low, .9) * cos(v) + (u * u > 2 ? -.004 * near(v, .3, .6) : 0);
    var out = .0125 * near(u, 0, .13) * (v > -.1 ? near(v, -.1, .2) : near(v, -.1, .07)) + .003 * near(a, .2, .1) * near(v, -.14, .07) // nose and nostrils
      + .0022 * near(v, .27, .08) * near(a, .42, .3) - .0042 * near(a, .42, .17) * near(v, .1, .1) // brow, eye socket
      + .0026 * near(u, 0, .26) * (near(v, -.37, .055) + near(v, -.49, .06)) - .0018 * near(u, 0, .3) * near(v, -.62, .07) + .003 * near(u, 0, .25) * near(v, -.86, .16); // lips, chin
    return [x * g, .546 + y * .0515 * (g > 1 ? 1 + (g - 1) * .8 : 1), z * g + out + .003];
  }
  function sheet(k, u, v, at, o) { // a grid of points stretched over a surface
    var P = [], F = [], n = u.length; v.forEach(function (b, i) { u.forEach(function (a, j) { P.push(at(a, b, i, j)); if (i && j) F.push([(i - 1) * n + j - 1, (i - 1) * n + j, i * n + j, i * n + j - 1]); }); }); k.solid(P, F, Object.assign({ round: 1e4, crease: -1 }, o));
  }
  function head(k, o, skin) {
    var n = o.fine ? 13 : 8, u = [], v = [-1.5, -1.15, -.95, -.8, -.68, -.57, -.49, -.42, -.36, -.27, -.18, -.1, -.02, .08, .18, .28, .45, .75, 1.1, 1.5], i, line = 'hair', lip = 'lip';
    if (!o.fine) v = [-1.5, -1.1, -.85, -.65, -.49, -.37, -.25, -.12, .05, .2, .45, .9, 1.5];
    for (i = -n; i <= n; i++) u.push(PI * (i < 0 ? -1 : 1) * Math.pow(Math.abs(i) / n, 1.55));
    function at(a, b) { return face(a, b, 1, o); } function on(a, b) { return face(a, b, 1.025, o); }
    sheet(k, u, v, at, { m: skin, open: 1 });
    [-1, 1].forEach(function (s) {
      if (o.hair !== 'veil') k.ball(s * .0372, .541, -.002, .0045, .0125, .0075, { m: skin }, 8); // ear
      if (o.fine) k.line([[s * .0405, .549, .001], [s * .0418, .543, .003], [s * .0405, .536, .001]], { m: skin });
      k.line([on(s * .19, .3), on(s * .36, .345), on(s * .6, .27)], { m: line, w: o.fine ? 1 : 0 }); // brow
      k.line([on(s * .25, .115), on(s * .35, .16), on(s * .46, .155), on(s * .59, .09)], { m: line, w: 1 }); // upper lid
      if (o.fine) { k.line([on(s * .29, .075), on(s * .42, .055), on(s * .55, .08)], { m: skin }); var c = [], j; for (j = 0; j < 7; j++) c.push(on(s * .41 + .062 * cos(j * PI / 3.5), .105 + .045 * sin(j * PI / 3.5))); k.solid(c, [[0, 1, 2, 3, 4, 5, 6]], { m: line, w: 0 }); k.line([on(s * .1, -.17), on(s * .17, -.12), on(s * .19, -.06)], { m: skin }); }
      else k.line([on(s * .36, .11), on(s * .45, .11)], { m: line, w: 1 });
      if (o.old) k.line([on(s * .26, -.14), on(s * .38, -.34)], { m: skin });
    });
    if (o.beard) { // follows the jaw
      var bd = function (a, b) { var q = Math.abs(a), t = q < .32 ? -.6 : q < .75 ? -.6 + (q - .32) * .75 : -.28 + (q - .75) * .5, w = Math.max(0, cos(a)), p = face(a, t + (-1.2 - t) * b, 1.03 + .05 * Math.min(1, b * 3), o); p[1] -= .03 * b * b * w * w; p[0] *= 1 - .25 * b * w; p[2] += .003 * b; return p; };
      sheet(k, u.filter(function (a) { return Math.abs(a) < 1.45; }), [0, .2, .45, .7, 1], bd, { m: 'grey', w: 0 });
      for (i = -5; i < 6; i++) k.line([.08, .4, .7, .96].map(function (b) { var p = bd(i * .2, b); p[2] += .0015; return p; }), { m: 'grey' });
      [-1, 1].forEach(function (s) { k.solid([on(s * .02, -.27), on(s * .2, -.3), on(s * .36, -.46), on(s * .16, -.375), on(s * .02, -.35)], [[0, 1, 2, 3, 4]], { m: 'grey', w: 0 }); }); k.line([on(-.16, -.435), on(0, -.425), on(.16, -.435)], { m: lip, w: 1 });
    } else { k.line([on(-.27, -.405), on(-.12, -.428), on(0, -.42), on(.12, -.428), on(.27, -.405)], { m: lip, w: 1 }); if (o.fine) k.line([on(-.15, -.54), on(0, -.56), on(.15, -.54)], { m: lip }); }
    // hair: over the skull, down to a hairline that dips at the temples and nape
    if (o.hair === 'hair' || o.hair === 'grey') {
      var hl = function (a) { a = Math.abs(a); return a < .75 ? .66 - .1 * near(a, .55, .16) * (o.man ? -1 : 1) : a < 1.35 ? .66 - (a - .75) * (o.man ? .75 : .7) : a < 1.9 ? .21 + (a - 1.35) * .1 : .26 - (a - 1.9) * .75; };
      sheet(k, u, [0, .12, .3, .55, .8, 1], function (a, b) { var l = hl(a), p = face(a, l + (1.52 - l) * b, 1.03 + .085 * Math.min(1, b * 5), o); return p; }, { m: o.hair });
      for (i = -5; i < 6; i++) if (i) k.line([0, .3, .6, .9].map(function (b) { var a = i * .3 * (1 - b * .55), l = hl(a); return face(a, l + (1.45 - l) * b, 1.125, o); }), { m: 'shine' });
    }
  }
  function smooth(p) { var r = [p[0]]; for (var i = 1; i < p.length - 1; i++) r.push(mix(p[i - 1], p[i], .55), mix(p[i - 1], p[i], .85), mix(p[i], p[i + 1], .15)); r.push(mix(p[p.length - 2], p[p.length - 1], .5), p[p.length - 1]); return r; }
  function hand(k, w, dir, palm, skin, fine) { // wrist, the way the fingers point, the way the palm faces
    var d = unit(dir), q = unit(cross(d, palm)), t = unit(cross(q, d)); function at(a, b, c) { return [0, 1, 2].map(function (i) { return w[i] + d[i] * a + q[i] * b + t[i] * c; }); }
    k.tube([at(-.004, 0, 0), at(.008, 0, 0), at(.02, 0, 0), at(.027, 0, 0)], [.0098, .0118, .0118, .009], 8, { ref: palm, m: skin, open: 1 });
    for (var i = 0; i < 4; i++) { var b = (i - 1.5) * .0056, l = [.02, .024, .0225, .017][i]; k.tube([at(.02, b, 0), at(.026 + l * .5, b * 1.06, .0012), at(.026 + l, b * 1.04, .004)], [.0036, .0033, .0022], fine ? 6 : 5, { ref: palm, m: skin, open: 1, w: 0 }); }
    k.tube([at(.003, .008, .001), at(.013, .0155, .004), at(.025, .0165, .0075)], [.0046, .004, .0026], fine ? 6 : 5, { ref: palm, m: skin, open: 1, w: 0 });
  }
  function arm(k, s, e, h, o) { // shoulder, elbow, wrist; o.sleeve: none, short or long
    var p = [[s[0] * .72, s[1] + .013, s[2]], [s[0] * .93, s[1] + .009, s[2]]].concat(smooth([s, e, h])), full = o.sleeve === 'long', n = o.fine ? 12 : 8, dir = o.dir || [h[0] - e[0], h[1] - e[1], h[2] - e[2]];
    k.tube(p, full ? [.01, .021, .027, .0262, .0235, .023, .0215, .0185] : [.01, .018, .0235, .0235, .0185, .018, .018, .0112], n, { ref: o.ref, m: full ? o.top : o.skin, crease: .2, open: full ? 0 : 1 });
    if (o.sleeve === 'short') k.tube([p[0], p[1], mix(s, e, .1), mix(s, e, .55)], [.012, .023, .029, .029], n, { ref: o.ref, m: o.top });
    if (full && o.fine) { var f = mix(p[4], p[5], .5); k.line([[f[0] - .012, f[1] + .012, f[2] + .02], [f[0], f[1] + .002, f[2] + .024], [f[0] + .012, f[1] + .008, f[2] + .02]], { m: o.top }); }
    hand(k, h, dir, o.palm || [0, -1, 0], o.skin, o.fine);
  }
  function person(k, o) {
    var skin = o.skin || 'skin', dy = o.sit ? -.055 : 0, i, n = o.fine ? 20 : 14, w = o.man ? 1.06 : 1;
    function up(p) { return [p[0], p[1] + dy, p[2]]; }
    function foot(x, z) { k.loft([[.014, .03, .001, x, z + .012], [.0165, .034, .006, x, z + .013], [.015, .029, .014, x, z + .009], [.011, .017, .026, x, z]], 10, { m: skin }); k.line([[x - .015, .008, z + .022], [x, .0195, z + .02], [x + .015, .008, z + .022]], { m: 'strap', w: 1 }); }
    if (o.sit) [-1, 1].forEach(function (s) { k.tube(smooth([[s * .034, .205, -.01], [s * .042, .208, .142], [s * .043, .03, .146]]), [.039, .038, .033, .031, .027, .0235], 12, { m: o.legs }); if (o.fine) { k.line([[s * .042 - .02, .2, .158], [s * .042, .186, .173], [s * .042 + .018, .196, .162]], { m: o.legs }); k.line([[s * .042, .165, .173], [s * .043, .08, .17]], { m: o.legs }); } foot(s * .043, .15); });
    else if (o.skirt) { k.loft([[.094, .074, .004], [.088, .067, .06], [.076, .058, .16], [.068, .052, .25], [.056, .043, .315]], 16, { m: o.skirt }); for (i = -3; i < 4; i++) k.line([[i * .024, .01, .076 - i * i * .0035], [i * .02, .12, .064 - i * i * .003], [i * .012, .24, .054 - i * i * .001]], { m: o.skirt }); }
    else [-1, 1].forEach(function (s) { k.tube([[s * .03, .28, 0], [s * .032, .2, .003], [s * .033, .14, .006], [s * .033, .08, .001], [s * .033, .028, 0]], [.029, .031, .028, .026, .023], 10, { m: o.legs }); foot(s * .033, 0); });
    k.within(up, function () {
      var b = o.man ? 0 : .007;
      k.loft([o.tunic ? [.077, .058, .15] : [.064 * w, .05, .245], [.066, .049, .27], [.057 * w, .042, .315], [.062 * w, .043 + b * .4, .36, 0, .001 + b * .4], [.0675 * w, .043 + b * .6, .395, 0, b * .5], [.071 * w, .039, .427], [.064 * w, .034, .447, 0, -.002], [.046, .028, .461, 0, -.003], [.028, .025, .472, 0, -.002]], n, { m: o.top });
      k.tube([[0, .462, -.004], [0, .485, -.001], [0, .512, .002]], [.022, .0175, .0185], 12, { m: skin, open: 1 });
      if (o.fine) { k.line([[-.012, .4715, .021], [-.003, .466, .0265]], { m: skin }); k.line([[.012, .4715, .021], [.003, .466, .0265]], { m: skin }); }
      if (o.dress) o.dress();
      if (o.drape) for (i = 0; i < 4; i++) k.line([[-.056 + i * .016, .27, .043 + i * .005], [-.022 + i * .012, .35, .05], [.02 + i * .008, .42, .044 - i * .002], [.04 + i * .006, .452, .026 - i * .003]], { w: i ? 0 : 1, m: o.drape });
      k.within(place(0, 0, 0, o.look), function () {
        head(k, o, skin);
        if (o.hair === 'turban') { k.loft([[.0405, .047, .567, 0, .001], [.052, .058, .574], [.0545, .061, .588], [.049, .055, .603], [.034, .038, .614], [.01, .012, .618]], 16, { m: 'wine', c: 1, fill: 1, crease: -1 }); [[-.05, .575, .5], [-.052, .585, .2], [-.045, .598, -.1]].forEach(function (q) { var l = []; for (var a = -1.4; a < 1.5; a += .4) l.push([.055 * sin(a), q[1] + .012 * sin(a * q[2] * 2), .062 * cos(a)]); k.line(l, { m: 'wine' }); }); }
        if (o.hair === 'veil') { // open at the face, falling to the shoulders
          var us = []; for (i = 0; i <= 16; i++) us.push(.62 + (2 * PI - 1.24) * i / 16);
          sheet(k, us, [0, .2, .42, .62, .82, 1], function (a, t) { var c = t < .62 ? t / .62 : 1, d = t < .62 ? 0 : (t - .62) / .38, p = face(a, 1.42 - c * 1.75, 1.17, o); p[1] -= d * .075; p[0] *= 1 + d * .55; p[2] = p[2] * (1 + d * .1) - d * .006; return p; }, { m: o.skirt, c: o.skirt === 'wine' ? 1 : 0 });
          sheet(k, us.map(function (a) { return a; }), [0, 1], function (a, t) { return face(a, .95 - t * .1, 1.18, o); }, { m: o.skirt }); k.line([-.6, -.3, 0, .3, .6].map(function (a) { return face(a, .78 - Math.abs(a) * .2, 1.13, o); }), { m: 'hair', w: 1 });
          sheet(k, [-.66, -.33, 0, .33, .66], [0, .5, 1], function (a, t) { return face(a, .74 - Math.abs(a) * .3 + t * .7, 1.14, o); }, { m: o.skirt, c: 1 });
        }
        if (o.bun) { k.ball(0, .557, -.056, .021, .02, .017, { m: 'hair' }, 12); k.line([[-.014, .562, -.071], [0, .553, -.074], [.013, .56, -.071]], { m: 'shine' }); }
        if (o.braids) [-1, 1].forEach(function (s) { k.tube([[s * .036, .538, -.012], [s * .05, .5, -.004], [s * .052, .455, .006]], [.01, .011, .007], 8, { m: 'hair' }); for (i = 0; i < 4; i++) k.line([[s * .05 - .01, .52 - i * .017, .007], [s * .05, .513 - i * .017, .01], [s * .05 + .01, .52 - i * .017, .007]], { m: 'shine' }); k.ball(s * .052, .452, .007, .01, .008, .01, { m: 'wine', c: 1, fill: 1 }, 8); });
      });
      [['r', -1], ['l', 1]].forEach(function (q) { var a = o[q[0]]; if (a) arm(k, [q[1] * .0665 * w, .43, -.002], a[0], a[1], Object.assign({ top: o.top, skin: skin, fine: o.fine, sleeve: 'long' }, a[2])); });
    });
  }

  /* ---------- the scene ---------- */
  var DOC = [.33, 0, -.07], TOP = .285, ARM = [.012, .352, .148]; // the doctor's stool, the table top, the spot on the patient's arm
  function ground(k) {
    k.K.m = 'rim'; k.lathe([[.93, -.075], [1, -.055], [1, -.006], [.985, 0]], 48); k.lathe([[.985, 0], [.001, .001]], 48, { m: 'earth' });
    var r = dice(11), i; for (i = 0; i < 34; i++) { var a = r() * 2 * PI, q = .55 + r() * .4, x = q * sin(a), z = q * cos(a), h = .025 + r() * .025; [-1, 0, 1].forEach(function (s) { k.line([[x + s * .006, .003, z], [x + s * .018, h * (s ? .8 : 1), z]], { m: 'leaf3' }); }); }
    for (i = 0; i < 22; i++) { a = r() * 2 * PI; q = .2 + r() * .7; x = q * sin(a); z = q * cos(a); k.line([[x, .003, z], [x + .03 + r() * .03, .003, z + r() * .01]], { m: 'earth' }); }
  }
  function trunk(k) {
    k.K.m = 'bark'; var tx = .02, tz = -.42, R = [], n = 25;
    k.within(place(tx, 0, tz), function () {
      var rows = [[.245, 0], [.175, .05], [.135, .15], [.117, .32], [.118, .5], [.134, .64], [.145, .74]], P = [], F = [];
      rows.forEach(function (q, i) { for (var j = 0; j < n; j++) { var t = j / n * 2 * PI, f = q[0] * (1 + (i < 2 ? .2 : .1) * cos(5 * t + i * .25)); P.push([f * sin(t), q[1], f * .85 * cos(t)]); if (i) { var c = (j + 1) % n; F.push([(i - 1) * n + j, (i - 1) * n + c, i * n + c, i * n + j]); } } });
      k.solid(P, F, { crease: -1, open: 1, round: 1e4 });
      for (var j = 0; j < 9; j++) { var t = (j / 9 - .5) * 2.7, l = rows.map(function (q, i) { var f = q[0] * (1.012 + (i < 2 ? .2 : .1) * cos(5 * t + i * .25)); return [f * sin(t), q[1], f * .85 * cos(t)]; }); k.line(l.slice(j % 2, j % 3 ? 7 : 5)); }
      [[-.55, .98, .1], [.56, .97, .06], [-.28, 1.05, -.2], [.27, 1.1, -.18], [.2, .98, .28], [-.2, .98, .3]].forEach(function (e, i) { k.tube(curve([e[0] * .12, .6, e[2] * .15], [e[0] * .4, .82, e[2] * .4], e, 6), [.072, .066, .058, .05, .042, .034, .026], 9, { open: 1 }); });
    });
    // prop roots that have reached the ground
    [[-.44, -.5, .022], [.5, -.42, .024], [.41, -.55, .015], [-.33, -.6, .015]].forEach(function (q) { k.tube([[q[0], .95, q[1]], [q[0] + .012, .6, q[1] + .01], [q[0] - .008, .3, q[1]], [q[0] + .004, .04, q[1]], [q[0] + .004, 0, q[1]]], [q[2], q[2] * .85, q[2] * .9, q[2] * 1.2, q[2] * 2], 7); });
  }
  function canopy(k) {
    var r = dice(5), blobs = [[-.62, .98, -.3, .27, .17, .25, 0], [-.36, 1.12, -.2, .31, .21, .27, 1], [0, 1.2, -.3, .36, .24, .3, 0], [.36, 1.12, -.22, .31, .21, .27, 1], [.64, .98, -.32, .26, .17, .24, 0], [-.2, 1.0, -.02, .27, .14, .19, 2], [.2, 1.0, -.02, .27, .14, .19, 0], [-.4, 1.0, -.6, .3, .17, .2, 2], [.4, 1.0, -.6, .3, .17, .2, 2], [0, 1.08, -.66, .32, .2, .2, 0]];
    k.K.sway = function (p) { return .3 + .7 * Math.min(1, Math.hypot(p[0], p[2] + .3)); };
    blobs.forEach(function (b, bi) {
      var m = ['leaf', 'leaf2', 'leaf3'][b[6]], R = [], n = 16, rows = 7, P = [], F = [];
      function at(u, v, g) { var f = g + .055 * sin(u * 5 + bi) * cos(v * 6) + .04 * sin(u * 9 + v * 7 + bi * 2); return [b[0] + b[3] * f * cos(v) * sin(u), b[1] + b[4] * f * sin(v) * (v < 0 ? .7 : 1), b[2] + b[5] * f * cos(v) * cos(u)]; }
      for (var i = 0; i <= rows; i++) for (var j = 0; j < n; j++) { P.push(at(j / n * 2 * PI, -PI / 2 + .02 + (PI - .04) * i / rows, 1)); if (i) { var c = (j + 1) % n; F.push([(i - 1) * n + j, (i - 1) * n + c, i * n + c, i * n + j]); } }
      k.solid(P, F, { m: m, crease: -1, open: 1, round: 1e4 });
      for (i = 0; i < 46; i++) { // leaves: small dabs of a lighter or darker green
        var u = r() * 2 * PI, v = -.75 + Math.sqrt(r()) * 2, d = .1 + r() * .06, w = r() * PI, q = d / Math.max(.35, cos(v)), x = cos(w), y = sin(w);
        k.solid([at(u - q * x, v - d * y, 1.02), at(u + q * y * .45, v - d * x * .45, 1.045), at(u + q * x, v + d * y, 1.05), at(u - q * y * .45, v + d * x * .45, 1.045)], [[0, 1, 2, 3]], { m: ['leaf', 'leaf2', 'leaf3'][r() * 3 | 0], w: 0, crease: -1 });
      }
    });
  }
  function roots(k) { // hanging roots, loose at the lower end
    k.K.m = 'bark'; k.K.sway = function (p) { return Math.max(0, .91 - p[1]) * 5; }; var r = dice(23);
    for (var i = 0; i < 26; i++) { var a = i / 26 * 2 * PI + r() * .2, q = .5 + r() * .28, x = q * sin(a) * 1.05, z = -.3 + q * cos(a) * .5, l = .14 + r() * (z > -.15 ? .1 : .34), w = (r() - .5) * .03; if (z > 0 && Math.abs(x) < .3) l *= .6; k.line([[x, .93, z], [x + w, .9 - l * .4, z], [x - w * .6, .9 - l * .75, z], [x + w * .4, .9 - l, z]], { m: 'bark', w: i % 3 ? 0 : 1 }); }
  }
  function furniture(k) {
    k.K.m = 'wood'; k.box(.19, .75, TOP - .024, TOP, .06, .34); [[.22, .09], [.72, .09], [.22, .31], [.72, .31]].forEach(function (q) { k.box(q[0] - .014, q[0] + .014, 0, TOP - .024, q[1] - .014, q[1] + .014); }); k.box(.234, .706, TOP - .062, TOP - .03, .3, .312, { w: 0 });
    k.line([[.24, TOP + .001, .335], [.46, TOP + .001, .332]]); k.line([[.5, TOP + .001, .075], [.72, TOP + .001, .078]]);
    [[0, .06], [DOC[0], DOC[2]]].forEach(function (q) { k.within(place(q[0], 0, q[1]), function () { k.lathe([[.075, .15], [.078, .155], [.078, .17], [.075, .175]], 16); [45, 135, 225, 315].forEach(function (a) { k.tube([[.05 * sin(a * RAD), .15, .05 * cos(a * RAD)], [.068 * sin(a * RAD), 0, .068 * cos(a * RAD)]], .009, 5); }); }); });
  }
  function doctorAt(g) { return function (k) { k.within(place(DOC[0], .015, DOC[2], 0), function () { k.within(lean(7), function () { g(k); }); }); }; }
  function toDoc(p) { var c = cos(-7 * RAD), s = sin(-7 * RAD), x = p[0] - DOC[0], y = p[1] - .015; return [x * c - y * s, x * s + y * c, p[2] - DOC[2]]; }
  var doctor = doctorAt(function (k) {
    person(k, { sit: 1, fine: 1, legs: 'sage', top: 'coat', hair: 'hair', bun: 1, look: -46, l: [[.112, .335, .045], [.075, .352, .125], { dir: [-.5, -.12, .8], palm: [0, -1, 0] }], dress: function () {
      k.solid([[-.02, .468, .024], [0, .405, .052], [.02, .468, .024], [0, .4735, .022]], [[0, 1, 2, 3]], { m: 'sage' }); // blouse in the open collar
      [-1, 1].forEach(function (s) { k.solid([[s * .019, .471, .023], [s * .034, .447, .035], [s * .03, .432, .046], [s * .002, .4, .054]], [[0, 1, 2, 3]], { m: 'coat' }); k.line([[s * .026, .325, .046], [s * .05, .325, .032]], { m: 'coat', w: 1 }); });
      k.line([[.001, .4, .0535], [.001, .34, .0525], [.001, .25, .056]], { m: 'coat', w: 1 }); [.375, .345, .315].forEach(function (y) { k.ball(-.007, y, .0515, .0028, .0028, .0015, { m: 'steel', w: 0, rows: 3 }, 6); });
      k.line([[-.026, .472, -.012], [-.034, .456, .022], [-.031, .43, .046], [-.022, .395, .055], [-.004, .372, .058]], { c: 1, w: 1, m: 'wine' }); k.line([[.026, .472, -.012], [.034, .456, .022], [.031, .43, .046], [.022, .395, .055], [.004, .372, .058]], { c: 1, w: 1, m: 'wine' });
      k.line([[0, .372, .058], [0, .352, .057]], { c: 1, w: 1, m: 'wine' }); k.ball(0, .346, .056, .0085, .0085, .004, { c: 1, fill: 1, m: 'wine' }, 10);
    } });
  });
  function reach(k, s) { // the doctor's right arm: s = 0 at the patches on the table, 1 on the patient's arm
    doctorAt(function (k) { var h = toDoc(mix([.262, TOP + .038, .135], [ARM[0] + .058, ARM[1] - .006, ARM[2] + .012], s)), e = mix([-.125, .275, .05], [-.13, .272, .075], s); arm(k, [-.0665, .375, -.002], e, h, { top: 'coat', skin: 'skin', fine: 1, sleeve: 'long', ref: [1, -1, 0], dir: mix([-.15, -.35, 1], [-1, .12, .06], s), palm: mix([0, -1, -.3], [.1, -.35, -1], s) }); })(k);
  }
  function patch(k, s) { var p = mix([.252, TOP + .016, .178], [ARM[0], ARM[1], ARM[2] + .009], s); k.box(p[0] - .017, p[0] + .017, p[1] - .017, p[1] + .017, p[2], p[2] + .005, { m: 'wine', c: 1, fill: 1 }); }
  function patient(k) {
    k.within(place(0, .015, .06, 90), function () { person(k, { sit: 1, fine: 1, man: 1, skin: 'skin2', legs: 'blue', top: 'cream', hair: 'hair', look: -14, r: [[-.09, .325, .012], [-.05, .262, .1], { sleeve: 0, dir: [.25, -.25, 1] }], l: [[.092, .325, .012], [.045, .262, .105], { sleeve: 0, dir: [-.25, -.25, 1] }], dress: function () {
      k.line([[-.034, .464, .01], [-.022, .447, .034], [0, .438, .041], [.022, .447, .034], [.034, .464, .01]], { m: 'cream', w: 1 }); k.line([[-.04, .3, .034], [-.015, .29, .044], [.01, .297, .044]], { m: 'cream' }); k.line([[.045, .335, .03], [.02, .32, .042]], { m: 'cream' });
      [-1, 1].forEach(function (s) { k.line([[s * .054, .455, .012], [s * .058, .425, .03], [s * .066, .395, .03]], { m: 'cream', w: 1 }); });
    } }); });
  }
  function queue(k) {
    k.within(place(-.27, 0, .09, 76, .98), function () { person(k, { man: 1, old: 1, legs: 'cloth', top: 'cloth', tunic: 1, hair: 'turban', beard: 1, skin: 'skin2', r: [[-.098, .335, .02], [-.088, .325, .108], { dir: [0, -.25, 1], palm: [.3, -1, 0] }], l: [[.096, .325, 0], [.088, .235, .025]], dress: function () { k.line([[0, .466, .024], [0, .4, .044], [0, .35, .046]], { m: 'cloth', w: 1 }); k.line([[-.03, .3, .036], [-.034, .17, .05]], { m: 'cloth' }); k.line([[.02, .29, .042], [.026, .17, .054]], { m: 'cloth' }); } }); k.tube([[-.088, .345, .128], [-.09, 0, .138]], .0062, 8, { m: 'wood' }); });
    k.within(place(-.475, 0, .02, 60, .96), function () { person(k, { skirt: 'wine', top: 'wine', hair: 'veil', drape: 'ochre', skin: 'skin', look: 6, r: [[-.095, .335, .035], [-.03, .345, .098], { dir: [1, .1, .1], palm: [0, .6, -1] }], l: [[.098, .335, .03], [.05, .375, .1], { dir: [-1, .1, .15], palm: [0, .3, -1] }] });
      k.within(place(.01, .385, .074), function () { k.within(lean(12), function () { k.ball(0, 0, 0, .062, .031, .032, { m: 'cream' }, 12); k.line([[-.045, .012, .022], [-.01, -.004, .034], [.03, .012, .03]], { m: 'cream' }); k.ball(.056, .013, .004, .023, .024, .023, { m: 'skin' }, 12); k.ball(.058, .022, -.003, .0235, .019, .0225, { m: 'hair' }, 12); [[.047, .012], [.063, .012]].forEach(function (q) { k.line([[q[0] - .004, q[1], .0275], [q[0], q[1] - .002, .0285], [q[0] + .004, q[1], .0275]], { m: 'hair' }); }); }); }); }); // with a sleeping baby
    k.within(place(-.565, 0, .24, 70, .68), function () { person(k, { skirt: 'ochre', top: 'ochre', hair: 'hair', braids: 1, look: -8, r: [[-.095, .335, .005], [-.09, .25, .025], { sleeve: 'short' }], l: [[.095, .335, .005], [.09, .25, .025], { sleeve: 'short' }] }); });
    k.within(place(-.74, 0, .06, 66, 1.02), function () { person(k, { man: 1, legs: 'cloth', top: 'sage', tunic: 1, hair: 'hair', skin: 'skin2', r: [[-.096, .33, -.008], [-.088, .238, .02]], l: [[.096, .33, -.008], [.088, .238, .02]], dress: function () { k.line([[0, .466, .024], [0, .41, .043], [0, .36, .046]], { m: 'sage', w: 1 }); k.line([[-.026, .3, .038], [-.03, .17, .052]], { m: 'sage' }); k.line([[.022, .29, .042], [.028, .17, .054]], { m: 'sage' }); } }); });
  }
  var DEVICES = [
    ['microneedle patches', [.265, TOP + .01, .255], function (k) { k.box(-.045, .045, 0, .008, -.04, .04, { m: 'coat' }); for (var i = 0; i < 9; i++) k.within(place((i % 3 - 1) * .026, .008, ((i / 3 | 0) - 1) * .023), function () { k.lathe([[.008, 0], [.001, .02]], 6, { m: 'wine', c: 1, fill: 1, w: 0 }); }); }],
    ['ePatch', [.405, TOP + .06, .21], function (k) { k.within(place(0, -.06, 0, 8), function () { k.box(-.036, .036, 0, .01, -.026, .026, { m: 'wood' }); [-.018, .018].forEach(function (x) { k.tube([[x, .01, 0], [x, .042, 0]], .0045, 6, { m: 'steel' }); }); k.loft([[.028, .017, .04], [.036, .021, .052], [.036, .021, .11], [.03, .017, .12]], 12, { m: 'steel', crease: .85 }); k.line([[-.02, .072, .019], [.02, .072, .019], [.02, .1, .019], [-.02, .1, .019], [-.02, .072, .019]], { m: 'steel' }); k.line([[.004, .1, .022], [-.007, .085, .022], [.006, .087, .022], [-.004, .072, .022]], { c: 1, w: 1, m: 'wine' }); }); }],
    ['jet injector', [.545, TOP + .03, .2], function (k) { k.within(place(0, 0, 0, 12), function () { k.within(function (p) { return [p[1], p[0], p[2]]; }, function () { k.lathe([[.009, -.085], [.009, -.06], [.021, -.052], [.021, .03], [.025, .034], [.025, .066], [.012, .072], [.012, .085]], 12, { m: 'blue' }); }); k.box(-.012, .014, .018, .028, -.007, .007, { m: 'wine', c: 1, fill: 1 }); [-.03, .035].forEach(function (x) { k.box(x - .007, x + .007, -.03, -.016, -.02, .02, { m: 'wood', w: 0 }); }); }); }],
    ['ISF sampler', [.675, TOP + .035, .22], function (k) { k.within(place(0, -.035, 0, -10), function () { k.box(-.038, .038, 0, .012, -.036, .036, { m: 'steel' }); k.line([[-.026, .013, .02], [.026, .013, .02]], { c: 1, w: 1, m: 'wine' }); k.tube([[0, .012, .018], [0, .035, .01], [0, .036, -.014]], .005, 6, { m: 'steel' }); k.within(place(0, .012, -.018), function () { k.lathe([[.013, 0], [.013, .034]], 10, { m: 'ochre' }); k.lathe([[.013, .034], [.013, .062], [.016, .064], [.016, .072], [.001, .073]], 10, { m: 'coat' }); }); }); }]
  ];

  /* ---------- drawing: a small depth map decides which bits of each pen line can be seen ---------- */
  var U = 280, CX = 140, CY = 200, SCALE = 131, FAR = 13, EPS = .011 / FAR / FAR, DYE = {}, models = null;
  Object.keys(COLORS).forEach(function (n) { var q = parseInt(COLORS[n][0].slice(1), 16); DYE[n] = [q >> 16, q >> 8 & 255, q & 255]; });
  function folk(p) { return [p[0] * 1.13 - .025, p[1] * 1.13, p[2] * 1.13 + .13]; } // people, table and tools: a little larger, a little nearer the front
  function tree(p) { return [p[0] * 1.13, p[1] < .5 ? p[1] : .5 + (p[1] - .5) * .95, (p[2] + .3) * 1.12 - .2]; }
  function build() {
    if (models) return models;
    function model(make, o, map) { var k = kit(); k.within(map || folk, function () { make(k, 0); }); var g = Object.assign({ V: new Float32Array(k.V), T: k.T, E: k.E, S: new Float32Array(k.V.length), B: k.B.map(function (v, i, b) { var j = i - i % 3; return v / (Math.hypot(b[j], b[j + 1], b[j + 2]) || 1); }), L: new Float32Array(k.V.length / 3), side: new Int8Array(k.T.length), A: k.K.sway ? k.A : null }, o); if (o && o.move) { var b = kit(); b.within(map || folk, function () { make(b, 1); }); g.V0 = g.V.slice(); g.V1 = new Float32Array(b.V); } return g; }
    return models = [model(ground, null, function (p) { return p; }), model(trunk, null, tree), model(furniture), model(doctor), model(patient), model(queue), model(canopy, { gust: .012 }, tree), model(roots, { gust: .013 }, tree), model(reach, { move: 'hand' }), model(patch, { move: 'patch' })].concat(DEVICES.map(function (d, i) { return model(function (k) { k.within(place(d[1][0], i ? d[1][1] : TOP, d[1][2]), function () { d[2](k); }); }, { dev: i }); }));
  }

  function start(host, stage, cv, name) {
    var c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)'), G = build(), Q, M, W, img, px, img2, px2;
    var pad = document.createElement('canvas'), pc = pad.getContext('2d');
    var item = host.closest('.it'), fill = 0, th = FACE, v = 0, clock = 1500, seen = false, raf = 0, last = 0, drawn = 0, drag = null, moved = false, mouse = null, hot = -1, glow = [0, 0, 0, 0], lens = 0, left = 0, ink = '#111', red = '#800020', rgb = [128, 0, 32], k = 1, thick = 1, m = null;

    function look() { host.toggleAttribute('dark', document.documentElement.classList.contains('dark')); var s = getComputedStyle(host); ink = s.getPropertyValue('--ink').trim(); red = s.getPropertyValue('--red').trim(); pc.fillStyle = red; pc.fillRect(0, 0, 1, 1); rgb = pc.getImageData(0, 0, 1, 1).data; }
    function size() { var w = cv.clientWidth || SIZE, d = Math.min(devicePixelRatio || 1, 3); cv.width = cv.height = Math.round(w * d); k = cv.width / U; Q = Math.max(1.4, Math.min(w < 230 ? 1.5 : 2.4, k)); M = Math.round(U * Q); Q = M / U; W = new Float32Array(M * M); pad.width = pad.height = M; img = pc.createImageData(M, M); px = new Uint32Array(img.data.buffer); img2 = pc.createImageData(M, M); px2 = new Uint32Array(img2.data.buffer); thick = Math.max(.9, Math.min(1.15, U / w * .8)); }
    function pose() { var P = PITCH * RAD, cp = cos(P), sp = sin(P), a = cos(th), b = sin(th); m = [[a, 0, b], [b * sp, cp, -a * sp], [-b * cp, sp, a * cp]]; }
    function site(p, up) { p = folk([p[0], p[1] + (up || 0), p[2]]); return spot(p[0], p[1], p[2]); }
    function spot(x, y, z) { var w = 1 / (FAR - (m[2][0] * x + m[2][1] * y + m[2][2] * z)), f = SCALE * FAR * w; return [CX + f * (m[0][0] * x + m[0][2] * z), CY - f * (m[1][0] * x + m[1][1] * y + m[1][2] * z), w]; }

    function tri(S, t, col, wash, la, lb, ld) {
      var a = t[0] * 3, b = t[1] * 3, d = t[2] * 3, x0 = S[a] * Q, y0 = S[a + 1] * Q, x1 = S[b] * Q, y1 = S[b + 1] * Q, x2 = S[d] * Q, y2 = S[d + 1] * Q, D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(D) < 1e-6) return; var w0 = S[a + 2], A = ((S[b + 2] - w0) * (y2 - y0) - (S[d + 2] - w0) * (y1 - y0)) / D, B = ((S[d + 2] - w0) * (x1 - x0) - (S[b + 2] - w0) * (x2 - x0)) / D;
      la = (la - .6) * 78.75; lb = (lb - .6) * 78.75 - la; ld = (ld - .6) * 78.75 - la; var LX = (lb * (y2 - y0) - ld * (y1 - y0)) / D, LY = (ld * (x1 - x0) - lb * (x2 - x0)) / D;
      var lo = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), hi = Math.min(M - 1, Math.floor(Math.max(y0, y1, y2) - .5));
      for (var y = lo; y <= hi; y++) {
        var yc = y + .5, l = 1e9, r = -1e9, x;
        if ((y0 <= yc) !== (y1 <= yc)) { x = x0 + (yc - y0) * (x1 - x0) / (y1 - y0); if (x < l) l = x; if (x > r) r = x; }
        if ((y1 <= yc) !== (y2 <= yc)) { x = x1 + (yc - y1) * (x2 - x1) / (y2 - y1); if (x < l) l = x; if (x > r) r = x; }
        if ((y2 <= yc) !== (y0 <= yc)) { x = x2 + (yc - y2) * (x0 - x2) / (y0 - y2); if (x < l) l = x; if (x > r) r = x; }
        var i0 = Math.max(0, Math.ceil(l - .5)), i1 = Math.min(M - 1, Math.ceil(r - .5) - 1), w = w0 + A * (i0 + .5 - x0) + B * (yc - y0), p = y * M + i0, g = la + LX * (i0 + .5 - x0) + LY * (yc - y0);
        for (var i = i0; i <= i1; i++, p++, w += A, g += LX) if (w > W[p]) { W[p] = w; px[p] = col; if (wash) px2[p] = wash[g < 0 ? 0 : g > 63 ? 63 : g | 0]; }
      }
    }
    var INK = {}; Object.keys(DYE).forEach(function (n) { var q = DYE[n], a = INK[n] = new Uint32Array(64), i, l; for (i = 0; i < 64; i++) { l = .6 + i / 63 * .8; a[i] = (255 << 24 | Math.min(255, q[2] * l) << 16 | Math.min(255, q[1] * l) << 8 | Math.min(255, q[0] * l)) >>> 0; } }); // 64 depths of each wash
    function light(x, y, z) { return -.13 * (m[0][0] * x + m[0][2] * z) + .15 * (m[1][0] * x + m[1][1] * y + m[1][2] * z); } // from the upper left
    function open(x, y, w) { var i = x * Q | 0, j = y * Q | 0; if (i < 1 || j < 1 || i > M - 2 || j > M - 2) return true; var p = j * M + i; w += EPS; return w > W[p] || w > W[p - 1] || w > W[p + 1] || w > W[p - M] || w > W[p + M]; }
    function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

    function draw() {
      pose(); W.fill(0); px.fill(0); px2.fill(0);
      var t = clock % CYCLE / CYCLE, hand = t < .5 ? ease((t - .14) / .24) : 1 - ease((t - .66) / .22), stuck = t < .5 ? hand : 1, col = (225 << 24 | rgb[2] << 16 | rgb[1] << 8 | rgb[0]) >>> 0, air = clock / 1000;
      if (hot === 4) hand = stuck = 1; // hold the patch on while it is being looked at
      G.forEach(function (g) {
        var V = g.V, S = g.S, i, j, q, lit = g.dev === undefined ? 0 : glow[g.dev];
        if (g.move) { var s = g.move === 'hand' ? hand : stuck; for (i = 0; i < V.length; i++) V[i] = g.V0[i] + (g.V1[i] - g.V0[i]) * s; }
        for (i = 0, j = 0; i < V.length; i += 3, j++) { var x = V[i], y = V[i + 1], z = V[i + 2]; if (g.A) { var a = g.A[j] * g.gust * BREEZE; x += a * (sin(air * 1.1 + x * 3 + z * 2) + .4 * sin(air * 2.7 + x * 9 + y * 7)); y += a * .5 * sin(air * 1.7 + x * 7 + z * 5); z += a * .5 * sin(air * .9 + x * 4); } q = spot(x, y, z); S[i] = q[0]; S[i + 1] = q[1]; S[i + 2] = q[2]; }
        if (fill) for (i = 0; i < g.L.length; i++) g.L[i] = light(g.B[i * 3], g.B[i * 3 + 1], g.B[i * 3 + 2]);
        g.T.forEach(function (t, n) { var a = t[0] * 3, b = t[1] * 3, e = t[2] * 3; g.side[n] = (S[b] - S[a]) * (S[e + 1] - S[a + 1]) - (S[e] - S[a]) * (S[b + 1] - S[a + 1]) > 0 ? 1 : -1; if (!fill) return tri(S, t, t[3] ? col : 0, null, 0, 0, 0);
          var f = t[5], s = m[2][0] * f[0] + m[2][1] * f[1] + m[2][2] * f[2] < 0 ? -1 : 1, leafy = t[4].slice(0, 4) === 'leaf', u = leafy ? .97 : .92 + lit * .22; if (leafy) s *= .6;
          if (t[6]) tri(S, t, t[3] ? col : 0, INK[t[4]], u + s * g.L[t[0]], u + s * g.L[t[1]], u + s * g.L[t[2]]); else { f = u + s * light(f[0], f[1], f[2]); tri(S, t, t[3] ? col : 0, INK[t[4]], f, f, f); } });
      });
      var pens = {}, dyes = {}, tiny = .9 / k; // details smaller than a pixel are left out
      G.forEach(function (g, n) {
        var S = g.S, V = g.V;
        g.E.forEach(function (e) {
          if (e.f && g.side[e.f[0]] === g.side[e.f[1]]) return;
          var a = e.a * 3, b = e.b * 3, x = S[a], y = S[a + 1], dx = S[b] - x, dy = S[b + 1] - y, len = Math.hypot(dx, dy); if (len < tiny && !e.w) return; var s = Math.max(1, Math.ceil(len / 2.6)), lv = n === 1 || n > 5 && n < 8 ? 0 : 1, key = e.c + '|' + e.w + '|' + lv, p = fill < 1 ? pens[key] || (pens[key] = new Path2D()) : null, dye = fill ? dyes[e.m + '|' + e.w] || (dyes[e.m + '|' + e.w] = new Path2D()) : null, down = false;
          for (var i = 0; i <= s; i++) {
            var t = i / s, X = x + dx * t, Y = y + dy * t; if (!open(X, Y, S[a + 2] + (S[b + 2] - S[a + 2]) * t)) { down = false; continue; }
            var u = V[a] + (V[b] - V[a]) * t, h = V[a + 1] + (V[b + 1] - V[a + 1]) * t, z = V[a + 2] + (V[b + 2] - V[a + 2]) * t; X += WOBBLE * (sin(u * 23 + h * 17 + n) + .4 * sin(z * 41 + h * 31)); Y += WOBBLE * (sin(z * 21 + u * 19 + n * 2) + .4 * sin(u * 37 + h * 29));
            if (p) { if (down) p.lineTo(X, Y); else p.moveTo(X, Y); } if (dye) { if (down) dye.lineTo(X, Y); else dye.moveTo(X, Y); } down = true;
          }
        });
      });
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, U, U); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round';
      if (fill < 1) { pc.putImageData(img, 0, 0); c.drawImage(pad, 0, 0, U, U); Object.keys(pens).forEach(function (key) { var o = key.split('|'); c.strokeStyle = o[0] === '1' ? red : ink; c.globalAlpha = o[2] === '1' ? (o[1] === '1' ? .92 : .5) : (o[1] === '1' ? .62 : .36); c.lineWidth = (o[1] === '1' ? .9 : .55) * thick; c.stroke(pens[key]); }); c.globalAlpha = 1; }
      if (fill > 0) {
        c.save(); if (fill < 1) { c.beginPath(); c.ellipse(CX, U, U * 1.15 * fill + 1, U * 1.12 * fill, 0, 0, 7); c.clip(); c.clearRect(0, 0, U, U); }
        c.fillStyle = 'rgba(75,100,120,.15)'; c.beginPath(); c.ellipse(CX, CY + 13, SCALE * 1.02, SCALE * .36, 0, 0, 7); c.fill();
        pc.putImageData(img2, 0, 0); c.drawImage(pad, 0, 0, U, U); Object.keys(dyes).forEach(function (key) { var o = key.split('|'); c.strokeStyle = COLORS[o[0]][1]; c.globalAlpha = o[1] === '1' ? .9 : .5; c.lineWidth = (o[1] === '1' ? .85 : .55) * thick; c.stroke(dyes[key]); }); c.restore(); c.globalAlpha = 1;
      }
      DEVICES.forEach(function (d, i) { if (glow[i] < .01) return; var p = site(d[1], .01), g = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], 19); g.addColorStop(0, 'rgba(255,214,120,' + .62 * glow[i] + ')'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], 19, 0, 7); c.fill(); });
      if (lens > .01) zoom();
    }

    function zoom() { // the patch in the skin, magnified: needles dissolve and the medicine spreads
      var a = site(ARM), e = ease(lens), R = 47 * e, x = a[0] + (72 - a[0]) * e, y = a[1] + (76 - a[1]) * e, t = clock / 1000, i;
      c.save(); c.strokeStyle = red; c.lineWidth = 1 * thick; c.globalAlpha = e; c.beginPath(); c.arc(a[0], a[1], 7, 0, 7); c.stroke(); var d = Math.hypot(a[0] - x, a[1] - y) || 1; c.setLineDash([1.5, 3.5]); c.beginPath(); c.moveTo(a[0] + (x - a[0]) * 7 / d, a[1] + (y - a[1]) * 7 / d); c.lineTo(x + (a[0] - x) * R / d, y + (a[1] - y) * R / d); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#fffdf9'; c.fill(); c.save(); c.clip(); c.translate(x, y); c.scale(e, e);
      function skin(y0, f, s, amp) { c.beginPath(); c.moveTo(-50, 50); for (var q = -50; q <= 50; q += 5) c.lineTo(q, y0 + amp * sin(q * .22)); c.lineTo(50, 50); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = s; c.lineWidth = 1; c.stroke(); }
      skin(-9, '#e3b08f', '#9a6a4c', .5); skin(1, '#f3cdbb', '#c08a74', 2); skin(26, '#fbeadc', '#d3a894', 2.5);
      var phase = t % 4 / 4, melt = ease((phase - .15) / .7); // each pass the needles soften from the tip
      for (i = 0; i < 30; i++) { var n = i % 5, q = (phase * 1.15 - .12 - (i * .37 % 1) * .3), s = Math.max(0, q), sx = (n - 2) * 15 + ((i * 7.3 % 10) - 5) * s * 2.6, sy = 6 + s * (20 + i * 5.7 % 20); if (q <= 0) continue; c.globalAlpha = Math.min(1, s * 6) * Math.max(0, 1 - s * 1.05); c.fillStyle = '#a8304c'; c.beginPath(); c.arc(sx, sy, 1.7, 0, 7); c.fill(); } c.globalAlpha = 1;
      for (i = -2; i < 3; i++) { var h = 22 - 13 * melt, w = 4.6 - melt * 1.2; c.beginPath(); c.moveTo(i * 15 - w, -11); c.quadraticCurveTo(i * 15 - w * .3, -11 + h * .7, i * 15, -11 + h); c.quadraticCurveTo(i * 15 + w * .3, -11 + h * .7, i * 15 + w, -11); c.closePath(); c.fillStyle = '#c9657a'; c.fill(); c.strokeStyle = '#5d1629'; c.lineWidth = .9; c.stroke(); }
      c.beginPath(); c.rect(-38, -17, 76, 6.5); c.fillStyle = '#f4e8cf'; c.fill(); c.strokeStyle = '#8b6a45'; c.lineWidth = 1; c.stroke();
      c.restore(); c.beginPath(); c.arc(x, y, R, 0, 7); c.strokeStyle = red; c.lineWidth = 1.3 * thick; c.stroke(); c.restore();
    }

    function pick() { if (!mouse || drag && moved || !m) return -1; var best = -1, far = 15, p = site(ARM), d = Math.hypot(mouse[0] - p[0], mouse[1] - p[1]); if (d < 15) { best = 4; far = d; } DEVICES.forEach(function (q, i) { p = site(q[1], .01); d = Math.hypot(mouse[0] - p[0], mouse[1] - p[1]); if (d < Math.min(far, 14)) { far = d; best = i; } }); return best; }
    function tick(now) {
      raf = 0; if (!last) last = now; if (!drag && now - drawn < (hot < 0 && v * v < 1e-9 && (fill === 0 || fill === 1) ? 38 : 15)) return wake(); // about 25 frames a second is plenty for a breeze
      var dt = Math.min(60, now - last), still = calm.matches, go = !still, i; last = drawn = now; if (!still) clock += dt;
      if (!drag) { th += v * dt; v *= Math.exp(-dt / 500); if (Math.abs(v) > 1e-5) { go = true; left = 0; } else { left += dt; if (!mouse && left > 2500 && !still) th += (FACE + Math.round((th - FACE) / 2 / PI) * 2 * PI - th) * (1 - Math.exp(-dt / 900)); } }
      var full = (item ? item.classList.contains('on') : mouse || drag) ? 1 : 0; if (fill !== full) { fill = still ? full : Math.max(0, Math.min(1, fill + (full ? dt / 900 : -dt / 300))); go = true; }
      var h = pick(); if (h !== hot) { hot = h; stage.classList.toggle('over', h >= 0); if (h >= 0) name.innerHTML = h === 4 ? 'microneedle<br>patch' : DEVICES[h][0].replace(' ', '<br>'); }
      for (i = 0; i < 4; i++) glow[i] = still ? +(hot === i) : glow[i] + ((hot === i ? 1 : 0) - glow[i]) * (1 - Math.exp(-dt / 160)); lens = still ? +(hot === 4) : Math.max(0, Math.min(1, lens + (hot === 4 ? dt / 380 : -dt / 220)));
      draw(); if (go && seen) wake(); else last = 0;
    }
    function wake() { if (!raf && seen) raf = requestAnimationFrame(tick); }
    function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * U / b.width, (e.clientY - b.top) * U / b.height]; }

    stage.addEventListener('pointerdown', function (e) { if (e.button) return; moved = false; mouse = at(e); drag = { p: mouse, from: mouse, t: performance.now() }; wake(); });
    stage.addEventListener('pointermove', function (e) {
      var p = at(e), now = performance.now(); mouse = p; if (!drag) return wake();
      if (!moved && Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) > 5) { moved = true; v = 0; drag.p = p; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) {} }
      if (moved) { var d = (p[0] - drag.p[0]) / (SCALE * .85), dt = Math.max(8, now - drag.t); th += d; v = v * .4 + d / dt * .6; drag.p = p; drag.t = now; } wake();
    });
    function end(e) { if (!drag) return; if (calm.matches || performance.now() - drag.t > 90) v = 0; v = Math.max(-.01, Math.min(.01, v)); drag = null; left = 0; stage.classList.remove('drag'); if (e.type === 'pointercancel' || e.pointerType !== 'mouse') mouse = null; wake(); }
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', function () { if (!drag || !moved) { mouse = null; drag = null; left = 0; wake(); } });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('click', function (e) { if (moved && e.detail) e.preventDefault(); moved = false; }); // a drag is not a click
    stage.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); if (calm.matches) th += d * .4; else v = d * .0014; wake(); });
    new MutationObserver(function () { look(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (item) new MutationObserver(wake).observe(item, { attributes: true, attributeFilter: ['class'] });
    new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; last = 0; wake(); }).observe(cv);
    new ResizeObserver(function () { size(); draw(); }).observe(cv);
    size(); look(); draw();
  }

  customElements.define('banyan-clinic', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      if (document.fonts && window.FontFace && !Array.from(document.fonts).some(function (f) { return /Reenie Beanie/.test(f.family); })) document.fonts.add(new FontFace('Reenie Beanie', 'url(' + FONT + ')', { display: 'swap' }));
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML = '<style>' + CSS + '</style><a class="stage" draggable="false" aria-label="A small clinic under a banyan tree in a village: a doctor presses a microneedle patch onto a patient\'s arm while others wait in line. Arrow keys turn it; press Enter to open my Research page."><canvas aria-hidden="true"></canvas><span class="note hint" aria-hidden="true">' + NOTE + '</span><span class="note name" aria-hidden="true"></span></a>';
      var s = r.querySelector('.stage'); s.href = this.getAttribute('href') || '/Research.html'; start(this, s, r.querySelector('canvas'), r.querySelector('.name'));
    }
  });
})();
