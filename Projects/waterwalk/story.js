/* Interactive parts of the water walking story. Numbers come from the revised vortex recapture manuscript (earlier version: doi.org/10.1101/2024.06.17.599397) and doi.org/10.1093/icb/icae077. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var jobs = [], due = false, CREAM = '#fbf5e9', INK = '#1d1713', FONT = '"Libre Baskerville", Georgia, serif';
  function frame() { due = false; jobs.forEach(function (f) { f(); }); }
  function ask() { if (!due) { due = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);
  function fit(cv, ratio) { var w = cv.clientWidth, h = ratio ? Math.round(w * ratio) : cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } var k = w / 600; c.setTransform(r * k, 0, 0, r * k, 0, 0); c.big = k < .75; c.H = h / k; return c; }
  function tag(c, txt, x, y) { var z = c.big ? 21 : 15; c.save(); c.font = '700 ' + z + 'px ' + FONT; var w = c.measureText(txt).width + z * 1.4; c.translate(x - w / 2, y); c.rotate(-.012); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = CREAM; c.fillRect(0, -z * 1.15, w, z * 2); c.shadowColor = 'transparent'; c.fillStyle = INK; c.fillText(txt, z * .7, z * .22); c.restore(); }
  function dots(c, col, H) { c.fillStyle = col; for (var i = 0; i < 9; i++) for (var k = 0; k < 40; k++) { c.beginPath(); c.arc(k * 16 + (i % 2) * 8, H - i * 14, 4.6 * (1 - i / 10), 0, 7); c.fill(); } }
  function tabs(root, draw) { var B = $$('button', root); function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(b.dataset.v); } B.forEach(function (b) { b.onclick = function () { pick(b); }; }); pick(B[0]); }



  var FOAM = '#eef9f8', BLACK = '#1d1713', RED = '#c4472f', BLUE = '#1f5f92', LEG = '#7d4a22', TAU = Math.PI * 2;
  function lin(x, a, b) { return clamp((x - a) / (b - a), 0, 1); }
  function noise(n) { var v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); }
  function line(c, P, w, col) { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }
  function word(c, s, x, y, z, al, col) { c.font = '700 ' + z + 'px ' + FONT; c.textAlign = al || 'left'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(251,245,233,.92)'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = col || INK; c.fillText(s, x, y); c.textAlign = 'left'; }
  function water(c, W, H, off) { var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9d8d8'); g.addColorStop(1, '#74b7c1'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(238,249,248,.4)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (var i = 0; i < Math.round(W * H / 5200); i++) { var x = ((noise(i) * (W + 120) - (off || 0)) % (W + 120) + W + 120) % (W + 120) - 60, y = noise(i + 60) * H, l = 10 + 22 * noise(i + 30); c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 4, x + l, y); c.stroke(); } }

  /* Illustrations (AI-generated): a larger water strider, a minnow and duckweed, all from above. BOX: size and cream edge. Microvelia itself is drawn below, from the photo in Fig. 1a of the manuscript. */
  var IMG = {}, BOX = { strider: [627, 428, 6], minnow: [629, 172, 8], weed0: [124, 98, 5], weed1: [112, 104, 5], weed2: [118, 95, 5], weed3: [116, 100, 5] }, READY = [];
  Object.keys(BOX).forEach(function (n) { var m = new Image(); m.onload = function () { m.ok = true; READY.forEach(function (f) { f(); }); ask(); }; m.src = 'waterwalk/' + n + '.webp'; IMG[n] = m; });
  function pic(c, n, ax, ay, x, y, k, rot, sh) { var m = IMG[n], b = BOX[n], p = b[2]; if (!m.ok) return; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k); if (sh !== 0) { c.shadowColor = 'rgba(15,45,55,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 4; } c.drawImage(m, -ax - p, -ay - p, b[0] + 2 * p, b[1] + 2 * p); c.restore(); }
  function weed(c, x, y, k, i) { pic(c, 'weed' + i % 4, 58, 50, x, y, k, i * 1.7); }

  /* The gait. Lengths are in body lengths; x points forward, y to the insect's right. Each leg is a femur and a tibia, held in the air, and a tarsus, the only part that touches water.
     foot() gives the middle of the tarsus. Strokes follow Fig. 2 of the manuscript: middle tarsi sweep 1.5 mm, hind tarsi 1.2 mm.
     Order: front left, middle right, hind left, then front right, middle left, hind right. */
  var LEGS = [['f', -1, 0], ['m', 1, 0], ['h', -1, 0], ['f', 1, .5], ['m', -1, .5], ['h', 1, .5]],
    HIP = { f: [.23, .16], m: [.04, .17], h: [-.17, .15] }, SWEEP = { f: [.5, .37, .36, .03], m: [.27, -.24, .6, .08], h: [-.2, -.61, .57, .05] }, LEN = { f: [.29, .23, .13], m: [.35, .35, .2], h: [.36, .48, .24] }, AIM = { f: [48, 72], m: [62, 104], h: [88, 138] };
  function frac(v) { return v - Math.floor(v); }
  function foot(kind, side, ph) { var s = SWEEP[kind], on = ph < .5, u = on ? ph / .5 : 1 - (ph - .5) / .5, e = .5 - .5 * Math.cos(Math.PI * u), g = mix(AIM[kind][0], AIM[kind][1], e) * Math.PI / 180; return { x: mix(s[0], s[1], e), y: side * (s[2] + s[3] * Math.sin(Math.PI * e) - (on ? 0 : .07 * Math.sin(Math.PI * u))), on: on, u: u, up: on ? 0 : Math.sin(Math.PI * (ph - .5) / .5), a: side * g }; }
  function shape(c, P, k) { var n = P.length; c.beginPath(); c.moveTo((P[n - 1][0] + P[0][0]) / 2 * k, (P[n - 1][1] + P[0][1]) / 2 * k); for (var i = 0; i < n; i++) { var q = P[(i + 1) % n]; c.quadraticCurveTo(P[i][0] * k, P[i][1] * k, (P[i][0] + q[0]) / 2 * k, (P[i][1] + q[1]) / 2 * k); } c.closePath(); }
  function both(P) { return P.concat(P.slice().reverse().map(function (p) { return [p[0], -p[1]]; })); }
  var TRUNK = both([[.33, .02], [.335, .1], [.29, .155], [.2, .2], [.08, .205], [-.06, .195], [-.22, .165], [-.36, .115], [-.46, .06], [-.505, .03]]), HEADP = both([[.51, .015], [.47, .05], [.4, .085], [.32, .085], [.3, .03]]);
  var FEM = '#d99a4e', TIB = '#c98a4a', TAR = '#3a1710', HOT = '#c2183c';
  function trunk(c, k, sway) {
    var R = Math.max(2.5, Math.min(6, k * .035)), i; [1, -1].forEach(function (s) { var P = [[.47, .04], [.61, .07], [.69, .18], [.79, .31 + sway * s], [.95, .35 + sway * 1.6 * s]].map(function (p) { return [p[0] * k, p[1] * s * k]; }); line(c, P, k * .022 + R * .8, CREAM); line(c, P.slice(0, 4), k * .022, '#c07a3c'); line(c, P.slice(3), k * .02, '#7a3320'); });
    c.save(); c.shadowColor = 'rgba(15,45,55,.4)'; c.shadowBlur = k * .07; c.shadowOffsetX = k * .03; c.shadowOffsetY = k * .07; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = CREAM; c.lineWidth = R; shape(c, TRUNK, k); c.stroke(); c.fill(); c.restore(); c.fillStyle = CREAM; c.strokeStyle = CREAM; c.lineWidth = R; shape(c, HEADP, k); c.stroke(); [1, -1].forEach(function (s) { c.beginPath(); c.ellipse(.385 * k, .112 * s * k, .045 * k, .04 * k, 0, 0, 7); c.stroke(); });
    c.fillStyle = '#a5472a'; shape(c, TRUNK, k); c.fill(); c.fillStyle = '#4a2a1f'; shape(c, both([[.33, .02], [.335, .095], [.29, .15], [.2, .195], [.08, .2], [.03, .16], [-.1, .13], [-.25, .105], [-.38, .07], [-.47, .03]]), k); c.fill();
    c.save(); shape(c, TRUNK, k); c.clip(); c.fillStyle = '#b4522d'; shape(c, both([[.29, .02], [.292, .08], [.275, .115], [.245, .1], [.245, .02]]), k); c.fill(); c.strokeStyle = 'rgba(20,10,8,.45)'; c.lineWidth = Math.max(1, k * .009); [.1, 0, -.09, -.18, -.27, -.35, -.42].forEach(function (x) { c.beginPath(); c.moveTo((x + .012) * k, -.2 * k); c.quadraticCurveTo((x - .018) * k, 0, (x + .012) * k, .2 * k); c.stroke(); }); c.fillStyle = 'rgba(214,204,196,.5)'; [1, -1].forEach(function (s) { [[.05, .125, .036, .014], [-.045, .118, .034, .012], [-.135, .108, .03, .01], [-.225, .095, .034, .012], [-.31, .076, .03, .01], [.305, .125, .012, .03]].forEach(function (q) { c.beginPath(); c.ellipse(q[0] * k, q[1] * s * k, q[2] * k, q[3] * k, -.12 * s, 0, 7); c.fill(); }); }); c.restore();
    c.fillStyle = '#5b3324'; shape(c, HEADP, k); c.fill(); c.fillStyle = '#8a4a30'; c.beginPath(); c.ellipse(.42 * k, 0, .05 * k, .022 * k, 0, 0, 7); c.fill(); [1, -1].forEach(function (s) { c.fillStyle = '#3b2430'; c.beginPath(); c.ellipse(.385 * k, .112 * s * k, .045 * k, .04 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(.398 * k, (.112 * s - .012) * k, .011 * k, 0, 7); c.fill(); });
  }
  /* k: pixels in a body length. o.cut: legs without a tarsus, o.phase(i): own rhythm, o.hot: whose tarsi to color */
  function insect(c, x, y, k, rot, p, o) {
    o = o || {}; c.save(); c.translate(x, y); c.rotate(rot); var L = LEGS.map(function (l, i) {
      var f = foot(l[0], l[1], frac(o.phase ? o.phase(i) : p - l[2])), n = LEN[l[0]], h = HIP[l[0]], H = [h[0], h[1] * l[1]], C = Math.cos(f.a), S = Math.sin(f.a), A = [f.x - C * n[2] / 2, f.y - S * n[2] / 2], T = [f.x + C * n[2] / 2, f.y + S * n[2] / 2], dx = A[0] - H[0], dy = A[1] - H[1], d = Math.hypot(dx, dy), q = Math.min(1, d * 1.13 / (n[0] + n[1])), a = n[0] * q, b = n[1] * q, t = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), g = Math.atan2(dy, dx) - l[1] * t;
      return { kind: l[0], f: f, H: H, K: [H[0] + a * Math.cos(g), H[1] + a * Math.sin(g)], A: A, T: T, cut: o.cut && o.cut.indexOf(i) >= 0, hot: o.hot === l[0] }; });
    function P(v, dx, dy) { return [(v[0] + (dx || 0)) * k, (v[1] + (dy || 0)) * k]; }
    /* dents in the water under the tarsi, and the shadows of everything held above it */
    L.forEach(function (l) { if (!l.f.on || l.cut) return; c.save(); c.translate(l.f.x * k, l.f.y * k); c.rotate(l.f.a); var n = Math.hypot(l.T[0] - l.A[0], l.T[1] - l.A[1]) * k; c.fillStyle = 'rgba(16,66,82,.34)'; c.beginPath(); c.ellipse(0, 0, n * .66, k * .055, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(238,249,248,.85)'; c.lineWidth = Math.max(1.1, k * .009); c.beginPath(); c.ellipse(0, 0, n * .78, k * .085, 0, 0, 7); c.stroke(); c.restore(); });
    c.save(); c.globalAlpha = .2; L.forEach(function (l) { var u = .06 * l.f.up; line(c, [P(l.H, .04, .09), P(l.K, .05, .11), P(l.A, .015 + u, .02 + u)], k * .035, '#0b3440'); if (!l.f.on && !l.cut) line(c, [P(l.A, .015 + u, .02 + u), P(l.T, .015 + u, .02 + u)], k * .035, '#0b3440'); }); c.restore();
    var R = Math.max(2, Math.min(5, k * .03)); L.forEach(function (l) { if (!l.cut) { line(c, [P(l.A), P(l.T)], k * .036 + R, CREAM); } line(c, [P(l.H), P(l.K), P(l.A)], k * .03 + R, CREAM); });
    L.forEach(function (l) {
      if (!l.cut) { var M = [mix(l.A[0], l.T[0], .42), mix(l.A[1], l.T[1], .42)], e = l.f.a, col = l.hot ? HOT : TAR; var N = [mix(l.A[0], l.T[0], .74), mix(l.A[1], l.T[1], .74)]; [.75, -.75].forEach(function (v) { var X = N[0] + Math.cos(e + v) * .035, Y = N[1] + Math.sin(e + v) * .035; line(c, [P(N), P([X, Y]), P([X + Math.cos(e) * .016, Y + Math.sin(e) * .016])], Math.max(1, k * .009), l.hot ? '#8a1028' : '#241008'); }); line(c, [P(l.A), P(M)], k * .03, l.hot ? HOT : l.kind === 'f' ? TAR : '#6b2a1a'); line(c, [P(M), P(l.T)], k * .036, col); } else { c.strokeStyle = '#e0662e'; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(l.f.x * k, l.f.y * k, .1 * k, 0, 7); c.stroke(); c.setLineDash([]); }
      line(c, [P(l.K), P(l.A)], k * .028, TIB); line(c, [P(l.H), P(l.K)], k * .045, FEM); c.fillStyle = '#8a4a28'; c.beginPath(); c.arc(l.K[0] * k, l.K[1] * k, k * .022, 0, 7); c.arc(l.A[0] * k, l.A[1] * k, k * .017, 0, 7); c.fill();
    });
    trunk(c, k, .012 * Math.sin(p * TAU)); c.restore(); return L;
  }
  function whirl(c, x, y, r, ph, dir, col, al) { if (al <= .02) return; c.save(); c.globalAlpha = Math.min(1, al); c.translate(x, y); c.fillStyle = 'rgba(238,249,248,.42)'; c.beginPath(); c.arc(0, 0, r * 1.08, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = Math.max(1.6, r * .13); c.lineCap = 'round'; for (var k = 0; k < 2; k++) { c.beginPath(); for (var i = 0; i <= 40; i++) { var u = i / 40, a = dir * (u * 7 + ph) + k * Math.PI, q = r * (.06 + .94 * u); if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); } c.restore(); }
  /* two whirlpools, spinning opposite ways, with the water between them pushed backward (rot 0 = to the left) */
  function pair(c, x, y, r, ph, al, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); whirl(c, 0, -r * 1.02, r, ph, 1, BLUE, al); whirl(c, 0, r * 1.02, r, ph, -1, RED, al); c.restore(); }
  /* strength of a pair a given number of strides after the middle foot started to push; hit: the hind foot spins it up again */
  function life(a, hit) { if (a <= 0) return 0; if (a < .45) return ease(a / .45); if (a < .62) return mix(1, .5, (a - .45) / .17); if (hit) return a < .92 ? mix(.5, .92, ease((a - .62) / .3)) : .92 * (1 - lin(a, .92, 2.3)); return .5 * (1 - lin(a, .62, 1.5)); }
  var ADV = .8;   // body lengths traveled in one full stride
  /* whirlpools left by the middle feet while walking straight along x; p strides walked. put(X, Y) maps to the picture */
  function wake(c, p, k, x0, y0, t, hits) { for (var n = Math.floor(p) - 3; n <= p; n++) [1, -1].forEach(function (side) { var s = n + (side > 0 ? 0 : .5), a = p - s; if (a <= 0 || a > 2.4) return; var f = foot('m', side, Math.min(a, .4999)), X = ADV * (s + Math.min(a, .5)) + f.x - .16 * Math.max(0, a - .5), hit = hits ? hits(n, side) : 1; pair(c, x0 + (X - ADV * p) * k, y0 + f.y * k, .115 * k, t, life(a, hit), f.a - side * Math.PI / 2); }); }

  /* 1. Opening picture. Scrolling walks the insect across the pond; everything is at one scale. */
  var hero = $('.hero');
  if (hero) (function () {
    var cv = $('canvas', hero), last = '';
    function start() { return clamp(.28 - (hero.getBoundingClientRect().top + scrollY) / innerHeight, -.05, .2); }
    function paint() {
      var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), g = calm ? .7 : clamp(.12 + (y - start()) / .4, 0, 1), key = [g.toFixed(3), y.toFixed(3), cv.clientWidth, IMG.strider.ok, IMG.minnow.ok, IMG.weed3.ok, IMG.weed0.ok].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, m = y * 40, k = 74, i; water(c, 600, H, 0); c.save(); c.globalAlpha = .34; pic(c, 'minnow', 314, 86, 330 + g * 60, 262 - m * .3, .86, -.1, 0); c.restore();
      var sx = 392, sy = 62 - m * .5, sr = 3.02, sk = .85; c.save(); c.translate(sx, sy); c.rotate(sr); c.scale(sk, sk); [-1, 1].forEach(function (s) { var P = [[130, s * 12], [172, s * 40], [214, s * 30]]; line(c, P, 10, CREAM); line(c, P, 5, '#5b4c42'); }); c.restore(); pic(c, 'strider', 347, 218, sx, sy, sk, sr);
      [[30, 236], [22, 186], [70, 208], [572, 262], [584, 312], [24, 22], [74, 40], [556, 392], [24, 72]].forEach(function (q, j) { weed(c, q[0], q[1] - m * (.15 + .1 * (j % 3)), .56, j); });
      var p = g * 6.2, x = 66 + p * ADV * k; wake(c, p, k, x, 322, g * 34); insect(c, x, 322, k, .06 * Math.sin(p * TAU), p);
    }
    jobs.push(paint);
  })();

  function reading(sec, steps) { var st = $('.stick', sec), ln = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < ln) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }
  /* 2. Stepping into its own wake: the camera follows the insect */
  var tk = $('.tricks');
  if (tk) (function () {
    var cv = $('canvas', tk), steps = $$('.step', tk), WORDS = ['Three at a time', 'The push', 'The step', 'The miss'], on = false, cam = null;
    function paint(now) {
      var b = tk.getBoundingClientRect(), vis = b.bottom > -50 && b.top < innerHeight + 50; if (!vis) { on = false; return; } var n = reading(tk, steps), t = calm ? 1.3 : (now || performance.now()) / 1000, c = fit(cv), q = c.H / 380, W = 600 / q, X = W / 2, z = c.big ? 21 / q : 15 / q, i;
      var goal = [[195, .1, 0], [205, -.12, .05], [345, -.5, .55], [255, -.2, .1]][n]; if (!cam || calm) cam = goal.slice(); else goal.forEach(function (v, j) { cam[j] += (v - cam[j]) * .06; }); var k = cam[0] * Math.min(1, W / 520), p = calm ? [1.25, 1.42, 1.82, 1.9][n] : t * [.42, .4, .3, .4][n], yaw = n === 3 ? .34 * Math.sin(p * TAU + 1) : .05 * Math.sin(p * TAU), x0 = X - cam[1] * k, y0 = 190 - cam[2] * k; c.save(); c.scale(q, q); water(c, W, 380, p * ADV * k);
      if (n !== 2) for (i = 0; i < 5; i++) { var wx = ((noise(i + 4) * (W + 900) - p * ADV * k) % (W + 900) + W + 900) % (W + 900) - 200; weed(c, wx, i % 2 ? 8 + noise(i) * 26 : 346 + noise(i) * 30, k / 190, i); }
      if (n > 0) wake(c, p, k, x0, y0, t * 9, n === 3 ? function () { return 0; } : null);
      if (n === 0) { var A = frac(p) < .5, T = LEGS.filter(function (l) { return (l[2] === 0) === A; }).map(function (l) { var f = foot(l[0], l[1], frac(p - l[2])); return [x0 + f.x * k, y0 + f.y * k]; }); c.fillStyle = 'rgba(128,0,32,.2)'; c.strokeStyle = 'rgba(128,0,32,.75)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); T.forEach(function (v, j) { if (j) c.lineTo(v[0], v[1]); else c.moveTo(v[0], v[1]); }); c.closePath(); c.fill(); c.stroke(); c.setLineDash([]); }
      insect(c, x0, y0, k, yaw, p, { hot: [0, 'm', 'h', 'h'][n] });
      if (n === 1) word(c, 'Middle tarsi', x0 + .3 * k, Math.min(368, y0 + .95 * k), z, 'left', HOT);
      if (n === 2) { var hf = foot('h', 1, frac(p - .5)); word(c, 'Hind tarsus', Math.min(W - (c.big ? 140 : 108), x0 + hf.x * k + .26 * k), y0 + hf.y * k + (c.big ? .42 : .3) * k, z, 'left', HOT); }
      c.restore(); tag(c, WORDS[n], c.big ? [112, 78, 78, 80][n] : [92, 66, 66, 68][n], 36);
    }
    function loop(n) { if (!on) return; paint(n); requestAnimationFrame(loop); }
    jobs.push(function () { var b = tk.getBoundingClientRect(), vis = b.bottom > -50 && b.top < innerHeight + 50; if (!vis) { on = false; return; } if (calm) { paint(); return; } if (!on) { on = true; requestAnimationFrame(loop); } });
  })();

  /* starts a demonstration the first time it is well in view */
  function once(cv, go) { if (window.IntersectionObserver && !calm) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); setTimeout(go, 400); } }, { threshold: .6 }); o.observe(cv); } }

  /* 3. The two-arm model, traced from Fig. 4 of the manuscript: each arm ends in a thin copper wire that lies on the water like a tarsus and sweeps along an arc.
     D: milliseconds from arm 1 lifting off to arm 2 touching down (negative: they overlap). A stroke lasts about 95 ms.
     Outcomes: -40 to -8 recapture, -4 to 12 destructive, 12 to 40 the arms collide, 50 and up no interaction. */
  var wr = $('.wires');
  if (wr) (function () {
    var cv = $('canvas', wr), rg = $('input', wr), D = 0, t0 = -1, L1 = 95, SLOW = 17, COL = ['#a65a9b', '#2b8a82'], INKS = ['#7c3a72', '#1a6660'];
    var ARC = [{ c: [548, 455], r: [60, 125], a: [230, 62], base: [430, 215] }, { c: [415, 720], r: [170, 234], a: [227, 324], base: [372, 215] }];
    function zone() { return D <= -8 ? 1 : D <= 12 ? 0 : D < 40 ? 2 : D < 50 ? 3 : 4; }
    function place(n, u, H) { var A = ARC[n], a = mix(A.a[0], A.a[1], u) * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), s = n ? 1 : -1, q = 1.2; function M(x, y) { return [(x - 425) * q + 285, (y - 497) * q + H / 2]; } return { I: M(A.c[0] + A.r[0] * C, A.c[1] + A.r[0] * S), O: M(A.c[0] + A.r[1] * C, A.c[1] + A.r[1] * S), d: [-S * s, C * s], n: [C, S], B: M(A.base[0], A.base[1]) }; }
    function ends(n, w) { var b = 9, I = [w.I[0] - w.d[0] * b, w.I[1] - w.d[1] * b], O = [w.O[0] - w.d[0] * b, w.O[1] - w.d[1] * b]; return n ? { red: I, blue: O } : { red: O, blue: I }; }
    function vort(c, e, r, ph, al) { whirl(c, e.blue[0], e.blue[1], r, ph, -1, BLUE, al); whirl(c, e.red[0], e.red[1], r, ph, 1, RED, al); }
    function mid(a, b, v) { return [mix(a[0], b[0], v), mix(a[1], b[1], v)]; }
    function arm(c, n, w, wet, up) {
      var ox = -16 * up, oy = -30 * up; function V(p) { return [p[0] + ox, p[1] + oy]; } var I = V(w.I), O = V(w.O), B = w.B, l = Math.hypot(B[0] - I[0], B[1] - I[1]), v = [(B[0] - I[0]) / l, (B[1] - I[1]) / l], E = [I[0] + v[0] * 30, I[1] + v[1] * 30], ang = Math.atan2(v[1], v[0]); c.save(); c.globalAlpha = 1 - .45 * up;
      if (wet) { var x = (I[0] + O[0]) / 2, y = (I[1] + O[1]) / 2, L = Math.hypot(O[0] - I[0], O[1] - I[1]) / 2; c.save(); c.translate(x, y); c.rotate(Math.atan2(O[1] - I[1], O[0] - I[0])); c.fillStyle = 'rgba(16,66,82,.28)'; c.beginPath(); c.ellipse(0, 0, L + 7, 7, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(238,249,248,.9)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, L + 10, 10.5, 0, 0, 7); c.stroke(); c.restore(); }
      c.save(); c.globalAlpha *= .2; line(c, [[E[0] + 12, E[1] + 16], [B[0] + 12, B[1] + 16]], 7, '#0b3440'); c.restore();
      function hook() { c.beginPath(); c.moveTo(E[0], E[1]); c.quadraticCurveTo(I[0] - w.n[0] * 9, I[1] - w.n[1] * 9, I[0] + w.n[0] * 12, I[1] + w.n[1] * 12); c.lineTo(O[0], O[1]); } c.lineCap = c.lineJoin = 'round'; hook(); c.strokeStyle = CREAM; c.lineWidth = 9; c.stroke(); line(c, [E, B], 10, CREAM); line(c, [E, B], 6, '#9aa1a8'); hook(); c.strokeStyle = '#b5622b'; c.lineWidth = 4.6; c.stroke();
      c.translate(E[0], E[1]); c.rotate(ang); c.fillStyle = COL[n]; c.strokeStyle = CREAM; c.lineWidth = 2.5; c.beginPath(); c.ellipse(9, 0, 25, 10, 0, 0, 7); c.fill(); c.stroke(); c.restore(); return E;
    }
    function paint(ms) {
      var c = fit(cv, cv.clientWidth < 450 ? .74 : .56), H = c.H, z = c.big ? 19 : 13, Z = zone(), S2 = L1 + D, meet = S2 + 58, i; water(c, 600, H, 0);
      var u1 = lin(ms, 0, L1), u2 = lin(ms, S2, S2 + 90), hit = S2 + 54; if (Z === 2) { u1 = ms > L1 ? mix(1, .66, ease(lin(ms, L1, hit))) : u1; u2 = Math.min(u2, .63); } var w1 = place(0, u1, H), w2 = place(1, u2, H), up1 = Z === 2 ? 0 : ease(lin(ms, L1, L1 + 35)), up2 = Z === 2 ? 0 : ease(lin(ms, S2 + 90, S2 + 125));
      /* the pair forms at the two ends of the first wire, then stays behind */
      var q = place(0, Math.min(u1, 62 / L1), H), e = ends(0, q), dr = Z === 2 && ms > L1 ? 0 : Math.max(0, Math.min(ms, 160) - 62) * .1, s = ease(lin(ms, 5, 50)), r = 23; if (Z === 2 && ms > L1) { q = place(0, 62 / L1, H); e = ends(0, q); } e = { red: [e.red[0] + q.d[0] * dr, e.red[1] + q.d[1] * dr], blue: [e.blue[0] + q.d[0] * dr, e.blue[1] + q.d[1] * dr] };
      if (ms > 80) s = mix(1, 0, lin(ms, 80, 160)); if (Z === 0) s *= 1 - lin(ms, L1 + 5, L1 + 45); if (Z === 2) s *= 1 - lin(ms, S2, hit + 10);
      if (Z === 1 && ms > meet - 20) { var g = ends(1, w2), v = ease(lin(ms, meet - 20, meet + 6)), s0 = clamp(1 - (meet - 100) / 80, .35, 1); e = { red: mid(e.red, g.red, v), blue: mid(e.blue, g.blue, v) }; s = mix(s0, 1, v) * (1 - lin(ms, S2 + 100, S2 + 160)); r = 23 + 11 * v; }
      if (ms > 0) vort(c, e, r, ms * .11, s); if (Z !== 1 && Z !== 2 && ms > S2 + 10) vort(c, ends(1, w2), Z ? 23 : 17, ms * .11, (Z ? .9 : .38) * lin(ms, S2 + 10, S2 + 45) * (1 - lin(ms, S2 + 100, S2 + 150)));
      if (Z === 0) { var x = place(0, 1, H), X = (x.I[0] + x.O[0]) / 2, Y = (x.I[1] + x.O[1]) / 2; for (i = 0; i < 5; i++) { var w = lin(ms, L1 - 4 + i * 11, L1 + 74 + i * 11); if (w > 0 && w < 1) { c.strokeStyle = 'rgba(238,249,248,' + .95 * (1 - w) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, 14 + w * 170, 10 + w * 130, 0, 0, 7); c.stroke(); } } }
      if (ms >= S2 - 40 || ms === 0) arm(c, 1, w2, ms >= S2 && ms < S2 + 90 && Z !== 2 || Z === 2 && ms >= S2, ms < S2 ? .55 * (1 - lin(ms, S2 - 30, S2)) : up2); arm(c, 0, w1, ms > 0 && ms < L1 || Z === 2, up1);
      if (Z === 2 && ms > hit - 4) { var K = mid(w1.O, w2.O, .5); c.strokeStyle = '#e0662e'; c.lineWidth = 4; c.lineCap = 'round'; for (i = 0; i < 9; i++) { var a = i * TAU / 9 + .2; c.beginPath(); c.moveTo(K[0] + Math.cos(a) * 26, K[1] + Math.sin(a) * 26); c.lineTo(K[0] + Math.cos(a) * 42, K[1] + Math.sin(a) * 42); c.stroke(); } }
      word(c, 'First arm', c.big ? 372 : 352, c.big ? 40 : 30, z, 'left', INKS[0]); word(c, 'Second arm', c.big ? 24 : 96, c.big ? H * .36 : 74, z, 'left', INKS[1]); if (ms > 0) tag(c, Math.round(ms) + ' ms', c.big ? 70 : 54, 34);
    }
    var HEAD = ['Broken up', 'Spun up', 'Crash!', 'A gap in our data', 'Too late'], NOTE = ['The second arm touches down just as the first one lifts off. The ripples from that lift-off shake the whirlpools apart.', 'The second arm starts while the first is still sweeping. Its wire catches the whirlpools before they fade, and they get stronger.', 'With this timing, the two arms ran into each other. We couldn\u2019t test it.', 'We have no results here. By 50 milliseconds, the whirlpools are gone.', 'The first pair has died out. The second arm has to make its own from still water.'];
    function words(done) { $('output', wr).textContent = D ? Math.abs(D) + ' milliseconds ' + (D < 0 ? 'before' : 'after') : 'exactly when'; $('.big', wr).textContent = done ? HEAD[zone()] : ''; $('.note', wr).textContent = done ? NOTE[zone()] : 'Watch the whirlpools the first arm leaves behind.'; }
    function rest() { return L1 + D + [64, 80, 58, 74, 74][zone()]; }
    function loop(n) { if (t0 < 0) return; var ms = (n - t0) / SLOW; if (ms < L1 + D + 150) { paint(ms); if (ms > L1 + D + 62) words(1); requestAnimationFrame(loop); } else { t0 = -1; paint(rest()); words(1); } }
    function go() { D = +rg.value; if (calm) { paint(rest()); words(1); return; } words(0); var r = t0 >= 0; t0 = performance.now(); if (!r) requestAnimationFrame(loop); }
    rg.oninput = function () { D = +rg.value; t0 = -1; paint(calm ? rest() : 0); words(calm); }; rg.onchange = go; $('.fire', wr).onclick = go; D = +rg.value; paint(calm ? rest() : 0); words(calm); once(cv, go); function again() { if (t0 < 0) paint($('.big', wr).textContent ? rest() : 0); } addEventListener('resize', again); if (document.fonts) document.fonts.ready.then(again);
  })();

  /* Smooth leg or hairy leg? End-on view. Limits measured by Gao and Jiang (2004) for a large water strider: 19.05 and 152 dynes, or about 1.9 and 15 body weights. */
  var ps = $('.press');
  if (ps) (function () {
    var cv = $('canvas', ps), rg = $('input', ps), N = 1, LIM = [1.9, 15], sink = [0, 0], on = false;
    function paint(t) {
      var c = fit(cv, cv.clientWidth < 450 ? .86 : .52), H = c.H, z = c.big ? 19 : 13, Y = H * .42, R = c.big ? 27 : 23, G = (H * .4) / 15, i, busy = false; c.fillStyle = '#e4f1f2'; c.fillRect(0, 0, 600, H);
      [0, 1].forEach(function (j) { var goal = N > LIM[j] ? 1 : 0; if (calm) sink[j] = goal; else { sink[j] += (goal - sink[j]) * .09; if (Math.abs(goal - sink[j]) > .004) busy = true; else sink[j] = goal; } });
      function dip(j) { return N * G * (1 - sink[j]); } var X = [160, 440]; function surf(x) { var d = 0; X.forEach(function (q, j) { var v = Math.max(0, Math.abs(x - q) - R * .8); d += dip(j) * Math.exp(-v / 44); }); return Y + d; }
      X.forEach(function (q, j) { var u = sink[j], y = mix(Y + dip(j) - R * .86, H - R - z * 2.4, u); if (u > .5) return; draw(q, j, y); });
      var g = c.createLinearGradient(0, Y, 0, H); g.addColorStop(0, 'rgba(110,182,194,.96)'); g.addColorStop(1, 'rgba(58,132,150,.98)'); c.fillStyle = g; c.beginPath(); c.moveTo(-5, H + 5); for (i = -5; i <= 605; i += 3) c.lineTo(i, surf(i)); c.lineTo(605, H + 5); c.closePath(); c.fill(); c.strokeStyle = FOAM; c.lineWidth = 3; c.beginPath(); for (i = -5; i <= 605; i += 3) { if (i < 0) c.moveTo(i, surf(i)); else c.lineTo(i, surf(i)); } c.stroke();
      X.forEach(function (q, j) { var u = sink[j], y = mix(Y + dip(j) - R * .86, H - R - z * 2.4, u); if (u <= .5) { c.save(); c.beginPath(); c.rect(q - R * 2, 0, R * 4, y + R * .55); c.clip(); draw(q, j, y); c.restore(); } else { draw(q, j, y); for (i = 0; i < 6; i++) { var b = frac(noise(i + j * 9) + t * .25); c.strokeStyle = 'rgba(255,255,255,' + .8 * (1 - b) + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(q - 22 + i * 9, mix(y - R, Y + 8, b), 2 + 2 * noise(i), 0, 7); c.stroke(); } } var a = Math.min(64, 10 + N * 3.4), top = Math.max(z * 2.6, y - R - 14 - a); if (u < .5) { c.fillStyle = '#e0662e'; c.fillRect(q - 4, top, 8, y - R - 16 - top); c.beginPath(); c.moveTo(q - 11, y - R - 18); c.lineTo(q + 11, y - R - 18); c.lineTo(q, y - R - 5); c.fill(); } word(c, j ? 'Waxy and hairy' : 'Waxy but smooth', q, z * 1.6, z, 'center'); word(c, u > .5 ? 'Sinks' : 'Floats', q, H - 12, z, 'center', u > .5 ? '#b4481a' : '#1c5f7c'); });
      function draw(q, j, y) { if (j) { c.strokeStyle = '#3a1710'; c.lineWidth = 1.2; c.lineCap = 'round'; for (var k = 0; k < 64; k++) { var a = k * TAU / 64, l = R * (.3 + .1 * noise(k)); c.beginPath(); c.moveTo(q + Math.cos(a) * R * .7, y + Math.sin(a) * R * .7); c.lineTo(q + Math.cos(a + .14) * (R * .7 + l), y + Math.sin(a + .14) * (R * .7 + l)); c.stroke(); } } var r = j ? R * .74 : R; c.fillStyle = CREAM; c.beginPath(); c.arc(q, y, r + 2, 0, 7); c.fill(); c.fillStyle = '#7d4a22'; c.beginPath(); c.arc(q, y, r, 0, 7); c.fill(); c.fillStyle = '#b98249'; c.beginPath(); c.arc(q, y, r * .62, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(q - r * .4, y - r * .45, r * .18, 0, 7); c.fill(); }
      return busy || (!calm && (sink[0] > .5 || sink[1] > .5));
    }
    function loop(n) { if (paint(n / 1000) && on) requestAnimationFrame(loop); else on = false; } function kick() { if (calm) { paint(1); return; } if (!on) { on = true; requestAnimationFrame(loop); } }
    function say() { N = +rg.value; $('output', ps).textContent = (N % 1 ? N.toFixed(1) : N) + (N === 1 ? ' body weight' : ' body weights'); $('.note', ps).textContent = N <= LIM[0] ? 'Both legs float. Standing still is easy.' : N <= LIM[1] ? 'The smooth leg has broken through. The hairy one just bends the water further.' : 'At last, the hairy leg goes under too.'; kick(); }
    rg.oninput = say; say(); addEventListener('resize', kick); if (document.fonts) document.fonts.ready.then(kick); if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) kick(); else on = false; }).observe(cv);
  })();

  /* 4. Losing a foot. Top speeds (cm/s) and side-to-side rocking (degrees) from the 2024 paper; the walk covers 0.4 seconds. */
  var ls = $('.loss');
  if (ls) (function () {
    var CASE = [
      { v: 14, a: 7, cut: [], n: 'All six tarsi at work. It runs straight, rocking only a little.' },
      { v: 12, a: 7, cut: [0, 3], n: 'Hardly any change. The front tarsi seem to help with balance, not speed.' },
      { v: 2, a: 5, cut: [1, 4], n: 'It barely moves. The middle tarsi are the oars. We tested only one insect this way.' },
      { v: 12, a: 19, cut: [2, 5], n: 'Still quick, but it swings from side to side almost three times as much. The hind tarsi are the rudders.' },
      { v: 7.5, a: 9, cut: [1, 5], turn: 1, n: 'It keeps its rhythm but veers toward its good legs. One looped right around.' },
      { v: 2, a: 12, cut: [1, 2], mess: 1, n: 'An hour after the loss, the rhythm is gone and it can hardly move.' },
      { v: 8, a: 9, cut: [1, 2], n: 'The same insects, a day later. They found their rhythm again and ran four times as fast.' }],
      cv = $('canvas', ls), S = CASE[0], t0 = -1, REAL = .4, DUR = 4600;
    function paint(u) {
      var c = fit(cv, cv.clientWidth < 450 ? .8 : .5), H = c.H, z = c.big ? 19 : 13, k = c.big ? 92 : 74, MM = 8.4, t = u * REAL, d = S.v * 10 * t * MM, p = t * 30 * (S.v < 3 ? .6 : 1), i; water(c, 600, H, 0); [[24, 30], [66, 22], [572, H - 26], [528, H - 18], [578, H - 70]].forEach(function (q, j) { weed(c, q[0], q[1], .42, j); });
      function at(d) { if (S.turn) { var r = 84, a = d / r; return [250 + r * Math.sin(a), H / 2 + r + 6 - (r - r * Math.cos(a)), -a]; } return [84 + d, H / 2, 0]; } function yaw(d) { return S.a * Math.PI / 180 * Math.sin(TAU * d / (S.v * 10 * MM) * 30 * (S.v < 3 ? .6 : 1)); }
      var P = []; for (i = 0; i <= 220; i++) { var e = d * i / 220, q = at(e), h = q[2] + yaw(e); P.push([q[0] + Math.cos(h) * k * .5, q[1] + Math.sin(h) * k * .5]); } if (d > 2) line(c, P, 3, '#800020');
      if (!S.turn) { c.strokeStyle = 'rgba(29,23,19,.35)'; c.lineWidth = 1.5; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(84 + k * .5, H / 2); c.lineTo(588, H / 2); c.stroke(); c.setLineDash([]); }
      q = at(d); insect(c, q[0], q[1], k, q[2] + yaw(d), p, { cut: S.cut, phase: S.mess ? function (i) { return p * (.5 + noise(i + 3)) + noise(i); } : null });
      var bx = c.big ? 150 : 110, by = H - 16; line(c, [[bx, by - z * 1.5], [bx + 10 * MM, by - z * 1.5]], 3, INK); word(c, '1 centimeter', bx, by, z); tag(c, t.toFixed(2) + ' s', c.big ? 520 : 545, 34);
    }
    function words() { $('.big', ls).textContent = (S.turn ? 'About 7 to 8' : S.v) + ' cm/s'; $('.sub', ls).textContent = 'top speed'; $('.note', ls).textContent = S.n; }
    function loop(n) { if (t0 < 0) return; var u = (n - t0) / DUR; if (u < 1) { paint(u); requestAnimationFrame(loop); } else { t0 = -1; paint(1); } }
    function go() { words(); if (calm) { paint(1); return; } var r = t0 >= 0; t0 = performance.now(); if (!r) requestAnimationFrame(loop); }
    tabs($('.tabs', ls), function (v) { S = CASE[+v]; if (ls.dataset.on) go(); else { paint(calm ? 1 : .02); words(); } }); ls.dataset.on = 1; once(cv, function () { if (t0 < 0) go(); }); function again() { if (t0 < 0) paint(calm ? 1 : .02); } READY.push(again); addEventListener('resize', again); if (document.fonts) document.fonts.ready.then(again);
  })();

  /* 5. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
