/* The desk clock in the lower left corner of every page: live time in Atlanta on two cards. A new card swings over the top each minute. Drag it (or use the left and right arrow keys) to turn it; after a moment it turns back to face you.
   The body is a picture (Images/clock-front.webp); the 48 views for turning (Images/clock-turn.webp) load only when someone reaches for it. The numbers are live text, set onto the cards with the positions in F.
   Styles in clock.css; the 3D model is tools/clock/render.py. No libraries. To remove it, delete this file, clock.css, the four clock pictures and their two lines in each page. */
(function () {
  var SIZE = .702, ZONE = 'America/New_York', PLACE = 'Atlanta', HOME = 2, N = 48, W = 144, H = 108;
  /* for each view: where the cards' middle is (2), then the directions across (2), down (2) and towards the viewer (2), and how far it faces us */
  var F = [[72.0,51.13,0.21493,0.0,0.0,0.20942,0.0,0.04835,1.0],[72.28,51.13,0.21309,-0.00631,0.0,0.20942,0.02805,0.04793,0.991],[72.56,51.12,0.2076,-0.01251,0.0,0.20942,0.05563,0.0467,0.966],[72.82,51.1,0.19856,-0.0185,0.0,0.20942,0.08225,0.04467,0.924],[73.08,51.07,0.18613,-0.02417,0.0,0.20942,0.10746,0.04187,0.866],[73.31,51.03,0.17051,-0.02943,0.0,0.20942,0.13084,0.03836,0.793],[73.52,50.99,0.15197,-0.03419,0.0,0.20942,0.15197,0.03419,0.707],[73.7,50.94,0.13084,-0.03836,0.0,0.20942,0.17051,0.02943,0.609],[73.86,50.89,0.10746,-0.04187,0.0,0.20942,0.18613,0.02417,0.5],[73.99,50.83,0.08225,-0.04467,0.0,0.20942,0.19856,0.0185,0.383],[74.08,50.77,0.05563,-0.0467,0.0,0.20942,0.2076,0.01251,0.259],[74.13,50.71,0.02805,-0.04793,0.0,0.20942,0.21309,0.00631,0.131],[74.15,50.65,0.0,-0.04835,0.0,0.20942,0.21493,0.0,0.0],[74.13,50.59,-0.02805,-0.04793,0.0,0.20942,0.21309,-0.00631,-0.131],[74.08,50.52,-0.05563,-0.0467,0.0,0.20942,0.2076,-0.01251,-0.259],[73.99,50.46,-0.08225,-0.04467,0.0,0.20942,0.19856,-0.0185,-0.383],[73.86,50.41,-0.10746,-0.04187,0.0,0.20942,0.18613,-0.02417,-0.5],[73.7,50.35,-0.13084,-0.03836,0.0,0.20942,0.17051,-0.02943,-0.609],[73.52,50.31,-0.15197,-0.03419,0.0,0.20942,0.15197,-0.03419,-0.707],[73.31,50.27,-0.17051,-0.02943,0.0,0.20942,0.13084,-0.03836,-0.793],[73.08,50.23,-0.18613,-0.02417,0.0,0.20942,0.10746,-0.04187,-0.866],[72.82,50.2,-0.19856,-0.0185,0.0,0.20942,0.08225,-0.04467,-0.924],[72.56,50.18,-0.2076,-0.01251,0.0,0.20942,0.05563,-0.0467,-0.966],[72.28,50.17,-0.21309,-0.00631,0.0,0.20942,0.02805,-0.04793,-0.991],[72.0,50.17,-0.21493,0.0,0.0,0.20942,0.0,-0.04835,-1.0],[71.72,50.17,-0.21309,0.00631,0.0,0.20942,-0.02805,-0.04793,-0.991],[71.44,50.18,-0.2076,0.01251,0.0,0.20942,-0.05563,-0.0467,-0.966],[71.18,50.2,-0.19856,0.0185,0.0,0.20942,-0.08225,-0.04467,-0.924],[70.92,50.23,-0.18613,0.02417,0.0,0.20942,-0.10746,-0.04187,-0.866],[70.69,50.27,-0.17051,0.02943,0.0,0.20942,-0.13084,-0.03836,-0.793],[70.48,50.31,-0.15197,0.03419,0.0,0.20942,-0.15197,-0.03419,-0.707],[70.3,50.35,-0.13084,0.03836,0.0,0.20942,-0.17051,-0.02943,-0.609],[70.14,50.41,-0.10746,0.04187,0.0,0.20942,-0.18613,-0.02417,-0.5],[70.01,50.46,-0.08225,0.04467,0.0,0.20942,-0.19856,-0.0185,-0.383],[69.92,50.52,-0.05563,0.0467,0.0,0.20942,-0.2076,-0.01251,-0.259],[69.87,50.59,-0.02805,0.04793,0.0,0.20942,-0.21309,-0.00631,-0.131],[69.85,50.65,0.0,0.04835,0.0,0.20942,-0.21493,0.0,-0.0],[69.87,50.71,0.02805,0.04793,0.0,0.20942,-0.21309,0.00631,0.131],[69.92,50.77,0.05563,0.0467,0.0,0.20942,-0.2076,0.01251,0.259],[70.01,50.83,0.08225,0.04467,0.0,0.20942,-0.19856,0.0185,0.383],[70.14,50.89,0.10746,0.04187,0.0,0.20942,-0.18613,0.02417,0.5],[70.3,50.94,0.13084,0.03836,0.0,0.20942,-0.17051,0.02943,0.609],[70.48,50.99,0.15197,0.03419,0.0,0.20942,-0.15197,0.03419,0.707],[70.69,51.03,0.17051,0.02943,0.0,0.20942,-0.13084,0.03836,0.793],[70.92,51.07,0.18613,0.02417,0.0,0.20942,-0.10746,0.04187,0.866],[71.18,51.1,0.19856,0.0185,0.0,0.20942,-0.08225,0.04467,0.924],[71.44,51.12,0.2076,0.01251,0.0,0.20942,-0.05563,0.0467,0.966],[71.72,51.13,0.21309,0.00631,0.0,0.20942,-0.02805,0.04793,0.991]], X = [-90.0, 90.0];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, k = SIZE, pos = HOME, shown = -1, f, vel = 0, drag = null, raf = 0, idle = 0, full = false, asked = false, last;
  /* the tray is gray on light pages and burgundy on dark ones: two sets of pictures, the gray ones ending in -gray */
  function pic(name) { return '/Images/clock-' + name + (document.documentElement.classList.contains('dark') ? '' : '-gray') + '.webp'; }
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; into.appendChild(e); return e; }
  var box = el('div', 'clock', document.body), turn = el('div', 'turn', box), view = el('div', 'view', turn), cap = el('p', '', box);
  turn.tabIndex = 0; turn.setAttribute('role', 'img'); cap.setAttribute('aria-hidden', 'true');
  view.style.width = W * k + 'px'; view.style.height = H * k + 'px';
  function front() { full = false; view.style.backgroundSize = '100% 100%'; view.style.backgroundPosition = '0 0'; view.style.backgroundImage = 'url(' + pic('front') + ')'; }
  front();

  /* the 48 views, fetched on first touch */
  function fetchViews() {
    if (asked) return; asked = true; var im = new Image(), want = pic('turn');
    im.onload = function () { if (want !== pic('turn')) return; full = true; view.style.backgroundImage = 'url(' + im.src + ')'; view.style.backgroundSize = W * k * 8 + 'px ' + H * k * 6 + 'px'; shown = -1; pose(); };
    im.onerror = function () { asked = false; }; im.src = want;
  }
  function put(e, x, dx, dy) {   /* lay a card on the picture; dx, dy is the way its height runs */
    var a = x - 86; e.style.transform = 'matrix(' + [f[2] * k, f[3] * k, dx * k, dy * k, (f[0] + a * f[2] - 82 * f[4]) * k, (f[1] + a * f[3] - 82 * f[5]) * k].join(',') + ')';
  }
  var cards = X.map(function (x) { var e = el('div', 'card', turn); return { x: x, e: e, t: el('span', '', e), v: null, fall: null }; });
  function pose() {
    var i = full ? ((Math.round(pos) % N) + N) % N : HOME; if (i === shown) return; shown = i; f = F[i];
    if (full) view.style.backgroundPosition = -(i % 8) * W * k + 'px ' + -Math.floor(i / 8) * H * k + 'px';
    cards.forEach(function (c) { c.e.style.display = f[8] > .09 ? '' : 'none'; put(c.e, c.x, f[4], f[5]); if (c.fall) swing(c); });
  }
  function swing(c) {
    var a = c.fall.a, co = Math.cos(a), si = Math.sin(a), e = c.fall.e; put(e, c.x, co * f[4] + si * f[6], co * f[5] + si * f[7]);
    e.classList.toggle('back', a > Math.PI / 2); e.style.display = f[8] > .25 ? '' : 'none'; e.style.setProperty('--o', (.16 * Math.abs(si)).toFixed(3)); c.e.style.setProperty('--o', (a < Math.PI / 2 ? .14 * si : 0).toFixed(3));
  }
  function set(c, v) {
    if (c.v === v) return; var first = c.v === null; c.v = v; if (c.fall) { c.fall.e.remove(); c.fall = null; c.e.style.setProperty('--o', 0); }
    if (first || still || document.hidden) { c.t.textContent = v; return; }
    var e = el('div', 'card new', turn), m = c.fall = { e: e, a: Math.PI }, t0 = performance.now(); el('span', '', e).textContent = v; swing(c);
    requestAnimationFrame(function go(n) {
      if (c.fall !== m) return; var t = Math.min(1, Math.max(0, (n - t0) / 700)); m.a = t < .8 ? Math.PI * (1 - Math.pow(t / .8, 2)) : Math.PI * .05 * Math.sin(Math.PI * (t - .8) / .2); swing(c);
      if (t < 1) requestAnimationFrame(go); else { c.t.textContent = v; e.remove(); c.fall = null; c.e.style.setProperty('--o', 0); }
    });
  }
  var fmt = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true });
  function tick() {
    var p = {}; fmt.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); var half = p.dayPeriod.toLowerCase(), t = p.hour + ':' + p.minute + ' ' + half;
    if (t !== last) { last = t; turn.setAttribute('aria-label', t + ' in ' + PLACE + '. Drag, or use the left and right arrow keys, to turn the clock.'); cap.innerHTML = half + ' <i>in ' + PLACE + '</i>'; set(cards[0], p.hour); set(cards[1], p.minute); }
    setTimeout(tick, 1000 - Date.now() % 1000 + 5);
  }

  /* turning */
  function loop() {
    raf = 0; if (drag) return;
    if (Math.abs(vel) > .02) { pos += vel; vel *= .95; idle = performance.now(); pose(); }
    else { vel = 0; var g = HOME + N * Math.round((pos - HOME) / N); if (Math.abs(g - pos) < .02) { pos = g; pose(); return; } if (performance.now() - idle > 2500) { pos += still ? g - pos : (g - pos) * .07; pose(); } }
    raf = requestAnimationFrame(loop);
  }
  function wake() { idle = performance.now(); if (!raf) raf = requestAnimationFrame(loop); }
  turn.addEventListener('pointerenter', fetchViews); turn.addEventListener('focus', fetchViews);
  turn.addEventListener('pointerdown', function (e) { if (e.button) return; fetchViews(); drag = { x: e.clientX, p: pos, l: e.clientX, t: performance.now() }; vel = 0; turn.setPointerCapture(e.pointerId); });
  turn.addEventListener('pointermove', function (e) { if (!drag) return; var n = performance.now(), d = n - drag.t; pos = drag.p + (e.clientX - drag.x) * .16; if (d > 0) vel = .6 * vel + .4 * (e.clientX - drag.l) * .16 * 16 / Math.max(d, 8); drag.l = e.clientX; drag.t = n; pose(); });
  function up() { if (!drag) return; vel = still || performance.now() - drag.t > 80 ? 0 : Math.max(-2.2, Math.min(2.2, vel)); drag = null; wake(); }
  turn.addEventListener('pointerup', up); turn.addEventListener('pointercancel', up);
  turn.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 2 : e.key === 'ArrowLeft' ? -2 : 0; if (d) { e.preventDefault(); fetchViews(); pos += d; pose(); wake(); } });
  pose(); tick();
  var was = pic('front');
  new MutationObserver(function () { if (pic('front') === was) return; was = pic('front'); var had = asked; asked = false; front(); shown = -1; pose(); if (had) fetchViews(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* It stays in its corner as you scroll, and steps aside only while a picture, text or a colored band passes under it */
  var due = 0;
  function shows(e, b) {
    if (e === document.body || e === document.documentElement || box.contains(e)) return false;
    if (/^(img|video|canvas|svg|iframe|button|input|textarea)$/i.test(e.tagName)) return true;
    var c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity === 0) return false;
    if (c.backgroundImage !== 'none' || (!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor) && c.backgroundColor !== getComputedStyle(document.body).backgroundColor)) return true;
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) {
      var g = document.createRange(); g.selectNodeContents(n); var q = g.getClientRects();
      for (var i = 0; i < q.length; i++) if (q[i].right > b.left && q[i].left < b.right && q[i].bottom > b.top && q[i].top < b.bottom) return true;
    }
    return false;
  }
  function look() {
    due = 0; var t = turn.getBoundingClientRect(), p = cap.getBoundingClientRect(); if (!t.width) return;
    var b = { left: t.left + 16, top: t.top + 14, right: Math.max(t.left + 96, p.right) + 8, bottom: Math.max(t.top + 66, p.bottom) + 4 }, hit = false;
    for (var x = 0; x < 6 && !hit; x++) for (var y = 0; y < 4 && !hit; y++) hit = document.elementsFromPoint(b.left + (b.right - b.left) * x / 5, b.top + (b.bottom - b.top) * y / 3).some(function (e) { return shows(e, b); });
    box.classList.toggle('away', hit);
  }
  function soon() { if (!due) due = requestAnimationFrame(look); }
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon); setInterval(soon, 1500); soon();
})();
