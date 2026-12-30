/* What is written on the letter: two questions, one at a time. The tiny plane flies as you type. the plane (below) calls start, ready, read and clear. */
(function () {
  'use strict';
  var p = document.querySelector('.pp'), f = p.querySelector('form'), a = p.querySelector('#qa'), b = p.querySelector('#qb'), q1 = p.querySelector('.q1'), q2 = p.querySelector('.q2'), said = p.querySelector('.said'), hi = p.querySelector('.hi'), next = p.querySelector('.next');
  var way = p.querySelector('.dots'), trail = p.querySelector('.trail'), tiny = p.querySelector('.tiny'), LEN = way.getTotalLength(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var step = 1, at = 0, goal = .03, running = false;
  function fly() { at += (goal - at) * .09; if (calm || Math.abs(goal - at) < .0006) at = goal; var q = way.getPointAtLength(LEN * at), n = way.getPointAtLength(Math.min(LEN, LEN * at + 2)), o = way.getPointAtLength(Math.max(0, LEN * at - 2)); tiny.setAttribute('transform', 'translate(' + q.x.toFixed(2) + ' ' + q.y.toFixed(2) + ') rotate(' + (Math.atan2(n.y - o.y, n.x - o.x) * 57.3).toFixed(1) + ')'); trail.style.strokeDashoffset = 1 - at; if (at !== goal) requestAnimationFrame(fly); else running = false; }
  function look() {
    var t = a.value.trim(), m = b.value.trim(), ok = step === 2 && !!m && b.validity.valid && /\.[a-z]{2,}$/i.test(m); goal = step === 1 ? .03 + .42 * (1 - Math.exp(-t.length / 45)) : ok ? .93 : .5 + .3 * Math.min(1, m.length / 18);
    f.classList.toggle('good', ok); f.classList.toggle('full', step === 1 ? !!t : ok); hi.hidden = step === 2 || !!t; if (!running) { running = true; requestAnimationFrame(fly); }
  }
  function words(l) { var s = l.dataset.t || (l.dataset.t = l.textContent); l.innerHTML = ''; s.split(' ').forEach(function (w, i, all) { var e = document.createElement('span'); e.textContent = w + (i < all.length - 1 ? ' ' : ''); e.style.animationDelay = i * 65 + 'ms'; l.appendChild(e); }); }
  function show(n, quiet) {
    var from = step === 1 ? q1 : q2, to = n === 1 ? q1 : q2, wait = quiet || calm || n === step ? 0 : 180; if (wait) from.classList.add('out');
    setTimeout(function () { from.classList.remove('out'); step = n; q1.hidden = n !== 1; q2.hidden = n !== 2; a.required = n === 1; b.required = n === 2; f.classList.toggle('two', n === 2); next.setAttribute('aria-label', n === 1 ? 'Next question' : 'Send'); said.textContent = '\u201c' + a.value.trim().replace(/\s+/g, ' ') + '\u201d'; words(to.querySelector('label')); look(); if (!quiet) (n === 1 ? a : b).focus({ preventScroll: true }); }, wait);
  }
  f.addEventListener('input', look); said.addEventListener('click', function () { show(1); }); hi.addEventListener('click', function () { a.value = 'Just saying hi!'; show(2); });
  a.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (a.value.trim()) show(2); } });
  look();
  p.letter = {
    start: function () { words((step === 1 ? q1 : q2).querySelector('label')); (step === 1 ? a : b).focus({ preventScroll: true }); look(); },
    ready: function () { if (step === 1) { if (a.value.trim()) show(2); return false; } goal = 1; if (!running) { running = true; requestAnimationFrame(fly); } return true; },
    read: function () { return { email: b.value.trim(), text: a.value.trim() }; },
    clear: function () { at = 0; show(1, true); }
  };
})();

/* The contact note. The plane opens in five moves, always seen straight on: wings, left side, right side, left corner, right corner. Sending folds it back the same way.
   Messages go out through send(email, text), at the end. */
