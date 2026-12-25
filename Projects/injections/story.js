/* Interactive parts of the injections story. Numbers come from doi.org/10.1016/j.ijpharm.2021.120530. */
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

  function along(K, t) { for (var i = 1; i < K.length - 1 && K[i][0] < t; i++); var a = K[i - 1], b = K[i]; return mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))); }

  /* 1. Opening picture: scrolling pushes the plunger and fills the tissue */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero && !calm) (function () {
    var L = $$('[data-d]', hero), bol = $('.bol', hero), plg = $('.plg', hero), liq = $('.liq rect', hero);
    jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600, g = ease((y + .06) / .4); L.forEach(function (e) { var d = +e.dataset.d; e.style.translate = (px * d * 26 * k).toFixed(1) + 'px ' + ((-y * d * 220 + py * d * 14) * k).toFixed(1) + 'px'; }); bol.style.transform = 'scale(' + mix(.12, 1, Math.pow(g, .6)).toFixed(3) + ')'; plg.setAttribute('transform', 'translate(' + mix(-66, 60, g).toFixed(1) + ' 0)'); var w = mix(128, 2, g); liq.setAttribute('x', (-172 - w).toFixed(1)); liq.setAttribute('width', w.toFixed(1)); });
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; ask(); });
  })();

  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }

  /* Cutaway of skin, fat and muscle, with one injection. m: 0 skin, 1 fat, 2 muscle */
  var DER = 54, FAT = 80, MODE = [{ a: 15, d: 27, rx: 40, ry: 15 }, { a: 45, d: DER + 42, rx: 70, ry: 25 }, { a: 90, d: DER + FAT + 52, rx: 62, ry: 46 }], BLOB = []; for (var bi = 0; bi < 28; bi++) BLOB.push(1 + .16 * Math.sin(bi * 2.4) + .1 * Math.sin(bi * 5.1 + 1));
  function cut(c, w, H, Y, tx, m, slide, amt, labels) {   // slide 0..1 brings the syringe in; amt 0..1 is the liquid delivered
    var M = m < 0 ? null : MODE[m], z = c.big ? 17 : 13, i, x, y, bump = m === 0 ? 17 * Math.pow(amt, .7) : 0; function top(x) { return Y - bump * Math.exp(-Math.pow((x - tx) / 46, 2)); }
    c.fillStyle = '#cfe0dc'; c.fillRect(0, 0, w, H); c.save(); c.beginPath(); c.rect(0, 0, w, Y); c.clip(); dots(c, 'rgba(90,150,145,.3)', Y); c.restore();
    function band(off, col, follow) { c.save(); c.shadowColor = 'rgba(40,20,10,.3)'; c.shadowBlur = 6; c.shadowOffsetY = -2; c.fillStyle = col; c.beginPath(); c.moveTo(-10, H + 10); for (x = -10; x <= w + 10; x += 5) c.lineTo(x, (follow ? top(x) : Y) + off + (off > 20 ? 3 * Math.sin(x / 46 + off) : 0)); c.lineTo(w + 10, H + 10); c.fill(); c.restore(); }
    band(0, '#c1835f', 1); band(9, '#eab39a', 1); band(DER, '#f3d27a'); c.fillStyle = '#fbe7a6'; for (y = 0; y < 2; y++) for (x = -20 + y * 24; x < w + 20; x += 48) { c.beginPath(); c.ellipse(x, Y + DER + 24 + y * 32, 19, 12.5, (x % 7) * .04, 0, 7); c.fill(); }
    band(DER + FAT, '#a63a34'); c.strokeStyle = 'rgba(110,25,22,.6)'; c.lineWidth = 3; for (y = Y + DER + FAT + 16; y < H + 10; y += 14) { c.beginPath(); for (x = -10; x <= w + 10; x += 12) { if (x < 0) c.moveTo(x, y); else c.lineTo(x, y + 3 * Math.sin(x / 60 + y)); } c.stroke(); }
    if (M) {
      var ty = Y + M.d, g = Math.pow(amt, .42);
      if (amt > 0) { c.save(); c.fillStyle = '#23507c'; c.beginPath(); for (i = 0; i <= 28; i++) { var an = i / 28 * 6.2832, q = BLOB[i % 28] * (.92 + .08 * g), bx = tx + Math.cos(an) * M.rx * g * q, by = ty + Math.sin(an) * M.ry * g * q; if (i) c.lineTo(bx, by); else c.moveTo(bx, by); } c.fill(); if (m === 2) { c.strokeStyle = '#23507c'; c.lineWidth = 5; c.lineCap = 'round'; [-24, -8, 10, 26].forEach(function (o, k) { c.beginPath(); c.moveTo(tx - M.rx * g * (1.25 + .12 * k), ty + o * g); c.lineTo(tx + M.rx * g * (1.42 - .1 * k), ty + o * g + 3); c.stroke(); }); } c.restore(); }
      c.save(); c.translate(tx, ty); c.rotate(M.a * Math.PI / 180); c.translate(-(1 - slide) * 330, 0); var N = m === 0 ? 205 : m === 1 ? 185 : 215, nw = [1.8, 2.3, 3.2][m], B = 118, pl = mix(B - 14, 8, amt); c.fillStyle = '#76848d'; c.beginPath(); c.moveTo(0, nw); c.lineTo(-8, -nw); c.lineTo(-N, -nw); c.lineTo(-N, nw); c.fill();
      c.shadowColor = 'rgba(30,20,20,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 4; c.fillStyle = '#fffaf0'; c.fillRect(-N - B - 46 - pl + 8, -4, 46 + pl, 8); c.fillRect(-N - B - 48 + (B - 14 - pl) - 0, -17, 8, 34); c.fillStyle = 'rgba(240,250,251,.92)'; c.fillRect(-N - B, -13, B, 26); c.shadowColor = 'transparent'; c.fillStyle = '#23507c'; c.fillRect(-N - pl, -10, pl, 20); c.fillStyle = INK; c.fillRect(-N - pl - 9, -11, 9, 22); c.fillStyle = '#fffaf0'; c.fillRect(-N - B, -4, Math.max(0, B - pl - 9), 8); c.strokeStyle = CREAM; c.lineWidth = 3; c.strokeRect(-N - B, -13, B, 26); c.fillStyle = '#800020'; c.fillRect(-N, -6, 14, 12); c.fillStyle = '#fffaf0'; c.fillRect(-N - B - 5, -21, 7, 42); c.restore();
    }
    if (labels) { c.font = '700 ' + z + 'px ' + FONT; c.textAlign = 'right'; c.fillStyle = INK; c.fillText('Skin', w - 14, Y + 9 + (DER - 9) / 2 + z * .4); c.fillText('Fat', w - 14, Y + DER + FAT / 2 + z * .4); c.fillStyle = '#fff'; c.fillText('Muscle', w - 14, Y + DER + FAT + 42); c.textAlign = 'left'; }
  }

  /* Needle sizes against a hair, end on, one scale. Inner widths from the paper, outer widths are standard sizes (mm). */
  var hr = $('.hair');
  if (hr) (function () {
    var cv = $('canvas', hr), steps = $$('.step', hr), last = '', HAIR = .07, N = [{ g: 27, o: .413, i: .21, t: 'Skin' }, { g: 25, o: .514, i: .26, t: 'Fat' }, { g: 22, o: .718, i: .413, t: 'Muscle' }], X = [.62, 1.27, 2.08];
    function hairAt(c, x, y, r) { c.fillStyle = '#5b3322'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 5) { c.fillStyle = '#7d4a30'; c.beginPath(); c.arc(x, y, r * .84, 0, 7); c.fill(); c.fillStyle = '#3d2015'; c.beginPath(); c.arc(x, y, r * .2, 0, 7); c.fill(); } if (r > 40) { c.strokeStyle = 'rgba(61,32,21,.5)'; c.lineWidth = 2; for (var k = 1; k < 4; k++) { c.beginPath(); c.arc(x, y, r * (.2 + k * .16), 0, 7); c.stroke(); } } }
    function paint() {
      var b = hr.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(hr, steps), line = $('.stick', hr).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? 1 : clamp((line - q.top) / q.height, 0, 1), g = ease(f / .55), key = [n, g.toFixed(3), cv.clientWidth, cv.clientHeight].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, z = c.big ? 19 : 13, fin = 600 / 2.62, near = Math.min(H * .62 / .515, 640), hx = .16;
      // camera: S is units per mm, cx the point (mm) held at the middle of the picture
      var cam = [[Math.min(H * .5, 170) / HAIR, hx], [near, .42], [Math.min(near, 600 / 1.75), .82], [fin, 1.31], [fin, 1.31]], A = cam[Math.max(0, n - 1)], B = cam[n], S = n ? Math.exp(mix(Math.log(A[0]), Math.log(B[0]), g)) : B[0], cx = n ? 300 / S * 0 + mix(A[1], B[1], n === 1 ? ease(f / .3) : g) : B[1], Y = H * .47;
      function sx(m) { return 300 + (m - cx) * S; }
      c.fillStyle = '#cfe0dc'; c.fillRect(0, 0, 600, H); dots(c, 'rgba(90,150,145,.3)', H);
      N.forEach(function (d, k) { var show = n > k + 1 ? 1 : n === k + 1 ? ease((f - .05) / .4) : 0; if (show < .01) return; var x = sx(X[k]), R = d.o / 2 * S, r = d.i / 2 * S; c.save(); c.globalAlpha = show; c.shadowColor = 'rgba(30,20,20,.35)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = CREAM; c.beginPath(); c.arc(x, Y, R + 3, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#93a2ab'; c.beginPath(); c.arc(x, Y, R, 0, 7); c.fill(); c.fillStyle = '#b4c0c7'; c.beginPath(); c.arc(x - R * .05, Y - R * .06, R * .9, 0, 7); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.arc(x, Y, r + 2, 0, 7); c.fill(); c.fillStyle = n === 4 ? '#23507c' : '#14293a'; c.beginPath(); c.arc(x, Y, r, 0, 7); c.fill();
        var cnt = d.o / HAIR, fill = n > k + 1 ? 1 : clamp((f - .35) / .3, 0, 1); if (n < 4) for (var j = 0; j < Math.round(cnt); j++) if (j < fill * cnt) hairAt(c, x + (j - (Math.round(cnt) - 1) / 2) * d.o / Math.round(cnt) * S, Y, HAIR / 2 * S * .96);
        var ly = Y + R + z * 1.7; c.fillStyle = INK; c.textAlign = 'center'; c.font = '700 ' + z + 'px ' + FONT; c.fillText(d.g + ' gauge', x, ly); c.font = z + 'px ' + FONT; if (n < 4) c.fillText(d.o.toFixed(2) + ' mm', x, ly + z * 1.4); else { c.fillStyle = '#800020'; c.font = '700 ' + z * 1.15 + 'px ' + FONT; c.fillText(['15\u00d7', '6\u00d7', '1\u00d7'][k], x, ly + z * 1.6); } c.restore(); });
      hairAt(c, sx(hx), Y, HAIR / 2 * S); c.fillStyle = INK; c.textAlign = 'center'; c.font = '700 ' + z + 'px ' + FONT; c.fillText(n ? 'Hair' : 'One hair, 0.07 mm', sx(hx), Y + HAIR / 2 * S + z * 1.7); c.textAlign = 'left';
      if (n === 4) tag(c, 'Pressure needed to push water through', 300, 34);
    }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 2. Three depths, played by scrolling */
  var dp = $('.deep');
  if (dp) (function () {
    var cv = $('canvas', dp), steps = $$('.step', dp), last = '';
    function paint() { var b = dp.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(dp, steps), line = $('.stick', dp).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? 1 : clamp((line - q.top) / q.height, 0, 1), sl = ease(f / .28), am = clamp((f - .28) / .42, 0, 1), key = [n, sl.toFixed(3), am.toFixed(3), cv.clientWidth, cv.clientHeight].join(); if (key === last) return; last = key; var c = fit(cv), H = c.H, k = H / 330; c.scale(k, k); cut(c, 600 / k, 330, 104, 300 / k + [0, 60, 30, 0][n], n - 1, sl, am, 1); }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 3. Push the plunger. Force over time, read from Fig. 7a-c (no enzyme), in newtons. */
  var toy = $('.toy');
  if (toy) (function () {
    var cv = $('canvas', toy), F = [[[0, 0], [.12, 1.15], [.3, 1], [1, 2.2], [2, 3.65], [3, 4.95], [4, 6], [5, 6.8], [6, 7.5]], [[0, 0], [.13, 1.15], [.3, 1.05], [1, 1.75], [2, 2.5], [3, 2.9], [4, 3.1], [5, 3.2], [6, 3.2]], [[0, 0], [.25, 1.05], [.7, .88], [2, .8], [5, .79], [10, .77], [15, .75], [20, .69], [25, .57], [30, .4]]], END = [6, 6, 30], SAY = ['The skin stretched and pushed back harder the whole way.', 'Hard at first, then it leveled off as the fat made room.', 'One quick push to get going, then it almost gave itself.'], m = 0, t0 = -1, RUN = 4600;
    function force(t) { var K = F[m], i = 1; while (i < K.length - 1 && K[i][0] < t) i++; return mix(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1)); }
    function apple(c, x, y, r, f) { function shape() { c.beginPath(); c.moveTo(x, y - r * .72); c.bezierCurveTo(x + r * .5, y - r * 1.15, x + r * 1.15, y - r * .7, x + r, y + r * .1); c.bezierCurveTo(x + r * .9, y + r * .85, x + r * .4, y + r * 1.1, x, y + r * .88); c.bezierCurveTo(x - r * .4, y + r * 1.1, x - r * .9, y + r * .85, x - r, y + r * .1); c.bezierCurveTo(x - r * 1.15, y - r * .7, x - r * .5, y - r * 1.15, x, y - r * .72); } shape(); c.fillStyle = '#e4ded6'; c.fill(); if (f > .02) { c.save(); c.beginPath(); c.rect(x - r * 1.3, y + r * 1.1 - 2.1 * r * f, r * 2.6, 2.2 * r * f); c.clip(); shape(); c.fillStyle = '#c0392b'; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - r * .5, y - r * .25, r * .14, r * .3, .4, 0, 7); c.fill(); c.restore(); } c.strokeStyle = f > .95 ? '#5b3322' : '#c9c1b7'; c.lineWidth = r * .14; c.beginPath(); c.moveTo(x, y - r * .65); c.lineTo(x + r * .12, y - r * 1.15); c.stroke(); if (f > .95) { c.fillStyle = '#4f7f4a'; c.beginPath(); c.ellipse(x + r * .42, y - r * 1.08, r * .32, r * .14, -.4, 0, 7); c.fill(); } }
    function paint(p) {   // p 0..1 through the shot
      var c = fit(cv, cv.clientWidth < 450 ? .86 : .56), H = c.H, W = 410, k = H / 336, t = p * END[m], f = p > 0 ? force(t) : 0, z = c.big ? 20 : 13; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.scale(k, k); cut(c, W / k, 336, 108, W / k * (c.big ? [.5, .42, .38] : [.66, .62, .5])[m], m, 1, p, 1); c.restore();
      c.fillStyle = '#f7f5f2'; c.fillRect(W, 0, 600 - W, H); c.fillStyle = INK; c.font = '700 ' + z + 'px ' + FONT; c.textAlign = 'center'; c.fillText('Force needed', (W + 600) / 2, c.big ? 32 : 24); var T = c.big ? 84 : 62, gap = (H - T - 14) / 4, r = Math.min(gap * .36, 34); for (var i = 0; i < 8; i++) { var row = 3 - (i >> 1); apple(c, (W + 600) / 2 + (i % 2 ? 1 : -1) * (r * 1.3), T + row * gap + r * .4, r, clamp(f - i, 0, 1)); } c.textAlign = 'left'; if (p > 0) tag(c, (END[m] > 10 ? Math.round(t) : t.toFixed(1)) + ' s', c.big ? 66 : 54, 34);
      $('.big', toy).textContent = (p > 0 ? f : force(END[m])).toFixed(1) + ' N';
    }
    function done() { var v = force(END[m]), pk = m === 2 ? 1.05 : v; paint(1); $('.big', toy).textContent = pk.toFixed(1) + ' N'; $('.sub', toy).textContent = m === 2 ? 'at the most, about one small apple' : 'at the end, about ' + (m ? 'three' : 'seven and a half') + ' small apples'; $('.note', toy).textContent = SAY[m]; }
    function loop(n) { if (t0 < 0) return; var p = (n - t0) / RUN; if (p < 1) { paint(Math.max(.001, p)); requestAnimationFrame(loop); } else { t0 = -1; done(); } }
    function fire() { if (calm) { done(); return; } $('.sub', toy).textContent = 'on the plunger'; $('.note', toy).textContent = ''; var run = t0 >= 0; t0 = performance.now(); if (!run) requestAnimationFrame(loop); }
    $('.fire', toy).onclick = fire; tabs($('.tabs', toy), function (v) { m = +v; if (toy.dataset.on) fire(); }); toy.dataset.on = 1; if (calm) done(); else { paint(0); $('.big', toy).textContent = '0 N'; $('.sub', toy).textContent = 'Ready when you are'; }
    if (window.IntersectionObserver && !calm) { var once = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { once.disconnect(); if (t0 < 0) setTimeout(fire, 500); } }, { threshold: .6 }); once.observe(cv); }
    addEventListener('resize', function () { if (t0 < 0) done(); }); if (document.fonts) document.fonts.ready.then(function () { if (t0 < 0 && !calm) { paint(0); $('.big', toy).textContent = '0 N'; } });
  })();

  /* 4. The bet */
  var bet = $('.bet'); if (bet) $$('button', bet).forEach(function (b) { b.onclick = function () { $$('button', bet).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $('.ans', bet).hidden = false; $('.msg', bet).textContent = b.dataset.g === 'l' ? 'You\u2019re right. The thickest liquid met about a tenth of the push-back that water did.' : 'We expected that too, but it was less. The thickest liquid met about a tenth of the push-back that water did.'; }; });

  /* 5. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
