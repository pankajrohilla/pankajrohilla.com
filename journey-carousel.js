/* Journey carousel: four ink drawings on a turntable, in real 3D, that lead to the CV page. Color fills it from below when it is picked: on the home page when its frame has the class "on", elsewhere when pointed at.
   One file, no libraries. Use:
     <journey-carousel><a href="/CV.html">Curriculum Vitae</a></journey-carousel>
     <script defer src="/journey-carousel.js"></script>
   or, where the page has its own button (the home page, "I came for"): <journey-carousel href="/CV.html"></journey-carousel>
   The link inside is the button; the drawing opens the same address. Without JavaScript the plain link still works.
   To remove it, delete those two lines and this file. */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('journey-carousel')) return;

  /* ---------- things to tune ---------- */
  var NOTE = 'explore <br>my journey';   // or 'spin me'
  var SIZE = 280;                       // px, the drawing without the button (it shrinks to fit narrower columns)
  var TURN = 30;                        // seconds for one slow turn
  var PITCH = 25;                       // degrees you look down on the platform
  var LIFT = .13, TIP = 9;              // how far an object rises and tips when pointed at (units, degrees)
  var WOBBLE = .45;                     // px, unsteadiness of the pen; 0 is ruler-straight
  var COLORS = { // when filled: [inside, line], from the other drawings on the home page
    slate: ['#5b7286', '#22313f'], steel: ['#cfdde7', '#4b6478'], brass: ['#f0d08a', '#8b6a45'], gold: ['#f2c866', '#94702f'], strap: ['#8a5a3c', '#5a3a26'],
    wood: ['#c8935f', '#7d5a3c'], cream: ['#f8ecd2', '#a98556'], green: ['#a5d3b4', '#4b7d66'], soil: ['#9a7050', '#5a3a26'], wine: ['#a8304c', '#5d1629']
  };
  var FONT = '/fonts/reenie-beanie-latin-400-normal.woff2'; // used only if the page has not loaded Reenie Beanie itself
  var CSS = ':host{--ink:#111;--red:#800020;--on:#fff;display:block;width:100%;max-width:' + SIZE + 'px;margin:0 auto;text-align:center}' +
    ':host([dark]){--ink:#d9dde1;--red:rgb(232,143,160);--on:#14171b}' +
    '.stage{position:relative;display:block;color:var(--ink);cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}' +
    '.stage:active{cursor:grabbing}.stage.over{cursor:pointer}.stage.drag{cursor:grabbing}' +
    'canvas{display:block;width:100%;aspect-ratio:1}' +
    '.note{position:absolute;right:0;top:0;font:23px/.85 "Reenie Beanie",cursive;color:var(--red);transform:rotate(8deg);transition:opacity .35s;pointer-events:none}' +
    ':host([href]) .note{top:-5px;right:-58px;transform:rotate(9deg)}@media(max-width:719px){:host([href]) .note{top:-14px}}' + // small, inside a row: top right like the other notes, just past the objects' reach
    '.name{opacity:0}.used .hint,.over .hint{opacity:0}.over .name{opacity:1}' +
    '::slotted(a){display:inline-block!important;margin-top:12px!important;padding:5px 13px!important;border:1px solid var(--red)!important;border-radius:9px!important;font:400 13px/1.4 "Libre Franklin",Helvetica,Arial,sans-serif!important;color:var(--red)!important;background:transparent!important;text-decoration:none!important;white-space:nowrap;transition:background .3s,color .3s}' +
    '::slotted(a:hover),::slotted(a:focus-visible){background:var(--red)!important;color:var(--on)!important}' +
    '.stage:focus-visible{outline:2px solid var(--red);outline-offset:4px;border-radius:12px}::slotted(a:focus-visible){outline:2px solid var(--red)!important;outline-offset:3px}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  /* ---------- small modelling kit: every solid is points, faces and the edges worth inking ---------- */
  var PI = Math.PI, cos = Math.cos, sin = Math.sin, RAD = PI / 180;
  function kit() {
    var V = [], T = [], E = [], stack = [], K = { m: 'slate' }; // K.m: the color in use
    function put(p) { for (var i = stack.length - 1; i >= 0; i--) p = stack[i](p); V.push(p[0], p[1], p[2]); return V.length / 3 - 1; }
    // o.c: 1 = burgundy line, o.fill: burgundy inside, o.w: 0 fine / 1 normal
    function solid(pts, faces, o) {
      o = o || {}; var id = pts.map(put), seen = {}, N = faces.map(function (f) {
        var n = [0, 0, 0]; f.forEach(function (a, i) { var p = id[a] * 3, q = id[f[(i + 1) % f.length]] * 3; n[0] += (V[p + 1] - V[q + 1]) * (V[p + 2] + V[q + 2]); n[1] += (V[p + 2] - V[q + 2]) * (V[p] + V[q]); n[2] += (V[p] - V[q]) * (V[p + 1] + V[q + 1]); });
        var l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l];
      }), base = T.length;
      var first = faces.map(function (f, k) { var t = T.length; for (var i = 2; i < f.length; i++) T.push([id[f[0]], id[f[i - 1]], id[f[i]], o.fill ? 1 : 0, o.m || (o.c ? 'wine' : K.m), N[k]]); return t; });
      faces.forEach(function (f, k) { f.forEach(function (a, i) { var b = f[(i + 1) % f.length], key = a < b ? a + '_' + b : b + '_' + a; (seen[key] = seen[key] || [a, b]).push(k); }); });
      Object.keys(seen).forEach(function (key) {
        var s = seen[key], a = N[s[2]], b = s.length > 3 ? N[s[3]] : null, hard = !b || a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < (o.crease || .8);
        if (hard && o.soft) return;
        E.push({ a: id[s[0]], b: id[s[1]], f: hard ? null : [first[s[2]], first[s[3]]], c: o.c || 0, w: o.w === undefined ? 1 : o.w, m: o.m || (o.c ? 'wine' : K.m) });
      });
    }
    function line(pts, o) { o = o || {}; var id = pts.map(put); for (var i = 1; i < id.length; i++) E.push({ a: id[i - 1], b: id[i], f: null, c: o.c || 0, w: o.w || 0, m: o.m || (o.c ? 'wine' : K.m) }); }
    function lathe(prof, n, o) { // [radius, height] from bottom to top, around y
      var P = [], F = [], R = prof.map(function (q) { var r = []; if (q[0] < 1e-6) { P.push([0, q[1], 0]); for (var j = 0; j < n; j++) r.push(P.length - 1); } else for (j = 0; j < n; j++) { r.push(P.length); P.push([q[0] * sin(j / n * 2 * PI), q[1], q[0] * cos(j / n * 2 * PI)]); } return r; });
      for (var i = 1; i < R.length; i++) for (var j = 0; j < n; j++) { var k = (j + 1) % n, f = [R[i - 1][j], R[i - 1][k], R[i][k], R[i][j]].filter(function (v, x, all) { return all.indexOf(v) === x; }); if (f.length > 2) F.push(f); }
      solid(P, F, o);
    }
    function slab(poly, z0, z1, o) { // outline in x-y, given depth in z
      var n = poly.length, P = poly.map(function (p) { return [p[0], p[1], z1]; }).concat(poly.map(function (p) { return [p[0], p[1], z0]; })), F = [], a = [], b = [];
      for (var i = 0; i < n; i++) { a.push(i); b.push(2 * n - 1 - i); var j = (i + 1) % n; F.push([i, i + n, j + n, j]); } F.push(a, b); solid(P, F, o);
    }
    function box(x0, x1, y0, y1, z0, z1, o) { slab([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, o); }
    function tube(path, r, n, o) { // path in x-y
      var P = [], F = [], m = path.length;
      path.forEach(function (p, i) { var a = path[Math.max(0, i - 1)], b = path[Math.min(m - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (var j = 0; j < n; j++) { var t = j / n * 2 * PI; P.push([p[0] - dy / l * r * cos(t), p[1] + dx / l * r * cos(t), (p[2] || 0) + r * sin(t)]); } });
      for (var i = 1; i < m; i++) for (var j = 0; j < n; j++) { var k = (j + 1) % n; F.push([(i - 1) * n + j, (i - 1) * n + k, i * n + k, i * n + j]); }
      solid(P, F, Object.assign({ crease: .3 }, o));
    }
    function within(f, g) { stack.push(f); g(); stack.pop(); }
    return { K: K, V: V, T: T, E: E, solid: solid, line: line, lathe: lathe, slab: slab, box: box, tube: tube, within: within };
  }
  function move(x, y, z) { return function (p) { return [p[0] + x, p[1] + y, p[2] + z]; }; }
  function rx(d) { var c = cos(d * RAD), s = sin(d * RAD); return function (p) { return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }; }
  function ry(d) { var c = cos(d * RAD), s = sin(d * RAD); return function (p) { return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }; }
  function rz(d) { var c = cos(d * RAD), s = sin(d * RAD); return function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }; }
  function bez(a, b, c, d, n) { var r = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; r.push([0, 1, 2].map(function (k) { return u * u * u * (a[k] || 0) + 3 * u * u * t * (b[k] || 0) + 3 * u * t * t * (c[k] || 0) + t * t * t * (d[k] || 0); })); } return r; }
  function rounded(x0, x1, y0, y1, r, n) { var p = []; [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180], [x1 - r, y0 + r, 270]].forEach(function (c) { for (var i = 0; i <= n; i++) { var a = (c[2] + 90 * i / n) * RAD; p.push([c[0] + r * cos(a), c[1] + r * sin(a)]); } }); return p; }

  /* ---------- the four objects: x is right, y is up, z faces the viewer ---------- */
  var THINGS = [
    ['education', function (k) { // graduation cap
      k.within(function (p) { return [p[0] * .84, p[1] * .9, p[2] * .84]; }, function () { k.within(rx(11), function () { k.within(move(-.03, .055, 0), function () {
        k.lathe([[.215, 0], [.2, .1], [.2, .2]], 28);
        for (var i = -4; i < 5; i++) { var a = i * .13 + .75; k.line([[.212 * sin(a), .03, .212 * cos(a)], [.202 * sin(a), .16, .202 * cos(a)]]); }
        k.within(ry(38), function () { k.box(-.31, .31, .2, .228, -.31, .31); k.line([[-.265, .23, -.265], [.265, .23, -.265], [.265, .23, .265], [-.265, .23, .265], [-.265, .23, -.265]]); });
        k.within(move(0, .228, 0), function () { k.lathe([[.034, 0], [.03, .018], [0, .024]], 12, { c: 1, fill: 1, crease: -1 }); });
        var e = [.4, .235, .09];
        k.line(bez([0, .245, 0], [.15, .25, .02], [.3, .245, .06], e, 8), { c: 1, w: 1 }); k.line([e, [.412, .1, .1]], { c: 1, w: 1 });
        k.within(move(.412, -.035, .1), function () { k.lathe([[.036, 0], [.026, .08], [.013, .115], [.018, .135], [0, .15]], 10, { c: 1, fill: 1, crease: -1 }); });
      }); }); });
    }],
    ['research', function (k) { // microscope
      k.slab(rounded(-.22, .22, 0, .045, .02, 2), -.15, .15);
      k.slab([[.02, .045], [.17, .045], [.13, .2], [.06, .2]], -.05, .05);
      k.within(move(.09, .19, 0), function () { k.within(rz(-14), function () {
        var out = bez([-.05, -.03], [.2, .04], [.2, .33], [-.03, .39], 12), inn = bez([-.03, .3], [.1, .27], [.1, .1], [-.05, .05], 12);
        k.slab(inn.concat(out).reverse(), -.032, .032, { crease: .75 });
        k.box(-.3, 0, .015, .042, -.12, .12, { m: 'steel' }); // stage
        k.within(move(0, .044, 0), function () { k.box(-.235, -.105, 0, .008, -.045, .045, { c: 1, fill: 1, w: 0 }); });
        k.within(move(-.17, -.07, 0), function () { k.lathe([[.045, 0], [.06, .02], [.04, .035]], 14, { m: 'steel' }); }); // mirror
        k.within(move(-.17, 0, 0), function () { // the tube
          k.lathe([[.014, .085], [.026, .1], [.026, .15], [.048, .165], [.048, .2], [.042, .205], [.042, .5], [.054, .505], [.054, .535], [.034, .54], [.034, .6], [.046, .605], [.046, .63], [0, .63]], 18, { m: 'brass' });
          for (var i = 0; i < 5; i++) { var a = .55 + i * .2; k.line([[.044 * sin(a), .22, .044 * cos(a)], [.044 * sin(a), .485, .044 * cos(a)]], { m: 'brass' }); }
        });
        k.box(-.14, -.02, .3, .39, -.032, .032);
        [[.105, .27, .05], [.1, .12, .034]].forEach(function (q) { [1, -1].forEach(function (s) { k.within(move(q[0], q[1], s * .032), function () { k.within(rx(90 * s), function () { k.lathe([[q[2], 0], [q[2], .035], [0, .035]], 14, { c: 1, fill: q[2] < .04, m: 'brass' }); }); }); }); });
      }); });
    }],
    ['growth', function (k) { // coins and plant
      k.K.m = 'gold'; function coin(x, y, z, r) { k.within(move(x, y, z), function () { k.lathe([[r, 0], [r, .046], [r * .8, .046], [0, .046]], 26); k.line(ring(r * .78, .048, 24)); for (var i = 0; i < 26; i++) { var a = (i + .5) / 26 * 2 * PI; k.line([[(r + .002) * sin(a), .011, (r + .002) * cos(a)], [(r + .002) * sin(a), .036, (r + .002) * cos(a)]]); } }); }
      [[0, 0], [.012, .006], [-.01, .01], [.008, -.008], [-.004, .004]].forEach(function (q, i) { coin(-.06 + q[0], i * .047, q[1] - .02, .165); });
      [[0, 0], [-.01, .008]].forEach(function (q, i) { coin(.2 + q[0], i * .047, .1 + q[1], .12); });
      k.within(move(-.06, .235, -.02), function () {
        k.lathe([[.075, 0], [.05, .025], [0, .035]], 12, { crease: -1, m: 'soil' });
        k.tube(bez([0, .02], [.03, .12], [-.03, .22], [.012, .34], 9), .009, 6, { c: 1, fill: 1, m: 'green' });
        [[-.004, .15, 205, 24, .17], [0, .2, 10, 26, .19], [.006, .3, 160, 38, .15], [.012, .335, 48, 52, .15]].forEach(function (q) { leaf(k, q); });
      });
    }],
    ['recognition', function (k) { // trophy
      k.K.m = 'gold'; k.box(-.15, .15, 0, .085, -.15, .15, { m: 'strap' }); k.box(-.12, .12, .085, .12, -.12, .12, { m: 'strap' }); k.box(-.075, .075, .025, .062, .15, .156, { c: 1, w: 0, m: 'brass' });
      function r(y) { var t = (y - .27) / .33; return .035 + .155 * Math.pow(Math.max(0, t), .42); }
      var cup = [[.085, .12], [.08, .135], [.03, .165], [.022, .2], [.04, .215], [.04, .232], [.022, .245], [.03, .262]]; for (var i = 0; i <= 9; i++) cup.push([r(.272 + i * .0364), .272 + i * .0364]);
      cup.push([.205, .605], [.205, .628], [.182, .628], [.165, .58], [.13, .48], [0, .42]); k.lathe(cup, 28, { crease: .74 });
      [-1, 1].forEach(function (s) { k.tube(bez([s * .196, .555], [s * .36, .62], [s * .33, .37], [s * .115, .345], 12), .013, 7); });
      var P = [[0, .485]], F = [], j, a, q; for (j = 0; j < 10; j++) { a = j * 36 * RAD; q = j % 2 ? .03 : .074; P.push([q * sin(a), .485 + q * cos(a)]); F.push([0, 1 + (j + 1) % 10, 1 + j]); }
      k.solid(P.map(function (p) { var R = r(p[1]) + .006; return [p[0], p[1], Math.sqrt(R * R - p[0] * p[0])]; }), F, { c: 1, fill: 1, crease: -1 });
      for (i = 0; i < 6; i++) { a = .72 + i * .13; for (var l = [], y = .36 + i * .012; y < .59; y += .03) l.push([(r(y) + .004) * sin(a), y, (r(y) + .004) * cos(a)]); k.line(l); }
    }]
  ];
  function ring(r, y, n) { var p = []; for (var i = 0; i <= n; i++) p.push([r * sin(i / n * 2 * PI), y, r * cos(i / n * 2 * PI)]); return p; }
  function leaf(k, q) { // x, y, compass turn, upward angle, length
    k.within(move(q[0], q[1], 0), function () { k.within(ry(-q[2] > -90 ? -q[2] : 180 - q[2]), function () { k.within(q[2] > 90 ? function (p) { return [-p[0], p[1], p[2]]; } : move(0, 0, 0), function () { k.within(rz(q[3]), function () {
      var P = [], F = [], n = 7, L = q[4]; for (var i = 0; i <= n; i++) { var t = i / n, w = L * .3 * Math.pow(sin(PI * Math.pow(t, .8)), .85) || 0, y = -.35 * L * t * t; P.push([L * t, y + w * .25, w], [L * t, y, 0], [L * t, y + w * .25, -w]); if (i) { var a = (i - 1) * 3, b = i * 3; F.push([a, b, b + 1, a + 1], [a + 1, b + 1, b + 2, a + 2]); } }
      k.solid(P, F, { c: 1, fill: q[4] > .16, crease: -1, m: 'green' }); k.line(P.filter(function (p, i) { return i % 3 === 1; }).map(function (p) { return [p[0], p[1] + .003, p[2]]; }), { c: 1, m: 'green' });
    }); }); }); });
  }
  function platform(k) {
    k.K.m = 'wood';
    k.lathe([[.36, -.85], [.36, -.825], [.3, -.785], [.13, -.75], [.06, -.71], [.045, -.66], [.08, -.61], [.045, -.56], [.05, -.2], [.07, -.14], [.12, -.115], [.12, -.085]], 40, { crease: .72 }); k.lathe([[.12, -.085], [.94, -.085], [1, -.07], [1, -.012], [.985, 0]], 56, { crease: .72 }); k.lathe([[.985, 0], [0, 0]], 56, { m: 'cream' });
    k.line(ring(.93, .003, 56), { c: 1 }); k.line(ring(.9, .003, 56), { m: 'cream' }); k.line(ring(.2, .003, 28), { m: 'cream' }); 
    for (var i = 0; i < 80; i++) { var a = i / 80 * 2 * PI, l = i % 4 ? .024 : 0; k.line([[1.002 * sin(a), -.062 + l, 1.002 * cos(a)], [1.002 * sin(a), -.018, 1.002 * cos(a)]]); }
    for (i = 0; i < THINGS.length; i++) { a = i / THINGS.length * 2 * PI; k.line(ring(.285, .003, 30).map(function (p) { return [p[0] + ORBIT * sin(a), p[1], p[2] + ORBIT * cos(a)]; }), { m: 'cream' }); }
  }

  /* ---------- drawing: a small depth map decides which bits of each pen line can be seen ---------- */
  var ORBIT = .61, GROW = 1.06, U = 280, CX = 140, CY = 155, SCALE = 126, FAR = 6.2, Q = 1.5, M = U * Q;
  var DYE = {}; Object.keys(COLORS).forEach(function (n) { var q = parseInt(COLORS[n][0].slice(1), 16); DYE[n] = [q >> 16, q >> 8 & 255, q & 255]; });
  var models = null;
  function build() {
    if (models) return models;
    models = [platform].concat(THINGS.map(function (t) { return t[1]; })).map(function (make, i) {
      var k = kit(); k.within(function (p) { return i ? [p[0] * GROW, p[1] * GROW + .004, p[2] * GROW] : p; }, function () { make(k); });
      return { V: new Float32Array(k.V), T: k.T, E: k.E, S: new Float32Array(k.V.length), side: new Int8Array(k.T.length), i: i - 1, top: Math.max.apply(null, k.V.filter(function (v, j) { return j % 3 === 1; })) };
    });
    return models;
  }

  function start(host, stage, cv, name) {
    var c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)'), G = build(), W = new Float32Array(M * M);
    var pad = document.createElement('canvas'); pad.width = pad.height = M; var pc = pad.getContext('2d'), img = pc.createImageData(M, M), px = new Uint32Array(img.data.buffer), img2 = pc.createImageData(M, M), px2 = new Uint32Array(img2.data.buffer);
    var item = host.closest('.it'), fill = 0; // the frame on the home page, and how much color has risen
    var auto = 2 * PI / (TURN * 1000), th = -.35, v = calm.matches ? 0 : auto, dip = 0, seen = false, raf = 0, last = 0, drag = null, moved = false, mouse = null, hot = -1, up = THINGS.map(function () { return 0; }), uv = up.slice(), ink = '#111', red = '#800020', rgb = [128, 0, 32], k = 1, thick = 1;

    function look() { host.toggleAttribute('dark', document.documentElement.classList.contains('dark')); var s = getComputedStyle(host); ink = s.getPropertyValue('--ink').trim(); red = s.getPropertyValue('--red').trim(); pc.fillStyle = red; pc.fillRect(0, 0, 1, 1); rgb = pc.getImageData(0, 0, 1, 1).data; }
    function size() { var w = cv.clientWidth || SIZE, d = Math.min(devicePixelRatio || 1, 3); cv.width = cv.height = Math.round(w * d); k = cv.width / U; thick = Math.max(1, Math.min(1.35, U / w * .95)); }
    function pose(i) { // rows of a 3x4 matrix, object to camera
      var P = (PITCH + dip) * RAD, cp = cos(P), sp = sin(P), a = th + (i < 0 ? 0 : i / THINGS.length * 2 * PI), ca = cos(a), sa = sin(a), l = i < 0 ? 0 : up[i], t = TIP * l * RAD, ct = cos(t), st = sin(t), h = LIFT * l, o = i < 0 ? 0 : ORBIT;
      // tip about x, then lift and push out to the orbit, then turn, then look down
      var X = [ca, sa * st, sa * ct, sa * o], Y = [0, ct, -st, h], Z = [-sa, ca * st, ca * ct, ca * o];
      return [X, Y.map(function (y, j) { return y * cp - Z[j] * sp; }), Y.map(function (y, j) { return y * sp + Z[j] * cp; })];
    }
    function spot(m, x, y, z) { var w = 1 / (FAR - (m[2][0] * x + m[2][1] * y + m[2][2] * z + m[2][3])), f = SCALE * FAR * w; return [CX + f * (m[0][0] * x + m[0][1] * y + m[0][2] * z + m[0][3]), CY - f * (m[1][0] * x + m[1][1] * y + m[1][2] * z + m[1][3]), w]; }

    function tri(S, t, col, col2) {
      var a = t[0] * 3, b = t[1] * 3, d = t[2] * 3, x0 = S[a] * Q, y0 = S[a + 1] * Q, x1 = S[b] * Q, y1 = S[b + 1] * Q, x2 = S[d] * Q, y2 = S[d + 1] * Q, D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(D) < 1e-6) return; var w0 = S[a + 2], A = ((S[b + 2] - w0) * (y2 - y0) - (S[d + 2] - w0) * (y1 - y0)) / D, B = ((S[d + 2] - w0) * (x1 - x0) - (S[b + 2] - w0) * (x2 - x0)) / D;
      var lo = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), hi = Math.min(M - 1, Math.floor(Math.max(y0, y1, y2) - .5));
      for (var y = lo; y <= hi; y++) {
        var yc = y + .5, l = 1e9, r = -1e9, x;
        if ((y0 <= yc) !== (y1 <= yc)) { x = x0 + (yc - y0) * (x1 - x0) / (y1 - y0); if (x < l) l = x; if (x > r) r = x; }
        if ((y1 <= yc) !== (y2 <= yc)) { x = x1 + (yc - y1) * (x2 - x1) / (y2 - y1); if (x < l) l = x; if (x > r) r = x; }
        if ((y2 <= yc) !== (y0 <= yc)) { x = x2 + (yc - y2) * (x0 - x2) / (y0 - y2); if (x < l) l = x; if (x > r) r = x; }
        var i0 = Math.max(0, Math.ceil(l - .5)), i1 = Math.min(M - 1, Math.ceil(r - .5) - 1), w = w0 + A * (i0 + .5 - x0) + B * (yc - y0), p = y * M + i0;
        for (var i = i0; i <= i1; i++, p++, w += A) if (w > W[p]) { W[p] = w; px[p] = col; px2[p] = col2; }
      }
    }
    function shade(m, n, name) { // soft light from the upper left; a face we can see always faces us
      var x = m[0][0] * n[0] + m[0][1] * n[1] + m[0][2] * n[2], y = m[1][0] * n[0] + m[1][1] * n[1] + m[1][2] * n[2], z = m[2][0] * n[0] + m[2][1] * n[1] + m[2][2] * n[2]; if (z < 0) { x = -x; y = -y; z = -z; }
      var l = Math.max(.74, Math.min(1.1, .84 - .16 * x + .16 * y + .12 * z)), q = DYE[name];
      return (255 << 24 | Math.min(255, q[2] * l) << 16 | Math.min(255, q[1] * l) << 8 | Math.min(255, q[0] * l)) >>> 0;
    }
    function open(x, y, w) { // is this point of a line in front of (or on) everything drawn there?
      var i = x * Q | 0, j = y * Q | 0; if (i < 1 || j < 1 || i > M - 2 || j > M - 2) return true; var p = j * M + i; w += .0003;
      return w > W[p] || w > W[p - 1] || w > W[p + 1] || w > W[p - M] || w > W[p + M];
    }

    function draw() {
      W.fill(0); px.fill(0); px2.fill(0); var near = [];
      G.forEach(function (g, n) {
        var m = pose(g.i), V = g.V, S = g.S, i, q, T = g.T, d = g.i < 0 ? 1 : (cos(th + g.i / THINGS.length * 2 * PI) + 1) / 2; near[n] = d;
        for (i = 0; i < V.length; i += 3) { q = spot(m, V[i], V[i + 1], V[i + 2]); S[i] = q[0]; S[i + 1] = q[1]; S[i + 2] = q[2]; }
        var col = ((150 + 85 * d) << 24 | rgb[2] << 16 | rgb[1] << 8 | rgb[0]) >>> 0;
        for (i = 0; i < T.length; i++) { var t = T[i], a = t[0] * 3, b = t[1] * 3, e = t[2] * 3; g.side[i] = (S[b] - S[a]) * (S[e + 1] - S[a + 1]) - (S[e] - S[a]) * (S[b + 1] - S[a + 1]) > 0 ? 1 : -1; tri(S, t, t[3] ? col : 0, fill ? shade(m, t[5], t[4]) : 0); }
      });
      var pens = {}, dyes = {};
      G.forEach(function (g, n) {
        var S = g.S, V = g.V, near4 = Math.round(near[n] * 4);
        g.E.forEach(function (e) {
          if (e.f && g.side[e.f[0]] === g.side[e.f[1]]) return; // smooth surface: ink only its outline
          var a = e.a * 3, b = e.b * 3, x = S[a], y = S[a + 1], dx = S[b] - x, dy = S[b + 1] - y, len = Math.hypot(dx, dy), s = Math.max(1, Math.ceil(len / 2)), lv = n ? near4 : Math.round(((S[a + 2] + S[b + 2]) / 2 * FAR - .87) / .28 * 4);
          var key = e.c + '|' + e.w + '|' + Math.max(0, Math.min(4, lv)), p = pens[key] || (pens[key] = new Path2D()), dye = fill ? dyes[e.m + '|' + e.w] || (dyes[e.m + '|' + e.w] = new Path2D()) : null, down = false;
          for (var i = 0; i <= s; i++) {
            var t = i / s, X = x + dx * t, Y = y + dy * t; if (!open(X, Y, S[a + 2] + (S[b + 2] - S[a + 2]) * t)) { down = false; continue; }
            var u = V[a] + (V[b] - V[a]) * t, h = V[a + 1] + (V[b + 1] - V[a + 1]) * t, z = V[a + 2] + (V[b + 2] - V[a + 2]) * t, wob = WOBBLE * (n ? .7 : .45);
            X += wob * (sin(u * 17 + h * 11 + n) + .5 * sin(z * 31 + h * 23)); Y += wob * (sin(z * 16 + u * 13 + n * 2) + .5 * sin(u * 29 + h * 19));
            if (fill < 1) { if (down) p.lineTo(X, Y); else p.moveTo(X, Y); } if (dye) { if (down) dye.lineTo(X, Y); else dye.moveTo(X, Y); } down = true;
          }
        });
      });
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, U, U); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round';
      if (fill < 1) {
        pc.putImageData(img, 0, 0); c.drawImage(pad, 0, 0, U, U);
        Object.keys(pens).forEach(function (key) { var o = key.split('|'), d = o[2] / 4; c.strokeStyle = o[0] === '1' ? red : ink; c.globalAlpha = (o[1] === '1' ? .55 : .32) + (o[1] === '1' ? .4 : .28) * d; c.lineWidth = (o[1] === '1' ? .85 + .3 * d : .6) * thick; c.stroke(pens[key]); }); c.globalAlpha = 1;
      }
      if (fill > 0) {
        c.save(); if (fill < 1) { c.beginPath(); c.ellipse(CX, U, U * 1.15 * fill + 1, U * 1.12 * fill, 0, 0, 7); c.clip(); c.clearRect(0, 0, U, U); }
        var foot = spot(pose(-1), 0, -.85, 0); c.fillStyle = 'rgba(75,100,120,.17)'; c.beginPath(); c.ellipse(foot[0], foot[1] + 4, 56, 21, 0, 0, 7); c.fill();
        pc.putImageData(img2, 0, 0); c.drawImage(pad, 0, 0, U, U);
        Object.keys(dyes).forEach(function (key) { var o = key.split('|'); c.strokeStyle = COLORS[o[0]][1]; c.globalAlpha = o[1] === '1' ? .95 : .5; c.lineWidth = (o[1] === '1' ? 1 : .6) * thick; c.stroke(dyes[key]); }); c.restore();
      }
      c.globalAlpha = 1;
    }

    function pick() { // tested against where objects rest, so one that rises does not slip from under the pointer
      if (!mouse || (drag && moved)) return drag ? hot : -1; var best = -1, z = 0;
      for (var i = 0; i < THINGS.length; i++) { var keep = up[i]; up[i] = 0; var m = pose(i), a = spot(m, 0, 0, 0), b = spot(m, 0, G[i + 1].top, 0); up[i] = keep; var y = Math.max(b[1], Math.min(a[1], mouse[1])); if (Math.abs(mouse[0] - a[0]) < 31 * a[2] * FAR && Math.abs(mouse[1] - y) < 9 && a[2] > z) { z = a[2]; best = i; } }
      return best;
    }
    function tick(now) {
      raf = 0; var dt = Math.min(50, now - (last || now)), still = calm.matches, go = !still, i; last = now;
      if (!drag || !moved) { th += v * dt; var want = still || hot >= 0 || drag ? 0 : auto; v += (want - v) * (1 - Math.exp(-dt / (Math.abs(v) > auto * 1.5 ? 650 : 220))); if (Math.abs(v) > 1e-5) go = true; if (!drag && dip) { dip *= Math.exp(-dt / 350); if (Math.abs(dip) < .05) dip = 0; go = true; } }
      var full = (item ? item.classList.contains('on') : mouse || drag) ? 1 : 0; if (fill !== full) { fill = still ? full : Math.max(0, Math.min(1, fill + (full ? dt / 900 : -dt / 300))); go = true; }
      var h = pick(); if (h !== hot) { hot = h; stage.classList.toggle('over', h >= 0); if (h >= 0) name.textContent = THINGS[h][0]; }
      for (i = 0; i < THINGS.length; i++) { var to = i === hot ? 1 : 0; if (still) { up[i] = to; continue; } for (var s = 0; s < dt; s += 8) { uv[i] += ((to - up[i]) * .00011 - uv[i] * .0135) * 8; up[i] += uv[i] * 8; } if (Math.abs(to - up[i]) + Math.abs(uv[i]) * 100 > .004) go = true; }
      draw(); if (go && seen) wake(); else last = 0;
    }
    function wake() { if (!raf && seen) raf = requestAnimationFrame(tick); }
    function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * U / b.width, (e.clientY - b.top) * U / b.height]; }

    stage.addEventListener('pointerdown', function (e) { if (e.button) return; moved = false; mouse = at(e); drag = { p: mouse, from: mouse, t: performance.now() }; wake(); });
    stage.addEventListener('pointermove', function (e) {
      var p = at(e), now = performance.now(); mouse = p; if (!drag) return wake();
      if (!moved && Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) > 5) { moved = true; v = 0; drag.p = p; stage.classList.add('used', 'drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) {} }
      if (moved) { var d = (p[0] - drag.p[0]) / (SCALE * .8), dt = Math.max(8, now - drag.t); th += d; v = v * .4 + d / dt * .6; if (e.pointerType === 'mouse') dip = Math.max(-14, Math.min(24, dip + (p[1] - drag.p[1]) * .25)); drag.p = p; drag.t = now; }
      wake();
    });
    function end(e) { if (!drag) return; if (calm.matches || performance.now() - drag.t > 90) v = 0; v = Math.max(-.012, Math.min(.012, v)); drag = null; stage.classList.remove('drag'); if (e.type === 'pointercancel' || e.pointerType !== 'mouse') mouse = null; wake(); }
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', function () { if (!drag || !moved) { mouse = null; drag = null; wake(); } });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('click', function (e) { if (moved && e.detail) e.preventDefault(); moved = false; }); // a drag is not a click
    stage.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); stage.classList.add('used'); if (calm.matches) th += d * PI / THINGS.length; else v = d * .0019; wake(); });
    new MutationObserver(function () { look(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (item) new MutationObserver(wake).observe(item, { attributes: true, attributeFilter: ['class'] });
    new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; last = 0; wake(); }).observe(cv);
    new ResizeObserver(function () { size(); draw(); }).observe(cv);
    look(); size(); draw();
  }

  customElements.define('journey-carousel', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return; var link = this.querySelector('a');
      if (document.fonts && window.FontFace && !Array.from(document.fonts).some(function (f) { return /Reenie Beanie/.test(f.family); })) { var f = new FontFace('Reenie Beanie', 'url(' + FONT + ')', { display: 'swap' }); document.fonts.add(f); }
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML = '<style>' + CSS + '</style><a class="stage" draggable="false" aria-label="Turntable with a graduation cap, a microscope, coins with a plant, and a trophy. Arrow keys turn it; press Enter to open my CV."><canvas aria-hidden="true"></canvas><span class="note hint" aria-hidden="true">' + NOTE + '</span><span class="note name" aria-hidden="true"></span></a><slot></slot>';
      var s = r.querySelector('.stage'); s.href = link ? link.getAttribute('href') : this.getAttribute('href') || '/CV.html';
      start(this, s, r.querySelector('canvas'), r.querySelector('.name'));
    }
  });
})();
