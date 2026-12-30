/* Interactive parts of the needle-free jet injection story. Numbers come from
   doi.org/10.1016/j.jddst.2019.101167 (fluids), doi.org/10.1016/j.ijpharm.2019.118503 (gel),
   doi.org/10.1016/j.jddst.2020.102043 (pressing force, skin) and doi.org/10.1016/j.ijpharm.2021.120547 (bubbles). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var jobs = [], due = false, BLUE = '#8fd0ee', DEEP = '#2f86b8', CREAM = '#fbf5e9', INK = '#1d1713';
  function frame() { due = false; jobs.forEach(function (f) { f(); }); }
  function ask() { if (!due) { due = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);
  function fit(cv, ratio) { var w = cv.clientWidth, h = ratio ? Math.round(w * ratio) : cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } var k = w / 600; c.setTransform(r * k, 0, 0, r * k, 0, 0); c.big = k < .75; c.H = h / k; return c; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var nozzle = new Image(); nozzle.src = 'nfji/nozzle.webp'; nozzle.onload = function () { redraw.forEach(function (f) { f(); }); ask(); }; var redraw = [];
  var tissue = new Image(); tissue.src = 'skin/layers.webp'; tissue.onload = nozzle.onload;
  function drawNozzle(c, x, y, w) { if (!nozzle.naturalWidth) return; var h = w * 1458 / 810; c.save(); c.shadowColor = 'rgba(30,18,10,.45)'; c.shadowBlur = 8; c.shadowOffsetX = 3; c.shadowOffsetY = 5; c.drawImage(nozzle, x - w * .506, y - h * .938, w, h); c.restore(); }
  function tag(c, txt, x, y, al) { if (al != null && al <= .02) return; var z = c.big ? 21 : 15; c.save(); c.globalAlpha = al == null ? 1 : al; c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; var w = c.measureText(txt).width + z * 1.4; c.translate(x, y); c.rotate(-.012); c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = CREAM; c.fillRect(0, -z * 1.15, w, z * 2); c.shadowColor = 'transparent'; c.fillStyle = INK; c.fillText(txt, z * .7, z * .22); c.restore(); }
  function tabs(root, draw) { var B = $$('.tabs button', root); function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(b.dataset.v); } B.forEach(function (b) { b.onclick = function () { pick(b); }; }); pick(B[0]); }

  /* 1. Opening picture: layers at different depths; the jet grows as you scroll */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero) {
    var L = $$('[data-d]', hero), jet = $('.jet', hero), pool = $('.pool', hero);
    if (calm) { jet.style.transform = 'none'; pool.style.transform = 'scale(1)'; } else {
      jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600; L.forEach(function (e) { var d = +e.dataset.d; e.style.translate = (px * d * 26 * k).toFixed(1) + 'px ' + ((-y * d * 300 + py * d * 14) * k).toFixed(1) + 'px'; }); var g = ease((y + .02) / .26); jet.style.transform = 'scaleY(' + (.12 + .88 * Math.min(1, g * 1.7)).toFixed(3) + ')'; pool.style.transform = 'scale(' + ease((g - .5) * 2).toFixed(3) + ')'; });
      hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; ask(); });
    }
  }

  /* 2. The stream as it leaves the nozzle. True to scale, slowed 5,000 times. */
  var str = $('.stream');
  if (str) (function () {
    var cv = $('canvas', str), F = { water: [142, 1, '#8fd0ee', 'Water leaves fastest, but the stream is turbulent, so it spreads into a hazy spray.'], g50: [132, .45, '#8fd0ee', 'Half water, half glycerol is about 7 times thicker than water. It is a little slower and spreads less.'], g80: [114, .06, '#8fd0ee', 'With 80% glycerol, the liquid is 84 times thicker than water. It leaves slowest, as one smooth thread.'] }, cur = F.water, t0 = 0, vis = true, bits = [], r = rng(9);
    for (var i = 0; i < 260; i++) bits.push([r(), r() * 2 - 1, r(), .5 + r() * 1.4]);
    function paint(t) {
      var c = fit(cv, c0()), S = 17, X0 = 88, Y = c.H * .5, v = cur[0], sp = cur[1], i; c.clearRect(0, 0, 600, c.H); c.fillStyle = '#143b45'; c.fillRect(0, 0, 600, c.H);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.fillStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.font = (c.big ? 18 : 12) + 'px "Libre Baskerville", Georgia, serif'; c.textAlign = 'center'; for (i = 0; i <= 30; i += 10) { var x = X0 + i * S; c.beginPath(); c.moveTo(x, c.H - 34); c.lineTo(x, c.H - 26); c.stroke(); if (i === 30) { c.textAlign = 'right'; x = 594; } c.fillText(i + (i === 30 ? ' mm' : ''), x, c.H - 10); } c.textAlign = 'left';
      var far = 520, adv = t * v / 5 * S, front = Math.min(far, adv); // 5,000 times slower: v/5 mm per second
      function half(d) { return .078 * S + d * Math.tan(sp * Math.PI / 180 * 1.0) * .55 + (sp > .3 ? 0 : 0); }
      c.save(); c.beginPath(); c.rect(X0, 0, front, c.H); c.clip();
      var g = c.createLinearGradient(X0, 0, X0 + far, 0); g.addColorStop(0, 'rgba(190,232,250,.98)'); g.addColorStop(1, 'rgba(160,215,240,' + (sp > .8 ? .45 : sp > .3 ? .7 : .96) + ')'); c.fillStyle = g; c.beginPath(); c.moveTo(X0, Y - half(0)); for (i = 0; i <= 52; i++) c.lineTo(X0 + i * 10, Y - half(i * 10) * (1 + sp * .22 * Math.sin(i * 1.7 - adv * .05))); for (i = 52; i >= 0; i--) c.lineTo(X0 + i * 10, Y + half(i * 10) * (1 + sp * .22 * Math.sin(i * 2.1 - adv * .05 + 1))); c.fill();
      if (sp > .3) { bits.forEach(function (b) { var d = (b[0] * far + adv * (.86 + b[2] * .2)) % far, h = half(d) * (1 + sp * .9 * b[2]); c.globalAlpha = (sp > .8 ? .85 : .4) * Math.min(1, d / 130); c.fillStyle = '#d9f1fb'; c.beginPath(); c.arc(X0 + d, Y + b[1] * h * 1.25, b[3], 0, 7); c.fill(); }); }
      c.globalAlpha = .8; c.fillStyle = '#fff'; for (i = 0; i < 9; i++) { var q = (i * far / 9 + adv) % far; c.fillRect(X0 + q, Y - 1, 16, 1.4); } c.restore();
      if (nozzle.naturalWidth) { var w = 3.5 * S * 810 / 332, h = w * 1.8; c.save(); c.translate(X0, Y); c.rotate(-Math.PI / 2); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.drawImage(nozzle, -w * .506, -h * .938, w, h); c.restore(); }
    }
    function c0() { return cv.clientWidth < 450 ? .5 : .36; }
    function loop(n) { requestAnimationFrame(loop); if (vis && !calm) paint((n - t0) / 1000); }
    tabs(str, function (v) { cur = F[v]; t0 = performance.now(); $('.big', str).textContent = cur[0] + ' m/s'; $('.sub', str).textContent = Math.round(cur[0] * 3.6 / 10) * 10 + ' km/h, or ' + Math.round(cur[0] * 2.23694 / 10) * 10 + ' mph'; $('.note', str).textContent = cur[3]; paint(calm ? 9 : 0); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv); redraw.push(function () { paint(calm ? 9 : 0); }); if (!calm) requestAnimationFrame(loop);
  })();

  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }

  /* 3. One injection into gel, played by scrolling. Depths follow the measured curve for water in 5% gelatin. */
  var gel = $('.gel');
  if (gel) (function () {
    var cv = $('canvas', gel), steps = $$('.step', gel), C = [[0, 0], [1, 13], [2, 19], [5, 27], [10, 31], [20, 35.5], [30, 37.4], [45, 38.4]], last = '', r = rng(21), W = [], i;
    for (i = 0; i <= 40; i++) W.push([1 + .13 * Math.sin(i * 1.05) + .08 * Math.sin(i * 2.3), 1 + .13 * Math.sin(i * .95 + 2) + .08 * Math.sin(i * 2.1 + 1)]);
    function depth(t) { for (var i = 1; i < C.length; i++) if (t <= C[i][0]) return mix(C[i - 1][1], C[i][1], (t - C[i - 1][0]) / (C[i][0] - C[i - 1][0])); return 38.4; }
    function paint() {
      var b = gel.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(gel, steps), line = $('.stick', gel).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? [0, 1, 1, 1][n] : clamp((line - q.top) / q.height, 0, 1), t = n === 0 ? 0 : n === 1 ? 6 * ease(f / .75) : n === 2 ? mix(6, 45, ease(f / .8)) : 45, rel = n === 3 ? ease(f / .45) : 0, key = [t.toFixed(2), rel.toFixed(3), n, cv.clientWidth, cv.clientHeight, !!nozzle.naturalWidth].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, S = Math.min(9, (H - 150) / 43), Y0 = 128, X = 300, d = depth(t), k; c.fillStyle = '#1f6f78'; c.fillRect(0, 0, 600, H);
      c.fillStyle = 'rgba(8,50,58,.45)'; for (i = 0; i < 9; i++) for (k = 0; k < 40; k++) { c.beginPath(); c.arc(k * 16 + (i % 2) * 8, i * 14, 4.4 * (1 - i / 10), 0, 7); c.fill(); }
      c.save(); c.shadowColor = 'rgba(30,18,10,.45)'; c.shadowBlur = 12; c.shadowOffsetY = -3; c.fillStyle = CREAM; c.fillRect(60, Y0 - 5, 480, H); c.restore(); var g = c.createLinearGradient(0, Y0, 0, H); g.addColorStop(0, '#f8dfa0'); g.addColorStop(1, '#efc566'); c.fillStyle = g; var dent = d > 0 ? 5 * (1 - rel) * Math.min(1, t / 2) : 0; c.beginPath(); c.moveTo(66, H); c.lineTo(66, Y0); c.lineTo(X - 60, Y0); c.quadraticCurveTo(X - 18, Y0, X, Y0 + dent * 2); c.quadraticCurveTo(X + 18, Y0, X + 60, Y0); c.lineTo(534, Y0); c.lineTo(534, H); c.fill();
      if (d > 0) {   // channel first, then a bulb that swells and finally relaxes
        var sw = ease((t - 4) / 34) * (1 - .8 * rel), D = d * S, top = Y0 + dent, Lp = [], Rp = []; for (i = 0; i <= 40; i++) { var u = i / 40, a = Math.exp(-Math.pow((u - .66) / .24, 2)), w = (.55 + sw * 5.2 * a) * S * (sw > .04 ? mix(1, W[i][0], a * .8) : 1), w2 = (.55 + sw * 5.2 * a) * S * (sw > .04 ? mix(1, W[i][1], a * .8) : 1), e = i > 37 ? (40 - i) / 3.4 + .12 : 1; Lp.push([X - w * e, top + u * D]); Rp.unshift([X + w2 * e, top + u * D]); }
        c.save(); c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 7; c.shadowOffsetX = 3; c.shadowOffsetY = 4; c.lineJoin = 'round'; c.beginPath(); Lp.concat(Rp).forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.strokeStyle = CREAM; c.lineWidth = 5; c.stroke(); c.shadowColor = 'transparent'; c.fillStyle = '#3f97c6'; c.fill(); c.restore();
        if (!rel) { c.fillStyle = '#c9ecfa'; c.fillRect(X - 1.5, Y0 - 6, 3, D * .9); }
      }
      drawNozzle(c, X, Y0 + (d > 0 ? 0 : 0), 3.5 * S * 810 / 332);
      c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 2; c.font = '700 ' + (c.big ? 18 : 13) + 'px "Libre Baskerville", Georgia, serif'; for (i = 10; i <= 40; i += 10) { var y = Y0 + i * S; if (y > H - 4) continue; c.beginPath(); c.moveTo(66, y); c.lineTo(82, y); c.stroke(); c.fillText(i + ' mm', 88, y + 5); }
      if (n) { tag(c, rel > .3 ? 'After the injection' : t.toFixed(t < 10 ? 1 : 0) + ' ms', 16, 34); if (d > 2) tag(c, d.toFixed(0) + ' mm deep', c.big ? 372 : 398, clamp(Y0 + d * S, 0, H - 24)); }
    }
    jobs.push(paint); redraw.push(function () { last = ''; }); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 4. Distance from the surface */
  var far = $('.standoff');
  if (far) { var G = { water: [[38.4, 3], [56.6, 1.5], [61.3, 1]], g50: [[28.9, 1.2], [43.2, 6.7], [53.1, 6.6]], g80: [[24.5, 2.3], [32, 14.6], [55.6, .7]] }, cols = $$('.col', far), S0 = [0, 15, 30]; tabs(far, function (v) { cols.forEach(function (c, i) { var d = G[v][i]; $('.shot', c).style.height = d[0] / 70 * 100 + '%'; $('.dv', c).textContent = d[0].toFixed(0) + ' mm'; $('.dv', c).style.top = 'calc(' + d[0] / 70 * 100 + '% - 12px)'; $('.er', c).style.top = (d[0] - d[1]) / 70 * 100 + '%'; $('.er', c).style.height = d[1] * 2 / 70 * 100 + '%'; }); }); }

  /* 5. Pressing force */
  var pr = $('.press');
  if (pr) (function () {
    var s = $('input', pr), cv = $('canvas', pr), dots = $$('.dose i', pr), V = [[0, 84, 'Just resting on the skin, about 84% goes in. The rest stays on top.'], [4.9, 97, 'With light pressure, about 97% goes in.'], [9.8, 99, 'This is the sweet spot: almost all of it goes in.'], [19.6, 77, 'Too much pressure squeezes the tissue, and it resists the liquid. About 77% goes in.']], now = null, to = null, run = false;
    function paint(o) { var c = fit(cv, cv.clientWidth < 450 ? .62 : .48), H = c.H, Y = H * .52, X = 300, dp = o.f * 2.5, i; c.fillStyle = '#a9d6dc'; c.fillRect(0, 0, 600, H);
      // journal-style skin, bent column by column under the pressing ring (Y is the resting surface)
      function sag(x) { var u = x < 212 ? ease((x - 40) / 172) : x < 262 ? 1 - 1.1 * ease((x - 212) / 50) : x < 338 ? -.1 : x < 388 ? 1.1 * ease((x - 338) / 50) - .1 : 1 - ease((x - 388) / 172); return dp * u; }
      if (tissue.naturalWidth) for (i = 0; i < 600; i += .5) { var sg = sag(i + .25), mid = Y + 97 + sg * .5; c.drawImage(tissue, i / .6, 12, .84, 162, i, Y + sg, .8, mid - Y - sg + .4); c.drawImage(tissue, i / .6, 174, .84, 560, i, mid, .8, 336); } else { c.fillStyle = '#fcefeb'; c.fillRect(0, Y, 600, H); }
      var A = o.e / 100, tp = Y - dp * .1; c.save(); c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.strokeStyle = CREAM; c.lineWidth = 5; c.lineJoin = 'round'; c.fillStyle = '#3f97c6'; c.beginPath(); for (i = 0; i < 18; i++) { var a = i / 18 * 6.283, R = 1 + .07 * Math.sin(i * 2.6); var x = X + Math.cos(a) * (62 + o.f * 1.1) * A * R, y = tp + H * .2 + Math.sin(a) * (H * .135 - o.f * .35) * A * R; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); c.stroke(); c.fill(); c.restore(); c.fillStyle = '#3f97c6'; c.fillRect(X - 3, tp - 2, 6, H * .16);
      var P = (100 - o.e) / 100; if (P > .015) { c.save(); c.shadowColor = 'rgba(30,18,10,.3)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = '#3f97c6'; c.strokeStyle = CREAM; c.lineWidth = 3; [-1, 1].forEach(function (m) { c.beginPath(); c.ellipse(X + m * 47, tp + 4, 14 + P * 105, 4 + P * 30, 0, Math.PI, 0); c.closePath(); c.stroke(); c.fill(); }); c.restore(); }
      c.save(); c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 8; c.shadowOffsetX = 3; c.shadowOffsetY = 4; c.fillStyle = CREAM; [212, 388].forEach(function (x) { c.fillRect(x - 13, -10, 26, Y + dp + 12); }); c.fillStyle = '#262a30'; [212, 388].forEach(function (x) { c.fillRect(x - 9, -10, 18, Y + dp + 8); }); c.restore(); drawNozzle(c, X, tp, 118); }
    function tick() { var d = Math.abs(now.f - to.f) + Math.abs(now.e - to.e); now.f = mix(now.f, to.f, .16); now.e = mix(now.e, to.e, .16); if (d < .05 || calm) { now.f = to.f; now.e = to.e; run = false; } else requestAnimationFrame(tick); paint(now); }
    s.oninput = function () { var v = V[+s.value]; $('.fv', pr).textContent = v[0] ? v[0] + ' newtons' : 'none'; s.setAttribute('aria-valuetext', v[0] + ' newtons'); $('.note', pr).textContent = v[2]; to = { f: v[0], e: v[1] }; if (!now) { now = { f: v[0], e: v[1] }; paint(now); } else if (!run) { run = true; requestAnimationFrame(tick); } dots.forEach(function (e, i) { e.classList.toggle('on', i < v[1]); }); };
    s.oninput(); redraw.push(function () { paint(now); }); addEventListener('resize', function () { paint(now); });
  })();

  /* 6. Air bubbles in the cartridge */
  var bub = $('.bub');
  if (bub) { var B = { none: [.63, 38, 'With no bubble, the jet is steady.'], l1: [.62, 37.5, 'A small bubble under the plunger barely changes the force. A larger share of the liquid went into the skin, but there was less liquid to begin with.'], l2: [.76, 34.8, 'Some microbubbles were still in the nozzle at the end. A larger share of the smaller dose went in.'], l3: [.67, 35.8, 'This bubble leaves early and disturbs the jet just as it opens a path into the skin. Delivery was about the same as with no bubble.'], l4: [.78, 33.5, 'Next to the exit, the bubble also leaves early. Delivery was about the same, but varied more in shape and size.'], l5: [1.03, 16.9, 'The plunger slams shut on this large pocket. The force peaks 63% higher, the jet lasts less than half as long, and about half the dose was never there.'] };
    tabs(bub, function (v) { bub.dataset.b = v; var d = B[v]; $('.fb', bub).style.width = d[0] / 1.1 * 100 + '%'; $('.tb', bub).style.width = d[1] / 40 * 100 + '%'; $('.fn', bub).textContent = d[0].toFixed(2) + ' N'; $('.tn', bub).textContent = d[1].toFixed(0) + ' ms'; $('.note', bub).textContent = d[2]; }); }

  /* 7. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
