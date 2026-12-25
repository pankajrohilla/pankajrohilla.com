/* High-speed jets, slowed down: injector into gelatin; injector and laser microjet on one skin patch; spark microjet.
   Each jet is drawn around x = 240; the panel shifts it to where it belongs.
   Frame times follow the experiments shown on this site; what happens inside the tissue is illustrative.
   Without JavaScript, or with "reduce motion" switched on, the still pictures stay. */
(function () {
  'use strict';
  var strip = document.querySelector('.jets'); if (!strip || !window.requestAnimationFrame) return;
  var W = 480, H = 880, ONE = 700, DUO = 1376, SKIN_Y = 585, TAU = Math.PI * 2, base = 'Projects/jets/';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var files = ['injector', 'skin_patch2', 'dye_skin', 'dye_laser', 'dye_gel'], A = {}, left = files.length;
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function gs() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd()); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function lerp(K, x) { if (x <= K[0][0]) return K[0][1]; for (var k = 1; k < K.length; k++) if (x <= K[k][0]) return K[k - 1][1] + (K[k][1] - K[k - 1][1]) * (x - K[k - 1][0]) / (K[k][0] - K[k - 1][0]); return K[K.length - 1][1]; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- shared pieces ---------- */
  function backdrop(c) { var g = c.createRadialGradient(W / 2, 330, 40, W / 2, 380, Math.max(640, W * .62)); g.addColorStop(0, '#fbfcfc'); g.addColorStop(.6, '#e6ebed'); g.addColorStop(1, '#c4cdd2'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // injector photo; everything is in the photo's own pixels (tip at 126, 449)
  function injector(c, tipY, s, drop) {
    c.save(); c.translate(240 - 126 * s, tipY - 449 * s); c.scale(s, s);
    var tip = 66 + drop, g;
    g = c.createLinearGradient(44, 0, 210, 0); g.addColorStop(0, '#b4dbf5'); g.addColorStop(.3, '#dff1fd'); g.addColorStop(.55, '#d3ebfb'); g.addColorStop(1, '#a9d4f1');
    c.fillStyle = g; c.fillRect(44, -200, 166, 440); c.beginPath(); c.moveTo(97, 292); c.lineTo(159, 292); c.lineTo(146, 390); c.lineTo(130, 440); c.lineTo(123, 440); c.lineTo(111, 390); c.closePath(); c.fill();
    c.globalCompositeOperation = 'multiply'; c.drawImage(A.injector, 0, 0, 254, 470); c.globalCompositeOperation = 'source-over';
    c.save(); c.beginPath(); c.rect(45, -200, 165, 436); c.clip();   // rubber plunger
    c.fillStyle = 'rgba(200,232,252,.5)'; c.fillRect(58, -200, 140, 428);
    g = c.createLinearGradient(45, 0, 210, 0); g.addColorStop(0, '#08090a'); g.addColorStop(.16, '#2b2d30'); g.addColorStop(.3, '#4a4d51'); g.addColorStop(.42, '#26282b'); g.addColorStop(.85, '#17181a'); g.addColorStop(1, '#050506');
    c.beginPath(); c.moveTo(45, -200); c.lineTo(45, tip - 27); c.quadraticCurveTo(90, tip - 14, 127, tip); c.quadraticCurveTo(166, tip - 14, 210, tip - 27); c.lineTo(210, -200); c.closePath(); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 3; [-46, -58, -100, -112].forEach(function (y) { c.beginPath(); c.moveTo(45, tip + y); c.lineTo(210, tip + y); c.stroke(); });
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.6; [-43, -55, -97, -109].forEach(function (y) { c.beginPath(); c.moveTo(50, tip + y); c.lineTo(200, tip + y); c.stroke(); });
    c.restore(); c.restore();
  }
  function thread(c, y0, y1, w, t, wob) {   // a continuous jet: dark rims, bright blue core
    if (y1 <= y0) return; var P = [], y; for (y = y0; y < y1; y += 6) P.push([240 + wob * (y - y0) / 260 * Math.sin(y * .09 - t * 26), y]); P.push([240, y1]);
    [[w + 2, '#5f9fce'], [w, '#c3e3f8'], [w * .4, '#ffffff']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.lineCap = 'round'; c.beginPath(); P.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); });
  }
  function bead(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#c9e6f9'; c.fill(); if (r < 1.1) return; c.strokeStyle = '#5b9bca'; c.lineWidth = Math.max(.6, r * .3); c.stroke();
    c.beginPath(); c.arc(x - r * .28, y - r * .32, r * .3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  }
  function clock(c, txt) {   // centred under its jet; keeps a readable size however small the panel is
    var z = clamp(12.5 * W / (c.boxW || 215), 40, 52), h = z * 1.75, w, y = H - 18 - h, r = 8, x; c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; w = c.measureText(txt).width + z; x = 240 - w / 2;
    c.fillStyle = 'rgba(255,252,244,.94)'; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); c.fillStyle = '#1d1713'; c.fillText(txt, 240, y + h * .69);
  }
  function ms(v) { return (v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : Math.round(v)) + ' ms'; }

  // dye spreading through tissue: each pixel knows when the front reaches it
  function Dye(name, dark, lite, gain) {
    var im = A[name], w = im.width, h = im.height, k = canvas(w, h), q = k.getContext('2d', { willReadFrequently: true }), src, out, last = -1, sh = new Float32Array(w * h);
    q.drawImage(im, 0, 0); src = q.getImageData(0, 0, w, h).data; out = q.createImageData(w, h);
    for (var i = 0; i < w * h; i++) { var g = clamp((src[i * 4 + 1] / 255 - .3) * 2.4, 0, 1); sh[i] = 1 - g * .75; for (var j = 0; j < 3; j++) out.data[i * 4 + j] = dark[j] + (lite[j] - dark[j]) * g; }
    return function (f) { f = Math.round(f * 120) / 120; if (f !== last) { last = f; var F = f * 275; for (var i = 0; i < w * h; i++) { var a = src[i * 4], v = a > 252 ? 0 : (F - a) * gain * (.55 + sh[i]); out.data[i * 4 + 3] = v < 0 ? 0 : v > 226 ? 226 : v; } q.putImageData(out, 0, 0); } return k; };
  }
  var skinBuf = canvas(DUO, 300), sq = skinBuf.getContext('2d');
  function skin(c, y0, L) {   // one skin block for every jet in L; injected volume lifts the surface into a bleb
    var x, x0 = 0, l; sq.clearRect(0, 0, DUO, 300); sq.drawImage(A.skin_patch2, 0, 0, DUO, 300); sq.globalAlpha = .93; L.forEach(function (d) { if (d.dye) sq.drawImage(d.dye, d.x - 240, 0); }); sq.globalAlpha = 1;
    function lift(x) { return L.reduce(function (a, d) { var u = (x - d.x) / d.sig; return a + d.bulge * Math.exp(-u * u) - d.dent * Math.exp(-Math.pow((x - d.x) / 9, 2)); }, 0); }
    function flat(x1) { if (x1 > x0) c.drawImage(skinBuf, x0, 0, x1 - x0, 300, x0, y0, x1 - x0 + .4, 300); }
    for (x = 0; x < DUO; x += 3) { l = lift(x + 1.5); if (Math.abs(l) < .05) continue; flat(x); var w = Math.min(3, DUO - x); c.drawImage(skinBuf, x, 0, w, 170, x, y0 - l, w + .4, 170 + l + .5); c.drawImage(skinBuf, x, 170, w, 130, x, y0 + 170, w + .4, 130); x0 = x + 3; }
    flat(DUO);
    L.forEach(function (d) { if (d.bulge < 1) return; c.save(); c.globalAlpha = Math.min(.5, d.bulge / 50); c.strokeStyle = '#fff6ea'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (var x = -65; x < -8; x += 4) { var y = y0 + 21 - d.bulge * Math.exp(-x * x / d.sig / d.sig); if (x > -65) c.lineTo(d.x + x, y); else c.moveTo(d.x + x, y); } c.stroke(); c.restore(); });
  }
  // sheets of liquid thrown up from an impact: curved threads that thin out, tear and turn into drops
  function Spray(n, dirs, v0, spread) {
    var L = [], i, j; for (i = 0; i < n; i++) {
      var d = dirs[i % dirs.length], a = (d + gs() * spread) * Math.PI / 180, v = v0 * (.45 + .6 * rnd()), bend = gs() * .16, wig = gs() * .05, ph = rnd() * 6, Q = [];
      for (j = 0; j < 9; j++) { var h = j / 8, b = a + bend * h + wig * Math.sin(h * 7 + ph), w = v * (1 - .55 * h); Q.push([Math.cos(b) * w, -Math.sin(b) * w]); }
      L.push({ q: Q, b: rnd(), w: 1.6 + 2.2 * rnd(), head: 1.6 + 2 * rnd() });
    }
    var M = []; for (i = 0; i < n * 7; i++) { var e = (dirs[i % dirs.length] + gs() * spread * 1.25) * Math.PI / 180, z = v0 * (.3 + .95 * rnd()); M.push([Math.cos(e) * z, -Math.sin(e) * z, .5 + 1.9 * rnd() * rnd() * rnd(), rnd()]); }
    return function (c, x, y, s, life, g, dur) {
      if (s <= 0 || s > life + dur) return; c.lineCap = 'round';
      L.forEach(function (d) { var u = (s - d.b * dur) / life; if (u <= 0 || u >= 1) return; var k = 1 - Math.exp(-2.4 * u), P = d.q.map(function (q) { return [x + q[0] * k, y + q[1] * k + g * u * u]; });
        c.globalAlpha = Math.min(1, (1 - u) * 2); for (var j = 0; j < 8; j++) { var tear = u > .3 && (j * 5 + (d.b * 40 | 0)) % 7 < (u - .3) * 9; if (tear || P[j + 1][1] > y + 5) continue; var lw = d.w * (1 - .75 * u) * (1 - j * .055); c.strokeStyle = '#639fcc'; c.lineWidth = lw + 1; c.beginPath(); c.moveTo(P[j][0], P[j][1]); c.lineTo(P[j + 1][0], P[j + 1][1]); c.stroke(); c.strokeStyle = '#d6edfb'; c.lineWidth = lw * .7; c.stroke(); }
        bead(c, P[0][0], P[0][1], d.head); if (u > .35) bead(c, P[4][0], P[4][1], d.head * .7); });
      M.forEach(function (d) { var u = (s - d[3] * dur) / life; if (u <= 0 || u >= 1) return; var k = 1 - Math.exp(-2.4 * u), yy = y + d[1] * k + g * u * u; if (yy > y + 4) return; c.globalAlpha = Math.min(.9, (1 - u) * 1.8); bead(c, x + d[0] * k, yy, d[2]); }); c.globalAlpha = 1;
    };
  }

  /* ---------- 1. injector on skin: 0, 1.2, 18.6, 46.5 ms ---------- */
  var DROP = [[0, 0], [1.2, 13], [18.6, 90], [46.5, 150]];
  function pSkin(c, t, S, tissue) {
    var M = lerp([[1, 0], [1.9, 1.2], [4.3, 18.6], [6.8, 46.5]], t), s = t - 1, on = s > 0 && t < 6.85, y0 = SKIN_Y, reset = ease((t - 8.7) / .7);
    var f = on || t > 6.8 ? lerp([[0, 0], [1.2, .10], [18.6, .55], [46.5, 1]], M) : 0, b = 30 * Math.pow(f, .8) * (1 - reset), sur = y0 + 18 - b;
    if (reset > 0) f *= 1 - reset;
    if (tissue) return { dye: s > 0 ? S.dye(f) : null, bulge: b, sig: 105, dent: on ? 3 + 2 * Math.sin(t * 40) : 0 };
    if (on) { thread(c, 356, sur + 5, 2.6, t, 1); }
    S.burst(c, 240, sur + 2, s, 1.15, 90, .8);
    if (on && M > 26) {   // late back-flow: a thin side stream that breaks into beads
      var u = ease((M - 26) / 9); c.strokeStyle = '#7fb8e0'; c.lineCap = 'round'; for (var i = 0; i < 5; i++) { c.lineWidth = 2.8 - i * .36; c.beginPath(); c.moveTo(240 + i * 7.4 * u, sur + 2 - i * 8.6 * u); c.lineTo(240 + (i + 1) * 7.4 * u, sur + 2 - (i + 1) * 8.6 * u + Math.sin(t * 20 + i) * .7); c.stroke(); }
      for (i = 0; i < 3; i++) { var k = ((t * 1.1 + i / 3) % 1); if (u < .9) break; c.globalAlpha = 1 - k * k; bead(c, 278 + 44 * k, sur - 42 - 52 * k + 46 * k * k, 2.6 + (i % 3) * .8); c.globalAlpha = 1; }
    }
    injector(c, 360, .9, lerp(DROP, M) * (1 - reset)); clock(c, ms(M * (reset > .5 ? 0 : 1)));
  }

  /* ---------- 2. injector against gelatin: 1, 6, 20, 55 ms ---------- */
  function gelBlock(c) { var X = 240 - W / 2;
    var g = c.createLinearGradient(0, 270, 0, 880); g.addColorStop(0, 'rgba(238,222,178,.95)'); g.addColorStop(.25, 'rgba(246,234,200,.95)'); g.addColorStop(1, 'rgba(226,203,150,.97)'); c.fillStyle = g; c.fillRect(X, 270, W, 610);
    g = c.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, 'rgba(150,118,60,.30)'); g.addColorStop(.13, 'rgba(255,255,255,.10)'); g.addColorStop(.3, 'rgba(255,255,255,.30)'); g.addColorStop(.62, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(140,108,52,.34)'); c.fillStyle = g; c.fillRect(X, 270, W, 610);
    g = c.createLinearGradient(0, 262, 0, 300); g.addColorStop(0, 'rgba(94,70,30,0)'); g.addColorStop(.25, 'rgba(94,70,30,.72)'); g.addColorStop(.42, 'rgba(255,250,228,.85)'); g.addColorStop(1, 'rgba(255,250,228,0)'); c.fillStyle = g; c.fillRect(X, 262, W, 38);
  }
  function pGel(c, t, S) {
    var M = lerp([[1, 0], [1.7, 1], [2.9, 6], [4.5, 20], [6.8, 55]], t), on = t > 1 && t < 6.85, reset = ease((t - 8.7) / .7), f = t > 1 ? lerp([[0, 0], [1, .12], [6, .40], [20, .68], [55, 1]], M) * (1 - reset) : 0;
    gelBlock(c); S.bub.forEach(function (b) { c.globalAlpha = .5; c.strokeStyle = '#fffbe8'; c.lineWidth = 1.2; c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.stroke(); c.globalAlpha = 1; });
    if (f > 0) { var k = S.dye(f); c.drawImage(k, 0, 270, 480, 600); }
    if (on) { c.globalAlpha = .55 + .35 * Math.sin(t * 34); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(240, 274); c.lineTo(240, 274 + 330 * Math.min(1, f * 2.2)); c.stroke(); c.globalAlpha = 1; }
    injector(c, 274, .9, lerp([[0, 0], [1.2, 13], [18.6, 90], [55, 150]], M) * (1 - reset)); clock(c, ms(M * (reset > .5 ? 0 : 1)));
  }

  /* ---------- 3. laser microjet: 0, 0.06, 0.16, 0.3, 0.4, 6 ms ---------- */
  function tube(c, x0, x1, i0, i1, y0, y1, stops) {   // glass wall shading taken from the 0 ms frame
    var g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1 - 7); c.quadraticCurveTo(x0, y1, x0 + 7, y1); c.lineTo(i0, y1); c.lineTo(i0, y0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(i1, y0); c.lineTo(i1, y1); c.lineTo(x1 - 7, y1); c.quadraticCurveTo(x1, y1, x1, y1 - 7); c.lineTo(x1, y0); c.closePath(); c.fill();
    g = c.createLinearGradient(0, y1 - 14, 0, y1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(20,28,40,.6)'); c.fillStyle = g; c.fillRect(x0 + 3, y1 - 14, i0 - x0 - 3, 14); c.fillRect(i1, y1 - 14, x1 - i1 - 3, 14);
  }
  function liquid(c, i0, i1, y0, y1) { var g = c.createLinearGradient(i0, 0, i1, 0); g.addColorStop(0, '#9ccbeb'); g.addColorStop(.25, '#cbe7f9'); g.addColorStop(.55, '#dbf0fd'); g.addColorStop(1, '#a3cfee'); c.fillStyle = g; c.fillRect(i0, y0, i1 - i0, y1 - y0); }
  function bubble(c, x, y, rx, ry, a) { if (rx < 1) return; c.save(); c.globalAlpha = a; var r = Math.min(rx, ry), g = c.createLinearGradient(x - rx, 0, x + rx, 0); g.addColorStop(0, '#2d4468'); g.addColorStop(.2, '#dfeaf5'); g.addColorStop(.45, '#ffffff'); g.addColorStop(.8, '#c5d8ea'); g.addColorStop(1, '#23395c'); c.beginPath(); if (ry > rx) { c.arc(x, y - ry + r, r, Math.PI, 0); c.arc(x, y + ry - r, r, 0, Math.PI); } else c.ellipse(x, y, rx, ry, 0, 0, TAU); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#142845'; c.lineWidth = 1.6; c.stroke(); c.restore(); }
  function column(c, y0, y1, w0, w1, t) {   // tapering jet
    if (y1 <= y0 + 1) return; var L = [], R = [], n = 26, g = c.createLinearGradient(240 - w0, 0, 240 + w0, 0); g.addColorStop(0, '#5d9ecd'); g.addColorStop(.3, '#cfe9fa'); g.addColorStop(.5, '#f4fbff'); g.addColorStop(.7, '#c0e1f6'); g.addColorStop(1, '#5a99c8');
    for (var k = 0; k <= n; k++) { var u = k / n, w = (w1 + (w0 - w1) * Math.pow(1 - u, 2.6)) * (1 + .07 * Math.sin(u * 22 - t * 24)); L.push([240 - w, y0 + (y1 - y0) * u]); R.unshift([240 + w, y0 + (y1 - y0) * u]); }
    c.beginPath(); L.concat(R).forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#5b9bca'; c.lineWidth = 1.1; c.stroke(); if (w1 < 2) { c.beginPath(); c.arc(240, y1, w1 + .8, 0, TAU); c.fillStyle = '#7db6de'; c.fill(); }
  }
  function flash(c, x, y, a, col) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; var g = c.createRadialGradient(x, y, 0, x, y, 90); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 95, y - 95, 190, 190); c.restore(); }
  var GL = [[0, '#26282a'], [.12, '#1e2022'], [.2, '#777d82'], [.27, '#eef2f4'], [.34, '#c9d2d8'], [.38, '#4c555e'], [.62, '#4c555e'], [.66, '#dfe7ea'], [.74, '#f4f7f8'], [.82, '#8b9298'], [.9, '#2b2e31'], [1, '#1f2123']];
  function pLaser(c, t, S, tissue) {
    var M = lerp([[1, 0], [1.9, .06], [2.8, .16], [3.8, .3], [4.6, .4], [6.8, 6]], t), y0 = SKIN_Y, sur = y0 + 15, end = 470, by = 215, reset = ease((t - 8.7) / .7), s = t - 1;
    var f = t > 1.95 ? lerp([[.06, 0], [.16, .25], [.4, .85], [6, 1]], M) * (1 - reset) : 0;
    if (tissue) return { dye: f > 0 ? S.dye(f) : null, bulge: 0, sig: 50, dent: t > 1.9 && t < 4.8 ? 6 * ease((t - 1.9) / .5) * (1 - ease((t - 4.2) / .6)) : 0 };
    // meniscus, column and bubble inside the tube
    var out = lerp([[0, 0], [.02, .12], [.06, .72], [.075, 1]], M), men = end - 26 * (1 - ease(s / .5));
    liquid(c, 212, 268, 0, end); c.fillStyle = '#e9eef0'; if (s < .5 || reset > .5) { c.beginPath(); c.moveTo(212, end + 1); c.quadraticCurveTo(240, men - 26, 268, end + 1); c.closePath(); c.fill(); }
    var gr = lerp([[0, 0], [.02, .35], [.06, .55], [.16, 1], [.3, 1.18], [.4, 1.2], [6, 1.24]], M) * (1 - reset); if (s > 0) bubble(c, 238, by + 80 * gr, Math.min(21, 60 * gr), 14 + 104 * gr, 1);
    tube(c, 156, 324, 212, 268, 0, end, GL);
    // jet
    if (s > .1 && t < 5) { var thick = lerp([[0, 2], [.06, 2.2], [.09, 5], [.16, 15], [.3, 10], [.4, 6], [1.4, 0]], M); if (thick > .4) column(c, end - 1, end + (sur - end + 3) * out, Math.max(thick, 13 * (1 - ease(s / 2))), thick * .75, t); }
    if (M > .1 && M < 1.2) { var d = ease((M - .1) / .06) * (1 - ease((M - .5) / .7)); c.globalAlpha = d; c.fillStyle = '#a5d2f0'; c.beginPath(); c.ellipse(240, sur + 1, 28 * d, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    S.crown(c, 240, sur, t - 2.65, 1.9, 60, .8);
    if (M > 1 && !reset) for (var i = 0; i < 6; i++) { var u = ((t * .9 + i / 6) % 1); if (t < 6.9) bead(c, 243 + Math.sin(i * 7) * 3, end + (sur - end) * u * u, 1.6 + (i % 2)); }
    if (f > .5) { c.globalAlpha = (f - .5) * 1.6; c.fillStyle = '#a5d2f0'; c.beginPath(); c.ellipse(240, sur + 1, 30, 3.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    // green pulse
    var lp = s > -.35 && s < .16 ? ease((s + .35) / .3) * (1 - ease((s - .02) / .14)) : 0;
    if (lp > 0) { c.save(); c.globalAlpha = lp; c.translate(476, 0); c.scale(-1, 1); var far = -(DUO / 4 - 236), g = c.createLinearGradient(far, 0, 236, 0); g.addColorStop(0, 'rgba(30,205,90,.55)'); g.addColorStop(1, 'rgba(120,255,150,.98)'); c.shadowColor = '#2bdc6a'; c.shadowBlur = 22; c.fillStyle = g; c.beginPath(); c.moveTo(far, by - 22); c.lineTo(236, by - 2); c.lineTo(236, by + 2); c.lineTo(far, by + 22); c.fill(); c.restore(); flash(c, 238, by, lp, '#7dffa2'); }
    clock(c, ms(M * (reset > .5 ? 0 : 1)));
  }

  /* ---------- 4. spark microjet: 0, 2, 3, 5, 10, 20, 30, 50, 150 ms ---------- */
  var GS = [[0, '#17191b'], [.07, '#24272a'], [.13, '#6b737a'], [.17, '#9aa5ac'], [.5, '#a9b6bd'], [.84, '#98a3aa'], [.9, '#5f676d'], [.95, '#1c1f21'], [1, '#141618']];
  function bolt(c, x0, x1, y, t) { [[7, 'rgba(255,190,90,.55)'], [3.4, '#ffe9b0'], [1.5, '#ffffff']].forEach(function (q, j) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y); for (var k = 1; k < 8; k++) c.lineTo(x0 + (x1 - x0) * k / 8, y + 9 * Math.sin(k * 12.9 + Math.floor(t * 28) * 4.7)); c.lineTo(x1, y); c.stroke(); }); }
  function pSpark(c, t, S) {
    var M = lerp([[1, 0], [1.7, 2], [2.1, 3], [2.6, 5], [3.4, 10], [4.3, 20], [5, 30], [6, 50], [7.6, 150]], t), s = t - 1, end = 300, by = 178, reset = ease((t - 8.7) / .7), i0 = 180, i1 = 300;
    var len = lerp([[2, 0], [3, 26], [5, 84], [10, 205], [20, 345], [30, 480], [50, 640]], M), gone = ease((M - 55) / 45), dip = lerp([[0, 62], [2, 50], [3, 34], [10, 26], [50, 34], [150, 52]], M) * (1 - reset) + 62 * reset;
    liquid(c, i0, i1, 0, end); 
    // hollow meniscus the jet grows from
    c.fillStyle = '#e8edef'; c.beginPath(); c.moveTo(i0, end + 1); c.bezierCurveTo(i0 + 4, end - dip * 1.25, i1 - 4, end - dip * 1.25, i1, end + 1); c.closePath(); c.fill(); c.strokeStyle = '#5b9bca'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(i0, end); c.bezierCurveTo(i0 + 4, end - dip * 1.25, i1 - 4, end - dip * 1.25, i1, end); c.stroke();
    if (M > 2 && gone < 1 && !reset) { var top = end - dip * .94; c.save(); c.globalAlpha = 1 - gone; column(c, top - 3 + 250 * gone, end + len, lerp([[2, 18], [5, 13], [20, 9], [50, 5]], M), lerp([[2, 2.4], [20, 1.7], [50, 1.3]], M), t); c.restore(); }
    if (M > 40 && !reset) S.dr.forEach(function (d) { var y = end - 20 + d[0] * 560 + (M - 40) * d[1]; if (y > H + 10) return; c.globalAlpha = ease((M - 42 - d[3] * 25) / 14); bead(c, 240 + d[2], y, d[4]); c.globalAlpha = 1; });
    var gr = lerp([[0, 0], [.6, .8], [2, 1], [3, .82], [5, .55], [10, .42], [50, .34], [150, .3]], M) * (1 - reset); if (s > 0) bubble(c, 240, by, 42 * gr, 36 * gr, .96);
    tube(c, 160, 320, i0, i1, 0, end, GS);
    c.save(); c.globalAlpha = .16; c.fillStyle = '#fff'; c.fillRect(192, 0, 12, end); c.restore();
    // electrodes
    [[60, 226], [254, 420]].forEach(function (e) { var g = c.createLinearGradient(0, by - 9, 0, by + 9); g.addColorStop(0, '#0c0d0e'); g.addColorStop(.35, '#70777d'); g.addColorStop(.6, '#2b2e31'); g.addColorStop(1, '#060707'); c.fillStyle = g; c.fillRect(e[0], by - 9, e[1] - e[0], 18); });
    [[48, '\u2212', '#22262a'], [432, '+', '#800020']].forEach(function (e) { c.beginPath(); c.arc(e[0], by, 23, 0, TAU); c.fillStyle = e[2]; c.fill(); c.fillStyle = '#fff'; c.font = '700 32px Georgia, serif'; c.textAlign = 'center'; c.fillText(e[1], e[0], by + 11); });
    var a = s > 0 && s < .3 ? 1 - ease((s - .12) / .18) : 0; if (a > 0) { flash(c, 240, by, a, '#ffb347'); c.globalAlpha = a; bolt(c, 226, 254, by, t); c.globalAlpha = 1; }
    clock(c, ms(M * (reset > .5 ? 0 : 1)));
  }

  // both skin jets share one patch, half a panel apart
  function pDuo(c, t, S) {
    var L = [[pSkin, S.a, DUO / 4], [pLaser, S.b, DUO * 3 / 4]];
    skin(c, SKIN_Y, L.map(function (q) { var d = q[0](c, t, q[1], true); d.x = q[2]; return d; }));
    L.forEach(function (q) { c.save(); c.translate(q[2] - 240, 0); q[0](c, t, q[1]); c.restore(); });
  }

  /* ---------- running ---------- */
  var PER = 9.6, panels = [], clockT = 0, last = 0, on = false, seen = true, btn;
  function draw(t) {
    panels.forEach(function (p) {
      W = p.w; var w = Math.min(1500, Math.round(p.box.clientWidth * Math.min(window.devicePixelRatio || 1, 2))), h = Math.round(w * H / W); if (!w) return; if (p.can.width !== w || p.can.height !== h) { p.can.width = w; p.can.height = h; }
      var c = p.can.getContext('2d'); c.setTransform(w / W, 0, 0, w / W, 0, 0); c.globalAlpha = 1; c.boxW = p.box.clientWidth; backdrop(c); if (W === ONE) c.translate(W / 2 - 240, 0); p.f(c, ((t + p.off) % PER + PER) % PER, p.S);
    });
  }
  function frame(now) { if (!on || !seen) { last = 0; return; } window.requestAnimationFrame(frame); if (last && now - last < 24) return; clockT += last ? Math.min(.06, (now - last) / 1000) : 0; last = now; draw(clockT); }
  function play(v) { on = v; btn.textContent = v ? 'Pause' : 'Play'; btn.setAttribute('aria-label', v ? 'Pause the jet animations' : 'Play the jet animations'); if (v) { panels.forEach(function (p) { p.can.style.display = 'block'; }); last = 0; window.requestAnimationFrame(frame); } }
  function start() {
    var blueD = [128, 186, 226], blueL = [214, 237, 252], deepD = [38, 112, 178], deepL = [140, 199, 236], i, bub = [], dr = [];
    for (i = 0; i < 24; i++) bub.push([-90 + rnd() * 660, 330 + rnd() * 520, 1.4 + rnd() * 3]);
    for (i = 0; i < 34; i++) dr.push([rnd(), 2 + 3.6 * rnd(), gs() * 2.2, rnd(), i % 9 === 0 ? 6.5 : 1.2 + 2.4 * rnd()]);
    var defs = {
      gel: [pGel, { dye: Dye('dye_gel', blueD, blueL, 2.1), bub: bub }, ONE],
      duo: [pDuo, { a: { dye: Dye('dye_skin', deepD, deepL, 2.7), burst: Spray(6, [62, 70, 77, 55], 190, 6) }, b: { dye: Dye('dye_laser', deepD, deepL, 4.5), crown: Spray(9, [24, 156, 40, 140, 57, 123, 16, 164], 88, 8) } }, DUO],
      spark: [pSpark, { dr: dr }, ONE]
    };
    [].forEach.call(strip.querySelectorAll('[data-jet]'), function (a) { var d = defs[a.getAttribute('data-jet')], can = document.createElement('canvas'), box = a.querySelector('.shot'); can.className = 'live'; can.setAttribute('aria-hidden', 'true'); can.style.display = 'none'; box.appendChild(can); panels.push({ box: box, can: can, f: d[0], S: d[1], w: d[2], off: 0 }); });
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'live-btn'; strip.appendChild(btn); btn.addEventListener('click', function () { play(!on); });
    window.addEventListener('resize', function () { if (panels[0].can.style.display === 'block') draw(clockT); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !seen && on) { seen = v; last = 0; window.requestAnimationFrame(frame); } seen = v; }).observe(strip);
    play(!calm.matches);
    window.jetScene = { draw: function (t) { on = false; panels.forEach(function (p) { p.can.style.display = 'block'; }); draw(t); }, state: function () { return { on: on, clock: clockT }; } };
  }
  files.forEach(function (n) { var m = new Image(); m.onload = function () { A[n] = m; if (!--left) start(); }; m.src = base + n + '.webp'; });
})();
