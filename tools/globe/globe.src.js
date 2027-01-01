import { geoOrthographic, geoPath, geoGraticule, geoDistance, geoInterpolate } from 'd3-geo';
import land from './land.json';
// The globe on the home page: drag or flick to turn it, tap to send the paper plane there, arrow keys work too. Ink until its frame is picked (class "on"), then color fills it from below.
const box = document.querySelector('.came .globe'), cv = box && box.querySelector('canvas');
if (cv && cv.getContext) {
  const item = box.closest('.it'), c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const W = 240, H = 236, X = 116, Y = 100, R = 76, TILT = 20, LAND = { type: 'MultiPolygon', coordinates: land }, GRID = geoGraticule().step([30, 30])();
  const proj = geoOrthographic().translate([X, Y]).scale(R).clipAngle(90).precision(.4), path = geoPath(proj, c);
  let lon = 84, lat = -18, vx = 0, vy = 0, fill = 0, seen = false, raf = 0, last = 0, drag = null, touched = false, fly = null, at = [-84.4, 33.7], pins = [at], k = 1, ink = '#3b4650', pap = '#fff', red = '#800020';
  const on = () => item.classList.contains('on');
  const front = p => geoDistance(p, proj.invert([X, Y])) < 1.5;
  function look() { const s = getComputedStyle(box); ink = s.color; pap = s.getPropertyValue('--pap').trim() || '#fff'; red = s.getPropertyValue('--red').trim() || '#800020'; }
  function size() { const d = Math.min(devicePixelRatio || 1, 2.5), w = cv.clientWidth || 158; cv.width = Math.round(w * d); cv.height = Math.round(w * d * H / W); k = cv.width / W; }
  function shape(f, a) { c.beginPath(); path(f); if (a.f) { c.fillStyle = a.f; c.fill(); } if (a.s) { c.strokeStyle = a.s; c.lineWidth = a.w || 1; c.stroke(); } }
  function stand(col) {
    const a = (TILT - 90) * Math.PI / 180, b = a + Math.PI, r = R + 8, px = X + r * Math.cos(b), py = Y + r * Math.sin(b), line = col ? '#7d5a3c' : ink;
    if (col) { c.fillStyle = 'rgba(75,100,120,.17)'; c.beginPath(); c.ellipse(X, 215, 62, 4, 0, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.beginPath(); c.arc(X, Y, r, a, b); c.strokeStyle = line; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = col ? '#e6c98d' : pap; c.lineWidth = 4.2; c.stroke();
    c.beginPath(); c.moveTo(X - 6, Y + r + 1); c.lineTo(X + 6, Y + r + 1); c.lineTo(X + 9, 200); c.lineTo(X - 9, 200); c.closePath(); c.fillStyle = col ? '#d9a877' : pap; c.fill(); c.strokeStyle = line; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(X - 46, 213); c.quadraticCurveTo(X - 42, 199, X, 199); c.quadraticCurveTo(X + 42, 199, X + 46, 213); c.closePath(); c.fillStyle = col ? '#c8935f' : pap; c.fill(); c.stroke();
    [[X + r * Math.cos(a), Y + r * Math.sin(a)], [px, py]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 4.4, 0, 7); c.fillStyle = col ? '#f0d9a0' : pap; c.fill(); c.stroke(); });
  }
  function ball(col) {
    stand(col); c.beginPath(); c.arc(X, Y, R, 0, 7);
    if (col) { const g = c.createRadialGradient(X - 28, Y - 32, 6, X, Y, R * 1.08); g.addColorStop(0, '#f6fbfe'); g.addColorStop(.55, '#d3e8f5'); g.addColorStop(1, '#a3cbe6'); c.fillStyle = g; } else c.fillStyle = pap; c.fill();
    c.globalAlpha = col ? .6 : .22; shape(GRID, { s: col ? '#fff' : ink, w: .8 }); c.globalAlpha = 1;
    shape(LAND, col ? { f: '#bfe0cc', s: '#5f8f7b', w: 1 } : { f: pap, s: ink, w: 1 });
    if (col) { const g = c.createRadialGradient(X - 26, Y - 30, R * .85, X, Y, R * 1.05); g.addColorStop(0, 'rgba(60,100,140,0)'); g.addColorStop(1, 'rgba(60,100,140,.2)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y, R - 8, 3.65, 4.35); c.stroke(); }
    c.beginPath(); c.arc(X, Y, R, 0, 7); c.strokeStyle = col ? '#5f97bf' : ink; c.lineWidth = 1.3; c.stroke();
  }
  function draw() {
    proj.rotate([lon, lat, -TILT]); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); if (fill < 1) ball(false);
    if (fill > 0) { c.save(); if (fill < 1) { c.beginPath(); c.ellipse(X, H, W * 1.15 * fill + 1, H * 1.12 * fill, 0, 0, 7); c.clip(); c.clearRect(0, 0, W, H); } ball(true); c.restore(); }
    pins.forEach(p => { if (!front(p)) return; const q = proj(p), h = 1.13, x = X + (q[0] - X) * h, y = Y + (q[1] - Y) * h; c.strokeStyle = fill > .5 ? '#5d1629' : ink; c.lineWidth = 1.1; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(x, y); c.stroke(); c.fillStyle = '#a8304c'; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); });
    const t = fly ? fly.t : 1, g = fly ? fly.g : null, p = g ? g(t) : at, up = u => 1.16 + .2 * Math.sin(Math.PI * u);
    const pos = (q, u) => { const z = proj(q); return [X + (z[0] - X) * up(u), Y + (z[1] - Y) * up(u)]; };
    if (g) { c.setLineDash([1.5, 4]); c.strokeStyle = red; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); let pen = false; for (let i = 0; i <= 40; i++) { const u = t * i / 40, q = g(u); if (!front(q)) { pen = false; continue; } const z = pos(q, u); pen ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); pen = true; } c.stroke(); c.setLineDash([]); }
    if (g && front(p)) { const a = pos(p, t), b = pos(g(Math.min(1, t + .02)), Math.min(1, t + .02)), d = t > .97 ? fly.d : (fly.d = Math.atan2(b[1] - a[1], b[0] - a[0])); c.save(); c.translate(a[0], a[1]); c.rotate(d); c.lineJoin = 'round'; c.strokeStyle = '#4b6478'; c.lineWidth = .9; [['#fff', [14, 0, -11, -9, -5, 0]], ['#eef5fa', [14, 0, -11, 9, -5, 0]], ['#c3d9e8', [14, 0, -5, 0, -8, 7]]].forEach(f => { c.beginPath(); c.moveTo(f[1][0], f[1][1]); c.lineTo(f[1][2], f[1][3]); c.lineTo(f[1][4], f[1][5]); c.closePath(); c.fillStyle = f[0]; c.fill(); c.stroke(); }); c.restore(); }
  }
  function tick(now) {
    raf = 0; const dt = Math.min(50, now - (last || now)), want = on() ? 1 : 0; last = now; let go = false;
    if (fill !== want) { fill = calm ? want : Math.max(0, Math.min(1, fill + (want ? dt / 900 : -dt / 300))); go = true; }
    if (!drag) {
      if (Math.abs(vx) + Math.abs(vy) > .002) { lon += vx * dt; lat = Math.max(-75, Math.min(75, lat + vy * dt)); const f = Math.pow(.9965, dt); vx *= f; vy *= f; go = true; }
      else if (!calm && !fly) { lon += dt * .009; go = true; } // turns by itself, in ink at rest and in color when picked
    }
    if (fly) { fly.t = calm ? 1 : Math.min(1, fly.t + dt / fly.ms); if (fly.t >= 1) { at = fly.to; pins.push(at); if (pins.length > 9) pins.splice(1, 1); fly = null; } go = true; }
    draw(); if (go && seen) wake(); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  function spun() { if (!touched) { touched = true; box.classList.add('used'); } }
  function send(p) { if (!p || isNaN(p[0]) || isNaN(p[1])) return; const from = fly ? fly.g(fly.t) : at, d = geoDistance(from, p); if (d < .02) return; fly = { g: geoInterpolate(from, p), to: p, t: 0, ms: 700 + d * 900, d: 0 }; wake(); }
  const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  cv.addEventListener('pointerdown', e => { if (e.button) return; drag = { p: spot(e), from: spot(e), t: performance.now(), far: false }; vx = vy = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', e => { if (!drag) return; const p = spot(e), now = performance.now(), dt = Math.max(8, now - drag.t), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) > 5) { drag.far = true; spun(); } if (!drag.far) return; const s = .75; lon += dx * s; lat = Math.max(-75, Math.min(75, lat - dy * s)); vx = vx * .4 + dx * s / dt * .6; vy = vy * .4 - dy * s / dt * .6; drag.p = p; drag.t = now; wake(); });
  cv.addEventListener('pointerup', e => { if (!drag) return; const far = drag.far, idle = performance.now() - drag.t > 90; drag = null; if (idle || calm) vx = vy = 0; if (!far) { const p = spot(e); if (Math.hypot(p[0] - X, p[1] - Y) < R - 1) { spun(); send(proj.invert(p)); } } wake(); });
  cv.addEventListener('pointercancel', () => { drag = null; wake(); });
  cv.addEventListener('keydown', e => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (m) { lon += m[0]; lat = Math.max(-75, Math.min(75, lat + m[1])); } else if (e.key === 'Enter' || e.key === ' ') send(proj.invert([X, Y])); else return; e.preventDefault(); spun(); wake(); });
  new MutationObserver(wake).observe(item, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => { look(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { look(); wake(); });
  new IntersectionObserver(l => { seen = l[0].isIntersecting; if (seen) wake(); }).observe(cv);
  addEventListener('resize', () => { size(); draw(); }); look(); size(); draw();
}
