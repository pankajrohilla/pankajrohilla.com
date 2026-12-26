/* Interactive parts of the oil drop story. Numbers come from doi.org/10.1021/acs.langmuir.0c00908 (Figs. 3b and 6a, Table 2). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var jobs = [], due = false, CREAM = '#fbf5e9', INK = '#1d1713', FONT = '"Libre Baskerville", Georgia, serif';
  function frame() { due = false; jobs.forEach(function (f) { f(); }); }
  function ask() { if (!due) { due = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);
  // Canvas set to the column width; everything is drawn in units where the column is 600 wide.
  function fit(cv, ratio) { var w = cv.clientWidth, h = ratio ? Math.round(w * ratio) : cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } var k = w / 600; c.setTransform(r * k, 0, 0, r * k, 0, 0); c.big = k < .75; c.H = h / k; return c; }
  function tag(c, txt, x, y) { var z = c.big ? 21 : 15; c.save(); c.font = '700 ' + z + 'px ' + FONT; var w = c.measureText(txt).width + z * 1.4; x = clamp(x, w / 2 + 6, 594 - w / 2); c.translate(x - w / 2, y); c.rotate(-.012); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = CREAM; c.fillRect(0, -z * 1.15, w, z * 2); c.shadowColor = 'transparent'; c.fillStyle = INK; c.fillText(txt, z * .7, z * .22); c.restore(); }
  function disc(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }
  function lift(c, b, y) { c.shadowColor = 'rgba(40,20,8,.35)'; c.shadowBlur = b; c.shadowOffsetY = y; } function flat(c) { c.shadowColor = 'transparent'; }
  function rnd(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function look(X, Y, t) { var i = 1; t = clamp(t, X[0], X[X.length - 1]); while (i < X.length - 1 && X[i] < t) i++; return mix(Y[i - 1], Y[i], (t - X[i - 1]) / (X[i] - X[i - 1])); }
  function tabs(root, draw) { var B = $$('button', root); function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(b.dataset.v); } B.forEach(function (b) { b.onclick = function () { pick(b); }; }); pick(B[0]); }
  // A picture that stays put while its steps scroll past. Returns the step being read and how far through it we are.
  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); var b = steps[n].getBoundingClientRect(); return [n, clamp((line - b.top) / (b.height * .7), 0, 1)]; }
  function near(e) { var b = e.getBoundingClientRect(); return b.bottom > -200 && b.top < innerHeight + 200; }
  function grow() { if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); }); }

  function blob(c, x, y, r, w, a) { c.beginPath(); for (var i = 0; i <= 60; i++) { var t = i / 60 * 6.2832, q = r * (1 + w * (.5 * Math.sin(t * 3 + a) + .35 * Math.sin(t * 5 - a * 1.7) + .15 * Math.sin(t * 8 + a * 2))); c.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)); } c.closePath(); }
  function dish(c, x, y, R) { c.save(); lift(c, R * .1, R * .05); disc(c, x, y, R * 1.06, CREAM); c.restore(); disc(c, x, y, R, '#1f5f6b'); c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); disc(c, x - R * .12, y - R * .16, R * .92, '#2a7480'); c.restore(); }
  function oil(c, x, y, r, die, seed) {   // die: 0 = whole film, 1 = nearly all dissolved
    if (r < .5) return; c.save(); lift(c, 5, 2); var g = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); g.addColorStop(0, '#ffdf8a'); g.addColorStop(.7, '#f2b632'); g.addColorStop(1, '#d6871c'); c.fillStyle = g; blob(c, x, y, r, .02 + .09 * die, seed); c.fill(); c.restore();
    if (die > .02) for (var i = 0; i < 26; i++) { var a = rnd(i + 5) * 6.28, d = Math.sqrt(rnd(i + 25)) * r * .86; disc(c, x + d * Math.cos(a), y + d * Math.sin(a), r * .15 * die * (.4 + rnd(i + 45)), '#2a7480'); } }
  var RD = 6.3, rad = function (A) { return Math.sqrt(A / Math.PI) / RD; };   // dish radius in cm; oil radius as a share of it

  /* 1. Opening picture: the drop falls and spreads as you scroll */
  var hero = $('.hero canvas');
  if (hero) jobs.push(function () { if (!near(hero)) return; var c = fit(hero, 2 / 3), b = hero.getBoundingClientRect(), q = calm ? .8 : clamp(.3 + (innerHeight * .2 - b.top) / innerHeight * 1.5, 0, 1), i, k; c.fillStyle = '#e7a98c'; c.fillRect(0, 0, 600, 400);
    for (i = 0; i < 10; i++) for (k = 0; k < 40; k++) disc(c, k * 16 + (i % 2) * 8, 400 - i * 14, 4.6 * (1 - i / 11), 'rgba(190,95,60,.4)');
    dish(c, 300, 232, 150); var s = ease((q - .2) / .8); if (q > .18) oil(c, 300, 232, mix(12, 112, s), 0, 1.2 + q * 2);
    for (i = 0; i < 16; i++) { var a = i / 16 * 6.283 + .2, d = mix(60, 133, Math.max(s, .25)), h = 9; c.save(); c.translate(300 + d * Math.cos(a), 232 + d * Math.sin(a)); c.rotate(a); c.strokeStyle = CREAM; c.lineWidth = 2; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(9, 3, 15, 0); c.stroke(); disc(c, 0, 0, h * .5, CREAM); c.restore(); }
    c.save(); lift(c, 10, 6); c.translate(388, 62 - q * 22); c.rotate(.62); c.fillStyle = CREAM; c.fillRect(-13, -110, 26, 122); c.fillStyle = '#f2b632'; c.fillRect(-8, -40, 16, 50); c.fillStyle = CREAM; c.beginPath(); c.moveTo(-13, 12); c.lineTo(13, 12); c.lineTo(4, 62); c.lineTo(-4, 62); c.fill(); c.fillStyle = '#800020'; c.fillRect(-17, -152, 34, 48); c.restore();
    if (q <= .18) { var f = ease(q / .18); c.save(); lift(c, 6, 5); disc(c, mix(343, 300, f), mix(118, 226, f), 11, '#f2b632'); c.restore(); } });

  /* 2. Clean water and soapy water side by side. Areas (cm2) against seconds, read from Fig. 3b (AOT, 2.6 mM). */
  var T = [0, 2, 4, 6, 8, 10, 15, 20, 25, 35, 45, 55, 65, 75, 85, 90, 95, 100, 105, 108, 112], A = [.3, 2.4, 7, 10.3, 15, 17, 21.5, 24, 26, 28.5, 29.5, 31, 31.5, 31, 29, 26, 22, 16, 12, 8.7, 0];
  var two = $('.two-dish');
  if (two) (function () { var cv = $('canvas', two), steps = $$('.step', two);
    jobs.push(function () { if (!near(two)) return; var s = reading(two, steps), n = s[0], k = calm ? 1 : s[1], t = n === 0 ? 0 : n === 1 ? 8 * k : n === 2 ? mix(8, 65, k) : mix(65, 112, k), c = fit(cv), H = c.H, R = Math.min(130, H / 2 - 44), y = H / 2 + 14; c.fillStyle = '#efe3cd'; c.fillRect(0, 0, 600, H);
      dish(c, 152, y, R); dish(c, 448, y, R); oil(c, 152, y, rad(.3) * R, 0, 2); oil(c, 448, y, rad(look(T, A, t)) * R, ease((t - 78) / 30), 1 + t / 40); tag(c, 'Clean water', 152, 26); tag(c, 'Soapy water', 448, 26); tag(c, Math.round(t) + ' s', 300, H - 24); });
  })();

  /* 3. Find the tipping point. CTAB, 5 microliter drops: concentration (mM) and widest area (cm2), read from Fig. 6a. */
  var toy = $('.toy');
  if (toy) (function () {
    var X = [.6, .7, .8, .9, 1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4], Y = [4, 2.8, 1.6, 1.6, 1.6, 2.7, 4.4, 5.6, 8.7, 10.1, 14.2, 17.3], cv = $('canvas', toy), s = $('.ctl input', toy) || $('input', toy), seen = {}, t0 = 0, cur = +s.value, run = 1, going = false, note = $('.note', toy);
    function count() { return Object.keys(seen).length; }
    function side(c, x, y, w, h, C) {   // the liquid from the side: soap at the surface, singles below, clumps above the tipping point
      c.save(); c.beginPath(); c.rect(x, y - 22, w, h + 22); c.clip(); c.fillStyle = '#2a7480'; c.fillRect(x, y, w, h); var i, j; function mol(px, py, a, L) { c.save(); c.translate(px, py); c.rotate(a); c.strokeStyle = '#f2c9a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, 3, L, 0); c.stroke(); disc(c, 0, 0, 4, CREAM); c.restore(); }
      for (i = 0; i < 20; i++) mol(x + 8 + i * (w - 12) / 19.4, y + 3, -1.57, 15);
      for (i = 0; i < Math.round(Math.min(C, 1.07) * 13); i++) mol(x + 16 + (w - 32) * rnd(i + 12), y + 24 + (h - 36) * rnd(i + 57), rnd(i) * 6.28, 13);
      var m = C > 1.07 ? Math.ceil((C - 1.07) / .055) : 0, P = [[.2, .4], [.75, .62], [.48, .75], [.85, .3], [.52, .36], [.18, .8]]; for (i = 0; i < Math.min(m, 6); i++) { var px = x + w * P[i][0], py = y + h * P[i][1]; disc(c, px, py, 21, '#2a7480'); for (j = 0; j < 11; j++) { var a = j / 11 * 6.283; mol(px + 17 * Math.cos(a), py + 17 * Math.sin(a), a + 3.1416, 13); } } c.restore(); }
    function paint() { var big = cv.clientWidth < 450, c = fit(cv, big ? 1.22 : .95), H = c.H, z = c.big ? 20 : 13, hh = 236, i; c.fillStyle = '#efe3cd'; c.fillRect(0, 0, 600, hh); c.fillStyle = '#f7f5f2'; c.fillRect(0, hh, 600, H - hh);
      dish(c, 150, 122, 96); var f = run; oil(c, 150, 122, rad(mix(.3, Y[cur], ease(f))) * 96, 0, cur + f); side(c, 312, 52, 262, 164, X[cur]); tag(c, 'From above', 80, 26); tag(c, 'From the side', 470, 26);
      var L = c.big ? 62 : 48, Rr = 578, B = H - (c.big ? 66 : 50), U = hh + (c.big ? 54 : 40), gx = function (v) { return mix(L, Rr, (v - .55) / .9); }, gy = function (v) { return mix(B, U, v / 18); }; c.font = z + 'px ' + FONT; c.fillStyle = INK; c.textAlign = 'right'; [0, 5, 10, 15].forEach(function (v) { c.fillText(v, L - 9, gy(v) + z * .35); c.fillStyle = '#ddd6cd'; c.fillRect(L, gy(v), Rr - L, 1); c.fillStyle = INK; }); c.textAlign = 'center'; [.6, .8, 1, 1.2, 1.4].forEach(function (v) { c.fillText(v.toFixed(1), gx(v), B + z * 1.5); }); c.fillText('Soap in the water (millimolar)', (L + Rr) / 2, B + z * 2.9); c.textAlign = 'left'; c.font = '700 ' + z + 'px ' + FONT; c.fillText('Widest spread (cm\u00b2)', 12, hh + z * 1.7);
      if (count() >= 12) { c.lineWidth = 2.5; c.strokeStyle = '#1f6f78'; c.beginPath(); c.moveTo(gx(.6), gy(3.9)); c.lineTo(gx(1.12), gy(.55)); c.stroke(); c.beginPath(); c.moveTo(gx(1.06), gy(0)); c.lineTo(gx(1.42), gy(17.3)); c.stroke(); c.setLineDash([5, 5]); c.beginPath(); c.moveTo(gx(1.07), B); c.lineTo(gx(1.07), U + 34); c.stroke(); c.setLineDash([]); tag(c, 'Tipping point: 1.07', gx(1.0), U + 22); }
      X.forEach(function (v, j) { if (seen[j]) disc(c, gx(v), gy(Y[j]), j === cur ? 8 : 6, j === cur ? '#800020' : '#a65a6b'); }); }
    function words() { var n = count(); $('.vv', toy).textContent = X[cur].toFixed(2) + ' mM'; s.setAttribute('aria-valuetext', X[cur] + ' millimolar'); note.textContent = n >= 12 ? 'Two straight lines fit the points. They cross where the soap starts to form clumps.' : (X[cur] < 1.07 ? 'Below the tipping point, the drop barely spreads.' : 'Above it, soap forms clumps and each extra bit makes the drop spread further.') + ' ' + n + ' of 12 points.'; }
    function loop(t) { if (!t0) t0 = t; run = clamp((t - t0) / 750, 0, 1); if (run >= 1 && !seen[cur]) { seen[cur] = 1; words(); } paint(); if (run < 1) requestAnimationFrame(loop); else going = false; }
    function drop() { t0 = 0; run = 0; words(); if (calm) { run = 1; seen[cur] = 1; words(); paint(); return; } if (!going) { going = true; requestAnimationFrame(loop); } }
    s.oninput = function () { cur = +s.value; drop(); }; $('.fire', toy).onclick = function () { X.forEach(function (v, i) { seen[i] = 1; }); words(); paint(); };
    seen[cur] = 1; words(); paint(); addEventListener('resize', paint); if (document.fonts) document.fonts.ready.then(paint);
  })();
  grow(); ask(); if (document.fonts) document.fonts.ready.then(ask);
})();
