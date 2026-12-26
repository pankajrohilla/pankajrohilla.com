/* Research page header: the divider under the intro is a thin water surface. Every few seconds a drop falls from the full stop of the headline; the pointer makes ripples.
   Still for people who ask for reduced motion. To remove it, delete this file, its script tag and the canvas in .opener. */
(function () {
  var hd = document.querySelector('.opener'), big = hd && hd.querySelector('h1'), cv = hd && hd.querySelector('canvas'); if (!cv) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, c = cv.getContext('2d'), hits = [], W = 0, H = 0, L = 0, drops = [], ball = null, wait = 1.2, on = false, last = 0, px = 0, sx = 0, sy = 0;
  var stop = document.createElement('span'); big.innerHTML = big.textContent.replace(/\.$/, ''); stop.textContent = '.'; big.appendChild(stop);
  function size() { var d = Math.min(2, devicePixelRatio || 1), b = hd.getBoundingClientRect(), s = stop.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); L = H - 24; sx = s.left + s.width * .5 - b.left; sy = s.bottom - b.top - s.height * .24; var sub = hd.querySelector('.research-intro').getBoundingClientRect(); if (sx < sub.width + 8 && innerWidth <= 900) { sx = W * .72; sy = L - 26; } }
  /* one impact: a small cavity, then a pointed jet, and a packet of ripples that spreads and fades */
  function shape(q, x) {
    var d = Math.abs(x - q.x), t = q.t, y = 0, u, w, r;
    if (q.a > .6) { if (t < .26) y += 11 * q.a * Math.sin(Math.PI * t / .26) * Math.exp(-d * d / 110); else if (t < .75) { u = (t - .26) / .49; y -= 15 * q.a * Math.sin(Math.PI * Math.pow(u, .7)) * Math.exp(-d / (3.2 + 5 * u)); } }
    r = 74 * t; w = 16 + 15 * t; y += 4.6 * q.a * Math.min(1, t * 5) * Math.exp(-t * .62) * Math.exp(-Math.pow((d - r) / w, 2)) * Math.cos((d - r) * (.23 / (1 + t * .28)));
    return y;
  }
  function at(x) { var y = 0; for (var i = 0; i < hits.length; i++) y += shape(hits[i], x); return y; }
  function hit(x, a) { hits.push({ x: x, a: a, t: 0 }); if (hits.length > 14) hits.shift(); }
  function step(dt) {
    var i; hits.forEach(function (q) { var was = q.t; q.t += dt; if (q.a > .6 && was < .42 && q.t >= .42) drops.push({ x: q.x, y: L - 13, vx: 0, vy: -72, r: 1.9 }, { x: q.x + 1, y: L - 11, vx: 4, vy: -44, r: 1.2 }); }); hits = hits.filter(function (q) { return q.t < 7; });
    wait -= dt; if (wait < 0 && !ball) { ball = { y: sy, v: 0, s: 0 }; wait = 7; }
    if (ball) { if (ball.s < 1) ball.s = Math.min(1, ball.s + dt * 2.2); else { ball.v += 520 * dt; ball.y += ball.v * dt; } if (ball.y > L) { hit(sx, 1); for (i = 0; i < 8; i++) drops.push({ x: sx + (i - 3.5) * 1.5, y: L, vx: (i - 3.5) * 13, vy: -48 - Math.random() * 44, r: .7 + Math.random() * .6 }); ball = null; } }
    drops.forEach(function (p) { p.vy += 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vy > 0 && p.y > L) { p.gone = true; if (p.r > 1.7) hit(p.x, .4); } }); drops = drops.filter(function (p) { return !p.gone; });
  }
  function draw(t) {
    function y(x) { return L + at(x) + (calm ? 0 : 1.1 * Math.sin(x * .017 + t * 1.2) + .7 * Math.sin(x * .041 - t * .9)); }
    c.clearRect(0, 0, W, H); var g = c.createLinearGradient(0, L - 8, 0, H), x; g.addColorStop(0, '#cbe8f5'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W; x += 2) c.lineTo(x, y(x)); c.lineTo(W, H); c.fillStyle = g; c.fill(); c.beginPath(); for (x = 0; x <= W; x += 2) c.lineTo(x, y(x)); c.strokeStyle = '#4f9fc4'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#4f9fc4'; drops.forEach(function (p) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); if (ball) { c.beginPath(); c.arc(sx, ball.y, 2.7 * ball.s, 0, 7); c.fill(); }
  }
  function frame(now) { if (!on) return; var dt = Math.min(.033, (now - last) / 1000); last = now; if (Math.abs(hd.clientWidth - W) > 1) size(); step(dt); draw(now / 1000); requestAnimationFrame(frame); }
  hd.addEventListener('pointermove', function (e) { var b = hd.getBoundingClientRect(), x = e.clientX - b.left, yy = e.clientY - b.top; if (Math.abs(yy - L) < 26 && Math.abs(x - px) > 34) { hit(x, .42); px = x; } });
  document.fonts.ready.then(function () { size(); if (calm) { draw(0); return; } new IntersectionObserver(function (e) { var s = e[e.length - 1].isIntersecting; if (s && !on) { on = true; last = performance.now(); requestAnimationFrame(frame); } else if (!s) on = false; }).observe(hd); });
})();
