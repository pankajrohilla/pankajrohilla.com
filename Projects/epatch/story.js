/* Interactive parts of the electroporator story. Numbers come from
   doi.org/10.1002/btm2.10662 (comfort study) and doi.org/10.1002/btm2.70070 (RotoPatch). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var jobs = [], due = false;
  function frame() { due = false; jobs.forEach(function (f) { f(); }); }
  function ask() { if (!due) { due = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask);

  /* 1. Opening picture: paper layers at different depths */
  var hero = $('.hero'), px = 0, py = 0;
  if (hero && !calm) {
    var L = $$('[data-d]', hero);
    jobs.push(function () { var b = hero.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; var y = clamp((innerHeight * .28 - b.top) / innerHeight, -.6, 1), k = b.width / 600; L.forEach(function (e) { var d = +e.dataset.d; e.style.transform = 'translate3d(' + (px * d * 26 * k).toFixed(1) + 'px,' + ((-y * d * 330 + py * d * 16) * k).toFixed(1) + 'px,0) rotate(' + (+e.dataset.r || 0) + 'deg)'; }); });
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; ask(); });
  }

  /* how far a sticky section has been scrolled, 0 to 1, and which step is being read */
  function progress(sec) { var b = sec.getBoundingClientRect(), st = $('.stick', sec).offsetHeight; return clamp((innerHeight * .1 - b.top) / Math.max(1, b.height - st - innerHeight * .1), 0, 1); }
  function reading(sec, steps) { var st = $('.stick', sec), line = st.getBoundingClientRect().bottom + 12, n = 0; sec.style.setProperty('--sh', st.offsetHeight + 'px'); steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i; }); steps.forEach(function (s, i) { s.classList.toggle('on', i === n); }); return n; }

  /* 2. Dive through the skin. One true scale: needles, spacing and depth. */
  var dive = $('.dive');
  if (dive) (function () {
    var cv = $('canvas', dive), c = cv.getContext('2d'), steps = $$('.step', dive), seed = 5, MM = 232, last = '';
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var grain = document.createElement('canvas'); grain.width = grain.height = 200; (function () { var x = grain.getContext('2d'), d = x.createImageData(200, 200); for (var i = 0; i < d.data.length; i += 4) { var v = rnd(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.abs(v - .5) * 40; } x.putImageData(d, 0, 0); })();
    function edge(n, am) { var P = [], i; for (i = 0; i <= n; i++) P.push((rnd() - .5) * am); return P; }
    var E = [edge(48, 9), edge(48, 12), edge(40, 26)], fat = [], fib = [], dots = [], i;
    for (i = 0; i < 230; i++) fat.push([rnd() * 640 - 20, 2.25 + rnd() * 16.5, 38 + rnd() * 34, rnd()]);
    for (i = 0; i < 46; i++) fib.push([rnd() * 600, .2 + rnd() * 1.75, 50 + rnd() * 70]); for (i = 0; i < 110; i++) dots.push([rnd() * 600, rnd()]);
    function layer(y, col, P, shade) { c.save(); c.shadowColor = 'rgba(40,20,10,.4)'; c.shadowBlur = 10; c.shadowOffsetY = -3; c.fillStyle = shade; c.beginPath(); c.moveTo(-10, 4000); P.forEach(function (d, i) { c.lineTo(i / (P.length - 1) * 620 - 10, y + d); }); c.lineTo(620, 4000); c.fill(); c.restore(); }
    function needle(x, w, tip, bevel, top) { c.save(); c.shadowColor = 'rgba(30,18,10,.45)'; c.shadowBlur = 8; c.shadowOffsetX = 4; c.fillStyle = '#c3ccd1'; c.strokeStyle = '#fbf5e9'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - w / 2, top); c.lineTo(x + w / 2, top); if (bevel) { c.lineTo(x + w / 2, tip); c.lineTo(x - w / 2, tip - w * 2.4); } else { c.lineTo(x + w / 2, tip - w * 1.5); c.lineTo(x, tip); c.lineTo(x - w / 2, tip - w * 1.5); } c.closePath(); c.stroke(); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x - w * .22, top, w * .16, tip - top - w * 2.4); if (bevel) { c.fillStyle = '#6f7b82'; c.beginPath(); c.ellipse(x + w * .04, tip - w * 1.1, w * .13, w * .72, -.36, 0, 7); c.fill(); } }
    function tag(txt, x, y, al) { if (al <= .02) return; var z = c.big ? 21 : 15; c.save(); c.globalAlpha = al; c.font = '700 ' + z + 'px "Libre Baskerville", Georgia, serif'; var w = c.measureText(txt).width + z * 1.4; c.translate(x, y); c.rotate(-.012); c.shadowColor = 'rgba(30,18,10,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = '#fbf5e9'; c.fillRect(0, -z * 1.15, w, z * 2); c.shadowColor = 'transparent'; c.fillStyle = '#1d1713'; c.fillText(txt, z * .7, z * .22); c.restore(); }
    function paint() {
      var b = dive.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50) return; var n = reading(dive, steps), p = calm ? [0, 0, .6, 1][n] : progress(dive), w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), k = w / 600, key = [p.toFixed(4), n, w, h].join(); if (key === last) return; last = key;
      if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      var H = h / k, S0 = H * .36, max = 16 * MM - H * .52, q = ease((p - .46) / .34), cam = q * max, Y = function (mm) { return S0 + mm * MM - cam; }; c.big = k < .75; c.setTransform(r * k, 0, 0, r * k, 0, 0);
      c.fillStyle = '#a9d6dc'; c.fillRect(0, 0, 600, H);
      if (Y(.3) > -60) layer(Y(0), 0, E[0], '#e2785a'); if (Y(2.1) > -60) layer(Y(.1), 0, E[1], '#f4b99b'); layer(Y(2.1), 0, E[2], '#f3cf72');
      if (Y(.1) > -20) { c.fillStyle = 'rgba(128,0,32,.4)'; dots.forEach(function (d) { c.beginPath(); c.arc(d[0], Y(.015 + d[1] * .075), 2, 0, 7); c.fill(); }); }
      if (Y(2.1) > -60) { c.strokeStyle = 'rgba(214,120,90,.45)'; c.lineWidth = 4; c.lineCap = 'round'; fib.forEach(function (f) { var y = Y(f[1]); c.beginPath(); c.moveTo(f[0], y); c.quadraticCurveTo(f[0] + f[2] / 2, y - 12, f[0] + f[2], y); c.stroke(); });
        // nerves, in the deeper dermis
        [[4, 7], ['#fbf5e9', '#1f6f78']].reduce(function (a, cols) { [12, 6].forEach(function (lw, i) { c.strokeStyle = cols[i]; c.lineWidth = lw; [[-10, 1.62, 210, 1.42, 620, 1.7], [210, 1.5, 250, 1.28, 236, 1.05], [440, 1.6, 470, 1.4, 500, 1.18]].forEach(function (g) { c.beginPath(); c.moveTo(g[0], Y(g[1])); c.quadraticCurveTo(g[2], Y(g[3]), g[4], Y(g[5])); c.stroke(); }); }); return a; }); }
      fat.forEach(function (f) { var y = Y(f[1]); if (y < -80 || y > H + 80) return; c.fillStyle = f[3] > .5 ? '#f8dd90' : '#efc35d'; c.strokeStyle = 'rgba(251,245,233,.9)'; c.lineWidth = 3; c.beginPath(); for (var a = 0; a < 9; a++) { var t = a / 9 * 6.283 + f[3], R = f[2] * (.9 + .14 * Math.sin(a * 5 + f[3] * 9)); if (a) c.lineTo(f[0] + Math.cos(t) * R, y + Math.sin(t) * R * .86); else c.moveTo(f[0] + Math.cos(t) * R, y + Math.sin(t) * R * .86); } c.closePath(); c.fill(); c.stroke(); });
      c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, 600, H);
      var XS = [70, 253]; if (Y(.7) > -20) {
        if (n >= 1) { c.fillStyle = 'rgba(255,214,70,.42)'; c.fillRect(20, Y(.02), 340, .66 * MM); }
        c.save(); c.shadowColor = 'rgba(30,18,10,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = '#fbf5e9'; c.fillRect(-20, Y(0) - 132, 396, 134); c.shadowColor = 'transparent'; c.fillStyle = '#262a30'; c.fillRect(-20, Y(0) - 126, 390, 122); c.restore(); XS.forEach(function (x) { needle(x, 50, Y(.65), 0, Y(0) - 6); });
      }
      needle(500, .5 * MM, Y(16), 1, -20);
      // ruler
      c.strokeStyle = '#1d1713'; c.fillStyle = '#1d1713'; c.lineWidth = 2; c.font = '700 ' + (c.big ? 19 : 13) + 'px "Libre Baskerville", Georgia, serif'; for (var m = 0; m <= 16; m++) { var y = Y(m); if (y < -20 || y > H + 20 || m === 0) continue; c.beginPath(); c.moveTo(0, y); c.lineTo(16, y); c.stroke(); c.fillText(m + ' mm', 22, y + 5); }
      if (Y(.7) > 0) tag('Microneedle: 0.65 mm', 16, Y(.65) + (c.big ? 40 : 30), 1 - q * 5);
      tag('Hypodermic needle', c.big ? 330 : 408, 34, 1 - q * 6);
      var seen = clamp((S0 - (S0 - cam)) / MM + (H * .5) / MM, 0, 16); if (q > .02 && Y(16) > H * .75) tag(seen.toFixed(0) + ' mm deep', 16, 34, 1);
      if (q > .9) tag('Needle tip: 16 mm', c.big ? 150 : 236, Y(16) - 30, (q - .9) * 10);
    }
    jobs.push(paint); if (document.fonts) document.fonts.ready.then(function () { last = ''; ask(); });
  })();

  /* 3. RotoPatch, taken apart and put together */
  var roto = $('.roto');
  if (roto) (function () {
    var box = $('.parts', roto), steps = $$('.step', roto), D = { motor: 196, gear: 136, rotor: 58, spring: 54, hammer: 51, stator: -190, mea: -202 }, HOT = [['motor', 'gear'], ['rotor', 'hammer', 'spring'], ['hammer'], ['mea', 'stator', 'motor', 'gear']], parts = [];
    fetch(box.dataset.src).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { var s = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement; if (s.nodeName !== 'svg') throw 0; s.setAttribute('aria-hidden', 'true'); box.textContent = ''; box.appendChild(document.importNode(s, true)); parts = $$('.part', box); ask(); }).catch(function () { box.innerHTML = '<img src="Electroporator_parts_sketch.svg" alt="">'; });
    jobs.push(function () { var b = roto.getBoundingClientRect(); if (!parts.length || b.bottom < 0 || b.top > innerHeight) return; var n = reading(roto, steps), a = steps[3].getBoundingClientRect().top, line = $('.stick', roto).getBoundingClientRect().bottom, e = calm ? (n === 3 ? 1 : 0) : ease((line + innerHeight * .42 - a) / (innerHeight * .36)), sp = n === 1 && e < .02 ? 1 : 0;
      parts.forEach(function (g) { var k = g.dataset.part; g.style.opacity = HOT[n].indexOf(k) > -1 || e > .4 ? 1 : .22; g.style.transform = 'translate(' + (D[k] * e + (sp && k === 'hammer' ? -14 : 0)).toFixed(1) + 'px,0)' + (sp && k === 'spring' ? ' scaleX(.7)' : ''); }); box.classList.toggle('done', e > .97); });
  })();

  /* 4. Give ten pulses yourself */
  $$('.race').forEach(function (r) {
    var a = $('.do-e', r), b = $('.do-r', r), z = $('.do-0', r), da = $$('.de i', r), db = $$('.dr i', r), oa = $('.oe', r), ob = $('.or', r), n = 0, t0 = 0, tm = 0;
    function fill(l, k) { l.forEach(function (e, i) { e.classList.toggle('on', i < k); }); }
    a.onclick = function () { if (n >= 10) return; if (!n) t0 = performance.now(); n++; fill(da, n); oa.textContent = n < 10 ? n + ' of 10. ' + (n > 5 ? 'Imagine pushing with about 40 newtons each time.' : 'Keep pressing.') : 'Ten presses in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' seconds. Each real press takes about 40 newtons.'; if (n >= 10) a.disabled = true; };
    b.onclick = function () { if (tm) return; b.disabled = true; var k = 0; (function hit() { k++; fill(db, k); ob.textContent = k < 10 ? k + ' of 10' : 'Ten pulses in 2.7 seconds, from one button press.'; if (k < 10) tm = setTimeout(hit, 300); })(); };
    z.onclick = function () { clearTimeout(tm); tm = 0; n = 0; fill(da, 0); fill(db, 0); a.disabled = b.disabled = false; oa.textContent = 'One press gives one pulse.'; ob.textContent = 'One button press gives as many as you set.'; };
  });

  /* 5. Guess the pain score */
  var g = $('.guess');
  if (g) (function () {
    var s = $('input', g), o = $('output', g), go = $('button', g), rows = $('.pain', g), msg = $('.msg', g);
    s.oninput = function () { o.textContent = (+s.value).toFixed(1); g.style.setProperty('--g', s.value * 10 + '%'); }; s.oninput();
    go.onclick = function () { var v = +s.value, d = v - 2.36; g.classList.add('open'); rows.hidden = false; s.disabled = true; go.hidden = true; msg.textContent = 'The average was 2.4. ' + (Math.abs(d) < .35 ? 'You were spot on.' : d > 0 ? 'You guessed higher, at ' + v.toFixed(1) + '.' : 'You guessed lower, at ' + v.toFixed(1) + '.'); requestAnimationFrame(function () { requestAnimationFrame(function () { rows.classList.add('in'); }); }); };
  })();

  /* 6. Buttons that switch what a chart shows */
  function tabs(root, draw) { var B = $$('.tabs button', root); function pick(b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(b.dataset.v); } B.forEach(function (b) { b.onclick = function () { pick(b); }; }); pick(B[0]); }
  var cost = $('.cost');
  if (cost) { var C = { price: [['Cliniporator', 60000, '$60,000'], ['BTX AgilePulse', 20000, '$20,000'], ['RotoPatch', 5, '$5', 1], ['eIgniter', 2, '$2', 1], ['ePatch', 1, '$1', 1]], weight: [['Cliniporator', 85, '85 kg'], ['BTX AgilePulse', 11.3, '11.3 kg'], ['RotoPatch', .4, '0.05\u20130.4 kg', 1], ['eIgniter', .14, '0.14 kg', 1], ['ePatch', .05, '0.05 kg', 1]] }, R = $$('.row', cost), NT = { price: 'Bars are to scale, so ours are too short to see: at this size, $1 is far thinner than a hair.', weight: 'Bars are to scale. An ePatch weighs about as much as an egg.' };
    tabs(cost, function (v) { C[v].forEach(function (d, i) { $('b', R[i]).textContent = d[0]; $('.val', R[i]).textContent = d[2]; $('.bar', R[i]).style.width = d[1] / C[v][0][1] * 100 + '%'; R[i].classList.toggle('ours', !!d[3]); }); $('.note', cost).textContent = NT[v]; }); }
  var ppl = $('.people');
  if (ppl) { var Q = { pain: [0, 3, 'No one still hurt after ePatch. Three people did after the needle.'], tender: [2, 5, 'One or two people felt mild tenderness after each ePatch treatment. Five did after the needle.'], red: [14, 4, 'ePatch left mild redness on everyone, with or without pulses, so it comes from the microneedles.'], swell: [3, 0, 'Three people had mild swelling after ePatch, and no one did after the needle.'] };
    tabs(ppl, function (v) { [0, 1].forEach(function (k) { $$('.who' + k + ' i', ppl).forEach(function (e, i) { e.classList.toggle('on', i < Q[v][k]); }); $('.who' + k + ' .n', ppl).textContent = (v === 'tender' && !k ? '1\u20132' : Q[v][k]) + ' of 14'; }); $('.note', ppl).textContent = Q[v][2]; }); }
  var fold = $('.fold');
  if (fold) { var F = { rna: [['Injection alone', 1, '1\u00d7'], ['+ RotoPatch', 6, '6\u00d7', 1], ['+ ePatch', 13, '13\u00d7', 1]], dna: [['Injection alone', 1, '1\u00d7'], ['+ RotoPatch', 6.6, '6.6\u00d7', 1], ['+ eIgniter', 8.5, '8.5\u00d7', 1], ['+ ePatch', 13, '13\u00d7', 1]] }, X = $$('.row', fold), N2 = { rna: 'mRNA in mice, total over 30 days. The battery-powered eIgniter also raised it significantly; the paper\u2019s text gives no multiple. The three devices did not differ significantly from each other.', dna: 'Plasmid DNA in rats, total over 4 days. Only the ePatch increase was statistically significant.' };
    tabs(fold, function (v) { X.forEach(function (r, i) { var d = F[v][i]; r.hidden = !d; if (!d) return; $('b', r).textContent = d[0]; $('.val', r).textContent = d[2]; $('.bar', r).style.width = d[1] / 13 * 100 + '%'; r.classList.toggle('ours', !!d[3]); }); $('.note', fold).textContent = N2[v]; }); }

  /* 7. Charts grow as they come into view */
  if (window.IntersectionObserver && !calm) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.grow').forEach(function (e) { io.observe(e); }); } else $$('.grow').forEach(function (e) { e.classList.add('in'); });
  ask();
})();