(function () {
  'use strict';
  var p = document.querySelector('.pp'); if (!p) return;
  var hit = p.querySelector('.pp-hit'), f = p.querySelector('form'), say = document.querySelector('.pp-say'), svg = p.querySelector('svg'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var B = 120, H = B * (1 + Math.SQRT2), TOP = 12, TALL = 256, WIDE, CX, KT, SX, SY;   // folds are worked out on a sheet of 2B x H, then stretched to WIDE x TALL
 
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; } function ease(u) { u = cl(u); return u * u * (3 - 2 * u); } function mix(a, b, u) { return a + (b - a) * u; }
  function pts(a) { return a.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }

  /* ---- the sheet. inside: cream with an airmail edge. outside: plain white ---- */
  var Q = Math.SQRT2 - 1, SIDE = [[0, 0], [B, B], [B, H]], CORNER = [[0, 0], [B, 0], [B, B]];
  function face(id, P) { return '<g clip-path="url(#pp-' + id + ')"><rect x="' + -B + '" width="' + 2 * B + '" height="' + H + '" class="paper"/></g>'; }
  function poly(P, fill, cls) { return '<polygon points="' + pts(P) + '"' + (fill ? ' fill="' + fill + '"' : '') + ' ' + (cls || '') + '/>'; }
  var EDGE = 'vector-effect="non-scaling-stroke" stroke-width=".9" stroke-linejoin="round"', half = function (s) { return '<g transform="scale(' + s + ' 1)" data-h="' + s + '">' +
      poly([[0, 0], [0, B], [B * Q, B]], '', EDGE + ' class="tuck fold"') +
      '<g class="side"><g class="in">' + face('s') + poly([[0, 0], [B * Q, B], [B, B]], '', EDGE + ' class="tuck fold"') + '</g>' + poly(SIDE, '', EDGE + ' class="out fold"') + poly(SIDE, '', 'class="shade"') + '</g>' +
      '<g class="corner"><g class="in">' + face('c') + '</g>' + poly(CORNER, '', EDGE + ' class="out fold in2"') + poly(CORNER, '', 'class="shade"') + '</g></g>'; };
  svg.innerHTML = '<defs>' +
    '<clipPath id="pp-s">' + poly(SIDE, '#000') + '</clipPath><clipPath id="pp-c">' + poly(CORNER, '#000') + '</clipPath><clipPath id="pp-b">' + poly([[0, 0], [B, H], [-B, H]], '#000') + '</clipPath><clipPath id="pp-r"><rect/></clipPath></defs>' +
    '<g class="fly"><g clip-path="url(#pp-r)"><g class="note">' + face('b') + '<g class="dim">' + poly([[0, 0], [B, H], [-B, H]], '', 'class="shade"') + '</g>' + half(-1) + half(1) + '</g><rect class="paper flat" opacity="0"/></g><g class="plane">' + '<polygon/>'.repeat(4) + '</g></g>';
  function $(s, r) { return (r || svg).querySelector(s); }
  var fly = $('.fly'), note = $('.note'), plane = $('.plane'), wing = [].slice.call(plane.children), dim = $('.dim'), halves = [-1, 1].map(function (s) { var g = $('[data-h="' + s + '"]'); return { tuck: [].slice.call(g.querySelectorAll('.tuck')), side: $('.side', g), corner: $('.corner', g) }; });

  /* ---- the plane: five points and a nose. They slide to the outline of the half-folded note, so the wings simply open out ---- */
  var OX = 14, OY = 40, PL = [[186, 6], [4, 62], [78, 84], [88, 122], [104, 92], [152, 112]].map(function (q) { return [q[0] + OX, q[1] + OY]; });
  function size() {
    WIDE = Math.min(480, p.clientWidth - 8); TALL = WIDE < 420 ? 262 : 246; p.style.setProperty('--tall', TALL + 38 + 'px'); CX = WIDE / 2 + 4; SX = WIDE / (2 * B); SY = TALL / H; f.style.width = WIDE + 'px'; f.style.height = TALL + 'px'; f.style.left = '4px'; f.style.top = TOP + 'px';
    note.setAttribute('transform', 'translate(' + CX + ' ' + TOP + ') scale(' + SX + ' ' + SY + ')'); KT = [[0, 0], [-B, H], [-B * .2, H], [0, H], [B * .2, H], [B, H]].map(function (q) { return [q[0] * SX + CX, q[1] * SY + TOP]; });
  }
  size(); addEventListener('resize', function () { size(); draw(state === 'open' ? END : 0); });
  var SET = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], DAY = { tint: [[255, 254, 250], [203, 212, 219], [166, 179, 189], [243, 245, 245]], open: [255, 255, 255], edge: '#aebac4' }, NIGHT = { tint: [[86, 98, 112], [47, 55, 65], [33, 39, 47], [68, 78, 90]], open: [60, 69, 80], edge: '#74828f' }, root = document.documentElement;
  function look() { return root.classList.contains('dark') ? NIGHT : DAY; }
  function hinge(g, dx, dy, a) {   // turn a flap about the line from the nose along (dx, dy). a: 0 open, 1 folded over
    var k = Math.cos(a * Math.PI), up = Math.sin(a * Math.PI), nx = -dy, ny = dx, z = 1 + up * .045; g.setAttribute('transform', 'translate(0 ' + (-up * 7).toFixed(2) + ') matrix(' + [(dx * dx + k * nx * nx) * z, (dx * dy + k * nx * ny) * z, (dx * dy + k * nx * ny) * z, (dy * dy + k * ny * ny) * z, 0, 0].map(function (v) { return v.toFixed(5); }).join(' ') + ')');
    $('.in', g).style.display = k > 0 ? '' : 'none'; $('.out', g).style.display = k > 0 ? 'none' : ''; $('.shade', g).setAttribute('opacity', (up * (k > 0 ? .13 : .2)).toFixed(3));
  }
  var S1 = Math.sin(Math.PI / 8), C1 = Math.cos(Math.PI / 8), R2 = Math.SQRT1_2;
  /* t: time in the opening, in ms. Each move starts just before the last one has settled */
  var MOVES = [[0, 300], [250, 210], [400, 210], [560, 180], [680, 180]], FLAT = 860, END = 980, round = $('#pp-r rect');
  function at(i, t) { return ease((t - MOVES[i][0]) / MOVES[i][1]); }
  function draw(t) {
    corners(t);     var w = at(0, t), show = cl((w - .8) / .2); note.style.display = w > .8 ? '' : 'none'; plane.style.display = show < 1 ? '' : 'none'; plane.setAttribute('opacity', 1 - show);
    if (show < 1) SET.forEach(function (k, i) { var L = look(), c = L.tint[i].map(function (v, j) { return Math.round(mix(v, L.open[j], w * w)); }); wing[i].setAttribute('points', pts(k.map(function (n) { return [mix(PL[n][0], KT[n][0], w), mix(PL[n][1], KT[n][1], w)]; }))); wing[i].setAttribute('fill', 'rgb(' + c + ')'); wing[i].setAttribute('stroke', L.edge); wing[i].setAttribute('stroke-width', .9 * (1 - w)); wing[i].setAttribute('stroke-linejoin', 'round'); });
    halves.forEach(function (h, i) { var s = at(1 + i, t), c = at(3 + i, t); hinge(h.side, S1, C1, 1 - s); hinge(h.corner, R2, R2, 1 - c); h.corner.style.display = s >= 1 ? '' : 'none'; h.tuck.forEach(function (e) { e.style.display = s >= 1 ? 'none' : ''; }); });
    dim.setAttribute('opacity', (.045 * (1 - at(2, t))).toFixed(3));
  }
  function corners(t) { var k = cl((t - FLAT + 30) / (END - FLAT + 30)), m = 60 * Math.pow(1 - k, 3); round.setAttribute('x', CX - WIDE / 2 - m); round.setAttribute('y', TOP - m); round.setAttribute('width', WIDE + 2 * m); round.setAttribute('height', TALL + 2 * m); round.setAttribute('rx', 22 * k);
    var e = $('.flat'); e.setAttribute('x', CX - WIDE / 2); e.setAttribute('y', TOP); e.setAttribute('width', WIDE); e.setAttribute('height', TALL); e.setAttribute('opacity', k); }
  draw(0); new MutationObserver(function () { if (state !== 'move') draw(state === 'open' ? END : 0); }).observe(root, { attributes: true, attributeFilter: ['class'] });   // light and dark

  var state = 'idle', live = false;
  function hover(t) { if (!live) return; if (state === 'idle' && !calm) fly.setAttribute('transform', 'translate(0 ' + (5 * Math.sin(t / 850)).toFixed(2) + ') rotate(' + (1.6 * Math.sin(t / 1150)).toFixed(2) + ' 110 100)'); requestAnimationFrame(hover); }
  new IntersectionObserver(function (e) { var s = e[e.length - 1].isIntersecting; if (s) p.classList.add('seen'); if (s && !live) { live = true; requestAnimationFrame(hover); } else if (!s) live = false; }, { threshold: .15 }).observe(p);
  function play(ms, step) { return new Promise(function (ok) { if (calm) { step(1); ok(); return; } var t0 = performance.now(); (function go() { var u = cl((performance.now() - t0) / ms); step(u); if (u < 1) requestAnimationFrame(go); else ok(); })(); }); }
  function move(x, y, r, s) { fly.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + r.toFixed(1) + ' 110 100) translate(110 100) scale(' + s.toFixed(3) + ') translate(-110 -100)'); }
  function open() { if (state !== 'idle') return; state = 'move'; say.innerHTML = '<small>Delivered to my inbox by <a href="https://formsubmit.co/" target="_blank" rel="noopener noreferrer">FormSubmit</a>.</small>'; p.classList.add('open'); hit.setAttribute('aria-expanded', 'true'); move(0, 0, 0, 1); setTimeout(function () { var b = p.getBoundingClientRect().bottom - innerHeight + 14; if (b > 0) scrollBy({ top: b, behavior: calm ? 'auto' : 'smooth' }); }, 430); return play(END, function (u) { draw(u * END); }).then(function () { state = 'open'; p.classList.add('write'); p.letter.start(); }); }
  function shut() { state = 'move'; p.classList.remove('write'); return play(END * .9, function (u) { draw((1 - u) * END); }); }
  function rest() { state = 'idle'; p.classList.remove('open', 'away'); hit.setAttribute('aria-expanded', 'false'); }
  hit.addEventListener('click', open); p.unfold = open;
  function cancel() { if (state === 'open') say.textContent = ''; if (state === 'open') shut().then(function () { rest(); hit.focus({ preventScroll: true }); }); } p.querySelector('.pp-x').addEventListener('click', cancel); f.addEventListener('keydown', function (e) { if (e.key === 'Escape') cancel(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (state !== 'open' || f.elements._gotcha.value || !p.letter.ready()) return; var q = p.letter.read(); document.activeElement.blur(); state = 'sending'; p.classList.add('sending'); say.textContent = 'Sending\u2026';
    send(q.email, q.text).then(function (ok) { p.classList.remove('sending'); say.textContent = ok; leave(); }, function (why) { p.classList.remove('sending'); state = 'open'; say.textContent = why; });   // the plane only leaves once the message has been accepted; otherwise the letter stays as it was
  });
  function leave() {
    var W = document.documentElement.clientWidth;
    play(calm ? 0 : 250, function () {}).then(shut).then(function () { p.classList.add('away'); p.classList.remove('open'); return play(230, function (u) { u = ease(u); move(-26 * u, 10 * u, -6 * u, 1); }); })
      .then(function () { return play(1000, function (u) { var k = u * (.35 + .65 * u); move(mix(-26, W, k), 10 - 130 * Math.sin(k * 1.9), -6 - 12 * Math.sin(k * 3) + 16 * k, mix(1, .6, k)); }); })
      .then(function () { f.reset(); p.letter.clear(); fly.style.visibility = 'hidden'; return play(600, function () {}); })
      .then(function () { fly.style.visibility = ''; return play(1000, function (u) { var k = 1 - Math.pow(1 - u, 3); move(mix(-W * .6 - 200, 0, k), -70 * (1 - k) + 18 * Math.sin(k * Math.PI), 10 * (1 - k), 1); }); }).then(rest);
  }

  /* Hands the message to the form service in data-endpoint. Resolves with a thank you, rejects with what to tell the visitor.
     FormSubmit answers { success: "true" or "false", message: "..." }, also with status 200 when the form has not been activated yet. */
  function send(from, msg) {
    var to = f.dataset.to, bad = 'Sorry, that did not go through. Your message is still here. You can try again, or write to ' + to + '.', stop = window.AbortController && new AbortController(), wait = setTimeout(function () { if (stop) stop.abort(); }, 20000);
    return fetch(f.dataset.endpoint, { method: 'POST', signal: stop ? stop.signal : undefined, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: from, message: msg, _replyto: from, _subject: 'Website message from ' + from, _template: 'box', _captcha: 'false' }) })
      .then(function (r) { return r.json().then(function (a) { if (r.ok && String(a.success) === 'true') return 'Thank you! Your message has been sent.'; throw /activat/i.test(a.message || '') ? 'Almost: this form still has to be switched on by its owner. Until then, please write to ' + to + '.' : bad; }); })
      .then(function (t) { clearTimeout(wait); return t; }, function (e) { clearTimeout(wait); throw typeof e === 'string' ? e : bad; });
  }
})();
