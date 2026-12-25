/* Interactive parts of the tattooing story. Numbers come from doi.org/10.1007/s12650-021-00816-5. */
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

  /* 1. Opening picture: the pen draws the flower as you scroll */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero) (function () {
    var ink = $('.ink', hero), pen = $('.pen', hero), sheet = $('.sheet', hero), ndl = $('.ndl', hero), len = ink.getTotalLength(), last = -1; ink.style.strokeDasharray = len + ' ' + len;
    function put(f, sy) { var p = ink.getPointAtLength(len * f), k = hero.clientWidth / 600; ink.style.strokeDashoffset = (len * (1 - f)).toFixed(1); pen.style.transform = 'translate(' + ((p.x - 6) * k + px * 8 * k).toFixed(1) + 'px,' + ((p.y - 414) * k + sy).toFixed(1) + 'px)'; if (f !== last) { ndl.setAttribute('transform', 'translate(0 ' + ((Math.round(f * 260) % 2) * 5 - 3) + ')'); last = f; } }
    if (calm) { put(1, 0); return; }
    // the pen is drawn in the same 600 x 400 space as the arm
    jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600, sy = -y * 60 * k; sheet.style.translate = '0 ' + sy.toFixed(1) + 'px'; $('.dots', hero).style.translate = '0 ' + (-y * 12 * k).toFixed(1) + 'px'; put(clamp(.12 + (y + .04) / .36, .12, 1), sy); });
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; ask(); });
  })();

  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }

  /* The gel in profile. S: units per mm; surf: how far the surface is bent (mm, down is positive); tip: needle depth (mm) */
  var GAP = .36, AIR = '#1f6f78', GEL = '#f5dfa6';
  function gel(c, X, Y, S, x0, x1, H, o) {
    function sy(x) { var u = (x - X) / (S * 1.15); return Y + o.surf * S * Math.exp(-u * u * u * u); }
    c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip(); c.fillStyle = AIR; c.fillRect(x0, 0, x1 - x0, H); dots(c, 'rgba(10,60,68,.5)', Y);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 9; c.fillStyle = GEL; c.beginPath(); c.moveTo(x0 - 10, H + 10); for (var x = x0 - 10; x <= x1 + 10; x += 4) c.lineTo(x, sy(x)); c.lineTo(x1 + 10, H + 10); c.fill(); c.restore();
    for (var i = -2; i <= 2; i++) { var cx = X + i * GAP * S, top = sy(cx), h = o.holes[i + 2] || o.holes; if (h.d > .01) { c.fillStyle = '#fff8e2'; spike(cx, top, h.w * S, h.d * S, 0); } if (h.f > .01) { c.fillStyle = o.ink; spike(cx, top, h.w * S * (h.k || 1), h.f * S, h.r || 0); } }
    if (o.film) { c.strokeStyle = o.ink; c.lineWidth = o.film * S; c.beginPath(); for (x = X - 1.25 * S; x <= X + 1.25 * S; x += 4) { if (x === X - 1.25 * S) c.moveTo(x, sy(x) - o.film * S / 2); else c.lineTo(x, sy(x) - o.film * S / 2); } c.lineCap = 'round'; c.stroke(); }
    if (o.tip !== null) for (i = -2; i <= 2; i++) needle(X + i * GAP * S, Y + o.tip * S, o.wet);
    if (o.tip !== null) { c.fillStyle = '#fffaf0'; c.fillRect(X - GAP * 2.9 * S, Y + o.tip * S - 1.75 * S - H, GAP * 5.8 * S, H); c.fillStyle = 'rgba(29,23,19,.12)'; c.fillRect(X - GAP * 2.9 * S, Y + o.tip * S - 1.83 * S, GAP * 5.8 * S, .08 * S); }
    c.restore();
    function spike(x, y, w, d, wob) { c.beginPath(); c.moveTo(x - w / 2, y - 1); c.bezierCurveTo(x - w * (.42 + wob), y + d * .45, x - w * (.2 + wob), y + d * .8, x, y + d); c.bezierCurveTo(x + w * (.2 + wob), y + d * .8, x + w * (.42 + wob), y + d * .45, x + w / 2, y - 1); c.fill(); }
    function needle(x, y, wet) { var w = .15 * S; function shape(g, up) { c.beginPath(); c.moveTo(x, y + g); c.lineTo(x + w + g, y - S * .95); c.lineTo(x + w + g, y - up * S); c.lineTo(x - w - g, y - up * S); c.lineTo(x - w - g, y - S * .95); c.closePath(); c.fill(); } c.fillStyle = '#c3cdd3'; shape(0, 1.8); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - w * .55, y - 1.7 * S, w * .4, .75 * S); if (wet) { c.save(); c.beginPath(); c.rect(x - S, y - 1.8 * S, 2 * S, (1.8 - .55 * (1 - wet)) * S); c.clip(); c.globalAlpha = .82; c.fillStyle = o.ink; shape(1, 1.45); c.restore(); } }
  }
  function along(K, t) { for (var i = 1; i < K.length - 1 && K[i][0] < t; i++); var a = K[i - 1], b = K[i]; return mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))); }

  /* 2. One poke, played by scrolling. Moments follow the filmed poke at 60 Hz (Fig. 3). */
  var pk = $('.poke');
  if (pk) (function () {
    var cv = $('canvas', pk), steps = $$('.step', pk), last = '', TIP = [[-3, -1.05], [0, 0], [6.9, 1.15], [8.1, .85], [13, -.3], [17.25, -1.05]], SUR = [[-3, 0], [0, 0], [3, .42], [5, .3], [6.9, .04], [9, 0], [12.6, -.24], [14.6, 0], [18, 0]];
    function paint() {
      var b = pk.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(pk, steps), line = $('.stick', pk).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? 1 : clamp((line - q.top) / q.height, 0, 1);
      var t = [mix(-3, -1.4, ease(f)), mix(-1.4, 4, ease(f / .75)), mix(4, 6.9, ease(f / .7)), mix(6.9, 13, ease(f / .8)), mix(13, 17.25, ease(f / .6))][n]; if (calm) t = [-2, 3, 6.9, 10, 17.25][n]; var key = [t.toFixed(2), cv.clientWidth, cv.clientHeight].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, S = Math.min(112, H * .39), Y = H * .5, tip = along(TIP, t), shrink = ease((t - 7) / 6), deep = t > 6.9 ? 1.15 : 0, fill = ease((t - 13.6) / 3.4), hole = { d: deep * .86, w: mix(.3, .13, shrink), f: fill * .42, k: .95 };
      gel(c, 300, Y, S, 0, 600, H, { surf: along(SUR, t), tip: tip, wet: .55, ink: INK, holes: hole, film: t > 7 ? .05 * ease((t - 7) / 3) : 0 });
      c.fillStyle = INK; c.font = (c.big ? 19 : 13) + 'px ' + FONT; c.fillText('Clear gel', 18, H - 16); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(582 - S, H - 22); c.lineTo(582, H - 22); c.stroke(); c.textAlign = 'center'; c.fillText('1 mm', 582 - S / 2, H - 30); c.textAlign = 'left';
      tag(c, t < 0 ? 'Before the poke' : t.toFixed(1) + ' ms', c.big ? 490 : 520, 36);
    }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 3. Poke the gel. Nanoliters of water left after 1 to 50 pokes, read from Fig. 5b. */
  var toy = $('.toy');
  if (toy) (function () {
    var cv = $('canvas', toy), V = [0, 1, 4.5, 11.5, 16.5, 21, 25.5, 29, 33, 34.5, 36.5, 38.5, 41, 43, 44.5, 45.5, 49.5, 50, 50.5, 51.5, 53.5, 54, 54.5, 55, 57.5, 59, 61, 61, 62, 63, 63, 64, 65, 66, 68.5, 71, 72.5, 71.5, 71.5, 72.5, 75, 74.5, 75, 76.5, 77, 77.5, 79, 80, 80.5, 81, 82], n = 0, goal = 0, t0 = 0, busy = false, one = $('.one', toy), all = $('.all', toy);
    function paint(ph) {   // ph 0..1 through one poke
      var c = fit(cv, cv.clientWidth < 450 ? .8 : .58), H = c.H, big = c.big, split = 330, S = 104, Y = H * .5, down = ph < 0 ? 0 : Math.sin(Math.PI * ph), shown = ph >= 0 && ph < .6 ? n - 1 : n, v = V[Math.max(0, shown)], q = Math.pow(v / 82, .62), holes = [0, 1, 2, 3, 4].map(function (i) { var j = [1.04, .93, 1, .9, 1.02][i]; return { d: 0, w: mix(.1, .3, q) * j, f: v ? mix(.14, 1.02, q) * j : 0 }; });
      gel(c, split / 2, Y, S, 0, split, H, { surf: down * .16 * (ph < .5 ? 1 : -.7), tip: mix(-.95, 1.05, down), wet: mix(.35, 1, Math.min(1, n / 6)), ink: '#23507c', holes: holes, film: v ? .04 : 0 });
      c.fillStyle = '#f7f5f2'; c.fillRect(split, 0, 600 - split, H); var z = big ? 20 : 13, L = split + (big ? 48 : 44), R = 584, T = big ? 92 : 58, B = H - (big ? 58 : 44); function X(i) { return mix(L, R, i / 50); } function Yv(x) { return mix(B, T, x / 90); }
      c.font = '700 ' + z + 'px ' + FONT; c.fillStyle = INK; c.fillText('Left inside', split + 14, big ? 34 : 24); c.font = z + 'px ' + FONT; c.fillText('(nanoliters)', split + 14, big ? 60 : 41); c.textAlign = 'right'; c.strokeStyle = '#d8d2ca'; c.lineWidth = 1; [0, 40, 80].forEach(function (g) { c.beginPath(); c.moveTo(L, Yv(g)); c.lineTo(R, Yv(g)); c.stroke(); c.fillText(g, L - 7, Yv(g) + z * .35); }); c.textAlign = 'center'; [10, 30, 50].forEach(function (g) { c.fillText(g, X(g) - (g === 50 ? z * .5 : 0), B + z * 1.5); }); if (!big) c.fillText('Pokes', X(20), B + z * 1.5); else c.fillText('Pokes', (L + R) / 2, B + z * 2.7); c.textAlign = 'left';
      for (var i = 1; i <= 50; i++) { c.beginPath(); c.arc(X(i), Yv(V[i]), i === shown ? 6 : 3.4, 0, 7); c.fillStyle = i > shown ? 'rgba(29,23,19,.1)' : i === shown ? '#800020' : '#23507c'; c.fill(); }
    }
    function words() { $('.big', toy).textContent = Math.round(V[n]) + ' nL'; $('.sub', toy).textContent = n ? 'after ' + n + (n === 1 ? ' poke' : ' pokes') : 'Nothing in the gel yet'; $('.note', toy).textContent = !n ? 'Press a button to start.' : n < 4 ? 'Barely a trace. The needles are only just getting wet.' : n <= 10 ? 'Filling fast now. Each poke adds a few nanoliters.' : n < 50 ? 'Slower now. Each poke adds about one nanoliter.' : 'That is about one six-hundredth of a drop, from about one second of tattooing.'; one.disabled = all.disabled = n >= 50; }
    function loop(k) { var D = goal - n > 0 || goal === 50 && n > 12 ? 90 : goal === 50 ? 170 : 420, ph = (k - t0) / D; if (ph >= 1) { if (n < goal) { n++; words(); t0 = k; ph = 0; } else { busy = false; paint(-1); return; } } paint(ph); requestAnimationFrame(loop); }
    function go(g) { goal = Math.min(50, g); if (calm) { n = goal; words(); paint(-1); return; } if (busy) return; busy = true; n++; words(); t0 = performance.now(); requestAnimationFrame(loop); }
    one.onclick = function () { go(Math.max(goal, n) + 1); }; all.onclick = function () { go(50); }; $('.zero', toy).onclick = function () { n = goal = 0; busy = false; words(); paint(-1); };
    words(); paint(-1); addEventListener('resize', function () { if (!busy) paint(-1); }); if (document.fonts) document.fonts.ready.then(function () { if (!busy) paint(-1); });
  })();

  /* 4. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
