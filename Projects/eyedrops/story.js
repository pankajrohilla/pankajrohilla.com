/* Interactive parts of the eye drops story. Numbers come from doi.org/10.1016/j.ijpharm.2025.125400 (Fig. 5 and text). */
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

  /* Spread along the eye (mm) at each moment (ms), traced from Fig. 5. One row per landing speed. */
  var T = [0, .2, .5, 1, 2, 3, 5, 7, 10, 14, 20, 30, 40, 60, 100], U = [.5, .75, 1, 1.25, 1.5, 1.75, 2];
  var DRY = [[0, 1.5, 2.1, 2.7, 3.8, 4.6, 5.8, 6.8, 7.6, 7.4, 7.2, 5.8, 6, 5.9, 5.8], [0, 2.3, 3.2, 4.3, 5.9, 7, 8.5, 9.4, 9.6, 9.2, 8.4, 6.9, 6.8, 6.6, 6.4], [0, 2.4, 3.7, 5.2, 7.1, 8.5, 10.5, 11.5, 11.6, 11, 9.9, 8, 7.1, 6.5, 6.2], [0, 2.6, 4.2, 5.9, 8.4, 10.3, 12.4, 13.8, 13.9, 13.3, 12.2, 10.5, 8.9, 7.9, 7.1], [0, 2.8, 4.5, 6.6, 9.3, 11.3, 13.9, 15.1, 15, 14.4, 13.4, 11.5, 9.7, 8.3, 7.4], [0, 3.1, 5.1, 7.3, 10.5, 13.2, 16, 17.4, 17.2, 16.5, 15.3, 13.7, 12.2, 9.9, 8.1], [0, 3.4, 5.5, 8.5, 12, 14.6, 17.9, 19.3, 18.9, 17.9, 16.3, 14.3, 12.7, 9.6, 7.8]];
  var WET = [[0, 1.5, 2.1, 2.7, 3.9, 4.8, 6.9, 8.5, 10.7, 13.1, 14.8, 15.7, 16.1, 16.9, 18.2], [0, 2.3, 3.2, 4.3, 6.6, 8.4, 11, 13.1, 14.6, 15.6, 16.1, 16.6, 16.9, 17.4, 18.4], [0, 2.4, 3.7, 5.2, 8.3, 9.9, 12.8, 14.4, 15.9, 17.1, 17.3, 17.2, 17.4, 17.8, 18.4], [0, 2.6, 4.2, 5.9, 8.6, 11.9, 14.8, 16.8, 18.8, 19.5, 19.4, 18.9, 18.9, 19.2, 19.6], [0, 2.8, 4.5, 6.6, 10.9, 13, 16.6, 18.8, 21, 21.6, 21, 20.3, 20.2, 20.4, 20.7], [0, 3.1, 5.1, 7.3, 10.8, 13.6, 17.8, 21.1, 23.5, 24.3, 23.3, 21.4, 21.1, 21.1, 21.1], [0, 3.4, 5.5, 8.5, 12.4, 15.7, 20.5, 23.8, 25.7, 25.1, 22.8, 19.6, 19.3, 19.1, 19.1]];
  var CORNEA = 16.8, D0 = 4, VOL = 33.5;
  function spread(A, t) { var i = 1; t = clamp(t, 0, 100); while (i < T.length - 1 && T[i] < t) i++; return mix(A[i - 1], A[i], ease((t - T[i - 1]) / (T[i] - T[i - 1])) * .3 + .7 * (t - T[i - 1]) / (T[i] - T[i - 1])); }

  /* The eye in profile: a 12 mm ball with a tighter bulge (the cornea). s runs along its surface in mm. */
  var CR = 7.8, HA = CORNEA / 2, JA = HA / CR, JP = Math.asin(CR * Math.sin(JA) / 12), CY = 12 * Math.cos(JP) - CR * Math.cos(JA), TOP = CY + CR;
  function surf(s, off) { var q = Math.abs(s), m = s < 0 ? -1 : 1, a, x, y, n; if (q <= HA) { a = q / CR; x = CR * Math.sin(a); y = CY + CR * Math.cos(a); } else { a = JP + (q - HA) / 12; x = 12 * Math.sin(a); y = 12 * Math.cos(a); } n = mix(q / CR, JP + (q - HA) / 12, ease((q - HA + 2) / 4)); return [m * (x + off * Math.sin(n)), y + off * Math.cos(n)]; }
  function eye(c, X, Y, S, o) {   // Y: height of the eye's top; o: wet, t (ms, below 0 = still falling), row, lid 0..1
    function P(s, off) { var p = surf(s, off || 0); return [X + p[0] * S, Y + (TOP - p[1]) * S]; }
    function line(a, b, off) { for (var i = 0; i <= 60; i++) { var p = P(mix(a, b, i / 60), off); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } }
    var L = o.t > 0 ? spread(o.row, o.t) : 0, z = D0 - o.v * Math.max(0, o.t), i, u, p;
    if (z > .05) { var cy = Y - (z - D0 / 2) * S + (o.t < 0 ? o.t * o.v * S * (o.fall || 1) : 0), gone = o.t > 0 ? 1 - ease((o.t * o.v / D0 - .75) / .25) : 1; c.save(); c.globalAlpha = gone; c.shadowColor = 'rgba(60,20,5,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 4; c.fillStyle = '#3f97c6'; c.beginPath(); c.arc(X, cy, D0 / 2 * S, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#d9f1fb'; c.beginPath(); c.ellipse(X - .8 * S, cy - .7 * S, .35 * S, .6 * S, .5, 0, 7); c.fill(); c.restore(); }
    c.save(); c.shadowColor = 'rgba(60,20,5,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = CREAM; c.beginPath(); c.arc(X, Y + TOP * S, 12 * S, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#bfe0e3'; c.beginPath(); line(-HA, HA); c.closePath(); c.fill();
    var a = P(-HA), b = P(HA); c.fillStyle = '#1f6f78'; c.beginPath(); c.moveTo(a[0] + 2, a[1]); c.quadraticCurveTo(X, a[1] - 1.6 * S, b[0] - 2, b[1]); c.quadraticCurveTo(X, b[1] + .6 * S, a[0] + 2, a[1]); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(X, a[1] - .3 * S, 1.8 * S, .75 * S, 0, 0, 7); c.fill();
    if (o.wet) { c.strokeStyle = '#6cc3b6'; c.lineWidth = Math.max(2.5, .22 * S); c.lineCap = 'round'; c.beginPath(); line(-15, 15, .1); c.stroke(); }
    if (L > .3) {   // liquid, keeping the drop's volume; thin films are drawn at least 3 px thick
      var left = 1 - clamp(z / D0, 0, 1), mean = VOL * Math.max(.18, left) / (Math.PI * L * L / 4), bead = o.wet ? 0 : ease((o.t - 12) / 45), rim = o.wet ? .25 * (1 - ease(o.t / 12)) : (1 - bead) * .9 * ease(o.t / 4); c.fillStyle = '#3f97c6'; c.beginPath(); c.moveTo.apply(c, P(-L / 2)); for (i = 1; i < 80; i++) { u = i / 40 - 1; var h = mean * mix((1 - .75 * rim) + rim * 1.3 * Math.exp(-Math.pow((Math.abs(u) - .88) / .08, 2)), 2 * (1 - u * u), bead); h = Math.min(2.6, Math.max(h, 3 / S)) * Math.min(1, Math.sqrt((1 - Math.abs(u)) * 14)); p = P(u * L / 2, h + (o.wet ? .1 : 0)); c.lineTo(p[0], p[1]); } for (i = 40; i >= 0; i--) { p = P(mix(-L / 2, L / 2, i / 40), -.02); c.lineTo(p[0], p[1]); } c.closePath(); c.fill();
    }
    [-1, 1].forEach(function (m) { var e = mix(14.6, 5.2, o.lid || 0); c.save(); c.shadowColor = 'rgba(60,20,5,.4)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.strokeStyle = '#c57f5b'; c.lineCap = 'round'; c.lineWidth = 2.1 * S; c.beginPath(); line(m * 24, m * (e + 1), 1.35); c.stroke(); c.restore(); c.strokeStyle = '#2a1a14'; c.lineWidth = .28 * S; c.lineCap = 'round'; var q = P(m * e, 1.7), r = P(m * (e - 1.2), 4), k = P(m * (e - .2), 3); c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(k[0], k[1], r[0], r[1]); c.stroke(); });
    return { L: L, P: P };
  }

  /* 1. Opening picture: layers drift, the drop falls with the scroll, the eye watches it and blinks when it lands */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero) (function () {
    var L = $$('[data-d]', hero), drop = $('.drop', hero), iris = $('.iris', hero), skin = $('.skin', hero), lash = $('.lash', hero), shut = 0, was = false, run = false;
    function q(a, b, c) { for (var o = [], i = 0; i <= 16; i++) { var t = i / 16, k = 1 - t; o.push([k * k * a[0] + 2 * t * k * b[0] + t * t * c[0], k * k * a[1] + 2 * t * k * b[1] + t * t * c[1]]); } return o; }
    function lid(k) { var y = mix(-48, 240, k); skin.setAttribute('points', q([-4, 148], [235, -80], [486, 136]).concat(q([486, 136], [240, y], [-4, 148])).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ')); lash.setAttribute('transform', 'translate(0 141) scale(1 ' + (1 - 1.66 * k).toFixed(3) + ') translate(0 -141)'); }
    function blink() { if (run) return; run = true; var t0 = performance.now(); (function go(n) { var t = (n - t0) / 420; shut = t < 1 ? Math.sin(clamp(t, 0, 1) * Math.PI) : 0; lid(ease(shut)); if (t < 1) requestAnimationFrame(go); else run = false; })(t0); }
    lid(0); if (calm) return;
    jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600; L.forEach(function (e) { var d = +e.dataset.d; e.style.translate = (px * d * 26 * k).toFixed(1) + 'px ' + ((-y * d * 220 + py * d * 14) * k).toFixed(1) + 'px'; });
      var f = clamp((y + .02) / .3, 0, 1), g = f * f; drop.style.transform = 'translateY(' + (g * 96 * k).toFixed(1) + 'px) scale(' + (1 + .5 * ease((f - .93) / .07)).toFixed(3) + ',' + (1 - .85 * ease((f - .93) / .07)).toFixed(3) + ')'; drop.style.opacity = f > .995 ? 0 : 1; iris.setAttribute('transform', 'translate(' + (px * 34).toFixed(1) + ' ' + (mix(-13, 6, g) + py * 14).toFixed(1) + ')'); if (f > .995 && !was) blink(); was = f > .995 ? true : f < .8 ? false : was; });
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; ask(); }); hero.addEventListener('click', blink);
  })();

  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }
  function stamp(t) { return t < 0 ? 'Before landing' : t < 10 ? t.toFixed(1) + ' ms' : Math.round(t) + ' ms'; }

  /* 2. Dry and wet side by side, played by scrolling (1.25 m/s) */
  var land = $('.land');
  if (land) (function () {
    var cv = $('canvas', land), steps = $$('.step', land), last = '';
    function paint() {
      var b = land.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(land, steps), line = $('.stick', land).getBoundingClientRect().bottom + 12, q = steps[n].getBoundingClientRect(), f = calm ? 1 : clamp((line - q.top) / q.height, 0, 1);
      var t = [mix(-3.2, -.6, ease(f / .9)), mix(0, 3, ease(f / .7)), mix(3, 12, ease(f / .7)), mix(12, 70, ease(f / .7)), mix(70, 100, ease(f / .35))][n], lid = n === 4 ? ease((f - .4) / .35) * .82 : 0; if (n === 0 && calm) t = -1.5; if (n === 4 && calm) lid = .4; var key = [t.toFixed(2), lid.toFixed(2), cv.clientWidth, cv.clientHeight].join(); if (key === last) return; last = key;
      var c = fit(cv), H = c.H, S = Math.min(11, H / 25), Y = H * .5; c.fillStyle = '#f2b632'; c.fillRect(0, 0, 600, H); dots(c, 'rgba(214,119,28,.45)', H);
      [[150, 0, DRY[3], 'Dry eye'], [450, 1, WET[3], 'Wet eye']].forEach(function (e, i) { c.save(); c.beginPath(); c.rect(i * 300, 0, 300, H); c.clip(); eye(c, e[0], Y, S, { wet: e[1], t: t, row: e[2], v: 1.25, lid: lid }); c.restore(); c.fillStyle = INK; c.font = '700 ' + (c.big ? 21 : 15) + 'px ' + FONT; c.textAlign = 'center'; c.fillText(e[3], e[0], H - 14); c.textAlign = 'left'; });
      c.fillStyle = CREAM; c.fillRect(298, 0, 4, H); tag(c, stamp(t), 300, 34);
    }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 3. Raise the bottle and let one go */
  var toy = $('.toy');
  if (toy) (function () {
    var cv = $('canvas', toy), s = $('input', toy), wet = 0, t0 = -1, FALL = 450, RUN = 3600, HOLD = 100;
    function cm() { var v = U[+s.value]; return Math.round(v * v / 19.62 * 100); }
    function row() { return (wet ? WET : DRY)[+s.value]; }
    function real(k) { return k < .45 ? 14 * Math.pow(k / .45, 1.5) : mix(14, 100, (k - .45) / .55); }
    function paint(t, fall, lid) {
      var c = fit(cv, cv.clientWidth < 450 ? .92 : .74), H = c.H, S = 17, Y = H * .47, i = +s.value, X = 300, tipY = mix(Y - 118, 66, i / 6), y0 = tipY + 16 + D0 / 2 * S; c.fillStyle = '#f2b632'; c.fillRect(0, 0, 600, H); dots(c, 'rgba(214,119,28,.45)', H);
      var idle = t === null, v = U[i], o = { wet: wet, t: idle || fall < 1 ? -1 : t, row: row(), v: v, lid: lid || 0 }; if (idle || fall < 1) { var gap = Y - D0 / 2 * S - y0; o.fall = gap * (1 - (idle ? 0 : fall * fall)) / (v * S); } var r = eye(c, X, Y, S, o);
      c.save(); c.shadowColor = 'rgba(60,20,5,.4)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(X - 27, tipY - 34); c.lineTo(X + 27, tipY - 34); c.lineTo(X + 9, tipY + 8); c.lineTo(X - 9, tipY + 8); c.fill(); c.fillStyle = '#1f6f78'; c.fillRect(X - 46, tipY - 190, 92, 157); c.restore();
      var z = c.big ? 18 : 12; c.font = z + 'px ' + FONT; c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 1.5; [-1, 1].forEach(function (m) { var a = r.P(m * HA, .5), b = r.P(m * HA, 2.6); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.textAlign = m < 0 ? 'right' : 'left'; c.fillText('Edge of', b[0] + m * 5, b[1] - z * 1.1); c.fillText('cornea', b[0] + m * 5, b[1] + z * .1); }); c.textAlign = 'left';
      if (!idle && fall >= 1) tag(c, stamp(t), c.big ? 510 : 524, 36);
    }
    function words() { var A = row(), L = A[14], pk = Math.max.apply(null, A), ok = L >= CORNEA; $('.big', toy).textContent = Math.round(L) + ' mm'; $('.sub', toy).textContent = ok ? 'wide at the blink. Covers the cornea' : 'wide at the blink. Covers only part of the cornea'; $('.note', toy).textContent = wet ? (pk > L + 1 ? 'It raced out to ' + Math.round(pk) + ' mm first, then settled into the tears.' : 'It merged with the tears and kept creeping outward.') : pk >= CORNEA ? 'For a moment it reached ' + Math.round(pk) + ' mm, past the cornea. Then it pulled back.' : pk > L + 1 ? 'It reached ' + Math.round(pk) + ' mm at its widest, then pulled back.' : 'It barely spread at all.'; }
    function loop(n) { if (t0 < 0) return; var e = n - t0; if (e < FALL) paint(0, e / FALL, 0); else { var k = (e - FALL) / RUN; if (k < 1) paint(real(k), 1, 0); else { var b = (k - 1) * RUN; paint(100, 1, 0); if (b > HOLD) { t0 = -1; return; } } } requestAnimationFrame(loop); }
    function fire() { words(); if (calm) { paint(100, 1, 0); return; } var run = t0 >= 0; t0 = performance.now(); if (!run) requestAnimationFrame(loop); }
    function lab() { var h = cm() + ' cm'; $('.vv', toy).textContent = h; s.setAttribute('aria-valuetext', h); }
    s.oninput = function () { lab(); fire(); }; $('.fire', toy).onclick = fire; lab();
    tabs($('.tabs', toy), function (v) { wet = v === 'w' ? 1 : 0; if (toy.dataset.on) fire(); }); toy.dataset.on = 1; words(); paint(calm ? 100 : null, 1, 0);
    if (window.IntersectionObserver && !calm) { var once = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { once.disconnect(); if (t0 < 0) setTimeout(fire, 500); } }, { threshold: .6 }); once.observe(cv); }
    function still() { if (t0 < 0) paint(100, 1, 0); }
    addEventListener('resize', still); if (document.fonts) document.fonts.ready.then(function () { if (t0 < 0) paint(calm ? 100 : null, 1, 0); });
  })();

  /* 4. Thickness chart */
  var th = $('.thick'); if (th) tabs($('.tabs', th), function (v) { $$('.row', th).forEach(function (r) { var x = +r.dataset[v]; $('.bar', r).style.setProperty('--w', (x / 6).toFixed(3)); $('.val', r).textContent = x + '\u00d7'; }); });

  /* 5. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
