/* Electroporation, slowed down. Left: a handheld electroporator on the arm. Right: one continuous scene in which
   microneedle electrodes pulse in skin, mRNA enters a cell and is read into EPO, EPO is released,
   reaches bone marrow, and the marrow makes new red blood cells that travel away. Both panels share one clock. On narrow screens the view follows the action.
   Needle length and spacing (650 um) and the pulse train (10 pulses, 300 ms apart) follow doi.org/10.1002/btm2.70070;
   what happens inside the cell and the marrow is illustrative.
   Without JavaScript, or with "reduce motion" switched on, the still pictures stay. */
(function () {
  'use strict';
  var strip = document.querySelector('.epo'); if (!strip || !window.requestAnimationFrame) return;
  var W = 676, H = 880, TAU = Math.PI * 2, base = 'Projects/epo/', PER = 16, T0 = 1.7, GAP = .4, N = 10, WIDE = 2186;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var files = ['arm', 'hand', 'pathway2'], A = {}, left = files.length, seed = 23;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function chip(c, txt, cx, al) {   // caption near the bottom, centred on cx
    if (!txt || al <= 0) return; var z = clamp(12.5 * c.unit, 38, 54), h = z * 1.75, w, y = H - 18 - h, r = 8, x; c.save(); c.globalAlpha = al; c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; w = c.measureText(txt).width + z; x = cx - w / 2;
    c.fillStyle = 'rgba(255,252,244,.94)'; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); c.fillStyle = '#1d1713'; c.fillText(txt, cx, y + h * .69); c.restore();
  }
  // pulse train: how many have fired, and a soft glow that follows each one
  function press(t) { return ease((t - .2) / 1.1) * (1 - ease((t - 6.2) / 1.1)); }
  function fired(t) { return t < T0 ? 0 : Math.min(N, Math.floor((t - T0) / GAP + 1e-6) + 1); }
  function glow(t) { var n = fired(t); if (!n) return 0; var s = t - T0 - (n - 1) * GAP; return s < .06 ? s / .06 : Math.exp(-(s - .06) * 7); }

  /* ---------- small actors ---------- */
  // mRNA: a wavy backbone with straight bases; the wave is fixed, so a strand glides without wriggling
  var ROW = (function () { var P = [], i, u; for (i = 0; i <= 14; i++) { u = i / 14; P.push([(u - .5) * 124, 7 * Math.sin(u * TAU)]); } return P; })();
  function strand(c, x, y, a, s, al) {
    if (al <= 0) return; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineCap = 'butt';
    c.lineWidth = 4.6; for (var i = 0; i < 15; i++) { c.strokeStyle = ['#d9902a', '#2f7fb8', '#c23b4a', '#4a9a5c'][(i * 7 + (i * i >> 2)) % 4]; c.beginPath(); c.moveTo(ROW[i][0], ROW[i][1]); c.lineTo(ROW[i][0], ROW[i][1] + 19); c.stroke(); }
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#17323d'; c.beginPath(); ROW.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); c.restore();
  }
  function ball(c, x, y, r, a, b, e) { var g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (e) { c.strokeStyle = e; c.lineWidth = Math.max(1, r * .08); c.stroke(); } }
  function epo(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a || 0); [[-9, -8], [8, -10], [-14, 5], [13, 5], [0, 13], [0, 0]].forEach(function (p) { ball(c, p[0] * s, p[1] * s, 10.5 * s, '#ffe9a6', '#d98a12', '#9c5c06'); }); c.restore(); }
  function dendritic(c, x, y, s, a, got, hit) {   // immune cell in the dermis
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); if (hit > .02) { c.shadowColor = 'rgba(255,236,150,' + Math.min(1, hit) + ')'; c.shadowBlur = 26; }
    var n = 7, i, p = [], g = c.createRadialGradient(-8, -10, 4, 0, 0, 66); g.addColorStop(0, '#f3efff'); g.addColorStop(.6, '#c9bdf0'); g.addColorStop(1, '#9d8bd6');
    for (i = 0; i < n * 2; i++) { var th = i / (n * 2) * TAU, r = i % 2 ? 23 : 56 + 10 * Math.sin(i * 5.1); p.push([Math.cos(th) * r, Math.sin(th) * r]); }
    c.beginPath(); for (i = 0; i < p.length; i++) { var q = p[i], z = p[(i + 1) % p.length], m = [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2]; if (!i) c.moveTo((p[p.length - 1][0] + q[0]) / 2, (p[p.length - 1][1] + q[1]) / 2); c.quadraticCurveTo(q[0] * 1.12, q[1] * 1.12, m[0], m[1]); }
    c.closePath(); c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.strokeStyle = '#6a58ad'; c.lineWidth = 2.4; c.stroke(); ball(c, -3, 1, 13, '#9a7fd0', '#5a3f9c'); c.restore();
  }

  /* ---------- 1. the device on the arm (the photo's own pixels; 1 unit = 1.10 px of crop) ---------- */
  function pArm(c, t) {
    c.drawImage(A.arm, 0, 0, Math.max(W, c.view) + 2, H + 2); var g = glow(t), d = 92 * (1 - press(t)) - 7, k = 880 / 1245;
    c.drawImage(A.hand, (260 - 434 - d * .855) * k, (54 - d * .52) * k, 870 * k, 780 * k);
    if (g > .01) { c.save(); c.globalCompositeOperation = 'lighter'; var x = 443, y = 471, a = c.createRadialGradient(x, y, 0, x, y, 95); a.addColorStop(0, 'rgba(255,240,190,' + .75 * g + ')'); a.addColorStop(.35, 'rgba(255,190,80,' + .32 * g + ')'); a.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = a; c.fillRect(x - 100, y - 100, 200, 200); c.restore(); }
    var n = fired(t); chip(c, t < 1.4 ? 'Press on skin' : n ? (t < 6.1 ? 'Pulse ' + n + ' of ' + N : 'Done') : 'Ready', W / 2, 1);
  }

  /* ---------- 2. microneedle electrodes in skin ---------- */
  var SY = 225, NX = [123, 553], LEN = 430;
  function pSkin(c, t, S) {
    var p = Math.pow(press(t), 3.2), top = SY + 14 - 465 * (1 - p), g = glow(t), n = fired(t);
    if (g > .01) {   // field between the two electrodes, strongest near the needles
      c.save(); c.globalCompositeOperation = 'lighter'; var a = c.createLinearGradient(NX[0], 0, NX[1], 0); a.addColorStop(0, 'rgba(255,190,70,' + .20 * g + ')'); a.addColorStop(.5, 'rgba(255,200,90,' + .09 * g + ')'); a.addColorStop(1, 'rgba(255,190,70,' + .20 * g + ')'); c.fillStyle = a; c.fillRect(NX[0], SY + 16, NX[1] - NX[0], LEN - 30); c.restore();
    }
    if (g > .01) { c.save(); c.globalAlpha = Math.min(1, g * 1.1); c.lineCap = 'round'; for (var i = 0; i < 8; i++) { var y = SY + 60 + i * 52, bow = i < 7 ? (i - 2) * 6 : 95; if (i === 7) y = SY + LEN - 4; [[6, 'rgba(214,120,20,.35)'], [2.6, '#fff3c4']].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); c.moveTo(NX[0] + 10, y); c.quadraticCurveTo(338, y + bow, NX[1] - 10, y); c.stroke(); }); var ay = y + bow / 2; c.fillStyle = '#d67814'; c.beginPath(); c.moveTo(352, ay); c.lineTo(332, ay - 9); c.lineTo(332, ay + 9); c.fill(); } c.restore(); }
    S.cells.forEach(function (q, k) { dendritic(c, q[0], q[1], q[2], q[3], 0, q[4] ? g : 0); });
    var gone = 1 - ease((t - PER + .8) / .6), come = ease(t / .6);
    S.rna.forEach(function (r) {   // mRNA is negatively charged: each pulse drives it toward the + side, into cells
      var q = S.cells[r[4]], e = ease((t - T0) / (N * GAP) * r[5]);
      strand(c, mix(r[0], q[0] + r[6], e), mix(r[1], q[1] + r[7], e), r[2], mix(.5, .36, e), Math.min(gone, come));
    });
    // needles
    NX.forEach(function (x, k) {
      var y1 = top + LEN, g2 = c.createLinearGradient(x - 18, 0, x + 18, 0); g2.addColorStop(0, '#5f676e'); g2.addColorStop(.3, '#dfe5e9'); g2.addColorStop(.48, '#ffffff'); g2.addColorStop(.7, '#aab4bb'); g2.addColorStop(1, '#4d555c');
      c.save(); if (g > .01) { c.shadowColor = 'rgba(255,205,90,' + g + ')'; c.shadowBlur = 30; } c.fillStyle = g2; c.beginPath(); c.moveTo(x - 17, top - 5); c.lineTo(x - 17, y1 - 95); c.quadraticCurveTo(x - 14, y1 - 60, x, y1); c.quadraticCurveTo(x + 14, y1 - 60, x + 17, y1 - 95); c.lineTo(x + 17, top - 5); c.closePath(); c.fill(); c.restore(); c.strokeStyle = 'rgba(40,46,52,.65)'; c.lineWidth = 1.6; c.stroke();
    });
    var b = c.createLinearGradient(0, top - 190, 0, top); b.addColorStop(0, '#2a2e33'); b.addColorStop(.7, '#3b4148'); b.addColorStop(.93, '#555d66'); b.addColorStop(1, '#181b1e'); c.fillStyle = b; c.fillRect(34, top - 900, 608, 900); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(34, top - 900, 14, 900);
    NX.forEach(function (x, k) { c.beginPath(); c.arc(x, top - 62, 33, 0, TAU); c.fillStyle = k ? '#23405f' : '#800020'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff'; c.font = '700 48px Georgia, serif'; c.textAlign = 'center'; c.fillText(k ? '\u2212' : '+', x, top - 46); });
chip(c, t < 1.4 ? 'Needles go in' : t < 6.1 ? (Math.max(0, n - 1) * .3).toFixed(1) + ' s' : 'mRNA is in the cells', 338, 1 - ease((t - PER + .5) / .4));
  }

  /* ---------- 3. one cell, magnified: everything in the cell's own frame, shifted right by CX ---------- */
  function bez(p, u) { var v = 1 - u; return [v * v * v * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u * u * u * p[6], v * v * v * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u * u * u * p[7]]; }
  function track(segs) { var P = [], L = [0], i, j; segs.forEach(function (s) { for (j = P.length ? 1 : 0; j <= 40; j++) P.push(bez(s, j / 40)); }); for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var T = L[L.length - 1]; return function (u, off) { var s = clamp(u, 0, 1) * T, i = 1; while (i < L.length - 1 && L[i] < s) i++; var k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i], n = L[i] - L[i - 1] || 1; return [mix(a[0], b[0], k) - (b[1] - a[1]) / n * (off || 0), mix(a[1], b[1], k) + (b[0] - a[0]) / n * (off || 0)]; }; }
  var CX = 700, skinOf = track([[70, 960, 10, 760, 0, 480, 90, 350], [90, 350, 140, 285, 250, 275, 340, 275], [340, 275, 470, 275, 560, 285, 620, 380], [620, 380, 680, 480, 670, 760, 610, 960]]);
  var LONG = 0, RIM = [], PORE = [], EXIT, OPEN = 2.9;
  function rim() {   // the membrane as evenly spaced sites, and where the pores and the exit sit on it
    var i, a, b, n = 400; for (i = 0, a = skinOf(0); i < n; i++) { b = skinOf((i + 1) / n); LONG += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    function at(test) { for (var u = .15; u < 1; u += .0008) if (test(skinOf(u))) return u * LONG; }
    PORE = [200, 340, 480].map(function (x) { return { s: at(function (p) { return p[0] >= x && p[1] < 400; }), x: x }; }); var s = at(function (p) { return p[0] > 500 && p[1] >= 560; }), q = skinOf(s / LONG); EXIT = { s: s, x: q[0], y: q[1] };
    for (i = 8.5; i < LONG; i += 17) RIM.push(i);
  }
  function pores(t) { var o = ease((t - OPEN) / .35) * (1 - ease((t - 6.1) / .8)); return o * (.72 + .28 * glow(t)); }
  function membrane(c, o, bud) {
    var hole = PORE.map(function (p) { return [p.s, o, 33]; }); hole.push([EXIT.s, bud, 38]);
    RIM.forEach(function (s) {
      var d = 0, e = 0, lean = 0; hole.forEach(function (h) { var u = s - h[0], k = h[1] * Math.exp(-u * u / 169); d += (u < 0 ? -1 : 1) * h[2] * h[1] * Math.exp(-Math.abs(u) / 34); if (k > e) { e = k; lean = (u < 0 ? 10 : -10) * k; } });
      var v = (s + d) / LONG, p = skinOf(v), q = skinOf(Math.min(1, v + .002)), w = 1 - .45 * e; if (p[1] > H + 50) return; c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
      c.lineCap = 'round'; c.lineWidth = 3.2; c.strokeStyle = '#dcae62'; c.beginPath(); [-1, 1].forEach(function (z) { [-3.6, 3.6].forEach(function (g) { c.moveTo(lean + g, z * 34 * w); c.lineTo(g, z * 4); }); }); c.stroke();
      ball(c, lean, -39 * w, 9.4, '#f3b3a4', '#b84a4c', '#8c3036'); ball(c, lean, 39 * w, 9.4, '#f3b3a4', '#b84a4c', '#8c3036'); c.restore();
    });
  }
  function ribosome(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); var g = c.createRadialGradient(-12, -36, 4, 0, -24, 48); g.addColorStop(0, '#b9ddd8'); g.addColorStop(1, '#3f857f'); c.fillStyle = g; c.strokeStyle = '#255a56'; c.lineWidth = 2; c.beginPath(); c.moveTo(-42, -4); c.bezierCurveTo(-54, -42, -28, -66, -4, -58); c.bezierCurveTo(26, -70, 54, -40, 42, -4); c.quadraticCurveTo(0, 6, -42, -4); c.closePath(); c.fill(); c.stroke(); g = c.createRadialGradient(-10, 12, 3, 0, 18, 40); g.addColorStop(0, '#d6ece6'); g.addColorStop(1, '#68a79c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 20, 36, 15, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  function pCell(c, t, S) {
    var g, i, o = pores(t), out = 1 - ease((t - PER + .8) / .6), come = ease(t / .6), bud = 0;
    c.save(); c.translate(CX, 0); g = c.createRadialGradient(300, 420, 60, 330, 560, 560); g.addColorStop(0, '#efeafd'); g.addColorStop(1, '#c3b5ea'); c.fillStyle = g; c.beginPath(); for (i = 0; i <= 90; i++) { var p = skinOf(i / 90); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.closePath(); c.shadowColor = 'rgba(90,60,120,.35)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0;
    S.dots.forEach(function (d) { c.globalAlpha = d[3]; ball(c, d[0], d[1], d[2], '#ffffff', '#a795dc'); c.globalAlpha = 1; });
    g = c.createRadialGradient(215, 800, 15, 235, 850, 160); g.addColorStop(0, '#a78fdc'); g.addColorStop(1, '#6b52b0'); c.fillStyle = g; c.strokeStyle = '#4a3590'; c.lineWidth = 5; c.beginPath(); c.ellipse(235, 890, 138, 128, 0, 0, TAU); c.fill(); c.stroke(); c.setLineDash([26, 9]); c.strokeStyle = 'rgba(226,214,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(235, 890, 129, 119, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    S.run.forEach(function (r) { bud = Math.max(bud, ease((t - r.v - .85) / .2) * (1 - ease((t - r.v - 1.45) / .35))); });
    membrane(c, o, bud);
    S.idle.forEach(function (r) { strand(c, r[0], r[1], r[2], .95, 1); });
    S.run.forEach(function (r) {
      var x = PORE[r.p].x, y = mix(r.y, r.Y, ease((t - r.t) / 1.7)), an = Math.PI / 2;   // straight down, through its pore
      strand(c, x, y, an, .95, Math.min(out, come));
      var j = ease((t - r.t - 1.6) / .4), m = clamp((t - r.t - 1.9) / (r.v - r.t - 1.9), 0, 1);
      if (j > 0 && t < r.v + .5) { c.save(); c.globalAlpha = j * (1 - ease((t - r.v - .1) / .4)); c.translate(x, y + mix(-44, 44, m)); c.rotate(an); if (m > 0 && t < r.v + .05) for (var q = 0, nq = Math.round(8 * m); q < nq; q++) ball(c, 9 * (q % 2 ? 1 : -1), -60 - (nq - q) * 9, 7.5, '#ffe9a6', '#d98a12', '#9c5c06'); ribosome(c, -4, 4, .82); c.restore(); }
      var u = (t - r.v) / 1; if (u > 0 && u < 1.25) {   // a vesicle carries EPO to the cell's right side
        var k = ease(u), ex = mix(x + 100, EXIT.x - 30, k), ey = mix(r.Y + 44, EXIT.y, k), ve = ease(u / .25) * (1 - ease((u - 1) / .2)); c.globalAlpha = ve; c.beginPath(); c.arc(ex, ey, 40, 0, TAU); c.fillStyle = 'rgba(255,248,224,.8)'; c.fill(); c.strokeStyle = '#c0575a'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#f2b7a9'; c.lineWidth = 2; c.stroke(); epo(c, ex, ey, 1.12, 0); c.globalAlpha = 1;
      }
    });
    c.restore();
    chip(c, t < 5.0 ? 'Pores open' : t < 7.4 ? 'mRNA is translated' : 'EPO is released', CX + 340, ease((t - 2.7) / .4) * (1 - ease((t - PER + .8) / .5)));
  }

  /* ---------- 4. blood and marrow, marrow first, then the vessel that carries the new cells away; shifted right by MX ---------- */
  var vessel = track([[330, 1010, 350, 850, 470, 760, 520, 560], [520, 560, 565, 380, 560, 180, 600, -90]]);
  var grow = track([[205, 235, 170, 330, 215, 420, 190, 520], [190, 520, 175, 620, 185, 715, 290, 728], [290, 728, 400, 735, 455, 690, 505, 560], [505, 560, 550, 380, 545, 180, 585, -90]]);
  var MX = 1510;
  function put(p) { return [MX + p[0], p[1]]; }
  var arrive;
  var disc = [];
  function discs() { for (var k = 0; k < 6; k++) { var m = canvas(140, 140), c = m.getContext('2d'), f = [1, .85, .62, .42, .7, .95][k], g; c.translate(70, 70); c.scale(1, f); g = c.createRadialGradient(-16, -20, 6, 0, 0, 62); g.addColorStop(0, '#f06a5e'); g.addColorStop(.7, '#cf2a2c'); g.addColorStop(1, '#8e1118'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); c.strokeStyle = '#7a0d14'; c.lineWidth = 2.5; c.stroke(); g = c.createRadialGradient(5, 9, 3, 0, 0, 34); g.addColorStop(0, '#d8443f'); g.addColorStop(.55, '#a8191f'); g.addColorStop(1, 'rgba(168,25,31,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,190,176,.75)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 47, 3.6, 4.9); c.stroke(); disc.push(m); } }
  function rbc(c, x, y, r, a, k, al) { c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a); c.drawImage(disc[k % 6], -r * 1.167, -r * 1.167, r * 2.333, r * 2.333); c.restore(); }
  function note(c, txt, x, y) { var z = 36, w; c.save(); c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; w = c.measureText(txt).width + 22; c.fillStyle = 'rgba(255,252,244,.92)'; c.fillRect(x - w / 2, y - 37, w, 50); c.fillStyle = '#1d1713'; c.fillText(txt, x, y); c.restore(); }
  function maturing(c, x, y, s, k) {   // s: stage; k: how far through it
    c.save(); c.shadowColor = 'rgba(60,8,12,.45)'; c.shadowBlur = 14;
    if (s === 0) { ball(c, x, y, 41, '#efd8f0', '#a873b4', '#6c3f7c'); c.shadowBlur = 0; ball(c, x - 2, y + 1, 27, '#9a5fae', '#582a70'); }
    else if (s === 1) { ball(c, x, y, mix(40, 34, k), '#e6d2ee', '#a07fc2', '#5f417f'); c.shadowBlur = 0; ball(c, x + 3, y - 1, mix(25, 15, k), '#7d4f9b', '#43205f'); }
    else { ball(c, x, y, 31, '#fbd3cc', '#dc7f7d', '#a54246'); c.shadowBlur = 0; c.fillStyle = 'rgba(112,58,140,.75)'; for (var j = 0; j < 9; j++) { c.beginPath(); c.arc(x + 18 * Math.sin(j * 2.4) * (j % 3 + 1) / 3, y + 18 * Math.cos(j * 2.4) * (j % 3 + 1) / 3, 3.2, 0, TAU); c.fill(); } }
    c.restore();
  }
  var GO = 10.6, WAIT = [[205, 262], [170, 345], [235, 345], [172, 430], [226, 432]];
  function pMarrow(c, t, S) {
    var out = 1 - ease((t - PER + .8) / .6), life = Math.min(out, ease(t / .5)), i, p, u;
    S.blood.forEach(function (b, k) { var u = (b[0] + t / PER * 2) % 1, p = put(vessel(u, b[1])), al = k < 7 ? 1 : ease((t - 12.4 - (k - 7) * .1) / .6) * out; if (al > .01) rbc(c, p[0], p[1], 23, b[2] + t * TAU / PER * b[3], b[4], al); });
    for (i = 4; i >= 0; i--) {
      var g = t - GO - i * .35; u = clamp(g / 3.7, 0, 1); p = put(grow(u)); var w = put(WAIT[i]), h = ease(g / .6), x = mix(w[0], p[0], h), y = mix(w[1], p[1], h), s = g < .4 ? 0 : u < .34 ? 1 : u < .5 ? 2 : 3; c.globalAlpha = life;
      if (s < 3) maturing(c, x, y, s, clamp((u - .1) / .24, 0, 1)); else rbc(c, x, y, 27, u * 6, 0, 1);
      if (!i && t > GO - .4) { c.globalAlpha = life * ease((t - GO + .4) / .3); c.strokeStyle = '#fffbe9'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, s === 3 ? 38 : 50, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    }
    S.run.forEach(function (r) { for (var j = 0; j < 3; j++) { var u = (t - r.v - .95 - j * .17) / 2.7; if (u <= 0 || u >= 1) continue; var p = arrive(u, 7 * (j - 1) * Math.min(1, u * 6)); c.globalAlpha = Math.min(1, u * 14, (1 - u) * 9); epo(c, p[0], p[1], .98, j); c.globalAlpha = 1; } });
    var e = ease((t - 7.7) / .4) * (1 - ease((t - 10.6) / .5)); if (e > 0) { c.globalAlpha = e; note(c, 'EPO', 1364, 262); c.globalAlpha = 1; }
    var hu = (t - GO) / 3.7; chip(c, t < 9.7 ? 'EPO travels in blood' : t < GO ? 'EPO reaches marrow' : t < GO + .5 ? 'Stem cell' : hu < .34 ? 'Erythroblast' : hu < .5 ? 'Reticulocyte' : t < 13.4 ? 'Red blood cell' : 'More red blood cells', 1868, ease((t - 7.8) / .4) * (1 - ease((t - PER + .8) / .5)));
  }

  /* ---------- the continuous scene ---------- */
  function pPath(c, t, S) {
    var vw = c.view, x; if (vw < WIDE - 2) { var K = [[0, 400], [2.7, 400], [3.6, 1060], [7.5, 1060], [8.7, 1740], [PER - .7, 1740], [PER, 400]]; for (var i = 1; i < K.length && t > K[i][0]; i++); x = clamp(mix(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))) - vw / 2, 0, WIDE - vw); c.translate(-x, 0); }
    c.drawImage(A.pathway2, 0, 0, Math.max(WIDE, c.view) + 2, H + 2);
    var z = ease((t - 2.4) / .7) * (1 - ease((t - PER + .8) / .5));   // zoom from one small cell to the large one
    if (z > 0) { c.save(); c.globalAlpha = z; var g = c.createLinearGradient(440, 0, 800, 0); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(214,202,248,.42)'); c.fillStyle = g; c.beginPath(); c.moveTo(424, 505); c.lineTo(CX + 130, 316); c.lineTo(CX + 30, 860); c.lineTo(424, 616); c.closePath(); c.fill(); c.strokeStyle = 'rgba(58,40,110,.75)'; c.lineWidth = 3.4; c.setLineDash([13, 9]); c.beginPath(); c.moveTo(424, 505); c.lineTo(CX + 130, 316); c.moveTo(424, 616); c.lineTo(CX + 30, 860); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(418, 560, 62, 0, TAU); c.stroke(); c.restore(); }
    pCell(c, t, S.cell); pSkin(c, t, S.skin); pMarrow(c, t, S);
  }

  /* ---------- running ---------- */
  var panels = [], clockT = 0, last = 0, on = false, seen = true, btn;
  function draw(t) {
    t = (t % PER + PER) % PER;
    panels.forEach(function (p) {
      var bw = p.box.clientWidth, bh = p.box.clientHeight, w = Math.min(1500, Math.round(bw * Math.min(window.devicePixelRatio || 1, 2))), h = Math.round(w * bh / bw), k = h / H; if (!w || !h) return; if (p.can.width !== w || p.can.height !== h) { p.can.width = w; p.can.height = h; }
      var c = p.can.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.view = w / k; c.unit = H / bh; p.f(c, t, p.S);
    });
  }
  function frame(now) { if (!on || !seen) { last = 0; return; } window.requestAnimationFrame(frame); if (last && now - last < 24) return; clockT += last ? Math.min(.06, (now - last) / 1000) : 0; last = now; draw(clockT); }
  function show() { panels.forEach(function (p) { p.can.style.display = 'block'; }); }
  function play(v) { on = v; btn.textContent = v ? 'Pause' : 'Play'; btn.setAttribute('aria-label', v ? 'Pause the electroporation animations' : 'Play the electroporation animations'); if (v) { show(); last = 0; window.requestAnimationFrame(frame); } }
  function start() {
    var i, dots = [], blood = [], x, y; discs(); rim();
    arrive = track([[CX + EXIT.x, EXIT.y, CX + EXIT.x + 55, EXIT.y, 1474, 590, 1476, 490], [1476, 490, 1478, 330, 1462, 128, 1570, 122], [1570, 122, 1650, 118, 1700, 170, 1715, 255]]);
    for (i = 0; i < 26; i++) dots.push([110 + rnd() * 460, 400 + rnd() * 420, 3 + rnd() * 6, .3 + rnd() * .3]);
    for (i = 0; i < 28; i++) blood.push([((i < 7 ? i / 7 : (i - 7) / 21 + .03) + rnd() * .03) % 1, ((i * 37 % 5) - 2) * 19 + (rnd() - .5) * 8, rnd() * 6, i % 2 ? 1 : -1, i % 6]);
    var run = [{ p: 0, t: 3.1, y: 150, Y: 540, v: 6.7 }, { p: 1, t: 3.5, y: 150, Y: 640, v: 7.2 }, { p: 2, t: 3.9, y: 150, Y: 540, v: 7.7 }];
    var defs = {
      device: [pArm, {}],
      path: [pPath, { blood: blood, run: run, cell: { dots: dots, run: run, idle: [[90, 60, 0], [270, 60, 0], [410, 60, 0], [560, 60, 0]] },
        skin: { cells: [[232, 455, .92, .3, 1], [418, 560, .98, 1.1, 1], [270, 655, .9, 2, 1], [640, 700, .8, .6, 0], [48, 590, .78, 1.7, 0]], rna: [[330, 420, 0, 0, 0, 1.5, 6, -10], [335, 505, 0, 0, 0, 1.2, -4, 14], [492, 490, 0, 0, 1, 1.9, 4, -12], [500, 625, 0, 0, 1, 1.6, 0, 14], [385, 680, 0, 0, 2, 1.5, 2, 12], [360, 590, 0, 0, 2, 1.15, 0, -12]] } }]
    };
    [].forEach.call(strip.querySelectorAll('[data-epo]'), function (a) { var d = defs[a.getAttribute('data-epo')], can = document.createElement('canvas'), box = a.querySelector('.shot'); can.className = 'live'; can.setAttribute('aria-hidden', 'true'); can.style.display = 'none'; box.appendChild(can); panels.push({ box: box, can: can, f: d[0], S: d[1] }); });
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'live-btn'; strip.appendChild(btn); btn.addEventListener('click', function () { play(!on); });
    window.addEventListener('resize', function () { if (panels[0].can.style.display === 'block') draw(clockT); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !seen && on) { seen = v; last = 0; window.requestAnimationFrame(frame); } seen = v; }).observe(strip);
    play(!calm.matches);
    window.epoScene = { draw: function (t) { on = false; show(); draw(t); }, state: function () { return { on: on, clock: clockT }; } };
  }
  files.forEach(function (n) { var m = new Image(); m.onload = function () { A[n] = m; if (!--left) start(); }; m.src = base + n + '.webp'; });
})();
