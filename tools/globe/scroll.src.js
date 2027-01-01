import { stage, tint, grid, lathe, disc } from './stage.src.js';
import { soft } from './soft.src.js';
// The scroll on the home page. Drag to turn it, click or tap to roll it up and again to open it on the next text, pull the rollers with a mouse. Enter and the arrow keys work too.
// The texts: lines, then the small line below. A * makes the big burgundy first letter.
const TEXTS = [
  [['*Of Needles,', 'Jets, Sparks', '& Splashes'], 'xviii papers'],
  [['*How Humans', 'Make the', 'Largest Splash'], 'Interface Focus, mmxxv'],
  [['*How Needles', 'Melt in Skin &', 'Leave the Drug'], 'dissolving microneedles'],
  [['*How to Draw', 'the Fluid from', 'within the Skin'], 'interstitial fluid'],
  [['*How a Spark', 'Carries Genes', 'into the Skin'], 'mmxxvi']
];
const box = document.querySelector('.came .scroll'), cv = box && box.querySelector('canvas');
const W = 190, H = 190, PW = 104, HM = 62, REST = 35, OPEN = 60, SHUT = .6, HOLD = 5200;
// Drawn by the graphics card if the browser offers one, otherwise (or if it is taken away later) by soft.src.js, which behaves the same.
function fresh(old) { const c = old.cloneNode(false); old.replaceWith(c); return c; }
function go(cv, gl) {
  let st = null, dead = false; if (gl) { try { st = stage(cv, W, H, 2, .04); } catch (e) { st = null; } if (!st) cv = fresh(cv); } if (!st) st = soft(cv, W, H, 2, .04); if (!st) return;
  box.classList.add('gl'); const item = box.closest('.it'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let yaw = -.28, pitch = .1, vy = 0, vp = 0, fill = 0, half = REST, open = true, n = 0, seen = false, raf = 0, last = 0, drag = null, idle = 0, built = -1, clock = 0;
  const on = () => item.classList.contains('on');
  function look() { const s = getComputedStyle(box), v = (k, d) => s.getPropertyValue(k).trim() || d; st.colors(s.color, v('--pap', '#fff'), v('--red', '#800020')); }
  const page = document.createElement('canvas'); page.width = 512; page.height = 512;
  function write() { // black = bare paper, red channel = ink, green channel = burgundy
    const c = page.getContext('2d'), F = "'Kings', 'Palatino Linotype', cursive", k = 512 / PW, y = v => 256 + v * 512 / (2 * HM), T = TEXTS[n]; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.globalCompositeOperation = 'lighter'; c.textBaseline = 'alphabetic';
    const kx = 1, ky = (512 / (2 * HM)) / k; const put = (s, x, yy, size, col, al) => { c.save(); c.translate(x, yy); c.scale(kx, ky); c.font = size + 'px ' + F; c.textAlign = al; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
    let size = 92; const wide = () => { c.font = size + 'px ' + F; return Math.max(...T[0].map(l => c.measureText(l.replace('*', '')).width + (l[0] === '*' ? size * .32 : 0))); }; while (wide() > 424 && size > 40) size -= 2;
    T[0].forEach((l, i) => { const yy = y(-17 + i * 19.5); if (l[0] !== '*') return put(l, 256, yy, size, '#f00', 'center'); const a = l[1], b = l.slice(2), big = size * 1.5; c.font = big + 'px ' + F; const wa = c.measureText(a).width; c.font = size + 'px ' + F; const x = 256 - (wa + c.measureText(b).width) / 2; put(a, x, yy + 6, big, '#0f0', 'left'); put(b, x + wa, yy, size, '#f00', 'left'); });
    put(T[1], 256, y(41), 40, '#0f0', 'center'); c.strokeStyle = '#0f0'; c.lineWidth = 3; c.lineCap = 'round'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(256 + s * 14, y(31)); c.bezierCurveTo(256 + s * 50, y(27), 256 + s * 70, y(35), 256 + s * 112, y(31)); c.stroke(); }); c.fillStyle = '#0f0'; c.save(); c.translate(256, y(31)); c.rotate(.785); c.fillRect(-6, -6, 12, 12); c.restore();
    c.strokeStyle = '#a00'; c.lineWidth = 2.5; c.strokeRect(24, y(-52), 464, y(52) - y(-52)); c.strokeStyle = '#600'; c.lineWidth = 1.5; c.strokeRect(33, y(-49.500), 446, y(49.500) - y(-49.500)); st.texture(page);
  }
  const PAPER = tint('#fff4da'), ROLL = tint('#f8e8c2'), WOOD = tint('#a87048'), GOLD = tint('#dcb868'), WAX = tint('#a02440');
  function build() {
    if (built === half) return; built = half; const o = [], r = Math.sqrt(34 + (HM - half) * 1.45), Y = half + r, bow = Math.min(r * 1.2, half * .14), tuck = Math.max(0, 1 - half / 16) * r * 1.3;
    grid(o, 10, 44, (a, b) => { const x = (a - .5) * PW, y = (b - .5) * 2 * Y, c = Math.cos(1.5708 * y / Y), k = 2 * a - 1; return [x, y, r - bow * c * c - tuck * c + 3.2 * k * k * k * k * c + .5, [a, .5 - y / (2 * HM)]]; }, PAPER, 1, 1);
    [1, -1].forEach((s, i) => { const e = PW / 2 + 1, id = 2 + i * 3; lathe(o, [[-e, r], [e, r]], s * Y, 0, ROLL, id, 4, 36); disc(o, -e, r, s * Y, 0, ROLL, id + 1, 2, 36); disc(o, e, r, s * Y, 0, ROLL, id + 1, 2, 36);
      [-1, 1].forEach(q => { const p = [[e, 3], [e + 5, 3], [e + 5, 5.2], [e + 7.5, 5.2], [e + 7.5, 3], [e + 9, 3.2], [e + 11, 5.4], [e + 14, 6.2], [e + 17, 5], [e + 19, 2.4], [e + 20, .1]].map(v => [v[0] * q, v[1]]); lathe(o, p.slice(0, 2), s * Y, 0, WOOD, id + 2, 5, 20); lathe(o, p.slice(1, 5), s * Y, 0, GOLD, 8, 0, 20); lathe(o, p.slice(4), s * Y, 0, WOOD, 9, 5, 20); }); });
    const sx = 29, sy = -Y, z = r + .4, R = 8.5, rim = t => R * (1 + .06 * Math.cos(t * 9)); // wax seal and ribbon on the lower roll
    [-1, 1].forEach(q => grid(o, 1, 4, (a, b) => [sx + q * 3.4 + (a - .5) * 6 + q * b * 2.500, sy - b * 17 + (b > .99 ? Math.abs(a - .5) * -5 : 0), z + .3 - b * b * 4], WAX, 11 + (q > 0), 3));
    grid(o, 1, 40, (a, b) => { const t = b * 6.28319, k = Math.max(a, .001); return [sx + rim(t) * .82 * k * Math.cos(t), sy + rim(t) * .82 * k * Math.sin(t), z + 3.2]; }, WAX, 13, 3); grid(o, 1, 40, (a, b) => { const t = b * 6.28319, k = 1 - .18 * a; return [sx + rim(t) * k * Math.cos(t), sy + rim(t) * k * Math.sin(t), z + 3.2 * a]; }, WAX, 14, 3); grid(o, 1, 24, (a, b) => { const t = b * 6.28319, k = 3.6 + a; return [sx + k * Math.cos(t), sy + k * Math.sin(t), z + 3.6]; }, tint('#d86a80'), 15, 3);
    st.mesh(o);
  }
  function tick(now) {
    raf = 0; if (dead) return; if (st.soft && last && now - last < 30) return wake(); // about 30 pictures a second are enough without a graphics card
    const dt = Math.min(50, now - (last || now)), want = on() ? 1 : 0; last = now; let go = false; clock += dt;
    if (fill !== want) { fill = calm ? want : Math.max(0, Math.min(1, fill + (want ? dt / 900 : -dt / 300))); go = true; }
    if (!calm && !drag && !want) { go = true; restT += dt; if (restT > HOLD) rolling = true; if (rolling && half < 1.6) { rolling = false; restT = 0; n = (n + 1) % TEXTS.length; write(); } } else { rolling = false; restT = 0; } // by itself: sways, and every HOLD ms rolls shut and opens on the next text
    if (!(drag && drag.pull)) { const to = want ? (open ? OPEN : SHUT) : rolling ? SHUT : REST, d = to - half; if (Math.abs(d) > .05) { half = calm ? to : half + d * (1 - Math.exp(-dt / 210)); go = true; } else half = to; if (want && !open && half < 1.6 && turn) { turn = false; n = (n + 1) % TEXTS.length; write(); } }
    if (!drag) {
      if (Math.abs(vy) + Math.abs(vp) > .0002) { yaw += vy * dt; pitch = Math.max(-.9, Math.min(.9, pitch + vp * dt)); const f = Math.pow(.9965, dt); vy *= f; vp *= f; idle = 0; go = true; }
      else { idle += dt; if (want || idle < 9000) go = true; if (idle > (want ? 2200 : 300)) { const home = Math.round((yaw + .28) / 6.28319) * 6.28319 - .28 + (calm ? 0 : (want ? .12 : .2) * Math.sin(clock / 1500)), k = 1 - Math.exp(-dt / 600); yaw += (home - yaw) * k; pitch += (.1 - pitch) * k; } }
    } else go = true;
    build(); st.draw(yaw, pitch, -.03, fill); if (go && seen) wake(); else last = 0;
  }
  let turn = false, rolling = false, restT = 0; function wake() { if (!raf && !dead) raf = requestAnimationFrame(tick); }
  const used = () => box.classList.add('used'), flip = () => { open = !open; if (!open) turn = true; used(); idle = 0; wake(); };
  const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width - W / 2, H / 2 - (e.clientY - b.top) * H / b.height]; };
  const roller = p => { const r = Math.sqrt(34 + (HM - half) * 1.45), y = half + r; return Math.abs(p[0]) < 80 && Math.abs(Math.abs(p[1] + 2) - y) < r + 3 && half > 4 ? (p[1] > 0 ? 1 : -1) : 0; };
  cv.addEventListener('pointerdown', e => { if (e.button) return; const p = spot(e); drag = { was: on(), p, from: p, t: performance.now(), far: false, pull: 0, grip: e.pointerType === 'mouse' ? roller(p) : 0, h: half }; vy = vp = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} wake(); });
  cv.addEventListener('pointermove', e => { const p = spot(e); if (!drag) { cv.style.cursor = e.pointerType === 'mouse' && roller(p) ? 'ns-resize' : ''; return; } const now = performance.now(), dt = Math.max(8, now - drag.t), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1], X = p[0] - drag.from[0], Y = p[1] - drag.from[1];
    if (!drag.far && Math.hypot(X, Y) > 4) { drag.far = true; used(); if (drag.grip && Math.abs(Y) > Math.abs(X)) drag.pull = drag.grip; } if (!drag.far) return;
    if (drag.pull) half = Math.max(SHUT, Math.min(OPEN, drag.h + Y * drag.pull)); else { yaw += dx * .016; pitch = Math.max(-.9, Math.min(.9, pitch - dy * .012)); vy = vy * .4 + dx * .016 / dt * .6; vp = vp * .4 - dy * .012 / dt * .6; } drag.p = p; drag.t = now; });
  const up = e => { if (!drag) return; const d = drag; drag = null; idle = 0; if (performance.now() - d.t > 90 || calm) vy = vp = 0; if (d.pull) { const was = open; open = half > 28; if (was && !open) turn = true; } else if (!d.far && e.type === 'pointerup') { if (d.was) flip(); } wake(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => { const m = { ArrowLeft: [-.3, 0], ArrowRight: [.3, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key]; if (m) { yaw += m[0]; pitch = Math.max(-.9, Math.min(.9, pitch + m[1])); idle = 0; used(); wake(); } else if (e.key === 'Enter' || e.key === ' ') flip(); else return; e.preventDefault(); });
  let was = on(); new MutationObserver(() => { if (on() !== was) { was = on(); if (was) open = true; idle = 0; wake(); } }).observe(item, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => { look(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { look(); wake(); });
  new IntersectionObserver(l => { seen = l[0].isIntersecting; if (seen) { idle = 0; wake(); } }).observe(cv); addEventListener('resize', wake);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (dead) return; dead = true; go(fresh(cv), false); });
  look(); write(); if (document.fonts && document.fonts.load) document.fonts.load("40px 'Kings'").then(() => { write(); idle = 0; wake(); }, () => {}); wake();
}
if (cv) go(cv, true);
