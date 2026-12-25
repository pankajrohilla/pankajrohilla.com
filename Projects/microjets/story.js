/* Interactive parts of the microjets story. Numbers come from
   doi.org/10.1016/j.ijpharm.2020.119714 (laser) and doi.org/10.1007/s00348-023-03625-8 (spark). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var jobs = [], due = false, CREAM = '#fbf5e9', INK = '#1d1713', LIQ = '#3f97c6', NIGHT = '#14293a';
  function frame() { due = false; jobs.forEach(function (f) { f(); }); }
  function ask() { if (!due) { due = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);
  function fit(cv, ratio) { var w = cv.clientWidth, h = ratio ? Math.round(w * ratio) : cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } var k = w / 600; c.setTransform(r * k, 0, 0, r * k, 0, 0); c.big = k < .75; c.H = h / k; return c; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function tag(c, txt, x, y) { var z = c.big ? 21 : 15; c.save(); c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; var w = c.measureText(txt).width + z * 1.4; c.translate(x, y); c.rotate(-.012); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = CREAM; c.fillRect(0, -z * 1.15, w, z * 2); c.shadowColor = 'transparent'; c.fillStyle = INK; c.fillText(txt, z * .7, z * .22); c.restore(); }
  function star(c, x, y, R, n, col, seed) { var r = rng(seed || 5); c.beginPath(); for (var i = 0; i < n * 2; i++) { var a = i / n * Math.PI, q = i % 2 ? R * .52 : R * (.8 + r() * .35); if (i) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + q, y); } c.closePath(); c.fillStyle = col; c.fill(); }
  function dots(c, col, H) { c.fillStyle = col; for (var i = 0; i < 9; i++) for (var k = 0; k < 40; k++) { c.beginPath(); c.arc(k * 16 + (i % 2) * 8, H - i * 14, 4.6 * (1 - i / 10), 0, 7); c.fill(); } }
  function tabs(root, draw) { var B = $$('button', root); function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(b.dataset.v); } B.forEach(function (b) { b.onclick = function () { pick(b); }; }); pick(B[0]); }

  /* 1. Opening picture: the flash, the bubble and the jet follow the scroll */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero) {
    var L = $$('[data-d]', hero), jet = $('.jet', hero), bub = $('.hbub', hero), fl = $('.flash', hero);
    if (calm) { bub.style.transform = 'none'; jet.style.transform = 'none'; } else {
      jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600; L.forEach(function (e) { var d = +e.dataset.d; e.style.translate = (px * d * 26 * k).toFixed(1) + 'px ' + ((-y * d * 300 + py * d * 14) * k).toFixed(1) + 'px'; }); var g = ease((y + .04) / .3); jet.style.transform = 'scaleX(' + (.16 + .84 * g).toFixed(3) + ')'; bub.style.transform = 'scale(' + (.35 + .65 * g).toFixed(3) + ')'; fl.style.transform = 'scale(' + (1 - .55 * g).toFixed(3) + ')'; });
      hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; ask(); });
    }
  }

  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }

  /* 2. One laser shot, played by scrolling. Tube, tip and distances to scale; times and speed as filmed (0.5 mm tube, laser focused 4 mm in). */
  var shot = $('.shot1');
  if (shot) (function () {
    var cv = $('canvas', shot), steps = $$('.step', shot), last = '', r = rng(17), D = [], i; for (i = 0; i < 26; i++) D.push([r(), r() - .5, r()]);
    function paint() {
      var b = shot.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(shot, steps), line = $('.stick', shot).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? 1 : clamp((line - q.top) / q.height, 0, 1);
      var t = [0, 0, mix(0, 20, ease(f / .7)), mix(20, 110, ease(f / .75)), mix(110, 200, ease(f / .7))][n], pre = n === 0 ? 0 : n === 1 ? ease(f / .3) : 1, key = [n, t.toFixed(2), pre.toFixed(2), cv.clientWidth, cv.clientHeight].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, S = 31, X0 = 172, Y = H * .52, R = .25 * S, O = 1.5 * S, fx = X0 - 4 * S; c.fillStyle = NIGHT; c.fillRect(0, 0, 600, H); dots(c, 'rgba(70,110,140,.35)', H);
      // glass tube, cut from pale paper
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 6; c.fillStyle = CREAM; c.fillRect(-10, Y - O - 4, X0 + 14, O * 2 + 8); c.restore(); c.fillStyle = '#a9c9d6'; c.fillRect(-10, Y - O, X0 + 10, O * 2); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-10, Y - O + 6, X0 + 10, 5); c.fillRect(-10, Y + O - 14, X0 + 10, 3);
      c.fillStyle = CREAM; c.fillRect(-10, Y - R - 2, X0 + 10, R * 2 + 4); c.fillStyle = NIGHT; c.fillRect(X0 - 7, Y - R, 8, R * 2);
      var g = ease(t / 120), men = R * .9 * (1 - ease(t / 12)); c.fillStyle = LIQ; c.beginPath(); c.moveTo(-10, Y - R); c.lineTo(X0, Y - R); c.quadraticCurveTo(X0 - men * 2, Y, X0, Y + R); c.lineTo(-10, Y + R); c.fill();
      if (t > 0) {   // jet: a thin fast tip, then a thicker, slower column pushed out by the bubble
        var tip = X0 + .075 * t * S, col = X0 + ease((t - 25) / 175) * 3.6 * S, brk = ease((t - 135) / 60), W = [], m = 46; for (i = 0; i <= m; i++) { var x = mix(X0, tip, i / m), u = (x - X0) / S, thick = x < col ? mix(R * 1.05, R * .7, (x - X0) / Math.max(1, col - X0)) * ease((t - 14) / 40) : 0, thin = .05 * S / 2 * mix(1.7, .75, i / m) + .6, w = Math.max(thin, thick * Math.min(1, (col - x) / 16 + .001)); if (i > m - 3) w *= (m - i) / 3 + .15; if (brk && x > col) w *= 1 - brk * (.5 + .5 * Math.sin(u * 5.2 + 1)); W.push([x, Math.max(0, w)]); }
        c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = '#8fd0ee'; c.beginPath(); W.forEach(function (p, i) { if (i) c.lineTo(p[0], Y - p[1]); else c.moveTo(p[0], Y - p[1]); }); W.slice().reverse().forEach(function (p) { c.lineTo(p[0], Y + p[1]); }); c.closePath(); c.fill(); c.restore();
        if (brk) { c.fillStyle = '#c9ecfa'; D.forEach(function (d) { c.globalAlpha = brk; c.beginPath(); c.arc(mix(col, tip, d[0]), Y + d[1] * 16 * brk, 1 + d[2] * 1.8, 0, 7); c.fill(); }); c.globalAlpha = 1; }
        var a = mix(.35, 3.5, g) * S / 2 * (1 - .45 * ease((t - 140) / 60)), hh = Math.min(R - .8, a); c.fillStyle = CREAM; c.beginPath(); c.ellipse(fx + a * .55, Y, a, hh, 0, 0, 7); c.fill();
      }
      if (pre > 0 && t < 26) { var al = pre * (1 - ease((t - 10) / 16)); c.save(); c.globalAlpha = al; c.fillStyle = 'rgba(120,255,140,.55)'; c.beginPath(); c.moveTo(fx - 34, -5); c.lineTo(fx + 34, -5); c.lineTo(fx + 2, Y); c.lineTo(fx - 2, Y); c.fill(); star(c, fx, Y, 40, 12, '#ef5a34'); star(c, fx, Y, 23, 10, '#fff3c9', 8); c.restore(); }
      if (t > 0 && t < 22) { c.strokeStyle = 'rgba(255,255,255,' + (.8 * (1 - t / 22)) + ')'; c.lineWidth = 2; var wv = fx + ease(t / 9) * 4 * S; c.beginPath(); c.moveTo(wv, Y - R); c.quadraticCurveTo(wv + 6, Y, wv, Y + R); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.fillStyle = '#fff'; c.lineWidth = 1.5; c.font = (c.big ? 18 : 12) + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; for (i = 0; i <= 12; i += 4) { var tx = X0 + i * S; c.beginPath(); c.moveTo(tx, H - 34); c.lineTo(tx, H - 26); c.stroke(); c.fillText(i + (i === 12 ? ' mm' : ''), tx, H - 10); } c.textAlign = 'left';
      tag(c, n === 0 ? 'Before the flash' : n === 1 ? 'Flash!' : (t / 1000).toFixed(2) + ' ms', c.big ? 300 : 440, 36);
    }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 3. Fire a spark. Speeds are averages from the paper; drawn to scale and slowed 1,000 times. */
  var sp = $('.spark');
  if (sp) (function () {
    var cv = $('canvas', sp), s = $('input', sp), V = [30, 45, 60], liq = 'w', D = { w: [[12, 1, 'A thin jet forms, then breaks into drops smoothly.'], [24, 1, 'Faster, with a thicker column behind the thin tip.'], [40, 0, 'The bubble collapses so violently that it cuts the jet into drops.']], g: [[20, 1, 'A slender jet that holds together longer than water.'], [34, 1, 'Fast and still slender, and it breaks up later than water.'], [49, 0, 'The bubble shoves out a thick column that falls apart.']], h: [[21, 1, 'Thick liquid, but a fast and slender jet.'], [42, 0, 'A short thin tip, then a thick column that falls apart.'], [62, 0, 'The fastest jet we saw, but the bubble blows it up like a balloon and it shatters.']] }, t0 = -1, r = rng(31), P = [], i;
    for (i = 0; i < 90; i++) P.push([r(), r() - .5, r(), r()]);
    function cur() { return D[liq][+s.value]; }
    function paint(t) {   // t in real milliseconds
      var c = fit(cv, cv.clientWidth < 450 ? .95 : .72), H = c.H, S = 8.6, X = 300, Y0 = 96, d = cur(), v = d[0], ok = d[1], pw = +s.value; c.fillStyle = NIGHT; c.fillRect(0, 0, 600, H); dots(c, 'rgba(70,110,140,.35)', H);
      var Ri = 1.6 * S, Ro = 3.15 * S, Lm = 3 * S, sy = Y0 - Lm, col = { w: '#8fd0ee', g: '#a7d3c4', h: '#f0c987' }[liq];
      if (t > 0) {
        var len = Math.min(v * t * S, H), tw = (ok ? .16 : .2) * S, cl = Math.min(len, len * (.16 + .13 * pw)), cw = Ri * (.34 + .22 * pw + (ok ? 0 : .1)), frag = ok ? ease((v * t - 20) / 30) * .55 : ease((t - (liq === 'h' && pw === 2 ? .7 : .35)) / .5), bal = liq === 'h' && pw === 2 ? Math.sin(clamp(t / .7, 0, 1) * Math.PI) : 0, M = 70, A = []; for (i = 0; i <= M; i++) { var u = i / M, y = Y0 + u * len, wv = y < Y0 + cl ? mix(cw, tw * 1.5, Math.pow((y - Y0) / Math.max(1, cl), 1.6)) : tw * mix(1.2, .6, u); if (bal) wv += bal * Ri * 1.1 * Math.exp(-Math.pow((u - .22) / .1, 2)); if (frag) wv *= clamp(1 - frag * (1.05 + .9 * Math.sin(y * .33 + t * 3) * (ok ? 1 : 1.2)), 0, 1.2); if (i > M - 3) wv *= (M - i) / 3 + .1; A.push([y, Math.max(0, wv)]); }
        c.save(); c.fillStyle = col; c.beginPath(); A.forEach(function (p, i) { if (i) c.lineTo(X - p[1], p[0]); else c.moveTo(X - p[1], p[0]); }); A.slice().reverse().forEach(function (p) { c.lineTo(X + p[1], p[0]); }); c.closePath(); c.fill(); if (frag) P.forEach(function (p) { c.globalAlpha = frag; c.beginPath(); c.arc(X + p[1] * (ok ? 7 : 44) * frag * (.3 + p[0]), Y0 + p[0] * len, 1 + p[2] * (ok ? 1.8 : 3), 0, 7); c.fill(); }); c.restore();
      }
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = CREAM; c.fillRect(X - Ro - 4, -10, Ro * 2 + 8, Y0 + 13); c.restore(); c.fillStyle = '#a9c9d6'; c.fillRect(X - Ro, -10, Ro * 2, Y0 + 10); c.fillStyle = CREAM; c.fillRect(X - Ri - 2, -10, Ri * 2 + 4, Y0 + 10); c.fillStyle = col; c.beginPath(); c.moveTo(X - Ri, -10); c.lineTo(X + Ri, -10); c.lineTo(X + Ri, Y0); c.quadraticCurveTo(X, Y0 - (t > 0 ? 0 : 12), X - Ri, Y0); c.fill();
      var bu = t > 0 ? Math.sin(clamp(t / (.45 + .15 * pw), 0, 1) * Math.PI) : 0; if (bu > .02) { c.fillStyle = CREAM; c.beginPath(); c.ellipse(X, sy, Math.min(Ri - 1, Ri * bu * 1.3), Ri * bu * (.7 + .45 * pw), 0, 0, 7); c.fill(); }
      c.strokeStyle = '#c98a2b'; c.lineWidth = .8 * S; c.beginPath(); c.moveTo(X - 120, sy - 16); c.lineTo(X - 2, sy); c.moveTo(X + 120, sy - 16); c.lineTo(X + 2, sy); c.stroke(); [-1, 1].forEach(function (m) { c.beginPath(); c.arc(X + m * 122, sy - 16, 15, 0, 7); c.fillStyle = m < 0 ? '#23507c' : '#800020'; c.fill(); c.strokeStyle = CREAM; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff'; c.font = '700 22px Georgia, serif'; c.textAlign = 'center'; c.fillText(m < 0 ? '\u2212' : '+', X + m * 122, sy - 9); }); c.textAlign = 'left';
      if (t > 0 && t < .3) { c.globalAlpha = 1 - t / .3; var z = 24 + 12 * pw; star(c, X, sy, z, 12, '#ef5a34'); star(c, X, sy, z * .58, 10, '#fff3c9', 8); c.globalAlpha = 1; }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.fillStyle = '#fff'; c.lineWidth = 1.5; c.font = (c.big ? 18 : 12) + 'px "Libre Baskerville", Georgia, serif'; for (i = 10; Y0 + i * S < H - 8; i += 10) { c.beginPath(); c.moveTo(16, Y0 + i * S); c.lineTo(26, Y0 + i * S); c.stroke(); c.fillText(i + ' mm', 32, Y0 + i * S + 4); }
      if (t > 0) tag(c, t.toFixed(1) + ' ms', c.big ? 460 : 494, 36);
    }
    function loop(n) { var t = (n - t0) / 1000; if (t0 < 0) return; paint(Math.min(t, 2)); if (t < 2) requestAnimationFrame(loop); else t0 = -1; }
    function fire() { var d = cur(); $('.big', sp).textContent = d[0] + ' m/s'; $('.sub', sp).textContent = d[1] ? 'Holds together' : 'Breaks apart'; $('.note', sp).textContent = d[2]; if (calm) { paint(.8); return; } var run = t0 >= 0; t0 = performance.now(); if (!run) requestAnimationFrame(loop); }
    s.oninput = function () { $('.vv', sp).textContent = V[+s.value] + ' volts'; s.setAttribute('aria-valuetext', V[+s.value] + ' volts'); fire(); };
    $('.fire', sp).onclick = fire; tabs($('.tabs', sp), function (v) { liq = v; if (sp.dataset.on) fire(); }); $('.vv', sp).textContent = '30 volts'; var d0 = cur(); $('.big', sp).textContent = d0[0] + ' m/s'; $('.sub', sp).textContent = 'Holds together'; $('.note', sp).textContent = d0[2]; paint(calm ? .8 : 0); sp.dataset.on = 1;
    if (window.IntersectionObserver && !calm) { var once = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { once.disconnect(); setTimeout(fire, 400); } }, { threshold: .6 }); once.observe(cv); }
    addEventListener('resize', function () { if (t0 < 0) paint(calm ? .8 : 0); }); if (document.fonts) document.fonts.ready.then(function () { if (t0 < 0) paint(calm ? .8 : 0); });
  })();

  /* 4. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
