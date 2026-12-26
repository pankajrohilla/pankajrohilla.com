/* Featured strip on Publications.html: the logos drift past in their own colours. The one under the pointer stops and shows its story below.
   A moving pointer breaks it into droplets; when the pointer rests, the droplets pull back together.
   The plain links in the HTML stay in place for keyboards, screen readers, reduced motion and no JavaScript.
   To remove the effect, delete this file and its <script> tag: the row of logos still works. To add a logo, add a link in the HTML. */
(function () {
  var root = document.querySelector('.featured-press-light'), row = root && root.querySelector('.press-logos'), cap = root && root.querySelector('.press-story');
  if (!row || !cap) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, links = [].slice.call(row.querySelectorAll('a')), hint = cap.innerHTML;
  function tell(i) {
    if (i < 0) return; var a = links[i], b = document.createElement('b'), l = document.createElement('a');
    b.textContent = a.querySelector('img').alt; l.textContent = a.dataset.story; l.href = a.href; l.target = a.target; l.rel = a.rel; cap.textContent = ''; cap.appendChild(b); cap.appendChild(document.createElement('br')); cap.appendChild(l);
  }
  if (calm) { links.forEach(function (a, i) { a.addEventListener('pointerenter', function () { tell(i); }); a.addEventListener('focus', function () { tell(i); }); }); return; }

  var SPEED = 40, REACH = 48, PUSH = 7200, SPARE = 240;          // drift in px/s, size of the hole the pointer makes, its force, room to leave and re-enter out of sight
  var DP = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, T = 1, scroll = 0, speed = 1, hot = -1, mx = -999, my = -999, stir = 0, on = false, last = 0, cv, c, hit, logos;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* droplets of one logo: one for every half-pixel sample that is inked */
  function droplets(im, w, h) {
    var Z = 2, o = document.createElement('canvas'), g, d, x, y, q, out = []; o.width = Math.ceil(w * Z); o.height = Math.ceil(h * Z); g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w * Z, h * Z); d = g.getImageData(0, 0, o.width, o.height).data;
    for (y = 1; y < o.height; y += 2) for (x = 1; x < o.width; x += 2) { q = (y * o.width + x) * 4; if (d[q + 3] > 120) out.push({ X: x / Z - w / 2, Y: y / Z - h / 2, c: (d[q] >> 4) << 8 | (d[q + 1] >> 4) << 4 | d[q + 2] >> 4, x: 0, y: 0, vx: 0, vy: 0, k: rnd(26, 48), r: rnd(.64, .82) }); }
    return out.sort(function (a, b) { return a.c - b.c; });
  }
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * DP); cv.height = Math.round(H * DP);
    var sum = logos.reduce(function (s, o) { return s + o.w; }, 0), gap = Math.max(W < 600 ? 56 : 76, (W + SPARE - sum) / logos.length), x = 0; logos.forEach(function (o) { o.x0 = x; x += o.w + gap; }); T = x;
  }
  function find(x, y) { for (var i = 0; i < logos.length; i++) if (Math.abs(x - logos[i].x - logos[i].w / 2) < logos[i].w / 2 + 16 && Math.abs(y - H / 2) < 38) return i; return -1; }
  function choose(i) { if (i === hot) return; hot = i; tell(i); }

  function draw(dt) {
    var q = Math.exp(-dt * 6.5), m = H / 2; speed += ((hot >= 0 ? 0 : 1) - speed) * (1 - Math.exp(-dt * 7)); scroll += SPEED * speed * dt; stir *= Math.exp(-dt * 5);
    c.setTransform(DP, 0, 0, DP, 0, 0); c.clearRect(0, 0, W, H);
    logos.forEach(function (o) {
      o.x = ((o.x0 - scroll) % T + T) % T - SPARE + 4; if (o.x > W + 60 || o.x < -o.w - 60) return;
      var X = o.x + o.w / 2, near = mx > -900 && stir > .03 && Math.abs(mx - X) < o.w / 2 + 80, far = 0, col = -1, i, p, dx, dy, D, l, f, e, s; if (near) o.awake = true;
      if (o.awake) {
        for (i = 0; i < o.p.length; i++) {
          p = o.p[i]; p.vx -= p.x * p.k * dt; p.vy -= p.y * p.k * dt;
          if (near) { dx = X + p.X + p.x - mx; dy = m + p.Y + p.y - my; D = dx * dx + dy * dy; if (D < REACH * REACH && D > .1) { l = Math.sqrt(D); f = (1 - l / REACH) * PUSH * Math.min(1, stir * 1.6) * dt / l; p.vx += dx * f; p.vy += dy * f; } }
          p.vx *= q; p.vy *= q; p.x += p.vx * dt; p.y += p.vy * dt; e = Math.abs(p.x) + Math.abs(p.y); if (e > far) far = e;
        }
        o.solid = far < 1.3 ? Math.min(1, o.solid + dt * 5) : Math.max(0, o.solid - dt * 14);
        if (o.solid >= 1 && !near) { o.awake = false; for (i = 0; i < o.p.length; i++) { p = o.p[i]; p.x = p.y = p.vx = p.vy = 0; } }
        if (o.solid < 1) for (i = 0; i < o.p.length; i++) { p = o.p[i]; if (p.c !== col) { col = p.c; c.fillStyle = '#' + ('00' + col.toString(16)).slice(-3); } s = .5 + (p.r - .5) * Math.min(1, (Math.abs(p.x) + Math.abs(p.y)) / 8); c.fillRect(X + p.X + p.x - s, m + p.Y + p.y - s, s * 2, s * 2); }
      }
      if (o.solid > 0) { c.globalAlpha = o.solid; c.drawImage(o.im, o.x, m - o.h / 2, o.w, o.h); c.globalAlpha = 1; }
    });
    if (hot >= 0) { var o = logos[hot]; hit.href = links[hot].href; hit.target = links[hot].target; hit.style.cssText = 'display:block;left:' + o.x + 'px;top:' + (m - o.h / 2) + 'px;width:' + o.w + 'px;height:' + o.h + 'px'; } else hit.style.display = 'none';
  }
  function frame(t) { if (!on) return; var dt = Math.min(.033, (t - last) / 1000); last = t; if (row.clientWidth !== W) size(); draw(dt); requestAnimationFrame(frame); }

  function start() {
    logos = links.map(function (a) { var im = a.querySelector('img'), w = +im.getAttribute('width'), h = w * im.naturalHeight / im.naturalWidth; return { im: im, w: w, h: h, x: 0, x0: 0, p: droplets(im, w, h), awake: false, solid: 1 }; });
    row.classList.add('live'); cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); hit = document.createElement('a'); hit.className = 'hit'; hit.rel = 'noopener noreferrer'; hit.tabIndex = -1; hit.setAttribute('aria-hidden', 'true'); hit.draggable = false; row.appendChild(cv); row.appendChild(hit); c = cv.getContext('2d'); size();
    function move(e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (mx > -900) stir = Math.min(1, stir + Math.hypot(x - mx, y - my) / 26); mx = x; my = y; choose(find(x, y)); }
    function away() { mx = my = -999; }
    row.addEventListener('pointermove', move);
    row.addEventListener('pointerdown', function (e) { move(e); if (e.pointerType !== 'mouse') stir = 1; });
    row.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { away(); choose(-1); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { row.addEventListener(n, function (e) { if (e.pointerType !== 'mouse') setTimeout(away, 350); }); });
    document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && !root.contains(e.target)) choose(-1); });
    links.forEach(function (a, i) {                                // keyboard: bring the focused logo to the middle and hold it
      a.addEventListener('focus', function () { if (!a.matches(':focus-visible')) return; choose(i); scroll = logos[i].x0 - (W - logos[i].w) / 2 - SPARE + 4; }); a.addEventListener('blur', function () { choose(-1); });
    });
    function run(seen) { var go = seen && !document.hidden; if (go && !on) { on = true; last = performance.now(); requestAnimationFrame(frame); } if (!go) on = false; }
    var seen = true; if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run(seen); }).observe(row); else run(true);
    document.addEventListener('visibilitychange', function () { run(seen); });
  }
  Promise.all(links.map(function (a) { var im = a.querySelector('img'); return im.complete && im.naturalWidth ? 1 : new Promise(function (ok, no) { im.onload = ok; im.onerror = no; }); })).then(start).catch(function () {});
})();
