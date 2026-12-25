/* EPO mRNA to red blood cells, as a paper cutout collage. A camera moves along one long collage:
   1 device on the arm, 2 microneedle electrodes in skin, 3 one cell making EPO, 4 bone marrow making red blood cells.
   Drawn at 12 steps a second, like stop motion. Illustrative, not to scale, compressed in time.
   Reduced motion: one still frame. */
(function () {
  'use strict';
  var cv = document.querySelector('[data-cutout]'); if (!cv) return;
  var base = cv.getAttribute('data-cutout') || '', c = cv.getContext('2d'), VW = 1620, VH = 1080, WW = 6480, UP = 140, LOW = VH - UP, OFF = [415, 630, 1050, 1470], DROP = 128, TAU = Math.PI * 2, PER = 19;
  var INK = '#1d1713', CREAM = '#fbf5e9', BURG = '#800020', YEL = '#ffd23f', LILAC = '#b9a5e2', PURP = '#5b3b99', TEAL = '#1f6f78', RED = '#c8202f';
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function pop(x) { x = clamp(x, 0, 1); return x >= 1 ? 1 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 5); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function canvas(w, h) { var k = document.createElement('canvas'); k.width = w; k.height = h; return k; }

  /* ---------- paper ---------- */
  var grain = (function () { var k = canvas(256, 256), x = k.getContext('2d'), d = x.createImageData(256, 256), i, v; for (i = 0; i < d.data.length; i += 4) { v = rnd(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.abs(v - .5) * 44; } x.putImageData(d, 0, 0); x.lineWidth = 1; for (i = 0; i < 70; i++) { x.strokeStyle = 'rgba(' + (i % 2 ? '255,255,255' : '40,25,15') + ',.10)'; var a = rnd() * 256, b = rnd() * 256; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + rnd() * 20 - 10, b + rnd() * 20 - 10, a + rnd() * 34 - 17, b + rnd() * 34 - 17); x.stroke(); } return k; })();
  function poly(x, P) { x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); }
  function blob(cx, cy, rx, ry, n, wob, f) { var P = [], i, a, r; for (i = 0; i < n; i++) { a = i / n * TAU + (rnd() - .5) * .5 / n * TAU; r = 1 + (rnd() - .5) * wob; if (f) r *= f(a); P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } return P; }
  // one cut piece of paper: shadow, white edge, colour, grain
  function piece(x, P, col, o) {
    o = o || {}; x.save(); x.lineJoin = 'round';
    x.shadowColor = 'rgba(30,18,10,.42)'; x.shadowBlur = o.sb == null ? 12 : o.sb; x.shadowOffsetX = o.sx == null ? 5 : o.sx; x.shadowOffsetY = o.sy == null ? 8 : o.sy;
    poly(x, P); x.fillStyle = o.edge ? CREAM : col; if (o.edge) { x.strokeStyle = CREAM; x.lineWidth = o.edge * 2; x.stroke(); } x.fill(); x.shadowColor = 'transparent';
    poly(x, P); x.fillStyle = col; x.fill(); x.save(); poly(x, P); x.clip(); if (o.in) o.in(x); x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(-1500, -900, 9500, 2600); x.restore(); x.restore();
  }
  function sprite(w, h, fn) { var k = canvas(w, h), x = k.getContext('2d'); x.translate(w / 2, h / 2); fn(x); return k; }
  function put(s, x, y, a, z, al) { if (al != null && al <= 0) return; c.save(); if (al != null) c.globalAlpha = Math.min(1, al); c.translate(x, y); if (a) c.rotate(a); if (z != null) { if (typeof z === 'object') c.scale(z[0], z[1]); else c.scale(z, z); } c.drawImage(s, -s.width / 2, -s.height / 2); c.restore(); }
  function torn(x0, y0, x1, y1, st, am) { var P = [], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / st), i, k, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), d = 0; nx /= l; ny /= l; for (i = 0; i <= n; i++) { k = i / n; d = d * .6 + (rnd() - .5) * am; P.push([mix(x0, x1, k) + nx * d, mix(y0, y1, k) + ny * d]); } return P; }
  function sheet(x, L, R, col, dots) {   // a torn sheet: white core shows along the tear
    var T = torn(L + 26, -UP - 40, L - 14, LOW + 40, 9, 15), B = [[R + 80, LOW + 40], [R + 80, -UP - 40]], W = T.map(function (p) { return [p[0] - 9 - rnd() * 9, p[1]]; });
    piece(x, W.concat(B), CREAM, { sx: -7, sy: 3, sb: 18 }); piece(x, T.concat(B), col, { sb: 0, sx: 0, sy: 0, in: dots && function (q) { q.fillStyle = dots; for (var i = 0; i < 24; i++) for (var j = 0; j < 112; j++) { var r = 5.4 * (1 - i / 24); q.beginPath(); q.arc(L + j * 16 + (i % 2) * 8, LOW - i * 14, r, 0, TAU); q.fill(); } } });
  }

  /* ---------- actors ---------- */
  var BASES = ['#ef8a1d', '#2c86c7', '#d8334a', '#3f9a57'];
  function strandSprite(len) { return sprite(len + 60, 110, function (x) { var i, P = [], n = 40, u; for (i = 0; i <= n; i++) { u = i / n; P.push([(u - .5) * len, -12 + 11 * Math.sin(u * TAU)]); }
    function line() { x.beginPath(); P.forEach(function (p, k) { if (k) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); }
    function ticks(w, col) { x.lineWidth = w; for (var k = 0; k < 13; k++) { var p = P[Math.round((k + .5) / 13 * n)]; x.strokeStyle = col || BASES[(k * 7 + (k * k >> 2)) % 4]; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0], p[1] + 33); x.stroke(); } }
    x.lineJoin = 'round'; x.shadowColor = 'rgba(30,18,10,.45)'; x.shadowBlur = 7; x.shadowOffsetX = 3; x.shadowOffsetY = 5; x.lineCap = 'round'; x.strokeStyle = CREAM; x.lineWidth = 25; line(); ticks(19, CREAM); x.shadowColor = 'transparent'; x.lineWidth = 25; x.strokeStyle = CREAM; line(); x.lineCap = 'butt'; ticks(9); x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 11; line(); }); }
  var S = {};
  function build() {
    S.rna = strandSprite(210);
    S.epo = sprite(130, 130, function (x) { piece(x, blob(0, 0, 38, 38, 11, .22), YEL, { edge: 7, in: function (q) { q.strokeStyle = 'rgba(190,110,0,.55)'; q.lineWidth = 6; q.lineCap = 'round'; [-16, 16].forEach(function (y) { q.beginPath(); q.moveTo(-24, y + 5); q.quadraticCurveTo(0, y - 9, 24, y + 4); q.stroke(); }); } }); x.fillStyle = INK; x.font = '700 23px "Libre Baskerville", Georgia, serif'; x.textAlign = 'center'; x.fillText('EPO', 0, 9); });
    S.ribo = sprite(190, 190, function (x) { piece(x, blob(0, 34, 52, 30, 11, .12), '#e4643f', { edge: 6 }); piece(x, blob(0, -26, 66, 46, 13, .12), '#f08a5d', { edge: 6 }); });
    S.cell = sprite(230, 230, function (x) { piece(x, blob(0, 0, 78, 78, 14, .05, function (a) { return Math.cos(a * 7) > 0 ? 1.12 : .62; }), LILAC, { edge: 6 }); piece(x, blob(0, 2, 20, 20, 9, .1), PURP, { sb: 4, sx: 1, sy: 2 }); });
    S.prog = sprite(130, 130, function (x) { piece(x, blob(0, 0, 43, 43, 13, .08), LILAC, { edge: 6 }); piece(x, blob(1, 1, 27, 27, 10, .1), PURP, { sb: 4, sx: 1, sy: 2 }); });
    S.rbc = sprite(130, 130, function (x) { piece(x, blob(0, 0, 43, 43, 14, .06), RED, { edge: 6 }); piece(x, blob(0, 0, 20, 20, 9, .1), '#97101f', { sb: 0, sx: 0, sy: 0 }); });
    S.burst = sprite(420, 420, function (x) { function star(n, a, b) { var P = []; for (var i = 0; i < n * 2; i++) { var t = i / n * Math.PI, r = i % 2 ? b : a * (.8 + rnd() * .35); P.push([Math.cos(t) * r, Math.sin(t) * r]); } return P; } piece(x, star(13, 165, 92), '#ef5a34', { edge: 6 }); piece(x, star(11, 100, 52), '#fff3c9', { sb: 5 }); });
    S.arrow = sprite(150, 90, function (x) { piece(x, [[-58, -12], [14, -13], [12, -33], [58, 1], [13, 34], [14, 13], [-57, 12]], YEL, { edge: 5 }); });
    S.head = sprite(860, 620, function (x) { piece(x, [[-390, -300], [388, -300], [392, 288], [-386, 293]], '#262a30', { edge: 7, in: function (q) { q.fillStyle = 'rgba(255,255,255,.09)'; q.fillRect(-390, 232, 790, 26); } }); [[-270, '+', BURG], [270, '\u2212', '#23507c']].forEach(function (b) { piece(x, blob(b[0], 170, 54, 54, 16, .05), b[2], { edge: 6 }); x.fillStyle = '#fff'; x.font = '700 82px Georgia, serif'; x.textAlign = 'center'; x.fillText(b[1], b[0], 197); }); });
    S.needle = sprite(120, 500, function (x) { piece(x, [[-20, -235], [21, -235], [20, 120], [1, 225], [-19, 120]], '#c3ccd1', { edge: 5, in: function (q) { q.fillStyle = '#eef2f3'; q.fillRect(-9, -240, 11, 400); } }); });
    S.nuc = sprite(440, 300, function (x) { piece(x, blob(0, 0, 175, 112, 18, .06), PURP, { edge: 7 }); piece(x, blob(-20, 10, 52, 40, 11, .12), '#41277a', { sb: 5 }); });
    S.cyto = sprite(860, 760, function (x) { piece(x, blob(0, 0, 338, 298, 30, .035), '#ded4f5', { sb: 22, sx: 10, sy: 14 }); });
  }

  /* ---------- the collage behind everything ---------- */
  var BG, FG, V1 = [[4450, 430], [4800, 395], [5180, 510], [5490, 440]], V2 = [[4110, 560], [4400, 640], [4560, 330], [5090, 90]];
  function bz(p, u) { var v = 1 - u; return [0, 1].map(function (k) { return v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]; }); }
  function ribbon(p, w, u0, u1) { var A = [], B = [], n = 22, i, u, a, b, l; for (i = 0; i <= n; i++) { u = mix(u0 || 0, u1 || 1, i / n); a = bz(p, u); b = bz(p, u + .001); l = Math.hypot(b[0] - a[0], b[1] - a[1]); var nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, j = (rnd() - .5) * 5; A.push([a[0] + nx * (w + j), a[1] + ny * (w + j)]); B.unshift([a[0] - nx * (w - j), a[1] - ny * (w - j)]); } return A.concat(B); }
  function scene() {
    BG = canvas(WW, VH); var x = BG.getContext('2d'); x.fillStyle = '#f2b632'; x.fillRect(0, 0, WW, VH); x.translate(0, UP);
    piece(x, [[-90, -300], [1720, -300], [1720, 1100], [-90, 1100]], '#f2b632', { sb: 0, in: function (q) { q.fillStyle = 'rgba(200,110,10,.35)'; for (var i = 0; i < 24; i++) for (var j = 0; j < 112; j++) { q.beginPath(); q.arc(j * 16 + (i % 2) * 8, LOW - i * 14, 5.4 * (1 - i / 24), 0, TAU); q.fill(); } } });
    x.save(); x.translate(OFF[0], DROP); piece(x, blob(860, 330, 330, 330, 34, .02), '#f7cf6b', { sb: 10 });
    x.save(); x.shadowColor = 'rgba(30,18,10,.45)'; x.shadowBlur = 18; x.shadowOffsetX = -6; x.shadowOffsetY = 8; x.drawImage(S.arm, 420 - 27 * .813, -190 - 27 * .813, S.arm.width * .767, S.arm.height * .767); x.restore();
    piece(x, [[1046, 44], [1120, 96], [1224, 168], [1240, -460], [1130, -460], [1086, -150]], BURG, { edge: 7, sx: -5 }); x.restore();
    sheet(x, 1620, 3240, '#a9d6dc'); x.save(); x.translate(OFF[1], 0);   // skin
    var d = torn(1010, 276, 2690, 276, 14, 16), e = torn(1012, 214, 2690, 218, 26, 10);
    piece(x, d.concat([[2690, 1000], [980, 1000]]), '#f4b99b', { sy: -4, in: function (q) { q.strokeStyle = 'rgba(214,120,90,.4)'; q.lineWidth = 7; q.lineCap = 'round'; for (var i = 0; i < 84; i++) { var a = 1010 + rnd() * 1600, b = 350 + rnd() * 570; q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo(a + 45, b - 16 + rnd() * 32, a + 100, b); q.stroke(); } } });
    piece(x, e.concat(torn(2690, 300, 1004, 304, 40, 26)), '#e2785a', { sy: 7, in: function (q) { q.fillStyle = 'rgba(128,0,32,.35)'; for (var i = 0; i < 90; i++) { q.beginPath(); q.arc(1010 + i * 19, 240 + (i % 3) * 20, 5, 0, TAU); q.fill(); } } });
    x.restore(); sheet(x, 3240, 4860, TEAL, 'rgba(8,50,58,.5)');
    sheet(x, 4860, 6480, '#f4dcc0', 'rgba(226,150,100,.35)');
    piece(x, ribbon(V1, 62, 0, .93), '#ee7f6b', { edge: 8 });
    x.save(); x.translate(OFF[3], 0);
    // bone
    piece(x, [[3950, 1000], [3948, 330], [3925, 270], [3868, 226], [3850, 150], [3892, 78], [3968, 52], [4042, 80], [4096, 118], [4152, 78], [4226, 50], [4306, 82], [4344, 152], [4326, 228], [4270, 272], [4250, 332], [4254, 1000]], '#fdf7e6', { edge: 5, sb: 20, sx: 9, sy: 10, in: function (q) { q.fillStyle = 'rgba(214,176,120,.55)'; for (var i = 0; i < 90; i++) { var a = 3870 + rnd() * 450, b = 70 + rnd() * 210; q.beginPath(); q.ellipse(a, b, 5 + rnd() * 9, 4 + rnd() * 5, rnd() * 3, 0, TAU); q.fill(); } } });
    piece(x, [[3990, 1000], [3988, 350], [4012, 292], [4060, 268], [4140, 266], [4190, 294], [4212, 352], [4214, 1000]], '#b83a3a', { sb: 5, sx: -3, sy: -3, in: function (q) { q.fillStyle = 'rgba(110,10,25,.28)'; for (var i = 0; i < 60; i++) { q.beginPath(); q.arc(3990 + rnd() * 225, 280 + rnd() * 680, 6 + rnd() * 15, 0, TAU); q.fill(); } } });
    x.restore(); piece(x, ribbon(V1, 46, .8, 1), '#ee7f6b', { edge: 7 });
    x.save(); x.translate(OFF[3], 0); piece(x, ribbon(V2, 66), '#ee7f6b', { edge: 8 }); x.restore();
  }

  /* ---------- timing ---------- */
  var T0 = 1.25, GAP = .42, N = 10;
  function press(t) { return ease((t - .2) / .9); }
  function flash(t, a, n) { if (t < a) return 0; var k = Math.floor((t - a) / GAP); if (k >= n) return 0; var s = t - a - k * GAP; return s < .17 ? 1 : 0; }
  var CAM = [[0, 0], [2.7, 0], [3.5, 1620], [6.0, 1620], [6.9, 3200], [11.3, 3200], [12.6, 4720], [14.9, 4720], [15.8, 4860], [18.2, 4860], [19, 0]];
  function cam(t) { for (var i = 1; i < CAM.length; i++) if (t <= CAM[i][0]) return mix(CAM[i - 1][1], CAM[i][1], ease((t - CAM[i - 1][0]) / (CAM[i][0] - CAM[i - 1][0]))); return 0; }
  function label(txt, x, y, a, k) {
    if (k <= 0) return; c.save(); c.font = '700 45px "Libre Baskerville", Georgia, serif'; var w = c.measureText(txt).width + 52, z = pop(k); c.translate(x, y + 106); c.rotate(a); c.scale(1.24, 1.24); c.beginPath(); c.rect(-20, -80, (w + 50) * Math.min(1, z), 160); c.clip();
    c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 8; c.shadowOffsetX = 4; c.shadowOffsetY = 6; c.fillStyle = CREAM; c.beginPath(); c.moveTo(0, -36); c.lineTo(w, -39); c.lineTo(w - 3, 37); c.lineTo(3, 39); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = INK; c.textAlign = 'left'; c.fillText(txt, 26, 15); c.restore();
  }
  function marker(P, k, w, dash) { if (k <= 0) return; var n = Math.max(2, Math.ceil(P.length * Math.min(1, k))); c.save(); c.strokeStyle = '#fff'; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); for (var i = 0; i < n; i++) { if (i) c.lineTo(P[i][0], P[i][1]); else c.moveTo(P[i][0], P[i][1]); } c.stroke(); c.restore(); }
  function line(a, b) { var P = [], i; for (i = 0; i <= 24; i++) P.push([mix(a[0], b[0], i / 24), mix(a[1], b[1], i / 24)]); return P; }

  // small cells in the skin; each strand is driven toward the + electrode (left) and into one of them
  var CELLS = [[1790, 420, .85, 0], [1680, 610, .8, .5], [1950, 590, 1, .2], [1340, 520, .8, .9], [2270, 560, .85, .4], [1130, 660, .75, .3], [2470, 720, .78, .8], [2190, 790, .7, .1], [2510, 440, .66, .2]];
  var SM = [[1930, 400, -.2, 0], [1860, 690, .2, 1], [2040, 470, -.1, 2], [2010, 690, .15, 2], [1950, 480, .1, 0]];
  var LOOP = (function () { var P = [], i, a; for (i = 0; i <= 44; i++) { a = -2.2 + i / 40 * TAU; P.push([1950 + Math.cos(a) * (124 + i * .3), 590 + Math.sin(a) * (116 - i * .2)]); } return P; })();
  // the magnified cell
  var CC = [2960, 425], RX = 350, RY = 310, PORES = [-2.18, -1.57, -.96], IN = [[2770, 400, -.32], [2960, 300, 0], [3150, 390, .3]];
  function ringPt(a) { return [CC[0] + Math.cos(a) * RX, CC[1] + Math.sin(a) * RY]; }
  function membrane(open, out) {
    var holes = PORES.map(function (a) { return [a, .17 * open]; }); holes.push([0, .19 * out]); holes.sort(function (a, b) { return a[0] - b[0]; });
    function arcs(w, col, sh, inset) { c.save(); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'butt'; if (sh) { c.shadowColor = 'rgba(20,10,30,.45)'; c.shadowBlur = 12; c.shadowOffsetX = 4; c.shadowOffsetY = 7; }
      var all = open > .01 || out > .01; c.beginPath(); holes.forEach(function (h, i) { var nx = holes[(i + 1) % 4], a0 = h[0] + h[1] + (h[1] > .01 ? inset : 0), a1 = (i === 3 ? nx[0] + TAU : nx[0]) - nx[1] - (nx[1] > .01 ? inset : 0), n = Math.max(3, Math.round((a1 - a0) / .13)); for (var k = 0; k <= n; k++) { var p = ringPt(mix(a0, a1, k / n)); if (!k && (all || !i)) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } if (all) { c.stroke(); c.beginPath(); } }); if (!all) { c.closePath(); c.stroke(); } c.restore(); }
    arcs(58, CREAM, 1, 0); arcs(42, '#8a6cc7', 0, .02); arcs(8, '#6b4bb0', 0, .02);
  }
  // marrow
  var PG = [[4062, 345], [4150, 362], [4070, 462], [4154, 480], [4062, 580], [4150, 600]];
  function draw(t, still) {
    t = ((t % PER) + PER) % PER; t = Math.floor(t * 12 + 1e-6) / 12; var X = cam(t), scl = cv.width / VW; c.setTransform(scl, 0, 0, scl, -X * scl, UP * scl); c.drawImage(BG, X, 0, VW, VH, X, -UP, VW, VH);
    var i, k, p, q, f = flash(t, T0, N), back = t > 18.6;
    if (X < 1700) {   // 1: device
      var d = back ? 0 : press(t), o = (1 - d) * 175 - 6, hx = 420 + (260 - 434) * .813 - o * .86, hy = -190 + 54 * .813 - o * .5;
      c.save(); c.translate(OFF[0], DROP); if (f) put(S.burst, 929, 352, (Math.floor((t - T0) / GAP) % 4) * .5, 1.05);
      c.save(); c.shadowColor = 'rgba(30,18,10,.45)'; c.shadowBlur = 16; c.shadowOffsetX = 7; c.shadowOffsetY = 12; c.drawImage(S.hand, hx - 27 * .813, hy - 27 * .813, S.hand.width * .813, S.hand.height * .813); c.restore();
      c.save(); c.translate(hx, hy); piece(c, [[-1300, -70], [20, -25], [34, 190], [12, 545], [-1300, 700]], TEAL, { edge: 7 }); piece(c, [[-22, -40], [38, -34], [50, 200], [30, 560], [-34, 566]], '#fbf5e9', { sb: 6 }); c.restore(); c.restore();
      label('A low-cost electroporator', 70, 742, -.02, (t - .5) / .5);
    }
    if (X > 0 && X < 3260) {   // 2: skin
      var nd = back ? 0 : ease((t - .7) / .6), ny = -430 * (1 - nd), mv = ease((t - 3.5) / 2.1);
      c.save(); c.translate(OFF[1], 0); if (f) { c.save(); c.fillStyle = 'rgba(255,226,110,.55)'; c.beginPath(); c.moveTo(1545, 306); c.lineTo(2055, 302); c.lineTo(2058, 640); c.lineTo(1542, 636); c.fill(); c.restore(); }
      CELLS.forEach(function (z) { put(S.cell, z[0], z[1], z[3], z[2]); });
      SM.forEach(function (z) { var g = CELLS[z[3]]; put(S.rna, mix(z[0], g[0] + (z[1] > g[1] ? 8 : -8), mv), mix(z[1], g[1] + (z[1] > g[1] ? 22 : -20), mv), z[2], mix(.62, .5, mv), 1); });
      if (f) [370, 480, 590].forEach(function (y) { put(S.arrow, 1800, y, 0, .8); });
      put(S.needle, 1530, 430 + ny); put(S.needle, 2070, 430 + ny); put(S.head, 1800, -90 + ny);
      marker(LOOP, (t - 5.1) / .5, 11); c.restore();
      label(t < 5 ? 'Electric pulses open skin cells' : 'EPO mRNA gets into the cells', 1692, 742, -.015, t < 5 ? (t - 3.2) / .5 : (t - 5) / .5);
    }
    if (X > 1630 && X < 4860) {   // 3: one cell
      marker(line([2620, 478], [3740, 190]), (t - 5.6) / .7, 7, [20, 18]); marker(line([2620, 702], [3740, 690]), (t - 5.6) / .7, 7, [20, 18]);
      var fl = flash(t, 7.0, 4), open = ease((t - 7.0) / .3) * (1 - ease((t - 8.7) / .5)), out = ease((t - 10.5) / .3) * (1 - ease((t - 12.4) / .4));
      c.save(); c.translate(OFF[2], 0); put(S.cyto, CC[0], CC[1]); put(S.nuc, CC[0] + 30, CC[1] + 160); if (fl) PORES.forEach(function (a) { var s = ringPt(a); put(S.burst, s[0], s[1], a, .62); }); membrane(open, out);
      PORES.forEach(function (a, n) {
        var s = ringPt(a), g = IN[n], u = ease((t - 7.2 - n * .28) / 1.0), ox = CC[0] + Math.cos(a) * RX * 1.36, oy = CC[1] + Math.sin(a) * RY * 1.27, w = Math.PI / 2 + a, dirIn = a > -1.5 ? a + Math.PI : a, turn = ease((t - 8.0 - n * .28) / .5);
        var A0 = a + Math.PI / 2 + Math.PI / 2; if (A0 > Math.PI / 2 + .01) A0 -= Math.PI; put(S.rna, mix(ox, g[0], u), mix(oy, g[1], u), mix(A0, g[2], turn), .8);
        var r = (t - 8.9 - n * .2) / 1.7; if (r > 0 && t < 12.6) { var e = clamp(r, 0, 1), rx = mix(-70, 70, e); put(S.ribo, g[0] + Math.cos(g[2]) * rx, g[1] + Math.sin(g[2]) * rx, g[2], .82 * pop((t - 8.9 - n * .2) / .3)); }
      });
      c.restore(); label(t < 8.9 ? 'EPO mRNA enters' : 'The cell makes EPO', 3280, 742, -.015, t < 8.9 ? (t - 6.7) / .5 : (t - 8.9) / .5);
    }
    if (X > 3200) {   // 4: marrow and blood
      c.save(); c.translate(OFF[3], 0); PG.forEach(function (z, n) {
        var h = t - 13.4 - n * .16, r = (t - 14.2 - n * .14) / .5, go = (t - 15 - n * .22) / 2.6;
        if (r < 1) { var fx = r > 0 ? Math.abs(Math.cos(r * Math.PI)) : 1; put(r > .5 ? S.rbc : S.prog, z[0], z[1], 0, [Math.max(.08, fx), 1 + (h > 0 && h < .17 ? .14 : 0)]); }
        else if (go <= 0) put(S.rbc, z[0], z[1], 0, 1);
        for (k = 0; k < 3; k++) {   // each progenitor gives several red cells
          var m = (t - 15 - n * .2 - k * 1.0) / 2.7; if (m <= 0) { if (k && r >= 1) put(S.rbc, z[0], z[1], 0, 1); continue; } if (m >= 1) continue;
          var j = ((n * 2 + k) % 3 - 1) * 25, w0 = ease(m / .22), b = bz(V2, clamp((m - .1) / .9, 0, 1)); put(S.rbc, mix(z[0], b[0], w0), mix(z[1], b[1] + j, w0), n + Math.floor(m * 9) * .35, .82);
        }
      });
      c.restore(); if (t < 14.9) label('EPO reaches bone marrow', 4800, 742, -.015, (t - 12.5) / .5); else label('More red blood cells', 4936, 742, -.015, (t - 14.9) / .5);
    }
    if (t > 9 && t < 14.4) for (i = 0; i < 6; i++) {   // EPO: from ribosome, out of the cell, through blood, to the marrow
      var g0 = IN[i % 3], b0 = 9.5 + (i % 3) * .2 + (i > 2 ? .75 : 0), a0 = t - b0; if (a0 < 0) continue; var hx0 = OFF[2] + g0[0] + (i > 2 ? 48 : -30), hy0 = g0[1] - (i % 3 === 1 ? -92 : -88), z0 = 11.0 + (i * .13), u2 = (t - z0) / 1.1, u3 = (t - z0 - 1.0) / 1.5, z = [PG[i][0] + OFF[3], PG[i][1]], P;
      if (u3 > 0) { var u4 = clamp(u3, 0, 1), v = bz(V1, Math.min(1, u4 / .8)); P = u4 < .8 ? [v[0], v[1] + (i % 2 ? 20 : -20)] : [mix(V1[3][0], z[0], (u4 - .8) / .2), mix(V1[3][1], z[1], (u4 - .8) / .2)]; }
      else if (u2 > 0) { var e2 = ease(u2); P = [mix(hx0, V1[0][0], e2), mix(hy0, V1[0][1] + (i % 2 ? 20 : -20), Math.min(1, e2 * 1.35))]; }
      else P = [hx0, hy0]; var bye = 1 - ease((t - 13.5 - i * .1) / .3); put(S.epo, P[0], P[1], (i - 2.5) * .08, 1.06 * pop(a0 / .3) * Math.max(.01, bye), bye);
    }
  }

  /* ---------- run ---------- */
  var T = 0, last = 0, on = true, seen = true, step = -1, calm = matchMedia('(prefers-reduced-motion: reduce)'), btn = cv.parentNode.querySelector('.cut-btn');
  function size() { var w = Math.round(Math.min(1600, cv.clientWidth * Math.min(2, devicePixelRatio || 1))); if (w && w !== cv.width) { cv.width = w; cv.height = Math.round(w * VH / VW); step = -1; } }
  function tick(n) { requestAnimationFrame(tick); if (!on || !seen || calm.matches) { last = n; return; } T += Math.min(.1, (n - last) / 1000); last = n; var s = Math.floor(T * 12); if (s !== step) { step = s; draw(T); } }
  function load(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { S[n] = i; ok(); }; i.onerror = no; i.src = base + n + '.webp'; }); }
  Promise.all([load('arm'), load('hand'), document.fonts ? document.fonts.load('700 45px "Libre Baskerville"') : 0]).then(function () {
    build(); scene(); size(); draw(calm.matches ? 16.4 : 0); addEventListener('resize', function () { size(); draw(calm.matches ? 16.4 : T); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
    if (btn) { if (calm.matches) btn.hidden = true; btn.onclick = function () { on = !on; btn.textContent = on ? 'Pause' : 'Play'; }; } window.cutout = { draw: function (t) { on = false; size(); draw(t); }, play: function () { on = true; } }; requestAnimationFrame(tick);
  });
})();
