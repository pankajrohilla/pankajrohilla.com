/* Clinic under the banyan: a rendered 3D scene you can turn, which leads to the Research page.
   No libraries. This file and the folder clinic/ (one full turn as 60 colour pictures, s00 to s59, and as 240 line drawings, l000 to l239; and the close-up, z00 to z29). Use:
     <banyan-clinic href="/Research.html"></banyan-clinic>
     <script defer src="/clinic.js"></script>
   At rest it turns slowly by itself as a line drawing; narrow screens fetch every second drawing. The colour views and the close-up load when someone points at the row.
   It stands still when the visitor asks for reduced motion or to save data, and when it is off the screen.
   Pointing at it glides in to the doctor, who presses the patch on; dragging turns the whole tree. On a phone the first tap glides in and the second opens the page.
   At rest it is a line drawing like its neighbours. On the home page colour fills it when its frame has the class "on"; elsewhere when pointed at. To remove it, delete those two lines, this file and the folder.
   The scene was built and rendered in Blender. The people waiting and the patient are adapted from the Microsoft Rocketbox avatar library, Copyright (c) Microsoft Corporation, MIT License (clinic/LICENSE.txt); the baby is from the MakeHuman base mesh (CC0). */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('banyan-clinic')) return;

  /* ---------- things to tune ---------- */
  var NOTE = 'healthcare<br>for everyone';
  var N = 60;                // views in one full turn
  var FINE = 4;              // line drawings per view: 240 in all
  var TURN = 30;             // seconds for one slow turn at rest, like the turntable
  var FULL = 1.1;            // turns when dragged across its whole width
  var WAIT = 220;            // ms of pointing before the camera sets off
  var STORY = [[0, 0], [1700, 20], [1950, 20], [2550, 24], [3200, 24], [3800, 29]]; // the close-up: [ms, picture]. 0-20 glide in, 20-24 press, 24-29 let go
  var LARGE = [256, 212];    // px across of the close-up, on wide and on narrow screens: large enough to read the sign
  var BACK = 1000;           // ms to glide back out
  var WIDE = [15.3, 15.263, 15.031, 14.478, 13.567, 12.342, 10.907, 9.391, 7.917, 6.576, 5.42, 4.467, 3.711, 3.128, 2.693, 2.38, 2.165, 2.029, 1.954, 1.925, 1.92]; // metres across in pictures 0 to 20
  var V = '?v=6';            // raise when the pictures change
  var INK = { light: ['#111111', '#800020'], dark: ['#d9dde1', '#e88fa0'] }; // the line drawing: [lines, accents]
  var DIR = (document.currentScript && document.currentScript.src || '/clinic.js').replace(/clinic\.js.*$/, 'clinic/');
  var FONT = '/fonts/reenie-beanie-latin-400-normal.woff2';
  var CSS = ':host{--ink:#111;--pap:#fff;--red:#800020;display:block;width:100%;max-width:420px;margin:0 auto}:host([dark]){--ink:#d9dde1;--pap:#14171b;--red:rgb(232,143,160)}' +
    '.box{position:relative}.stage{position:relative;display:block;cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}.stage.drag{cursor:grabbing}' +
    'canvas{display:block;width:100%;aspect-ratio:4/3}.ink{transition:opacity .3s}.lit .ink{opacity:0}.col{position:absolute;inset:0;pointer-events:none;transform-origin:var(--grow-from,50% 99%);opacity:0;clip-path:circle(0 at 50% 95%);transition:clip-path .9s cubic-bezier(.3,.6,.3,1),opacity .3s}.lit .col{opacity:1;clip-path:circle(125% at 50% 95%)}' +
    '.note{position:absolute;right:var(--note-right,-30px);top:var(--note-top,6px);font:23px/.85 "Reenie Beanie",cursive;text-align:center;color:var(--red);transform:rotate(9deg);white-space:nowrap;transition:opacity .35s;pointer-events:none}.used .note,.near .note{opacity:0}' +
    '.stage:focus-visible{outline:2px solid var(--red);outline-offset:4px;border-radius:12px}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  function two(k) { return (k < 10 ? '0' : '') + k; }
  function mod(k, n) { n = n || N; return ((k % n) + n) % n; }
  // one set of views of a full turn: fetches coarse steps first, so a turn works before all have come
  function reel(pre, ready, line, n, skip) {
    var N = n || 60, im = [], asked = false, mod = function (k) { return ((k % N) + N) % N; }, me = {
      get: function (k) { if (!im[k]) { var i = im[k] = new Image(); i.decoding = 'async'; i.onload = function () { i.ok = 1; ready(k); if (i.next) i.next(); }; i.onerror = function () { im[k] = null; if (i.next) i.next(); }; i.src = DIR + pre + (N > 99 && k < 100 ? '0' : '') + two(k) + '.webp' + V; } return im[k]; },
      near: function (k) { for (var d = 0; d <= N / 2; d++) { if (im[mod(k + d)] && im[mod(k + d)].ok) return im[mod(k + d)]; if (im[mod(k - d)] && im[mod(k - d)].ok) return im[mod(k - d)]; } return null; },
      all: function (from) {
        if (asked) return; asked = true; var list = line || [], had = {}; if (!line) (N > 60 ? [40, 20, 8, 4, 2, 1] : [10, 5, 2, 1]).forEach(function (s) { if (s < (skip || 1)) return; for (var k = 0; k < N; k += s) { var q = mod(from - from % (skip || 1) + k); if (!had[q]) { had[q] = 1; list.push(q); } } });
        function next() { var k = list.shift(); if (k === undefined) return; var i = me.get(k); if (!i || i.ok) next(); else i.next = next; }
        for (var c = 0; c < 6; c++) next();
      },
      full: function () { for (var k = 0; k < N; k += skip || 1) if (!im[k] || !im[k].ok) return false; return true; }
    }; return me;
  }
  function paint(cv, i, tint, j, f) { // j, f: the next drawing and how far towards it, so that the slow turn flows
    if (!i) return; var u = Math.min(i.naturalWidth, Math.max(1, Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 3)))); var h = Math.round(u * i.naturalHeight / i.naturalWidth); if (cv.width !== u) { cv.width = u; cv.height = h; }
    var c = cv.getContext('2d', tint ? { willReadFrequently: true } : undefined); c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, u, h); if (j && f) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.drawImage(i, 0, 0, u, h); c.globalAlpha = f; c.drawImage(j, 0, 0, u, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } else c.drawImage(i, 0, 0, u, h); if (!tint) return;
    var g = c.getImageData(0, 0, u, h), p = g.data, a = parseInt(tint[0].slice(1), 16), b = parseInt(tint[1].slice(1), 16), n, m; // red in the file marks the accents
    for (n = 0; n < p.length; n += 4) if (p[n + 3]) { m = p[n] > 127 ? b : a; p[n] = m >> 16; p[n + 1] = m >> 8 & 255; p[n + 2] = m & 255; } c.putImageData(g, 0, 0);
  }

  // one picture of the close-up, stretched a little so that the glide between pictures is smooth, with soft edges once it fills the frame
  function lens(cv, i, k, wide, soft) {
    var big = 1 + (Math.max(1, LARGE[innerWidth < 920 ? 1 : 0] / cv.clientWidth) - 1) * soft, u = Math.min(i.naturalWidth, Math.max(1, Math.round(cv.clientWidth * big * Math.min(devicePixelRatio || 1, 3)))), h = Math.round(u * i.naturalHeight / i.naturalWidth); if (cv.width !== u) { cv.width = u; cv.height = h; }
    cv.style.transform = 'scale(' + big + ')'; var c = cv.getContext('2d'), s = k < 20 ? WIDE[k] / wide : 1, x = .534 * u, y = .678 * h; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, u, h); c.drawImage(i, x - x * s, y - y * s, u * s, h * s); if (!soft) return;
    c.save(); c.globalCompositeOperation = 'destination-in'; [[u, 0, .09], [0, h, .09]].forEach(function (d) { var g = c.createLinearGradient(0, 0, d[0], d[1]), o = 'rgba(0,0,0,' + (1 - soft) + ')', m = 'rgba(0,0,0,' + (1 - .42 * soft) + ')', e = d[2]; [[0, o], [e * .45, m], [e, '#000'], [1 - e, '#000'], [1 - e * .45, m], [1, o]].forEach(function (q) { g.addColorStop(q[0], q[1]); }); c.fillStyle = g; c.fillRect(0, 0, u, h); }); c.restore();
  }

  // drag to turn, with a little glide
  function spin(el, st, draw) {
    var calm = matchMedia('(prefers-reduced-motion:reduce)'), pts = {}, v = 0, t0 = 0, raf = 0, moved = false, from;
    function glide(t) { raf = 0; var dt = Math.min(40, t - t0); t0 = t; st.a += v * dt; v *= Math.pow(.994, dt); draw(); if (Math.abs(v) > .002) raf = requestAnimationFrame(glide); }
    function ids() { return Object.keys(pts); }
    el.addEventListener('pointerdown', function (e) { if (e.button) return; v = 0; if (!ids().length) moved = false; pts[e.pointerId] = [e.clientX, e.clientY, e.timeStamp]; from = [e.clientX, e.clientY]; });
    el.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return; var dx = e.clientX - p[0], dt = Math.max(1, e.timeStamp - p[2]);
      if (!moved) { if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5) return; moved = true; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (st.used) st.used(); }
      p[0] = e.clientX; p[1] = e.clientY; p[2] = e.timeStamp;
      var w = -dx / el.clientWidth * N * FULL; st.a += w; v = .7 * v + .3 * w / dt; draw();
    });
    function end(e) { var p = pts[e.pointerId]; if (!p) return; delete pts[e.pointerId]; if (ids().length) { v = 0; return; } el.classList.remove('drag'); if (e.type === 'pointercancel' || calm.matches || e.timeStamp - p[2] > 90) v = 0; v = Math.max(-.06, Math.min(.06, v)); if (moved && v) { t0 = performance.now(); raf = raf || requestAnimationFrame(glide); } }
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, end); });
    el.addEventListener('pointerleave', function (e) { if (!moved) delete pts[e.pointerId]; });
    el.addEventListener('click', function (e) { if (moved && e.detail) e.preventDefault(); moved = false; }); // a drag is not a click
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); v = 0; st.a += d; if (st.used) st.used(); if (st.load) st.load(); draw(); } });
  }

  function start(host, r) {
    var $ = function (s) { return r.querySelector(s); }, box = $('.box'), stage = $('.stage'), line = $('.ink'), col = $('.col'), item = host.closest('.it'), row = item && item.parentNode || box, st = { a: 0 }, was = [];
    var color = reel('s', draw), skip = innerWidth < 720 ? 2 : 1, LN = N * FINE, ink = reel('l', draw, null, LN, skip), order = [], near = reel('z', draw, order), tint = INK.light, calm = matchMedia('(prefers-reduced-motion:reduce)');
    for (var q = 0; q < 30; q++) order.push(q);
    var at = 0, ms = 0, want = false, last = 0, raf = 0, timer = 0, touch = false, flow = false, seen = false, iraf = 0, ilast = 0; // at: picture of the close-up, 0 is the whole tree
    function draw() {
      var k = mod(Math.round(st.a)), b = color.near(k), x = mod(st.a * FINE, LN), g = Math.floor(x / skip) * skip, f = flow ? Math.round((x - g) / skip * 6) / 6 : 0, a, j; if (!flow) g = mod(Math.round(x / skip) * skip, LN); a = ink.near(g); j = f && ink.get(mod(g + skip, LN));
      if (a && (a !== was[0] || tint !== was[2] || f !== was[3])) paint(line, a, tint, j && j.ok ? j : null, f); was[0] = a; was[2] = tint; was[3] = f;
      if (at > 0) { var n = Math.floor(at), i = near.get(n); if (i && i.ok) { var f = at - n, w = n < 20 ? WIDE[n] + (WIDE[n + 1] - WIDE[n]) * f : 1, e = Math.max(0, Math.min(1, (at - 1.5) / 4.5)); lens(col, i, n, w, e * e * (3 - 2 * e)); was[1] = 0; return; } }
      if (b && b !== was[1] && !at) { col.style.transform = ''; paint(col, b); was[1] = b; }
    }
    function ready() { for (var n = 0; n <= 29; n++) { var i = near.get(n); if (!i || !i.ok) return n; } return 30; }
    function step(t) { // walk towards what is wanted: in along the story, or straight back out
      raf = 0; var dt = Math.min(50, t - last), k; last = t;
      if (want) {
        var home = Math.round(st.a / N) * N, d = home - st.a;
        if (!at && Math.abs(d) > .01) { st.a = Math.abs(d) < .3 ? home : st.a + d * Math.min(1, dt * .006); draw(); return go(); } // face front first
        if (!ready()) return go(); ms += dt; for (k = 1; k < STORY.length - 1 && STORY[k][0] < ms; k++); var p = STORY[k - 1], n = STORY[k], u = Math.max(0, Math.min(1, (ms - p[0]) / (n[0] - p[0]))); at = p[1] + (n[1] - p[1]) * u;
        var got = ready() - 1; if (at > got) { at = got; ms -= dt; } if (calm.matches && got === 29) { at = 29; ms = 1e5; } draw(); if (at < 29) go();
      } else { at = Math.min(at, 20) - dt * 20 / BACK * (st.fast ? 2.5 : 1); if (calm.matches || at <= 0) at = 0; ms = at / 20 * STORY[1][0]; draw(); if (at) go(); }
      box.classList.toggle('near', at > 4);
    }
    // at rest the line drawing turns by itself
    function idle(t) {
      iraf = 0; if (!seen || calm.matches) return void (flow = false, draw()); var dt = Math.min(50, t - ilast), free = !want && !at && !raf && !box.classList.contains('lit') && !stage.classList.contains('drag') && ink.full(); ilast = t;
      if (free !== flow) { flow = free; draw(); } if (free) { st.a += dt * N / (TURN * 1000); draw(); } iraf = requestAnimationFrame(idle);
    }
    function rouse() { if (!iraf && seen && !calm.matches && !(navigator.connection && navigator.connection.saveData)) { ink.all(0); ilast = performance.now(); iraf = requestAnimationFrame(idle); } }
    function go() { if (!raf) raf = requestAnimationFrame(step); }
    function aim(on, wait) { clearTimeout(timer); if (on) near.all(0); timer = setTimeout(function () { if (want === on) return; want = on; st.fast = false; last = performance.now(); go(); }, wait || 0); }
    st.used = function () { box.classList.add('used'); st.load(); aim(false); if (at) { want = false; st.fast = true; last = performance.now(); go(); } }; st.load = function () { var k = mod(Math.round(st.a)); color.all(k); ink.all(k * FINE); };
    function lit() { var on = item ? item.classList.contains('on') : box.matches(':hover,:focus-within'); box.classList.toggle('lit', on); if (!on) aim(false); }
    function theme() { var d = document.documentElement.classList.contains('dark'); host.toggleAttribute('dark', d); tint = d ? INK.dark : INK.light; draw(); }
    stage.addEventListener('click', function (e) { if (touch && !want && !e.defaultPrevented && e.detail) { e.preventDefault(); aim(true); } }); // first tap: closer
    spin(stage, st, draw);
    ['pointerenter', 'pointerdown'].forEach(function (n) { stage.addEventListener(n, st.load); });
    stage.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; });
    row.addEventListener('pointerenter', function () { near.all(0); });
    (item || box).addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') aim(true, WAIT); });
    (item || box).addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') aim(false); });
    document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && e.target !== host) aim(false); });
    stage.addEventListener('focus', function () { if (stage.matches(':focus-visible')) aim(true, WAIT); }); stage.addEventListener('blur', function () { if (!(item || box).matches(':hover')) aim(false); });
    if (!item) ['pointerenter', 'pointerleave', 'focusin', 'focusout'].forEach(function (n) { box.addEventListener(n, function () { requestAnimationFrame(lit); }); });
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (item) new MutationObserver(lit).observe(item, { attributes: true, attributeFilter: ['class'] });
    new IntersectionObserver(function (l, o) { if (l[l.length - 1].isIntersecting) { o.disconnect(); ink.get(0); color.get(0); } }, { rootMargin: '600px' }).observe(box);
    new ResizeObserver(function () { was = []; draw(); }).observe(box);
    new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; if (seen) { if (document.readyState === 'complete') rouse(); else addEventListener('load', rouse, { once: true }); } }).observe(box);
    theme(); lit();
  }

  customElements.define('banyan-clinic', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      if (document.fonts && window.FontFace && !Array.from(document.fonts).some(function (f) { return /Reenie Beanie/.test(f.family); })) document.fonts.add(new FontFace('Reenie Beanie', 'url(' + FONT + ')', { display: 'swap' }));
      var r = this.attachShadow({ mode: 'open' }), href = this.getAttribute('href') || '/Research.html';
      r.innerHTML = '<style>' + CSS + '</style><div class="box"><a class="stage" draggable="false" aria-label="A clinic under a banyan tree in rural India: a doctor presses a microneedle patch onto a patient\'s arm while an older man, a mother with her baby, a girl and a young man wait in line. It moves in close on the doctor and patient when you reach it. Arrow keys turn it; press Enter to open my Research page."><canvas class="ink" aria-hidden="true"></canvas><canvas class="col" aria-hidden="true"></canvas></a><span class="note" aria-hidden="true">' + NOTE + '</span></div>';
      r.querySelector('.stage').href = href; start(this, r);
    }
  });
})();
