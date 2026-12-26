/* Microneedles, one piece of skin used in both directions: on the left a patch dissolves and leaves its vaccine behind, on the right
   interstitial fluid is drawn out in two ways. The skin is at the same scale as in the electroporation scene (epo.js): both are 880 units
   tall and end up equally tall on the page. On narrow screens the view moves from the left half to the right half.
   Illustrative, not to scale. That suction collects more than diffusion follows Samant and Prausnitz, PNAS 2018 (doi.org/10.1073/pnas.1716772115).
   Without JavaScript, or with "reduce motion" switched on, the still pictures stay. */
(function () {
  'use strict';
  var strip = document.querySelector('.needles'); if (!strip || !window.requestAnimationFrame) return;
  var W = 3398, H = 880, CV = 700, CF = 2200, n = 5, GAP = 170, wide = true, TOP = 243, TAU = Math.PI * 2, calm = window.matchMedia('(prefers-reduced-motion: reduce)'), skin = new Image(), ready = false;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lin(x, a, b) { return clamp((x - a) / (b - a), 0, 1); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function rnd(n) { var v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }
  function chip(c, txt, x, y, z) { c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; var w = c.measureText(txt).width + z * 1.1, h = z * 1.8, r = 9, l = x - w / 2; c.fillStyle = 'rgba(255,252,244,.95)'; c.beginPath(); c.moveTo(l + r, y); c.arcTo(l + w, y, l + w, y + h, r); c.arcTo(l + w, y + h, l, y + h, r); c.arcTo(l, y + h, l, y, r); c.arcTo(l, y, l + w, y, r); c.closePath(); c.fill(); c.fillStyle = '#1d1713'; c.fillText(txt, x, y + h * .68); }
  function size(c) { return clamp(12.5 * c.unit, 38, 54); }
  function row(C) { for (var i = 0, a = []; i < n; i++) a.push(C + (i - (n - 1) / 2) * GAP); return a; }   // where the needles of an array centred on C stand
  function half() { return (n - 1) * GAP / 2 + 76; }   // half the width of the patch
  function bead(c, x, y, r, al) { c.globalAlpha = al === undefined ? 1 : al; c.fillStyle = '#7fc3e6'; c.strokeStyle = '#3f8dbb'; c.lineWidth = Math.max(1, r * .2); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function marker(c, x, y, r, al) { c.globalAlpha = al === undefined ? 1 : al; c.fillStyle = '#f0a22e'; c.strokeStyle = '#a8620f'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; }

  /* ---------- 1. vaccine patch ---------- */
  var CELLS = [[-470, 610, 1], [-275, 700, .9], [-90, 600, .95], [110, 700, 1], [290, 605, .9], [480, 690, .95]].map(function (q) { return [q[0] + CV, q[1], q[2]]; });
  function cell(c, x, y, s, glow, t) { c.save(); c.translate(x, y); c.rotate(.12 * Math.sin(t + x)); c.scale(s, s); if (glow > 0) { var g = c.createRadialGradient(0, 0, 20, 0, 0, 92); g.addColorStop(0, 'rgba(26,154,140,' + .55 * glow + ')'); g.addColorStop(1, 'rgba(26,154,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); } c.beginPath(); for (var i = 0; i < 18; i++) { var a = i * TAU / 18, r = i % 2 ? 27 : 54 + 7 * Math.sin(i * 2.3 + x + t * 1.4), q = (i + .5) * TAU / 18; if (i) c.quadraticCurveTo(Math.cos(a - TAU / 36) * 32, Math.sin(a - TAU / 36) * 32, Math.cos(a) * r, Math.sin(a) * r); else c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); g = c.createRadialGradient(-8, -10, 4, 0, 0, 52); g.addColorStop(0, '#efe8fc'); g.addColorStop(1, '#b9a5e6'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6a4fae'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#5b3f9e'; c.beginPath(); c.arc(2, 2, 13, 0, TAU); c.fill(); c.restore(); }
  function vaccine(c, u, t) {
    var CS = wide ? CELLS : CELLS.slice(1, 5), NX = row(CV), hw0 = half(), L0 = CV - hw0, R0 = CV + hw0, down = ease(lin(u, .05, .17)), lift = ease(lin(u, .6, .72)), y = mix(20, TOP - 6, down) - lift * 330, d = ease(lin(u, .22, .56)), i, j;
    CS.forEach(function (q, k) { cell(c, q[0], q[1], q[2], ease(lin(u, .6 + k * .015, .8 + k * .015)) * (1 - lin(u, .96, 1)), t); });
    NX.forEach(function (x) { var L = 238, w = 33, o = down * (1 - lin(u, .8, .97)); if (d > 0) { c.save(); c.globalAlpha = .55 * d * o; c.fillStyle = '#cfe9e4'; c.beginPath(); c.moveTo(x - w, TOP + 2); c.quadraticCurveTo(x - w * .4, TOP + L * .6, x, TOP + L); c.quadraticCurveTo(x + w * .4, TOP + L * .6, x + w, TOP + 2); c.closePath(); c.fill(); c.restore(); } });
    /* vaccine leaves the tips, spreads, and some of it reaches the cells */
    for (i = 0; i < 20 * n; i++) { var x0 = NX[i % n] + (rnd(i) - .5) * 26, y0 = TOP + 95 + rnd(i + 200) * 120, r = lin(u, .22 + rnd(i + 400) * .22, .8), s = Math.sqrt(r), a = rnd(i + 600) * TAU, D = 40 + 125 * rnd(i + 800), px = x0 + Math.cos(a) * D * s, py = y0 + Math.sin(a) * D * .75 * s + 45 * s; if (i % 3 === 0) { var q = CS[0], v; CS.forEach(function (m) { if (Math.hypot(m[0] - px, m[1] - py) < Math.hypot(q[0] - px, q[1] - py)) q = m; }); v = ease(lin(u, .5 + rnd(i + 900) * .12, .78 + rnd(i + 950) * .06)); px = mix(px, q[0] + (rnd(i + 30) - .5) * 26, v); py = mix(py, q[1] + (rnd(i + 60) - .5) * 26, v); } if (r <= 0) continue; c.globalAlpha = Math.min(1, r * 5) * (1 - lin(u, .93, 1)); c.fillStyle = '#17998b'; c.strokeStyle = '#0b5f57'; c.lineWidth = 1.6; c.beginPath(); c.arc(px + 2 * Math.sin(t * 2 + i), py + 2 * Math.cos(t * 1.7 + i), 5.6, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
    if (y > -330) { NX.forEach(function (x, ni) { if (d > .99) return; var L = 238, w = 33, g, j, solid = 1 - ease(lin(d, .35, 1));
        /* dissolving, not shrinking: the outline stays put while the needle softens, pits, and thins out into the skin */
        c.save(); c.beginPath(); c.moveTo(x - w, y + 6); c.lineTo(x, y + 6 + L); c.lineTo(x + w, y + 6); c.closePath(); c.globalAlpha = solid; g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#d8dfe0'); g.addColorStop(.42, '#ffffff'); g.addColorStop(1, '#b7c4c6'); c.fillStyle = g; c.fill();
        c.save(); c.clip(); g = c.createLinearGradient(0, y + 60, 0, y + 130); g.addColorStop(0, 'rgba(23,153,139,0)'); g.addColorStop(1, 'rgba(23,153,139,.72)'); c.fillStyle = g; c.globalAlpha = solid * (1 - .8 * d); c.fillRect(x - w, y, w * 2, 260);
        c.globalAlpha = Math.min(1, d * 3) * solid; c.fillStyle = '#e9cdbd'; for (j = 0; j < 34; j++) { var q = rnd(j + ni * 40 + 11), hw = w * (1 - q), r = 11 * ease(lin(d, .5 * rnd(j + ni * 40 + 71), .5 + .5 * rnd(j + ni * 40 + 71))); c.beginPath(); c.arc(x + (rnd(j + ni * 40 + 31) - .5) * 2 * hw, y + 6 + L * q, r, 0, TAU); c.fill(); } c.restore();
        c.globalAlpha = 1 - ease(lin(d, .05, .6)); c.strokeStyle = '#7e9094'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.restore();
        for (j = 0; j < 26; j++) { var v = lin(d, .6 * rnd(j + ni * 30 + 5), 1), qq = rnd(j + ni * 30 + 45), sd = j % 2 ? 1 : -1; if (v <= 0) continue; c.globalAlpha = .9 * Math.min(1, v * 6) * (1 - v); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + sd * (w * (1 - qq) + 34 * v), TOP + L * qq + 12 * v, 4, 0, TAU); c.fill(); } c.globalAlpha = 1; });
      c.save(); c.shadowColor = 'rgba(40,30,25,.35)'; c.shadowBlur = 16; c.shadowOffsetY = 7; var h = c.createLinearGradient(0, y - 40, 0, y + 8); h.addColorStop(0, '#ffffff'); h.addColorStop(1, '#cfd6d8'); c.fillStyle = h; c.beginPath(); c.rect(L0, y - 38, hw0 * 2, 46); c.fill(); c.restore(); c.strokeStyle = '#8c999c'; c.lineWidth = 2; c.strokeRect(L0, y - 38, hw0 * 2, 46); }
    chip(c, u < .2 ? 'Press the patch on' : u < .6 ? 'The needles dissolve' : 'Immune cells take up the vaccine', CV, H - size(c) * 1.8 - 18, size(c));
  }

  /* ---------- 2. interstitial fluid: an array punctures the skin and is removed, the cavities shrink, then fluid is collected from them ---------- */
  var MODES = ['Diffusion: slow seepage', 'Suction: pulls out more fluid'], TIP = 540, HALF = 42, LOOP = 10, OUT = .17, GO = .4;
  function tip(k) { return TIP - (1 - k) * 70; }
  function pore(c, k, X) { var T = tip(k); c.beginPath(); c.moveTo(X - HALF * k, TOP); c.quadraticCurveTo(X - HALF * .56 * k, TOP + (T - TOP) * .55, X, T); c.quadraticCurveTo(X + HALF * .56 * k, TOP + (T - TOP) * .55, X + HALF * k, TOP); c.closePath(); }
  function near(x) { return clamp(Math.round((x - CF) / GAP + (n - 1) / 2), 0, n - 1); }
  function start(i) { return [CF + (half() + 114) * (2 * rnd(i + 90) - 1), 400 + 340 * rnd(i + 130)]; }
  function land(i, x, k) { var X = CF + (near(x) - (n - 1) / 2) * GAP, T = tip(k), y = 370 + (T - 390) * rnd(i + 170); return [X + (x < X ? -1 : 1) * HALF * k * .8 * (T - y) / (T - TOP), y]; }
  function flow(c, t, N, speed, k, r, al) { for (var i = 0; i < N; i++) { var v = (rnd(i) + t * speed * (.7 + .6 * rnd(i + 50))) % 1, a = start(i), b = land(i, a[0], k); bead(c, mix(a[0], b[0], ease(v)), mix(a[1], b[1], v) + 7 * Math.sin(v * 9 + i), r, al * Math.min(1, v * 6, (1 - v) * 9)); } }
  function level(c, k, f, X) { if (f <= 0) return; var T = tip(k), y = mix(T, TOP, f); c.save(); pore(c, k, X); c.clip(); c.fillStyle = '#62b2dc'; c.beginPath(); c.moveTo(X - 50, y - 4); c.quadraticCurveTo(X, y + 7, X + 50, y - 4); c.lineTo(X + 50, T + 9); c.lineTo(X - 50, T + 9); c.closePath(); c.fill(); c.restore(); }
  /* zoom on the dermis: the fluid has to find its way between collagen fibres, and that sets the pace */
  function lens(c, m, al, t) { var X = 915, Y = 648, R = 116, i, j; c.save(); if (wide) { c.translate(3130, 575); c.scale(1.75, 1.75); c.translate(-X, -Y); } else c.translate(CF - 602, 0); c.globalAlpha = al; c.strokeStyle = '#6d6a70'; c.lineWidth = wide ? 1.6 : 2.4; c.beginPath(); if (wide) { c.arc(738, 672, 9, 0, TAU); c.moveTo(741, 663); c.lineTo(869, 541); c.moveTo(742, 680); c.lineTo(865, 753); } else { c.arc(748, 566, 15, 0, TAU); c.moveTo(757, 553); c.lineTo(865, 543); c.moveTo(752, 581); c.lineTo(824, 720); } c.stroke();
    c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fillStyle = '#eef7fb'; c.fill(); c.save(); c.clip(); c.lineCap = 'round';
    [[-20, .16, '#b9a0dc', 9], [30, -.3, '#9a86c9', 9], [-74, -.1, '#cdb8e8', 8], [82, .1, '#b9a0dc', 9], [4, 1.15, '#8f7fc4', 8]].forEach(function (f, n) { c.save(); c.translate(X, Y + f[0]); c.rotate(f[1]); for (j = 0; j < 2; j++) { c.beginPath(); for (i = -140; i <= 140; i += 6) c.lineTo(i, 7 * Math.sin(i / 15 + j * Math.PI + n)); c.strokeStyle = '#64549a'; c.lineWidth = f[3] + 3; c.stroke(); c.strokeStyle = f[2]; c.lineWidth = f[3]; c.stroke(); } c.restore(); });
    for (i = 0; i < [12, 30][m]; i++) { var q = rnd(i + 710), v = (rnd(i + 740) + t * [.05, .5][m] * (.8 + .4 * rnd(i + 770))) % 1, s = mix(150, -150, v), o = (q - .5) * 210, w = m ? 0 : 1; bead(c, X + s * .8 + o * .5 + 9 * Math.sin(v * 14 + i) + w * 8 * Math.sin(t * 2 + i * 2), Y + s * .55 - o * .8 + 9 * Math.cos(v * 12 + i) + w * 8 * Math.cos(t * 1.7 + i), 7, al); if (!m && i % 2) marker(c, X + (rnd(i + 800) - .5) * 180 + 12 * Math.sin(t * 1.3 + i), Y + (rnd(i + 830) - .5) * 180 + 12 * Math.cos(t * 1.1 + i * 2), 9, al); }
    c.restore(); c.globalAlpha = al; c.strokeStyle = '#a9a6ab'; c.lineWidth = wide ? 4.5 : 7; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke(); c.restore(); }
  function fluid(c, m, u, t) {
    var NX = row(CF), hw0 = half(), L0 = CF - hw0, R0 = CF + hw0, i, g, y, z = size(c), inn = ease(lin(u, .02, .11)), out = ease(lin(u, OUT, .28)), p = lin(u, GO, .97), e = ease(lin(u, GO, .52)), k = mix(1, .68, ease(lin(u, .2, .38)));
    for (i = 0; i < 46; i++) { c.fillStyle = 'rgba(112,184,222,.34)'; c.beginPath(); c.ellipse(1690 + 1680 * rnd(i + 300), 420 + 330 * rnd(i + 340), 15 + 17 * rnd(i + 380), 4.5 + 3 * rnd(i + 420), (rnd(i + 460) - .5) * .5, 0, TAU); c.fill(); }
    if (u > OUT) {
      NX.forEach(function (X) { pore(c, k, X); c.fillStyle = 'rgba(246,238,232,.97)'; c.fill(); });
      if (p > 0) {
        flow(c, t, [5, 17][m] * n, [.1, .7][m], k, 6.5, e);
        NX.forEach(function (X) { level(c, k, m === 0 ? .6 * Math.sqrt(p) : Math.min(1, p * 6), X); });
        if (m === 0) for (i = 0; i < 8 * n; i++) { var a = start(i + 500), b = land(i + 500, a[0], k), v = i % 2 ? ease(lin(p, .5 * rnd(i + 95), .55 + .45 * rnd(i + 95))) : 0, yy = 440 + (tip(k) - 470) * rnd(i + 65); marker(c, mix(a[0], NX[near(a[0])], v) + (1 - .8 * v) * 9 * Math.sin(t * 2.1 + i * 1.7), mix(a[1], yy, v) + (1 - .6 * v) * 9 * Math.cos(t * 1.8 + i * 2.3), 6.5, e); }
      }
      NX.forEach(function (X) { pore(c, k, X); c.strokeStyle = 'rgba(150,84,76,.8)'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(); });
      if (m === 1 && p > 0) {
        var P = ease(lin(p, .14, 1)), T = tip(k);
        if (p > .16) for (i = 0; i < 5 * n; i++) { var f = (rnd(i + 21) + t * .9) % 1, by = mix(T - 50, TOP - 6, f); bead(c, NX[i % n] + (rnd(i + 44) - .5) * HALF * k * (T - by) / (T - TOP), by, 4); }
        if (P > 0) { c.save(); c.beginPath(); c.rect(0, 0, W, TOP); c.clip(); c.beginPath(); NX.forEach(function (X) { var r = 18 + 70 * P; c.moveTo(X + r, TOP); c.ellipse(X, TOP, r, 6 + 44 * P, 0, 0, TAU); }); c.strokeStyle = '#3f8dbb'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#62b2dc'; c.fill(); c.restore(); }
        c.save(); c.globalAlpha = e; c.translate(0, -120 * (1 - e)); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = 'rgba(112,128,136,.95)'; c.beginPath(); var l = L0 - 62, h = R0 + 62; c.moveTo(l, TOP + 2); c.lineTo(l, 206); c.quadraticCurveTo(l, 172, l + 38, 172); c.lineTo(CF - 40, 172); c.lineTo(CF - 40, -10); c.moveTo(CF + 40, -10); c.lineTo(CF + 40, 172); c.lineTo(h - 38, 172); c.quadraticCurveTo(h, 172, h, 206); c.lineTo(h, TOP + 2); c.stroke(); c.restore();
        c.fillStyle = '#800020'; for (i = 0; i < 3; i++) { f = (t * .7 + i / 3) % 1; y = mix(160, 6, f); c.globalAlpha = e * Math.min(1, f * 4, (1 - f) * 4); c.beginPath(); c.moveTo(CF, y - 16); c.lineTo(CF + 17, y + 8); c.lineTo(CF - 17, y + 8); c.fill(); }
        c.globalAlpha = 1; }
    }
    if (e > 0) lens(c, m, e, t);
    /* the solid needle array: in, then out */
    if (out < 1) { y = TOP - 400 * (1 - inn) - 600 * out; NX.forEach(function (X) { c.beginPath(); c.moveTo(X - HALF, y); c.lineTo(X, y + TIP - TOP); c.lineTo(X + HALF, y); c.closePath(); g = c.createLinearGradient(X - HALF, 0, X + HALF, 0); g.addColorStop(0, '#7d8a91'); g.addColorStop(.36, '#f1f5f6'); g.addColorStop(.62, '#aab5ba'); g.addColorStop(1, '#5f6b72'); c.fillStyle = g; c.fill(); c.strokeStyle = '#48545a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); }); c.fillStyle = '#c3ccd0'; c.beginPath(); c.rect(L0, y - 40, hw0 * 2, 42); c.fill(); c.stroke(); }
    chip(c, u < OUT ? 'Microneedles puncture the skin' : u < GO ? 'Needles out, the cavities shrink' : MODES[m], CF, H - z * 1.8 - 18, z);
  }

  /* ---------- running it ---------- */
  var box = strip.querySelector('.shot'), btns = [].slice.call(strip.querySelectorAll('.modes button')), VAX = 11, mode = 0, clock = 0, m0 = 0, picked = false, paused = false, on = false, prev = 0, seen = false, cam = 0, cv;
  function press() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === mode); }); }
  function narrow() { return box.clientWidth / box.clientHeight < 2; }
  /* wide: both halves run together. narrow: vaccine first, then fluid, and the view follows. m0 is when the current round of fluid sampling starts */
  function step(dt) {
    var small = narrow(); clock += dt; if (!small && m0 > clock) m0 = clock;
    if (clock - m0 > LOOP) { if (small && (picked || mode === 1)) m0 = clock + VAX; else m0 = clock; if (!picked) { mode = (mode + 1) % 2; press(); } }
    if (small && !started) { m0 = clock + VAX; started = true; }
    cam += ((small && clock >= m0 - .3 ? 1 : 0) - cam) * (1 - Math.exp(-dt * 5));
  }
  var started = false;
  function render(tv, tm) {
    var bw = box.clientWidth, bh = box.clientHeight, w = Math.round(bw * Math.min(2, window.devicePixelRatio || 1)), h = Math.round(w * bh / bw), k = h / H; if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var c = cv.getContext('2d'), view = w / k, small = narrow(); wide = !small; GAP = small ? 145 : 170; c.unit = H / bh; c.setTransform(k, 0, 0, k, 0, 0); if (small) c.translate(view / 2 - mix(CV, CF, cam), 0); else c.scale(view / W, 1);
    c.drawImage(skin, 0, 0, W, H); if (!small || cam < .99) vaccine(c, tv, clock); if (!small || cam > .01) fluid(c, mode, tm, clock);
  }
  function draw() { var small = narrow(); render(small ? clamp(1 - (m0 - clock) / VAX, 0, 1) % 1 : clock / VAX % 1, clamp((clock - m0) / LOOP, 0, 1)); }
  function frame(now) { if (!on) return; var dt = Math.min(.05, (now - prev) / 1000); prev = now; if (!paused) { step(dt); draw(); } requestAnimationFrame(frame); }
  function run() { var go = seen && !document.hidden && ready && !calm.matches; if (go && !on) { on = true; prev = performance.now(); requestAnimationFrame(frame); } if (!go) on = false; }
  function still() { if (ready && calm.matches) render(.5, .8); else if (ready && paused) draw(); }
  skin.onload = function () {
    ready = true; cv = document.createElement('canvas'); cv.className = 'live'; cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    var p = document.createElement('button'); p.type = 'button'; p.className = 'live-btn'; p.textContent = 'Pause'; p.setAttribute('aria-label', 'Pause the microneedle animation'); p.onclick = function () { paused = !paused; p.textContent = paused ? 'Play' : 'Pause'; p.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' the microneedle animation'); }; if (!calm.matches) strip.appendChild(p);
    press(); btns.forEach(function (b, i) { b.onclick = function () { mode = i; picked = true; started = true; m0 = clock - OUT * LOOP; press(); if (narrow() && (paused || calm.matches)) cam = 1; if (paused || calm.matches) render(calm.matches ? .5 : clock / VAX % 1, .8); }; }); still(); run();
  };
  skin.src = 'Projects/needles/skin_wide.webp'; window.addEventListener('resize', still); document.addEventListener('visibilitychange', run);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run(); }, { rootMargin: '80px' }).observe(strip); else { seen = true; run(); }
  window.__needles = { at: function (tv, tm, m, t, side) { on = false; paused = true; clock = t; mode = m; press(); cam = side || 0; render(tv, tm); return cv; } };
})();
