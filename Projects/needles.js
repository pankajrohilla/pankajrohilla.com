/* Microneedles, two panels on one skin drawing: a patch that dissolves and leaves its vaccine behind, and two ways to draw interstitial fluid out.
   Illustrative, not to scale. That suction collects more than diffusion follows Samant and Prausnitz, PNAS 2018 (doi.org/10.1073/pnas.1716772115).
   Without JavaScript, or with "reduce motion" switched on, the still pictures stay. */
(function () {
  'use strict';
  var strip = document.querySelector('.needles'); if (!strip || !window.requestAnimationFrame) return;
  var W = 1080, H = 880, TOP = 243, TAU = Math.PI * 2, calm = window.matchMedia('(prefers-reduced-motion: reduce)'), skin = new Image(), ready = false;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lin(x, a, b) { return clamp((x - a) / (b - a), 0, 1); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function rnd(n) { var v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }
  function chip(c, txt, x, y, z) { c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; var w = c.measureText(txt).width + z * 1.1, h = z * 1.8, r = 9, l = x - w / 2; c.fillStyle = 'rgba(255,252,244,.95)'; c.beginPath(); c.moveTo(l + r, y); c.arcTo(l + w, y, l + w, y + h, r); c.arcTo(l + w, y + h, l, y + h, r); c.arcTo(l, y + h, l, y, r); c.arcTo(l, y, l + w, y, r); c.closePath(); c.fill(); c.fillStyle = '#1d1713'; c.fillText(txt, x, y + h * .68); }
  function size(c) { return clamp(12.5 * W / (c.boxW || 440), 30, 44); }
  function bead(c, x, y, r, al) { c.globalAlpha = al === undefined ? 1 : al; c.fillStyle = '#7fc3e6'; c.strokeStyle = '#3f8dbb'; c.lineWidth = Math.max(1, r * .2); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function marker(c, x, y, r, al) { c.globalAlpha = al === undefined ? 1 : al; c.fillStyle = '#f0a22e'; c.strokeStyle = '#a8620f'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; }

  /* ---------- 1. vaccine patch ---------- */
  var NX = [250, 395, 540, 685, 830], CELLS = [[160, 585, 1], [330, 690, .9], [470, 560, .85], [632, 655, 1], [775, 575, .9], [925, 680, 1]];
  function cell(c, x, y, s, glow, t) { c.save(); c.translate(x, y); c.rotate(.12 * Math.sin(t + x)); c.scale(s, s); if (glow > 0) { var g = c.createRadialGradient(0, 0, 20, 0, 0, 92); g.addColorStop(0, 'rgba(26,154,140,' + .55 * glow + ')'); g.addColorStop(1, 'rgba(26,154,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); } c.beginPath(); for (var i = 0; i < 18; i++) { var a = i * TAU / 18, r = i % 2 ? 27 : 54 + 7 * Math.sin(i * 2.3 + x + t * 1.4), q = (i + .5) * TAU / 18; if (i) c.quadraticCurveTo(Math.cos(a - TAU / 36) * 32, Math.sin(a - TAU / 36) * 32, Math.cos(a) * r, Math.sin(a) * r); else c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); g = c.createRadialGradient(-8, -10, 4, 0, 0, 52); g.addColorStop(0, '#efe8fc'); g.addColorStop(1, '#b9a5e6'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6a4fae'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#5b3f9e'; c.beginPath(); c.arc(2, 2, 13, 0, TAU); c.fill(); c.restore(); }
  function vaccine(c, u, t) {
    c.drawImage(skin, 0, 0, W, H); var down = ease(lin(u, .05, .17)), lift = ease(lin(u, .6, .72)), y = mix(20, TOP - 6, down) - lift * 330, d = ease(lin(u, .22, .56)), i, j;
    CELLS.forEach(function (q, k) { cell(c, q[0], q[1], q[2], ease(lin(u, .6 + k * .025, .8 + k * .025)) * (1 - lin(u, .96, 1)), t); });
    NX.forEach(function (x) { var L = 238, w = 33, o = down * (1 - lin(u, .8, .97)); if (d > 0) { c.save(); c.globalAlpha = .55 * d * o; c.fillStyle = '#cfe9e4'; c.beginPath(); c.moveTo(x - w, TOP + 2); c.quadraticCurveTo(x - w * .4, TOP + L * .6, x, TOP + L); c.quadraticCurveTo(x + w * .4, TOP + L * .6, x + w, TOP + 2); c.closePath(); c.fill(); c.restore(); } });
    /* vaccine leaves the tips, spreads, and some of it reaches the cells */
    for (i = 0; i < 150; i++) { var x0 = NX[i % 5] + (rnd(i) - .5) * 26, y0 = TOP + 95 + rnd(i + 200) * 120, r = lin(u, .22 + rnd(i + 400) * .22, .8), s = Math.sqrt(r), a = rnd(i + 600) * TAU, D = 40 + 125 * rnd(i + 800), px = x0 + Math.cos(a) * D * s, py = y0 + Math.sin(a) * D * .75 * s + 45 * s; if (i % 3 === 0) { var q = CELLS.slice().sort(function (m, n) { return Math.hypot(m[0] - px, m[1] - py) - Math.hypot(n[0] - px, n[1] - py); })[0], v = ease(lin(u, .5 + rnd(i + 900) * .12, .78 + rnd(i + 950) * .06)); px = mix(px, q[0] + (rnd(i + 30) - .5) * 26, v); py = mix(py, q[1] + (rnd(i + 60) - .5) * 26, v); } if (r <= 0) continue; c.globalAlpha = Math.min(1, r * 5) * (1 - lin(u, .93, 1)); c.fillStyle = '#17998b'; c.strokeStyle = '#0b5f57'; c.lineWidth = 1.6; c.beginPath(); c.arc(px + 2 * Math.sin(t * 2 + i), py + 2 * Math.cos(t * 1.7 + i), 5.6, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
    if (y > -330) { NX.forEach(function (x, n) { if (d > .99) return; var L = 238, w = 33, g, j, solid = 1 - ease(lin(d, .35, 1));
        /* dissolving, not shrinking: the outline stays put while the needle softens, pits, and thins out into the skin */
        c.save(); c.beginPath(); c.moveTo(x - w, y + 6); c.lineTo(x, y + 6 + L); c.lineTo(x + w, y + 6); c.closePath(); c.globalAlpha = solid; g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#d8dfe0'); g.addColorStop(.42, '#ffffff'); g.addColorStop(1, '#b7c4c6'); c.fillStyle = g; c.fill();
        c.save(); c.clip(); g = c.createLinearGradient(0, y + 60, 0, y + 130); g.addColorStop(0, 'rgba(23,153,139,0)'); g.addColorStop(1, 'rgba(23,153,139,.72)'); c.fillStyle = g; c.globalAlpha = solid * (1 - .8 * d); c.fillRect(x - w, y, w * 2, 260);
        c.globalAlpha = Math.min(1, d * 3) * solid; c.fillStyle = '#e9cdbd'; for (j = 0; j < 34; j++) { var q = rnd(j + n * 40 + 11), hw = w * (1 - q), r = 11 * ease(lin(d, .5 * rnd(j + n * 40 + 71), .5 + .5 * rnd(j + n * 40 + 71))); c.beginPath(); c.arc(x + (rnd(j + n * 40 + 31) - .5) * 2 * hw, y + 6 + L * q, r, 0, TAU); c.fill(); } c.restore();
        c.globalAlpha = 1 - ease(lin(d, .05, .6)); c.strokeStyle = '#7e9094'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.restore();
        for (j = 0; j < 26; j++) { var v = lin(d, .6 * rnd(j + n * 30 + 5), 1), qq = rnd(j + n * 30 + 45), sd = j % 2 ? 1 : -1; if (v <= 0) continue; c.globalAlpha = .9 * Math.min(1, v * 6) * (1 - v); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + sd * (w * (1 - qq) + 34 * v), TOP + L * qq + 12 * v, 4, 0, TAU); c.fill(); } c.globalAlpha = 1; });
      c.save(); c.shadowColor = 'rgba(40,30,25,.35)'; c.shadowBlur = 16; c.shadowOffsetY = 7; var h = c.createLinearGradient(0, y - 40, 0, y + 8); h.addColorStop(0, '#ffffff'); h.addColorStop(1, '#cfd6d8'); c.fillStyle = h; c.beginPath(); c.moveTo(186, y - 38); c.lineTo(894, y - 38); c.quadraticCurveTo(906, y - 38, 906, y - 26); c.lineTo(906, y + 8); c.lineTo(174, y + 8); c.lineTo(174, y - 26); c.quadraticCurveTo(174, y - 38, 186, y - 38); c.fill(); c.restore(); c.strokeStyle = '#8c999c'; c.lineWidth = 2; c.strokeRect(174, y - 38, 732, 46); }
    chip(c, u < .2 ? 'Press the patch on' : u < .6 ? 'The needles dissolve' : 'Immune cells take up the vaccine', W / 2, H - size(c) * 1.8 - 18, size(c));
  }

  /* ---------- 2. interstitial fluid: an array punctures the skin and is removed, the cavities shrink, then fluid is collected from them ---------- */
  var MODES = ['Diffusion: slow seepage', 'Suction: pulls out more fluid'], TIP = 540, HALF = 42, LOOP = 10, OUT = .17, GO = .4;
  function tip(k) { return TIP - (1 - k) * 70; }
  function pore(c, k, X) { var T = tip(k); c.beginPath(); c.moveTo(X - HALF * k, TOP); c.quadraticCurveTo(X - HALF * .56 * k, TOP + (T - TOP) * .55, X, T); c.quadraticCurveTo(X + HALF * .56 * k, TOP + (T - TOP) * .55, X + HALF * k, TOP); c.closePath(); }
  function near(x) { return clamp(Math.round((x - NX[0]) / 145), 0, 4); }
  function start(i) { return [60 + 960 * rnd(i + 90), 400 + 340 * rnd(i + 130)]; }
  function land(i, x, k) { var X = NX[near(x)], T = tip(k), y = 370 + (T - 390) * rnd(i + 170); return [X + (x < X ? -1 : 1) * HALF * k * .8 * (T - y) / (T - TOP), y]; }
  function flow(c, t, n, speed, k, r, al) { for (var i = 0; i < n; i++) { var v = (rnd(i) + t * speed * (.7 + .6 * rnd(i + 50))) % 1, a = start(i), b = land(i, a[0], k); bead(c, mix(a[0], b[0], ease(v)), mix(a[1], b[1], v) + 7 * Math.sin(v * 9 + i), r, al * Math.min(1, v * 6, (1 - v) * 9)); } }
  function level(c, k, f, X) { if (f <= 0) return; var T = tip(k), y = mix(T, TOP, f); c.save(); pore(c, k, X); c.clip(); c.fillStyle = '#62b2dc'; c.beginPath(); c.moveTo(X - 50, y - 4); c.quadraticCurveTo(X, y + 7, X + 50, y - 4); c.lineTo(X + 50, T + 9); c.lineTo(X - 50, T + 9); c.closePath(); c.fill(); c.restore(); }
  /* zoom on the dermis: the fluid has to find its way between collagen fibres, and that sets the pace */
  function lens(c, m, al, t) { var X = 915, Y = 648, R = 116, i, j; c.save(); c.globalAlpha = al; c.strokeStyle = '#6d6a70'; c.lineWidth = 2.4; c.beginPath(); c.arc(748, 566, 15, 0, TAU); c.moveTo(757, 553); c.lineTo(865, 543); c.moveTo(752, 581); c.lineTo(824, 720); c.stroke();
    c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fillStyle = '#eef7fb'; c.fill(); c.save(); c.clip(); c.lineCap = 'round';
    [[-20, .16, '#b9a0dc', 9], [30, -.3, '#9a86c9', 9], [-74, -.1, '#cdb8e8', 8], [82, .1, '#b9a0dc', 9], [4, 1.15, '#8f7fc4', 8]].forEach(function (f, n) { c.save(); c.translate(X, Y + f[0]); c.rotate(f[1]); for (j = 0; j < 2; j++) { c.beginPath(); for (i = -140; i <= 140; i += 6) c.lineTo(i, 7 * Math.sin(i / 15 + j * Math.PI + n)); c.strokeStyle = '#64549a'; c.lineWidth = f[3] + 3; c.stroke(); c.strokeStyle = f[2]; c.lineWidth = f[3]; c.stroke(); } c.restore(); });
    for (i = 0; i < [12, 30][m]; i++) { var q = rnd(i + 710), v = (rnd(i + 740) + t * [.05, .5][m] * (.8 + .4 * rnd(i + 770))) % 1, s = mix(150, -150, v), o = (q - .5) * 210, w = m ? 0 : 1; bead(c, X + s * .8 + o * .5 + 9 * Math.sin(v * 14 + i) + w * 8 * Math.sin(t * 2 + i * 2), Y + s * .55 - o * .8 + 9 * Math.cos(v * 12 + i) + w * 8 * Math.cos(t * 1.7 + i), 7, al); if (!m && i % 2) marker(c, X + (rnd(i + 800) - .5) * 180 + 12 * Math.sin(t * 1.3 + i), Y + (rnd(i + 830) - .5) * 180 + 12 * Math.cos(t * 1.1 + i * 2), 9, al); }
    c.restore(); c.globalAlpha = al; c.strokeStyle = '#a9a6ab'; c.lineWidth = 7; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke(); c.restore(); }
  function fluid(c, m, u, t) {
    c.drawImage(skin, 0, 0, W, H); var i, g, y, z = size(c), inn = ease(lin(u, .02, .11)), out = ease(lin(u, OUT, .28)), p = lin(u, GO, .97), e = ease(lin(u, GO, .52)), k = mix(1, .68, ease(lin(u, .2, .38)));
    for (i = 0; i < 46; i++) { c.fillStyle = 'rgba(112,184,222,.34)'; c.beginPath(); c.ellipse(40 + 1000 * rnd(i + 300), 420 + 330 * rnd(i + 340), 15 + 17 * rnd(i + 380), 4.5 + 3 * rnd(i + 420), (rnd(i + 460) - .5) * .5, 0, TAU); c.fill(); }
    if (u > OUT) {
      NX.forEach(function (X) { pore(c, k, X); c.fillStyle = 'rgba(246,238,232,.97)'; c.fill(); });
      if (p > 0) {
        flow(c, t, [30, 120][m], [.1, .7][m], k, 6.5, e);
        NX.forEach(function (X) { level(c, k, m === 0 ? .6 * Math.sqrt(p) : Math.min(1, p * 6), X); });
        if (m === 0) for (i = 0; i < 60; i++) { var a = start(i + 500), b = land(i + 500, a[0], k), v = i % 2 ? ease(lin(p, .5 * rnd(i + 95), .55 + .45 * rnd(i + 95))) : 0, yy = 440 + (tip(k) - 470) * rnd(i + 65); marker(c, mix(a[0], NX[near(a[0])], v) + (1 - .8 * v) * 9 * Math.sin(t * 2.1 + i * 1.7), mix(a[1], yy, v) + (1 - .6 * v) * 9 * Math.cos(t * 1.8 + i * 2.3), 6.5, e); }
      }
      NX.forEach(function (X) { pore(c, k, X); c.strokeStyle = 'rgba(150,84,76,.8)'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(); });
      if (m === 1 && p > 0) {
        var P = ease(lin(p, .14, 1)), T = tip(k);
        if (p > .16) for (i = 0; i < 25; i++) { var f = (rnd(i + 21) + t * .9) % 1, by = mix(T - 50, TOP - 6, f); bead(c, NX[i % 5] + (rnd(i + 44) - .5) * HALF * k * (T - by) / (T - TOP), by, 4); }
        if (P > 0) { c.save(); c.beginPath(); c.rect(0, 0, W, TOP); c.clip(); c.beginPath(); NX.forEach(function (X) { var r = 18 + 70 * P; c.moveTo(X + r, TOP); c.ellipse(X, TOP, r, 6 + 44 * P, 0, 0, TAU); }); c.strokeStyle = '#3f8dbb'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#62b2dc'; c.fill(); c.restore(); }
        c.save(); c.globalAlpha = e; c.translate(0, -120 * (1 - e)); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = 'rgba(112,128,136,.95)'; c.beginPath(); c.moveTo(112, TOP + 2); c.lineTo(112, 206); c.quadraticCurveTo(112, 172, 150, 172); c.lineTo(500, 172); c.lineTo(500, -10); c.moveTo(580, -10); c.lineTo(580, 172); c.lineTo(930, 172); c.quadraticCurveTo(968, 172, 968, 206); c.lineTo(968, TOP + 2); c.stroke(); c.restore();
        c.fillStyle = '#800020'; for (i = 0; i < 3; i++) { f = (t * .7 + i / 3) % 1; y = mix(160, 6, f); c.globalAlpha = e * Math.min(1, f * 4, (1 - f) * 4); c.beginPath(); c.moveTo(540, y - 16); c.lineTo(557, y + 8); c.lineTo(523, y + 8); c.fill(); }
        c.globalAlpha = 1; }
    }
    if (e > 0) lens(c, m, e, t);
    /* the solid needle array: in, then out */
    if (out < 1) { y = TOP - 400 * (1 - inn) - 600 * out; NX.forEach(function (X) { c.beginPath(); c.moveTo(X - HALF, y); c.lineTo(X, y + TIP - TOP); c.lineTo(X + HALF, y); c.closePath(); g = c.createLinearGradient(X - HALF, 0, X + HALF, 0); g.addColorStop(0, '#7d8a91'); g.addColorStop(.36, '#f1f5f6'); g.addColorStop(.62, '#aab5ba'); g.addColorStop(1, '#5f6b72'); c.fillStyle = g; c.fill(); c.strokeStyle = '#48545a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); }); c.fillStyle = '#c3ccd0'; c.beginPath(); c.rect(174, y - 40, 732, 42); c.fill(); c.stroke(); }
    chip(c, u < OUT ? 'Microneedles puncture the skin' : u < GO ? 'Needles out, the cavities shrink' : MODES[m], W / 2, H - z * 1.8 - 18, z);
  }

  /* ---------- running it ---------- */
  var A = strip.querySelector('[data-mn="vaccine"] .shot'), B = strip.querySelector('[data-mn="isf"] .shot'), btns = [].slice.call(strip.querySelectorAll('.modes button')), mode = 0, m0 = 0, picked = false, paused = false, on = false, clock = 0, prev = 0, seen = false;
  function layer(box) { var cv = document.createElement('canvas'); cv.className = 'live'; cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv); return cv; }
  function ctx(cv) { var w = cv.clientWidth, d = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * d), ph = Math.round(pw * H / W); if (cv.width !== pw) { cv.width = pw; cv.height = ph; } var c = cv.getContext('2d'); c.setTransform(pw / W, 0, 0, pw / W, 0, 0); c.boxW = w; return c; }
  var ca, cb; function press() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === mode); }); }
  function draw(tv, tm) { vaccine(ctx(ca), tv, clock); fluid(ctx(cb), mode, tm, clock); }
  function frame(n) { if (!on) return; var dt = Math.min(.05, (n - prev) / 1000); prev = n; if (!paused) { clock += dt; if (clock - m0 > LOOP) { m0 = clock; if (!picked) { mode = (mode + 1) % 2; press(); } } } draw(clock / 11 % 1, (clock - m0) / LOOP); requestAnimationFrame(frame); }
  function run() { var go = seen && !document.hidden && ready && !calm.matches; if (go && !on) { on = true; prev = performance.now(); requestAnimationFrame(frame); } if (!go) on = false; }
  function still() { if (ready && calm.matches) draw(.5, .8); }
  skin.onload = function () { ready = true; ca = layer(A); cb = layer(B); var p = document.createElement('button'); p.type = 'button'; p.className = 'live-btn'; p.textContent = 'Pause'; p.onclick = function () { paused = !paused; p.textContent = paused ? 'Play' : 'Pause'; }; if (!calm.matches) strip.appendChild(p); press(); btns.forEach(function (b, i) { b.onclick = function () { mode = i; picked = true; m0 = clock - OUT * LOOP; press(); if (paused || calm.matches) draw(clock / 11 % 1 || .5, .8); }; }); still(); run(); };
  skin.src = 'Projects/needles/skin.webp'; window.addEventListener('resize', still); document.addEventListener('visibilitychange', run);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run(); }, { rootMargin: '80px' }).observe(strip); else { seen = true; run(); }
  window.__needles = function (k, u, m, t) { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'); c.boxW = 440; if (k) fluid(c, m, u, t); else vaccine(c, u, t); return cv.toDataURL('image/webp', .88); };
})();
