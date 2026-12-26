/* Interactive parts of the supercapacitor story. Numbers come from doi.org/10.1007/s11581-017-2048-3 (Table 1 and text) and doi.org/10.1007/s10008-018-3903-5. */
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

  /* A slab of carbon with holes that branch twice. Each ion has a route from the liquid to a spot on a wall. */
  var TOP = 105, TR = [];
  function build(H) {
    var pores = [], ions = [], n = 0;
    [95, 300, 505].forEach(function (x, a) {
      var end = H - 34, tx = function (y) { return x + 9 * Math.sin(y / 38 + a * 2); }, trunk = []; for (var y = TOP - 6; y <= end; y += 12) trunk.push([tx(y), y]); pores.push([trunk, 34]);
      var rows = Math.max(2, Math.floor((end - TOP - 20) / 52));
      for (var r = 0; r < rows; r++) [-1, 1].forEach(function (s) {
        var by = TOP + 34 + r * 52 + (s > 0 ? 20 : 0), len = 66 + 10 * rnd(++n), b = [[tx(by), by], [x + s * len * .55, by + 9 * (rnd(n + 7) - .3)], [x + s * len, by + 6]]; if (by > end) return; pores.push([b, 15]);
        var down = [[tx(TOP - 30), TOP - 30], [tx(mix(TOP, by, .5)), mix(TOP, by, .5)], [tx(by), by]];
        [.5, .74, 1].forEach(function (f, i) { var p = [x + s * len * f, by + 5], up = i % 2 ? 1 : -1, q = [p[0] + s * 5, p[1] + up * 19]; pores.push([[p, q], 7.5]); ions.push({ way: down.concat([p, [p[0] + s * 3.5, p[1] + up * 13]]), lag: .22 + .3 * r / rows + .16 * f, fine: 1, r: 3.1, m: [q[0], q[1] + up * 7] }); });
        ions.push({ way: down.concat([[x + s * 34, by + 6.5]]), lag: .1 + .3 * r / rows, r: 3.6, m: [x + s * 34, by + 17] });
        ions.push({ way: down.slice(0, 2).concat([[tx(by - 14) + s * 12, by - 14]]), lag: .3 * r / rows, r: 3.9, m: [tx(by - 14) + s * 24, by - 14] });
      });
    });
    ions.forEach(function (o, i) { o.way.unshift([20 + 560 * rnd(i + 3), 14 + (TOP - 40) * rnd(i + 91)]); });
    return { H: H, pores: pores, ions: ions };
  }
  function along(P, k) { var L = [], s = 0, i; for (i = 1; i < P.length; i++) { L.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); s += L[i - 1]; } s *= k; for (i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { var f = L[i] ? clamp(s / L[i], 0, 1) : 1; return [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)]; } s -= L[i]; } }
  function carbon(c, G, q, glow) {   // q: 0 = empty, 1 = fully charged
    var H = G.H, i; c.fillStyle = '#cfe6e4'; c.fillRect(0, 0, 600, H);
    c.save(); lift(c, 12, -3); c.fillStyle = '#2b2622'; c.beginPath(); c.moveTo(-10, H + 10); for (i = 0; i <= 20; i++) c.lineTo(-10 + i * 31, TOP + 7 * (rnd(i + 40) - .5)); c.lineTo(610, H + 10); c.fill(); c.restore();
    for (i = 0; i < 130; i++) disc(c, 600 * rnd(i + 200), TOP + 14 + (H - TOP) * rnd(i + 400), 1.2 + 1.6 * rnd(i), 'rgba(255,240,220,.07)');
    c.save(); c.beginPath(); c.rect(0, TOP - 1, 600, H); c.clip(); c.lineJoin = c.lineCap = 'round'; [3, 0].forEach(function (pad) { c.strokeStyle = pad ? '#4d443c' : '#cfe6e4'; G.pores.forEach(function (p) { c.lineWidth = p[1] + pad * 2; c.beginPath(); p[0].forEach(function (a, k) { if (k) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }); c.stroke(); }); });
    if (glow) { c.strokeStyle = 'rgba(242,178,50,' + (.75 * glow).toFixed(2) + ')'; G.pores.forEach(function (p) { if (p[1] < 10) { c.lineWidth = p[1]; c.beginPath(); c.moveTo.apply(c, p[0][0]); c.lineTo.apply(c, p[0][1]); c.stroke(); } }); }
    c.restore();
    for (i = 0; i < 46; i++) disc(c, 600 * rnd(i + 700), mix(8 + (TOP - 24) * rnd(i + 800), 6 + (TOP - 40) * rnd(i + 800), q), 4.6, '#d6671c');
    G.ions.forEach(function (o) { var k = ease((q * 1.18 - o.lag) / .42), p = along(o.way, k); disc(c, p[0], p[1], mix(4, o.r, k), '#1f6f9a'); if (k > .9) { c.fillStyle = 'rgba(255,214,120,' + ((k - .9) * 10).toFixed(2) + ')'; c.fillRect(o.m[0] - 3, o.m[1] - .9, 6, 1.8); } });
  }

  /* 1. Opening picture: the carbon fills with ions as you scroll */
  var hero = $('.hero canvas'), G0;
  if (hero) jobs.push(function () { if (!near(hero)) return; var c = fit(hero, 2 / 3), b = hero.getBoundingClientRect(); if (!G0 || Math.abs(G0.H - c.H) > 1) G0 = build(c.H); carbon(c, G0, calm ? .8 : clamp(.42 + (innerHeight * .2 - b.top) / innerHeight * 1.3, .25, 1)); });

  /* 2. Charging and discharging, played by scrolling */
  var inn = $('.inside');
  if (inn) (function () {
    var cv = $('canvas', inn), steps = $$('.step', inn), G;
    jobs.push(function () { if (!near(inn)) return; var s = reading(inn, steps), n = s[0], k = s[1], c = fit(cv); if (!G || Math.abs(G.H - c.H) > 1) G = build(c.H);
      if (calm) k = 1; carbon(c, G, [0, .5 * k, .5 + .5 * k, 1 - k][n], n === 2 ? ease(Math.sin(k * Math.PI) * 1.4) * .9 : 0);
      if (n === 0) { tag(c, 'Liquid', 90, 34); tag(c, 'Carbon', 402, TOP + 40); } else tag(c, ['', 'Charging', 'Into the smallest holes', 'Discharging'][n], 300, 34); });
  })();

  /* 3. Three liquids: tabs */
  var liq = $('.liq'), D = { c: ['Conductivity, in millisiemens per centimeter', 440, [440, 208, 120], ''], f: ['Charge stored per volt, in farads per gram of carbon', 80, [71.7, 59.3, 47.6], ''], v: ['Highest voltage we used', 1.7, [.9, .9, 1.7], ' V'] };
  if (liq) tabs($('.tabs', liq), function (v) { var d = D[v]; $('.ct', liq).textContent = d[0]; $$('.row', liq).forEach(function (r, i) { $('.bar', r).style.width = (d[2][i] / d[1] * 100).toFixed(1) + '%'; $('.val', r).textContent = d[2][i] + d[3]; }); });

  /* 4. Voltage slider. Energy per gram of one electrode = C/2 x V^2 / 2 (in Wh/kg after dividing by 3.6), with C at 0.1 A/g from Table 1. */
  var volt = $('.volt');
  if (volt) (function () {
    var s = $('input', volt), C = [66.8, 62.1, 42.8], M = [.9, .9, 1.7], N = ['Potassium hydroxide', 'Potassium chloride', 'Potassium sulfate'];
    function go() { var v = s.value / 10, E = C.map(function (c, i) { var u = Math.min(v, M[i]); return c / 4 * u * u / 3.6; }), best = E.indexOf(Math.max.apply(null, E)); $('.vv', volt).textContent = v.toFixed(1) + ' V'; s.setAttribute('aria-valuetext', v.toFixed(1) + ' volts');
      $$('.row', volt).forEach(function (r, i) { $('.bar', r).style.width = (E[i] / 8.8 * 100).toFixed(1) + '%'; $('.val', r).textContent = E[i].toFixed(1) + (v > M[i] ? ' (stopped)' : ''); r.classList.toggle('ours', i === best); });
      $('.msg', volt).textContent = v <= .9 ? N[0] + ' leads. It holds the most charge per volt.' : E[2] < E[0] ? 'The first two have to stop at 0.9 volts. Potassium sulfate keeps going.' : 'Potassium sulfate pulls ahead. Energy grows with the square of the voltage.'; }
    s.oninput = go; go();
  })();

  /* 5. Making the electrode by spraying */
  var spray = $('.spray');
  if (spray) (function () {
    var cv = $('canvas', spray), steps = $$('.step', spray);
    function paper(c, y) { c.save(); lift(c, 8, 4); c.fillStyle = '#3a332d'; c.fillRect(60, y, 480, 16); c.restore(); c.strokeStyle = 'rgba(255,240,220,.22)'; c.lineWidth = 1.4; for (var i = 0; i < 44; i++) { c.beginPath(); c.moveTo(62 + i * 11, y + 2 + 11 * rnd(i)); c.lineTo(76 + i * 11 - 4, y + 2 + 11 * rnd(i + 9)); c.stroke(); } }
    function layer(c, y, k, col, ice) { for (var i = 0; i < 150; i++) { if (i / 150 > k) break; var r = 5.5 + 3.5 * rnd(i), x = 78 + 444 * rnd(i * 1.7 + 5), yy = y - 5 - 26 * rnd(i + 60) * Math.min(1, k + .3); disc(c, x, yy, r, col[i % 2]); if (ice) disc(c, x + 1, yy - 1, r * .45 * ice, '#e6f3f5'); } }
    jobs.push(function () { if (!near(spray)) return; var s = reading(spray, steps), n = s[0], k = calm ? 1 : s[1], c = fit(cv), H = c.H, y = H - 62, i; c.fillStyle = n === 3 ? '#e8a06c' : n === 2 ? '#cfe0ea' : '#efe3cd'; c.fillRect(0, 0, 600, H);
      if (n === 0) { paper(c, y); for (i = 0; i < 120 * Math.max(.35, k); i++) { var x = 84 + 432 * rnd(i * 1.3), yy = y - 8 - 40 * rnd(i + 31); disc(c, x, yy, 7 + 4 * rnd(i), '#d9c79b'); disc(c, x, yy, 5 + 3 * rnd(i), '#2b2622'); } tag(c, 'Carbon powder and glue', 300, y - 84); }
      if (n === 1) { var nx = 300, ny = H * .24; c.save(); lift(c, 6, 4); c.fillStyle = '#8b9197'; c.fillRect(nx - 15, -10, 30, ny); c.fillStyle = '#6d747b'; c.fillRect(nx - 9, ny - 12, 18, 14); c.restore(); c.fillStyle = '#b5532f'; c.beginPath(); c.moveTo(nx - 9, ny + 2); c.quadraticCurveTo(nx - 3, ny + 12, nx, ny + 27); c.quadraticCurveTo(nx + 3, ny + 12, nx + 9, ny + 2); c.fill();
        for (i = 0; i < 90; i++) { var f = (rnd(i) + k * 2.4) % 1, sp = (rnd(i + 50) - .5) * 430 * Math.pow(f, 1.25); disc(c, nx + sp, mix(ny + 26, y - 10, f), mix(1.6, 3.4, rnd(i + 8)), '#b5532f'); } layer(c, y, Math.max(.12, k), ['#b5532f', '#c96a42']); paper(c, y); tag(c, 'High voltage', 130, ny); }
      if (n === 2) { layer(c, y, 1, ['#b5532f', '#c96a42'], 1 - .0 * k); for (i = 0; i < 34; i++) { var g = (rnd(i + 3) + k * 1.6) % 1; c.globalAlpha = (1 - g) * .8; disc(c, 90 + 420 * rnd(i + 77) + 10 * Math.sin(g * 9 + i), y - 40 - g * (H * .5), 3 + 5 * g, '#fff'); c.globalAlpha = 1; } paper(c, y); tag(c, 'Ice leaves as vapor', 300, 40); }
      if (n === 3) { var t = ease(k * 1.5), a = [181, 83, 47], b = [43, 38, 34], m = 'rgb(' + a.map(function (v, j) { return Math.round(mix(v, b[j], t)); }).join() + ')'; for (i = 0; i < 9; i++) { c.strokeStyle = 'rgba(128,0,32,.28)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (var u = 0; u <= 12; u++) c.lineTo(60 + i * 60 + 9 * Math.sin(u * .9 + k * 9 + i), 66 + u * (H * .3) / 12); c.stroke(); } layer(c, y, 1, [m, m], 1); paper(c, y); tag(c, '800 \u00b0C', 300, 40); }
    });
  })();
  grow(); ask(); if (document.fonts) document.fonts.ready.then(ask);
})();
