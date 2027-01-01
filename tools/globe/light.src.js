import { stage, tint, grid } from './stage.src.js';
// The workshop lamp on the home page. Pull the string (or click it, or press Enter on it) and the page goes from light to dark and back; it presses the sun/moon button (theme.js), so the two always agree and the choice is remembered.
// An ink drawing at rest; color fills it while someone points at the string. It hangs and swings by itself, and stops when off the screen. Sizes and place: light.css.
const W = 190, H = 480, CORD = 172, LEN = 92, PULL = 20, PI2 = 6.28319, N = 10; // cord above the shade, string below it, how far to pull before it clicks (all px)
const root = document.documentElement, nav = document.querySelector('.link-box'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const C = (x, y, z) => [x - W / 2, H / 2 - y, z || 0];
const IRON = tint('#4a4f57'), GLASS = tint('#cfdfe8'), WINE = tint('#8f1f3c'), WOOD = tint('#a87048'), CREAM = tint('#f6ecd4');
const turn = (o, prof, xf, col, id, kind, seg) => { for (let i = 0; i + 1 < prof.length; i++) { const A = prof[i], B = prof[i + 1]; grid(o, 1, seg || 26, (a, b) => { const y = A[0] + (B[0] - A[0]) * a, r = Math.max(.01, A[1] + (B[1] - A[1]) * a), t = b * PI2; return xf([r * Math.cos(t), y, r * Math.sin(t)]); }, col, id, kind); } };
function tube(o, pts, r, col, id, kind, seg) { // round bar through points
  const n = pts.length, at = i => pts[Math.max(0, Math.min(n - 1, i))], fr = pts.map((p, i) => { const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, d = [0, 1, 2].map(k => (b[k] - a[k]) / l), m = Math.hypot(d[0], d[1]) || 1, s = [d[1] / m, -d[0] / m, 0]; return [s, [s[1] * d[2], -s[0] * d[2], s[0] * d[1] - s[1] * d[0]]]; });
  for (let i = 0; i + 1 < n; i++) grid(o, 1, seg || 10, (a, b) => { const c = Math.cos(b * PI2), s = Math.sin(b * PI2), v = (j, k) => pts[j][k] + r * (fr[j][0][k] * c + fr[j][1][k] * s); return [0, 1, 2].map(k => v(i, k) + (v(i + 1, k) - v(i, k)) * a); }, col, id, kind);
}
const ARM = []; turn(ARM, [[4, 13], [-3, 13], [-7, 10], [-10, 4], [-13, 2.5]], q => C(W / 2 + q[0], -q[1], q[2]), IRON, 1, 0, 30); // the cap it hangs from, at the top edge of the page

if (nav && window.PointerEvent) {
  const box = document.createElement('div'); box.className = 'lamp'; box.innerHTML = '<i class="glow"></i><i class="beam"></i><canvas aria-hidden="true"></canvas><span class="note" aria-hidden="true">pull me</span><button type="button" aria-label="Light"></button>'; nav.after(box);
  const $ = s => box.querySelector(s), glow = $('.glow'), beam = $('.beam'), note = $('.note'), hit = $('button'), hook = C(W / 2, 8), dark = () => root.classList.contains('dark');
  let st = null, tries = 0, seen = false, raf = 0, last = 0, clock = 0, on = !dark(), lit = on ? 1 : 0, fill = 0, hover = false, drag = null, pulled = false, still = 0;
  let a = 0, va = calm ? 0 : .0003, b = 0, vb = calm ? 0 : .0002, y = .25, vy = 0, dip = 0, vd = 0; // swing sideways, swing in depth, twist, bounce
  const pose = () => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cy = Math.cos(y), sy = Math.sin(y); return v => { const x = v[0] * cy + v[2] * sy, z = v[2] * cy - v[0] * sy, h = v[1] - CORD - dip, h1 = h * cb - z * sb; return [hook[0] + x * ca - h1 * sa, hook[1] + x * sa + h1 * ca, h * sb + z * cb]; }; };
  const from = [27, -50, 0], start = pose()(from), rope = [...Array(N + 1)].map((_, k) => { const p = [start[0], start[1] - LEN * k / N, start[2]]; return { p, o: p.slice() }; });

  function look() { const d = dark(); if (st) st.colors(d ? '#d9dde1' : '#111', d ? '#14171b' : '#fff', d ? '#e88fa0' : '#a8304c'); on = !d; hit.setAttribute('aria-pressed', on); }
  function begin() { // the browser may take the graphics card away; then try again with a fresh canvas
    let cv = $('canvas'); if (tries) { const n = cv.cloneNode(false); cv.replaceWith(n); cv = n; } try { st = stage(cv, W, H, 0, -2); } catch (e) { st = null; }
    const again = () => { st = null; box.style.visibility = 'hidden'; if (tries++ < 6) setTimeout(begin, 600 * Math.pow(2, tries)); }; if (!st) return again(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); again(); }); box.style.visibility = ''; look(); wake();
  }
  const bulb = () => { const g = pose()([0, -62, 0]); return [g[0] + W / 2, H / 2 - g[1]]; };
  function flip() {
    const btn = document.querySelector('.theme-btn'); if (!btn) return; note.classList.add('used'); const go = () => { btn.click(); look(); };
    if (calm || !document.startViewTransition) return go();
    const r = box.getBoundingClientRect(), g = bulb(), k = r.width / W || 1, x = r.left + g[0] * k, y = r.top + g[1] * k, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40, off = on, c = ` at ${x}px ${y}px)`, steps = ['circle(0px' + c, 'circle(' + far + 'px' + c];
    root.classList.add('lamp-turn'); root.classList.toggle('lamp-off', off); const v = turning = document.startViewTransition(go);
    let run; v.ready.then(() => { run = root.animate({ clipPath: off ? steps.reverse() : steps }, { duration: off ? 620 : 900, easing: off ? 'cubic-bezier(.5,0,.6,1)' : 'cubic-bezier(.3,.1,.3,1)', fill: 'both', pseudoElement: off ? '::view-transition-old(root)' : '::view-transition-new(root)' }); }).catch(() => {});
    v.finished.catch(() => {}).then(() => { if (run) run.cancel(); // or it would hold on to the next turn
      if (turning === v) { turning = null; root.classList.remove('lamp-turn', 'lamp-off'); } });
  }
  let turning = null;
  function move(dt) {
    const top = pose()(from), seg = LEN / N; rope[0].p = top; let ten = 0;
    for (let k = 1; k <= N; k++) { const r = rope[k]; if (drag && k === N) { r.o = r.p.slice(); continue; } const q = [0, 1, 2].map(d => (r.p[d] - r.o[d]) * .978), m = Math.min(1, 1.3 / (Math.hypot(q[0], q[1], q[2]) || 1)); for (let d = 0; d < 3; d++) { r.o[d] = r.p[d]; r.p[d] += q[d] * m; } r.p[1] -= .0023 * dt * dt; }
    if (drag && drag.tug) { drag.t += dt; if (drag.t > 300) drop(); else drag.to = [drag.tug[0], drag.tug[1] - 62 * Math.sin(Math.min(1, drag.t / 190) * 1.5708)]; }
    if (drag) { const v = [drag.to[0] - top[0], drag.to[1] - top[1], 8], l = Math.hypot(v[0], v[1], 8), m = l > LEN ? LEN + 34 * (1 - Math.exp(-(l - LEN) / 34)) : l; rope[N].p = [top[0] + v[0] * m / l, top[1] + v[1] * m / l, 8]; ten = Math.max(0, m - LEN); va += v[0] / l * ten * 1.1e-6 * dt; vd += ten * 1.6e-5 * dt; if (ten > PULL && !drag.done) { drag.done = true; vd += .03; flip(); } if (ten < 5) drag.done = false; }
    for (let n = 0; n < 24; n++) for (let k = 0; k < N; k++) { const p = rope[k].p, q = rope[k + 1].p, x = q[0] - p[0], h = q[1] - p[1], z = q[2] - p[2], l = Math.hypot(x, h, z) || 1, wp = k ? 1 : 0, wq = k < N - 1 ? 1 : drag ? 0 : .35, e = (l - seg) / l / (wp + wq || 1); p[0] += x * e * wp; p[1] += h * e * wp; p[2] += z * e * wp; q[0] -= x * e * wq; q[1] -= h * e * wq; q[2] -= z * e * wq; }
    const air = calm ? 0 : 3.2e-8 * Math.sin(clock / 1700); va += (-a * 1.5e-5 - va * .0012 + air) * dt; vb += (-b * 1.5e-5 - vb * .0012 + air * .6) * dt; a += va * dt; b += vb * dt; vd += (-dip * 1.6e-4 - vd * .007) * dt; dip += vd * dt; vy += (-(y - .25) * 3e-6 - vy * .0009 + va * 2e-4) * dt; y += vy * dt;
  }
  function draw() {
    const o = ARM.slice(), X = pose(), k = rope[N].p; tube(o, [hook, X([0, -2, 0])], 1.5, IRON, 10, 0, 8);
    turn(o, [[0, 2], [-3, 8], [-16, 9], [-19, 12]], X, IRON, 5, 0); turn(o, [[-19, 12], [-24, 17], [-31, 24], [-39, 35], [-46, 43], [-49, 45], [-51, 45]], X, WINE, 6, 7, 40); turn(o, [[-51, 45], [-50, 42]], X, CREAM, 7, 0, 40);
    turn(o, [...Array(9)].map((_, i) => { const t = -1.5708 + Math.PI * i / 8; return [-50 + 15 * Math.sin(t), 15 * Math.cos(t)]; }), X, GLASS, 8, 6, 20);
    tube(o, rope.map(r => r.p), 1.1, CREAM, 12, 0, 7); turn(o, [[4, 1], [2, 3], [-1, 4.4], [-3, 6], [-4, 6], [-6, 5.4], [-13, 4.6], [-18, 1.6], [-19, 0]], q => [q[0] + k[0], q[1] + k[1], q[2] + k[2]], WOOD, 11, 5, 18);
    st.mesh(o); st.draw(0, .05, 0, fill, lit); const g = bulb(), x = k[0] + W / 2, h = H / 2 - k[1] + 8;
    glow.style.transform = `translate(${g[0] - 120}px,${g[1] - 120}px)`; glow.style.opacity = beam.style.opacity = lit; beam.style.transform = `translate(${g[0] - 120}px,${g[1] - 4}px) rotate(${-a}rad)`; hit.style.transform = `translate(${x - 33}px,${h - 33}px)`; note.style.transform = `translate(${x - 54}px,${h + 28}px) rotate(-7deg)`;
  }
  function tick(t) {
    raf = 0; if (!st) return; const rest = !drag && !hover && !turning && fill === 0 && still > 2500; if (rest && last && t - last < 30) return wake(); const dt = Math.min(40, t - (last || t)) || 16; last = t; clock += dt; for (let r = dt; r > 0; r -= 8) move(8);
    const w = hover || drag ? 1 : 0; fill = calm ? w : Math.max(0, Math.min(1, fill + (w ? dt / 800 : -dt / 300))); lit += ((on ? 1 : 0) - lit) * (1 - Math.exp(-dt / 80)); draw();
    still = drag ? 0 : still + dt; if (calm && still > 2500) last = 0; else if (seen) wake(); else last = 0; // with reduced motion it moves only when pulled
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  const spot = e => { const r = box.getBoundingClientRect(); const k = r.width / W || 1; return [(e.clientX - r.left) / k - W / 2, H / 2 - (e.clientY - r.top) / k]; };
  hit.addEventListener('pointerdown', e => { if (e.button) return; pulled = false; const s = spot(e), k = rope[N].p; drag = { off: [k[0] - s[0], k[1] - s[1]], to: k.slice(), from: s, done: false }; try { hit.setPointerCapture(e.pointerId); } catch (x) {} still = 0; wake(); });
  hit.addEventListener('pointermove', e => { if (!drag || !drag.from) return; const s = spot(e); if (Math.hypot(s[0] - drag.from[0], s[1] - drag.from[1]) > 4) pulled = true; drag.to = [s[0] + drag.off[0], s[1] + drag.off[1]]; });
  const drop = () => { drag = null; still = 0; }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => hit.addEventListener(n, () => { if (drag && drag.from) drop(); }));
  hit.addEventListener('click', e => { if (pulled && e.detail) { pulled = false; return; } if (drag) return; const k = rope[N].p; drag = { to: k.slice(), tug: [k[0] + 2, k[1]], t: 0, done: false }; wake(); }); // a click or Enter gives it a short tug
  hit.addEventListener('pointerenter', () => { hover = true; still = 0; wake(); }); hit.addEventListener('pointerleave', () => { hover = false; still = 0; note.classList.remove('used'); wake(); }); hit.addEventListener('blur', () => { if (!hover) note.classList.remove('used'); });
  new MutationObserver(() => { if (dark() === on) { look(); still = 0; wake(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; if (!seen) return; if (!st && !tries) begin(); else wake(); }).observe(box);
}
