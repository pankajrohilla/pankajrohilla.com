/* Electroporation of EPO-encoding mRNA. Left: a handheld electroporator on the arm. Right: one continuous scene.
   Seconds: microneedle electrodes pulse in skin, small toroidal pores open in the cell membrane, EPO mRNA enters, the membrane reseals.
   Hours:   ribosomes on the rough ER translate it; EPO folds and is glycosylated through ER and Golgi and leaves by exocytosis.
   Days:    EPO reaches bone marrow by the circulation and binds EPOR on erythroid progenitors (CFU-E), which survive, divide and
            differentiate: erythroblast, enucleation, reticulocyte, and (in the blood) mature red blood cell.
   Needle length and spacing (650 um) and the pulse train (10 pulses, 300 ms apart) follow doi.org/10.1002/btm2.70070.
   Biological timescales are compressed for illustration; sizes are not to scale. Both panels share one clock; on narrow
   screens the view follows the action. Without JavaScript, or with "reduce motion" switched on, the still pictures stay. */
(function () {
  'use strict';
  var strip = document.querySelector('.epo'); if (!strip || !window.requestAnimationFrame) return;
  var W = 676, H = 880, TAU = Math.PI * 2, base = 'Projects/epo/', PER = 26, T0 = 1.7, GAP = .4, N = 10, WIDE = 2186;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var files = ['arm', 'hand', 'pathway2'], A = {}, left = files.length, seed = 23;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function chip(c, txt, cx, al) {   // caption near the bottom, centred on cx
    if (!txt || al <= 0) return; var z = clamp(12.5 * c.unit, 38, 54), h = z * 1.75, w, y = H - 18 - h, r = 8, x; c.save(); c.globalAlpha = al; c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; w = c.measureText(txt).width + z; x = cx - w / 2; if (cx > W) { x = Math.min(x, WIDE - w - 10); cx = x + w / 2; }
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
  // EPO: one compact, folded protein (a bundle of helices) carrying branched glycans; gly = how many are attached
  function epo(c, x, y, s, a, gly) {
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s); c.lineCap = 'round';
    [-2.45, -.6, 1.5].slice(0, gly == null ? 3 : gly).forEach(function (q) { c.save(); c.rotate(q); c.strokeStyle = '#356a86'; c.lineWidth = 3; c.beginPath(); c.moveTo(15, 0); c.lineTo(25, 0); c.lineTo(31, -6); c.moveTo(25, 0); c.lineTo(31, 6); c.stroke(); c.fillStyle = '#2f7fb8'; c.beginPath(); c.arc(25, 0, 3.6, 0, TAU); c.fill(); c.fillStyle = '#4a9a5c'; c.beginPath(); c.arc(32, -7, 3.8, 0, TAU); c.arc(32, 7, 3.8, 0, TAU); c.fill(); c.restore(); });
    var g = c.createRadialGradient(-6, -7, 2, 0, 0, 21); g.addColorStop(0, '#ffe9a6'); g.addColorStop(1, '#d98a12'); c.fillStyle = g; c.strokeStyle = '#8f5406'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-18, -3); c.bezierCurveTo(-19, -15, -6, -19, 2, -15); c.bezierCurveTo(13, -19, 21, -8, 17, 1); c.bezierCurveTo(21, 12, 9, 18, 0, 14); c.bezierCurveTo(-10, 19, -21, 9, -18, -3); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(150,88,8,.75)'; c.lineWidth = 2.6; c.beginPath(); [-7, 0, 7].forEach(function (q) { c.moveTo(-10, q + 2); c.quadraticCurveTo(0, q - 5, 10, q + 1); }); c.stroke(); c.restore();
  }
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
  var LONG = 0, RIM = [], PORE = [], EXIT;
  function rim() {   // the membrane as evenly spaced sites, and where the pores and the exit sit on it
    var i, a, b, n = 400; for (i = 0, a = skinOf(0); i < n; i++) { b = skinOf((i + 1) / n); LONG += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    function at(test) { for (var u = .15; u < 1; u += .0008) if (test(skinOf(u))) return u * LONG; }
    PORE = [152, 340, 528].map(function (x) { return { s: at(function (p) { return p[0] >= x && p[1] < 400; }), x: x }; }); var s = at(function (p) { return p[0] > 500 && p[1] >= 560; }), q = skinOf(s / LONG); EXIT = { s: s, x: q[0], y: q[1] };
    for (i = 8.5; i < LONG; i += 17) RIM.push(i);
  }
  // toroidal pores: small, local, and lined by lipid heads that bend from one leaflet into the other. The sheet stays whole
  // (its far side is seen through each pore). They open during the pulses and reseal once the pulses stop.
  function pores(t, k) { return ease((t - 2.3 - .4 * k) / .35) * (1 - ease((t - 5.9 - .22 * k) / .75)) * (.86 + .14 * glow(t)); }
  function lipid(c, s, lean, al) {   // one lipid pair at arc length s
    var v = s / LONG, p = skinOf(v), q = skinOf(Math.min(1, v + .002)); if (p[1] > H + 50) return; c.save(); c.globalAlpha *= al; c.translate(p[0], p[1]); c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
    c.lineCap = 'round'; c.lineWidth = 3.2; c.strokeStyle = '#dcae62'; c.beginPath(); [-1, 1].forEach(function (z) { [-3.6, 3.6].forEach(function (g) { c.moveTo(lean + g, z * 34); c.lineTo(g, z * 4); }); }); c.stroke();
    ball(c, lean, -39, 9.4, '#f3b3a4', '#b84a4c', '#8c3036'); ball(c, lean, 39, 9.4, '#f3b3a4', '#b84a4c', '#8c3036'); c.restore();
  }
  function membrane(c, t, bud) {
    var hole = PORE.map(function (p, k) { return [p.s, pores(t, k), 52]; }); hole.push([EXIT.s, bud, 62]);
    hole.forEach(function (h, k) { if (h[1] > .02) for (var d = -34; d <= 34; d += 17) lipid(c, h[0] + d, 0, (k < 3 ? .62 : .3) * h[1]); });
    RIM.forEach(function (s) { var d = 0; hole.forEach(function (h) { var u = s - h[0]; d += (u < 0 ? -1 : 1) * h[2] * h[1] * Math.exp(-Math.abs(u) / 62); }); lipid(c, s + d, 0, 1); });
    hole.forEach(function (h) {   // the curved rim of each pore
      if (h[1] < .02) return; var v = h[0] / LONG, p = skinOf(v), q = skinOf(v + .002); c.save(); c.globalAlpha = ease(h[1] * 1.6); c.translate(p[0], p[1]); c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); c.lineCap = 'round';
      [-1, 1].forEach(function (sd) { var cx = sd * (h[2] * h[1] + 1); [-58, -29, 0, 29, 58].forEach(function (dg) { var a = dg * Math.PI / 180, x = cx - sd * Math.cos(a) * 36, y = Math.sin(a) * 39; c.lineWidth = 3.2; c.strokeStyle = '#dcae62'; c.beginPath(); c.moveTo(x + sd * 5, y * .9); c.lineTo(cx - sd * Math.cos(a) * 7, y * .22); c.stroke(); ball(c, x, y, 9.4, '#f3b3a4', '#b84a4c', '#8c3036'); }); }); c.restore();
    });
  }
  function ribosome(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); var g = c.createRadialGradient(-12, -36, 4, 0, -24, 48); g.addColorStop(0, '#b9ddd8'); g.addColorStop(1, '#3f857f'); c.fillStyle = g; c.strokeStyle = '#255a56'; c.lineWidth = 2; c.beginPath(); c.moveTo(-42, -4); c.bezierCurveTo(-54, -42, -28, -66, -4, -58); c.bezierCurveTo(26, -70, 54, -40, 42, -4); c.quadraticCurveTo(0, 6, -42, -4); c.closePath(); c.fill(); c.stroke(); g = c.createRadialGradient(-10, 12, 3, 0, 18, 40); g.addColorStop(0, '#d6ece6'); g.addColorStop(1, '#68a79c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 20, 36, 15, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  var NU = [270, 900], ER = 214, DOCK = [-126, -90, -54], GO1 = [508, 596], TR = 7;   // nucleus, rough ER radius, mRNA docking angles, Golgi, start of translation
  function polar(r, deg) { var a = deg * Math.PI / 180; return [NU[0] + r * Math.cos(a), NU[1] + r * Math.sin(a)]; }
  function vesicle(c, x, y, r, gap, al) {   // gap: how far it has opened outwards (0 = closed)
    c.save(); c.globalAlpha *= al; c.lineCap = 'round'; if (!gap) { c.fillStyle = 'rgba(255,248,224,.8)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } [[7, '#b84a4c'], [3, '#f2b7a9']].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); c.arc(x, y, r, gap, TAU - gap); c.stroke(); }); c.restore();
  }
  function organelles(c, t) {
    var g, a = function (d) { return d * Math.PI / 180; };
    c.lineCap = 'round'; [[166, 26], [ER, 38]].forEach(function (q) { c.strokeStyle = '#7a66bd'; c.lineWidth = q[1]; c.beginPath(); c.arc(NU[0], NU[1], q[0], a(-148), a(-33)); c.stroke(); c.strokeStyle = '#e2daf9'; c.lineWidth = q[1] - 8; c.beginPath(); c.arc(NU[0], NU[1], q[0], a(-148), a(-33)); c.stroke(); });
    for (var d = -143; d < -36; d += 9.6) if (DOCK.every(function (k) { return Math.abs(k - d) > 13; })) { var p = polar(ER + 27, d); ball(c, p[0], p[1], 7.5, '#b9ddd8', '#3f857f', '#255a56'); }   // resting ribosomes
    c.save(); c.translate(GO1[0], GO1[1]); c.rotate(-.62); [[-30, 58], [-10, 66], [10, 60], [30, 48]].forEach(function (q, k) { [[15, '#b5703f'], [9, '#f4cda6']].forEach(function (z) { c.strokeStyle = z[1]; c.lineWidth = z[0]; c.beginPath(); c.moveTo(-q[1], -q[0] - 9); c.quadraticCurveTo(0, -q[0] + 11, q[1], -q[0] - 9); c.stroke(); }); }); c.restore();
    g = c.createRadialGradient(NU[0] - 20, 810, 15, NU[0], 860, 160); g.addColorStop(0, '#a78fdc'); g.addColorStop(1, '#6b52b0'); c.fillStyle = g; c.strokeStyle = '#4a3590'; c.lineWidth = 5; c.beginPath(); c.ellipse(NU[0], NU[1], 136, 122, 0, 0, TAU); c.fill(); c.stroke(); c.setLineDash([26, 9]); c.strokeStyle = 'rgba(226,214,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(NU[0], NU[1], 127, 113, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  }
  function pCell(c, t, S) {
    var g, i, out = 1 - ease((t - PER + .8) / .6), come = ease(t / .6), bud = 0;
    c.save(); c.translate(CX, 0); g = c.createRadialGradient(300, 420, 60, 330, 560, 560); g.addColorStop(0, '#efeafd'); g.addColorStop(1, '#c3b5ea'); c.fillStyle = g; c.beginPath(); for (i = 0; i <= 90; i++) { var p = skinOf(i / 90); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.closePath(); c.shadowColor = 'rgba(90,60,120,.35)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0;
    S.dots.forEach(function (d) { c.globalAlpha = d[3]; ball(c, d[0], d[1], d[2], '#ffffff', '#a795dc'); c.globalAlpha = 1; });
    organelles(c, t);
    S.sec.forEach(function (v) { bud = Math.max(bud, ease((t - v - 1.15) / .3) * (1 - ease((t - v - 1.75) / .4))); });
    membrane(c, t, bud);
    S.idle.forEach(function (r) { strand(c, r[0], r[1], r[2], .95, 1); });
    S.run.forEach(function (r, k) {   // through its pore, then onto the rough ER
      var x0 = PORE[r.p].x, a = clamp((t - r.t) / 1.35, 0, 1), b = ease((t - r.t - 1.2) / 1.3), dk = polar(ER + 58, DOCK[k]), tan = (DOCK[k] + 90) * Math.PI / 180, x = mix(x0, dk[0], b), y = mix(mix(150, 400, ease(a)), dk[1], b);
      strand(c, x, y, mix(Math.PI / 2, tan, b), mix(.95, .8, b), Math.min(out, come));
      var on = ease((t - TR + .35) / .35) * (1 - ease((t - TR - 2.5) / .4)), m = clamp((t - TR - .1 * k) / 2.2, 0, 1), f = ease((t - TR - 2.35 - .1 * k) / .55), n = Math.round(13 * m), q, w, d0 = DOCK[k] + mix(-8, 6, m);
      if (m > 0 && f < 1) {   // growing polypeptide: one linked chain, threaded into the ER lumen, which then folds up
        var pts = []; for (q = 0; q <= n; q++) { w = polar(ER + 24 - Math.min(24, q * 12) + (q > 1 ? 6 * Math.sin(q * 1.9) : 0), d0 + Math.max(0, q - 1) * 1.95); var ctr = polar(ER, d0 + 9); pts.push([mix(w[0], ctr[0], f), mix(w[1], ctr[1], f)]); }
        c.globalAlpha = 1 - ease((f - .6) / .4); c.lineJoin = 'round'; c.strokeStyle = '#8f5406'; c.lineWidth = 8.5; c.beginPath(); pts.forEach(function (z, i) { if (i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); }); c.stroke(); c.strokeStyle = '#ffd36b'; c.lineWidth = 4.6; c.stroke(); c.globalAlpha = 1;
      }
      if (on > 0) { w = polar(ER + 58, d0); c.globalAlpha = on; c.save(); c.translate(w[0], w[1]); c.rotate((d0 + 90) * Math.PI / 180 + Math.PI); ribosome(c, 0, 0, .7); c.restore(); c.globalAlpha = 1; }
      // folded EPO: ER lumen (first glycans) -> transport vesicle -> Golgi (glycans completed)
      var tf = TR + 2.6 + .1 * k, th = t - tf; if (th > 0) {
        var go = ease((th - .1 - .15 * k) / .55), hop = ease((th - .6 - .15 * k) / .5), thru = ease((th - 1.05 - .15 * k) / .6), A = polar(ER, mix(d0 + 9, -44, go)), cis = [GO1[0] - 26, GO1[1] + 34], trs = [GO1[0] + 26, GO1[1] - 34], ex = mix(mix(A[0], cis[0], hop), trs[0], thru), ey = mix(mix(A[1], cis[1], hop), trs[1], thru), vis = ease(th / .3) * (1 - ease((thru - .8) / .2));
        if (vis > 0) { if (hop > 0 && thru < .1) vesicle(c, ex, ey, 25, 0, Math.min(1, hop * 6) * (1 - ease(thru * 10))); c.globalAlpha = vis; epo(c, ex, ey, .62, .3 * k, thru > .4 ? 3 : 1); c.globalAlpha = 1; }
      }
    });
    S.sec.forEach(function (v) {   // secretory vesicles: Golgi -> plasma membrane, fuse, open outwards
      var u = t - v; if (u < 0 || u > 1.9) return; var k = ease(u / 1.1), x = mix(GO1[0] + 34, EXIT.x - 52, k), y = mix(GO1[1] - 36, EXIT.y, k), open = ease((u - 1.15) / .45), al = ease(u / .25) * (1 - ease((u - 1.5) / .35)); x += 26 * open;
      vesicle(c, x, y, 33, open * 1.5, al); if (u < 1.35) { c.globalAlpha = al; [[-11, -9], [12, -6], [-1, 13]].forEach(function (q, j) { epo(c, x + q[0], y + q[1], .47, j); }); c.globalAlpha = 1; }
    });
    c.restore();
    var lab = function (txt, x, y, a, b) { var e = ease((t - a) / .3) * (1 - ease((t - b) / .3)); if (e > 0) { c.save(); c.globalAlpha = e; note(c, txt, x, y); c.restore(); } };
    lab('Rough ER', CX + 176, 560, TR - .2, TR + 3.6); lab('Golgi', CX + 474, 486, TR + 3.4, TR + 6);
    chip(c, t < 5.9 ? 'EPO mRNA enters cell' : t < TR ? 'Membrane reseals' : t < TR + 2.45 ? 'Ribosomes translate mRNA' : t < S.sec[0] + .1 ? 'Folding and glycosylation' : 'EPO exocytosis', CX + 340, ease((t - 2.3) / .4) * (1 - ease((t - PER + .8) / .5)));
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
  // the erythroid cell at each step. k runs through the erythroblast stage; ex is how far the nucleus has been expelled
  function progenitor(c, x, y, r) { c.save(); c.shadowColor = 'rgba(60,8,12,.45)'; c.shadowBlur = 14; ball(c, x, y, r, '#efd8f0', '#a873b4', '#6c3f7c'); c.shadowBlur = 0; ball(c, x - 1, y + 1, r * .68, '#9a5fae', '#582a70'); ball(c, x - r * .2, y - r * .12, r * .13, '#d9b5e4', '#b78ac8'); c.restore(); }
  function erythroblast(c, x, y, k, ex) {
    var r = mix(35, 27, k), n = mix(23, 11.5, k), hue = k > .6 ? 1 : 0; c.save(); c.shadowColor = 'rgba(60,8,12,.45)'; c.shadowBlur = 14; ball(c, x, y, r, hue ? '#f3cfd6' : '#e6d2ee', hue ? '#c9808e' : '#a07fc2', hue ? '#8c3f55' : '#5f417f'); c.shadowBlur = 0;
    var nx = x - 4 - ex * 46, ny = y - ex * 10; if (ex > .3) { c.globalAlpha *= 1 - ease((ex - .75) / .25); ball(c, nx, ny, n + 4, '#f3cfd6', '#c9808e', '#8c3f55'); } ball(c, nx, ny, n, mixHex(k), '#2c1145'); c.restore();
  }
  function mixHex(k) { return 'rgb(' + Math.round(mix(125, 78, k)) + ',' + Math.round(mix(79, 40, k)) + ',' + Math.round(mix(155, 105, k)) + ')'; }
  function reticulocyte(c, x, y, al) { if (al <= 0) return; c.save(); c.globalAlpha *= al; c.shadowColor = 'rgba(60,8,12,.45)'; c.shadowBlur = 12; ball(c, x, y, 27, '#f9c0b6', '#d4605c', '#9a3337'); c.shadowBlur = 0; c.strokeStyle = 'rgba(88,58,150,.8)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); [[-12, -6, -5, -10, 1, -5], [3, -9, 9, -8, 11, -1], [-10, 5, -4, 2, 1, 7], [5, 5, 9, 8, 12, 6], [-3, -1, 2, 1, 5, -2]].forEach(function (q) { c.moveTo(x + q[0], y + q[1]); c.quadraticCurveTo(x + q[2], y + q[3], x + q[4], y + q[5]); }); c.stroke(); c.restore(); }
  function receptor(c, x, y, r, a, al) {   // EPOR: a pair of receptor chains standing in the membrane
    if (al <= 0) return; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a); c.lineCap = 'round'; [[8, '#17464f'], [4.6, '#4fb0b0']].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); [-1, 1].forEach(function (z) { c.moveTo(r - 9, z * 5); c.lineTo(r + 8, z * 5); c.quadraticCurveTo(r + 14, z * 7, r + 19, z * 14); }); c.stroke(); }); c.restore();
  }
  var BIND = 15.2, SPLIT = 17, GO = 18.2, SPAN = 5.3, NEST = [[205, 436], [205, 348], [205, 260]], SITE = [-2.6, -.54];
  function pMarrow(c, t, S) {
    var out = 1 - ease((t - PER + .8) / .6), life = Math.min(out, ease(t / .5)), i, p, u;
    for (i = 0; i < 4; i++) { u = (i / 4 + t / PER * 3) % 1; rbc(c, 1468 + 9 * Math.sin((900 - u * 920) / 880 * 3.1 + .4) + (i % 2 ? 8 : -8), 900 - u * 920, 13, i * 2 + u * 8, i, .9); }
    S.blood.forEach(function (b, k) { var u = (b[0] + t / PER * 3) % 1, p = put(vessel(u, b[1])), al = k < 7 ? 1 : ease((t - 22 - (k - 7) * .09) / .6) * out; if (al > .01) rbc(c, p[0], p[1], 23, b[2] + t * TAU / PER * b[3], b[4], al); });
    // three CFU-E, each with EPOR; EPO-bound cells survive and divide
    var dv = ease((t - SPLIT) / .9), hero = null;
    for (i = 5; i >= 0; i--) {
      var nest = NEST[i >> 1], sd = i % 2 ? -1 : 1, w = put([nest[0] + sd * 36 * dv, nest[1]]), r0 = mix(39, 33, dv), g = t - GO - i * .36; if (dv === 0 && i % 2) continue;
      var u0 = [.13, .07, .01][i >> 1]; var f = clamp(g / SPAN, 0, 1); u = f < .28 ? mix(u0, .25, f / .28) : f < .52 ? mix(.25, .4, (f - .28) / .24) : mix(.4, 1, (f - .52) / .48); p = put(grow(u)); var h = ease(g / .7), x = mix(w[0], p[0] + sd * 25 * (1 - ease((f - .3) / .14)), h), y = mix(w[1], p[1], h); c.globalAlpha = life;
      if (g < 0) { if (t > BIND + .5 && t < GO) { var sg = ease((t - BIND - .5) / .4) * (1 - ease((t - GO + .5) / .5)); c.save(); c.globalAlpha = .55 * sg * life; c.strokeStyle = '#ffe08a'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r0 + 3, 0, TAU); c.stroke(); c.restore(); }
        receptor(c, x, y, r0, i % 2 ? SITE[0] : SITE[1], dv ? 1 - ease((t - GO + .5) / .5) : 1); if (!dv) receptor(c, x, y, r0, SITE[0], 1); progenitor(c, x, y, r0); }
      else { var k = clamp((u - u0) / (.25 - u0), 0, 1), en = clamp((u - .25) / .15, 0, 1), re = ease((u - .355) / .04), ma = ease((u - .62) / .09), ery = 1 - re;
        if (h < 1 && k < .25) { c.globalAlpha = life * (1 - ease(g / .35)); progenitor(c, x, y, 33); c.globalAlpha = life * ease(g / .35); }
        if (ery > 0) { c.save(); c.globalAlpha *= 1; erythroblast(c, x, y, k, en); c.restore(); } else if (en < 1) erythroblast(c, x, y, 1, en);
        reticulocyte(c, x, y, re * (1 - ma)); if (ma > 0) rbc(c, x, y, mix(27, 25, ma), u * 6, 0, ma); }
      if (!i) hero = [x, y, u, g]; c.globalAlpha = 1;
    }
    if (hero && t > GO - .3) { c.globalAlpha = life * ease((t - GO + .3) / .3); c.strokeStyle = '#fffbe9'; c.lineWidth = 5; c.beginPath(); c.arc(hero[0], hero[1], mix(47, 36, ease((hero[2] - .13) / .2)), 0, TAU); c.stroke(); c.globalAlpha = 1; }
    // secreted EPO: dermal capillary -> circulation -> docks on EPOR
    S.sec.forEach(function (v, a) { for (var j = 0; j < 3; j++) { var q = a * 3 + j, u = (t - v - 1.4 - j * .16) / 2.4; if (u <= 0) continue; u = Math.min(u, 1); var p = arrive(u, 5 * (j - 1) * Math.min(1, u * 6)), n = NEST[2 - (q >> 1)], an = SITE[q % 2], d = put([n[0] + Math.cos(an) * 66, n[1] + Math.sin(an) * 66]), m = ease((u - .84) / .16), al = Math.min(1, u * 14) * (1 - ease((t - SPLIT + .1) / .5)); if (al <= 0) continue; c.globalAlpha = al; epo(c, mix(p[0], d[0], m), mix(p[1], d[1], m), .78, mix(q, an, m)); c.globalAlpha = 1; } });
    var lab = function (txt, x, y, a, b) { var e = ease((t - a) / .3) * (1 - ease((t - b) / .3)); if (e > 0) { c.save(); c.globalAlpha = e; note(c, txt, x, y); c.restore(); } };
    lab('EPO', 1364, 262, S.sec[0] + 1.5, 16.6); lab('EPOR', 1890, 392, BIND - .4, SPLIT);
    var hu = hero ? hero[2] : 0; chip(c, t < 14 ? 'EPO in circulation' : t < BIND ? 'Erythroid progenitor (CFU-E)' : t < SPLIT ? 'EPO binds EPOR' : t < GO ? 'Survival and proliferation' : hu < .25 ? 'Erythroblast' : hu < .39 ? 'Nucleus is expelled' : hu < .66 ? 'Reticulocyte' : t < 23.6 ? 'Mature red blood cell' : 'Enhanced erythropoiesis', 1856, ease((t - S.sec[0] - 1.6) / .4) * (1 - ease((t - PER + .8) / .5)));
  }

  /* ---------- the continuous scene ---------- */
  function pPath(c, t, S) {
    var vw = c.view, x; if (vw < WIDE - 2) { var K = [[0, 400], [2.0, 400], [2.8, 1060], [12.9, 1060], [14.1, 1740], [PER - .7, 1740], [PER, 400]]; for (var i = 1; i < K.length && t > K[i][0]; i++); x = clamp(mix(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))) - vw / 2, 0, WIDE - vw); c.translate(-x, 0); }
    c.drawImage(A.pathway2, 0, 0, Math.max(WIDE, c.view) + 2, H + 2);
    var z = ease((t - 1.9) / .6) * (1 - ease((t - PER + .8) / .5));   // zoom from one small cell to the large one
    if (z > 0) { c.save(); c.globalAlpha = z; var g = c.createLinearGradient(440, 0, 800, 0); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(214,202,248,.42)'); c.fillStyle = g; c.beginPath(); c.moveTo(424, 505); c.lineTo(CX + 130, 316); c.lineTo(CX + 30, 860); c.lineTo(424, 616); c.closePath(); c.fill(); c.strokeStyle = 'rgba(58,40,110,.75)'; c.lineWidth = 3.4; c.setLineDash([13, 9]); c.beginPath(); c.moveTo(424, 505); c.lineTo(CX + 130, 316); c.moveTo(424, 616); c.lineTo(CX + 30, 860); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(418, 560, 62, 0, TAU); c.stroke(); c.restore(); }
    pCell(c, t, S.cell); pSkin(c, t, S.skin); pMarrow(c, t, S);
    [['Seconds', 338, 0, 6.8], ['Hours', CX + 340, 6.8, 13.9], ['Days', 1726, 13.9, PER]].forEach(function (q) {   // biological timescale of each part; the current one is solid
      var z = clamp(12.5 * c.unit, 38, 54) * .88, on = ease((t - q[2] + .2) / .4) * (1 - ease((t - q[3] + .2) / .4)), w; c.save(); c.globalAlpha = mix(.5, 1, on); c.font = 'italic 700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; w = c.measureText(q[0]).width + z; c.fillStyle = on > .5 ? '#800020' : 'rgba(255,252,244,.94)'; c.beginPath(); if (c.roundRect) c.roundRect(q[1] - w / 2, 12, w, z * 1.5, 8); else c.rect(q[1] - w / 2, 12, w, z * 1.5); c.fill(); c.fillStyle = on > .5 ? '#fffaf0' : '#1d1713'; c.fillText(q[0], q[1], 12 + z * 1.06); c.restore();
    });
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
    for (i = 0; i < 14; i++) dots.push([110 + rnd() * 460, 400 + rnd() * 200, 3 + rnd() * 6, .3 + rnd() * .3]);
    for (i = 0; i < 28; i++) blood.push([((i < 7 ? i / 7 : (i - 7) / 21 + .03) + rnd() * .03) % 1, ((i * 37 % 5) - 2) * 19 + (rnd() - .5) * 8, rnd() * 6, i % 2 ? 1 : -1, i % 6]);
var run = [{ p: 0, t: 2.8 }, { p: 1, t: 3.2 }, { p: 2, t: 3.6 }], sec = [11.3, 11.9];
    var defs = {
      device: [pArm, {}],
      path: [pPath, { blood: blood, sec: sec, cell: { dots: dots, run: run, sec: sec, idle: [[80, 62, 0], [600, 62, 0]] },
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
