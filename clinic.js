/* Clinic under the banyan: a rendered 3D scene you can turn, which leads to the Research page.
   No libraries. This file and the folder clinic/ (60 views of one full turn, 6 degrees apart, in two sizes, plus a sharp front view). Use:
     <banyan-clinic href="/Research.html"></banyan-clinic>
     <script defer src="/clinic.js"></script>
   Only the front view loads with the page; the turn loads when someone points at it, and the large views only in the close-up window.
   On the home page color fills it when its frame has the class "on"; elsewhere when pointed at. To remove it, delete those two lines, this file and the folder.
   The scene was built and rendered in Blender. The people waiting and the patient are adapted from the Microsoft Rocketbox avatar library, Copyright (c) Microsoft Corporation, MIT License (clinic/LICENSE.txt); the baby is from the MakeHuman base mesh (CC0). */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('banyan-clinic')) return;

  /* ---------- things to tune ---------- */
  var NOTE = 'healthcare<br>for everyone';
  var N = 60;                // views in one full turn
  var FULL = 1.1;            // turns when dragged across its whole width
  var ZOOM = 3;              // how far the close-up window zooms in
  var V = '?v=1';            // raise when the pictures change
  var DIR = (document.currentScript && document.currentScript.src || '/clinic.js').replace(/clinic\.js.*$/, 'clinic/');
  var FONT = '/fonts/reenie-beanie-latin-400-normal.woff2';
  var CSS = ':host{--ink:#111;--pap:#fff;--red:#800020;display:block;width:100%;max-width:420px;margin:0 auto}:host([dark]){--ink:#d9dde1;--pap:#14171b;--red:rgb(232,143,160)}' +
    '.box{position:relative}.stage{position:relative;display:block;cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:0}.stage.drag{cursor:grabbing}' +
    'canvas{display:block;width:100%;aspect-ratio:1}.grey{filter:grayscale(1) contrast(.92) brightness(1.12)}.col{position:absolute;inset:0;clip-path:circle(0 at 50% 95%);transition:clip-path .9s cubic-bezier(.3,.6,.3,1)}.lit .col{clip-path:circle(125% at 50% 95%)}' +
    '.note{position:absolute;right:var(--note-right,-30px);top:var(--note-top,6px);font:23px/.85 "Reenie Beanie",cursive;text-align:center;color:var(--red);transform:rotate(9deg);white-space:nowrap;transition:opacity .35s;pointer-events:none}.used .note{opacity:0}' +
    'button{font:inherit;padding:0;border:1px solid var(--red);border-radius:50%;background:var(--pap);color:var(--red);cursor:pointer;display:grid;place-items:center}button svg{width:52%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}' +
    '.grow{position:absolute;right:var(--grow-right,0);bottom:var(--grow-bottom,0);width:26px;height:26px}.grow::after{content:"";position:absolute;inset:-9px}.grow:hover,.shut:hover{background:var(--red);color:var(--pap)}' +
    '.stage:focus-visible,button:focus-visible,.go:focus-visible,.view:focus-visible{outline:2px solid var(--red);outline-offset:4px;border-radius:12px}button:focus-visible{border-radius:50%}' +
    'dialog{border:0;padding:0;margin:auto;width:min(94vw,calc(100dvh - 90px),900px);max-width:none;max-height:none;overflow:visible;background:none;color:var(--ink);font:14px/1.4 "Libre Franklin",Helvetica,Arial,sans-serif}dialog::backdrop{background:rgba(255,255,255,.985)}:host([dark]) dialog::backdrop{background:rgba(20,23,27,.985)}' +
    '.view{overflow:hidden;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;outline:0}.view:active{cursor:grabbing}.view canvas{transform-origin:0 0}.bar{display:flex;justify-content:space-between;gap:16px;padding:10px 4px 0}.go{color:var(--red)}.shut{position:absolute;right:2px;top:2px;width:36px;height:36px;z-index:1}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  function two(k) { return (k < 10 ? '0' : '') + k; }
  function mod(k) { return ((k % N) + N) % N; }
  // one set of 60 views: fetches coarse steps first, so a turn works before all have come
  function reel(pre, ready) {
    var im = [], asked = false, me = {
      get: function (k) { if (!im[k]) { var i = im[k] = new Image(); i.decoding = 'async'; i.onload = function () { i.ok = 1; ready(k); if (i.next) i.next(); }; i.onerror = function () { im[k] = null; if (i.next) i.next(); }; i.src = DIR + pre + two(k) + '.webp' + V; } return im[k]; },
      near: function (k) { for (var d = 0; d <= N / 2; d++) { if (im[mod(k + d)] && im[mod(k + d)].ok) return im[mod(k + d)]; if (im[mod(k - d)] && im[mod(k - d)].ok) return im[mod(k - d)]; } return null; },
      all: function (from) {
        if (asked) return; asked = true; var list = [], had = {}; [10, 5, 2, 1].forEach(function (s) { for (var k = 0; k < N; k += s) { var q = mod(from + k); if (!had[q]) { had[q] = 1; list.push(q); } } });
        function next() { var k = list.shift(); if (k === undefined) return; var i = me.get(k); if (!i || i.ok) next(); else i.next = next; }
        for (var c = 0; c < 6; c++) next();
      }
    }; return me;
  }
  function paint(cv, i) { if (!i) return; var u = Math.min(i.naturalWidth, Math.max(1, Math.round(cv.clientWidth * (cv.zoom || 1) * Math.min(devicePixelRatio || 1, 2.5)))); if (cv.width !== u) cv.width = cv.height = u; var c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, u, u); c.drawImage(i, 0, 0, u, u); }

  // drag to turn, with a little glide; used by the small scene and the close-up window
  function spin(el, st, draw, more) {
    var calm = matchMedia('(prefers-reduced-motion:reduce)'), pts = {}, v = 0, t0 = 0, raf = 0, moved = false, from, pinch = 0;
    function glide(t) { raf = 0; var dt = Math.min(40, t - t0); t0 = t; st.a += v * dt; v *= Math.pow(.994, dt); draw(); if (Math.abs(v) > .002) raf = requestAnimationFrame(glide); }
    function ids() { return Object.keys(pts); }
    el.addEventListener('pointerdown', function (e) { if (e.button) return; v = 0; if (!ids().length) moved = false; pts[e.pointerId] = [e.clientX, e.clientY, e.timeStamp]; from = [e.clientX, e.clientY]; pinch = 0; if (more) try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    el.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return; var dx = e.clientX - p[0], dy = e.clientY - p[1], dt = Math.max(1, e.timeStamp - p[2]);
      if (!moved) { if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5) return; moved = true; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (st.used) st.used(); }
      p[0] = e.clientX; p[1] = e.clientY; p[2] = e.timeStamp;
      if (more && ids().length > 1) { var q = ids().map(function (k) { return pts[k]; }), d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (pinch) more.zoom(d / pinch, (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); pinch = d; return; }
      var w = -dx / el.clientWidth * N * FULL / (st.z || 1); st.a += w; v = .7 * v + .3 * w / dt; if (more) more.pan(dy); draw();
    });
    function end(e) { var p = pts[e.pointerId]; if (!p) return; delete pts[e.pointerId]; pinch = 0; if (ids().length) { v = 0; return; } el.classList.remove('drag'); if (e.type === 'pointercancel' || calm.matches || e.timeStamp - p[2] > 90) v = 0; v = Math.max(-.06, Math.min(.06, v)); if (moved && v) { t0 = performance.now(); raf = raf || requestAnimationFrame(glide); } }
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, end); });
    el.addEventListener('pointerleave', function (e) { if (!moved) delete pts[e.pointerId]; });
    el.addEventListener('click', function (e) { if (moved && e.detail) e.preventDefault(); moved = false; }); // a drag is not a click
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); v = 0; st.a += d; if (st.used) st.used(); if (st.load) st.load(); draw(); } });
  }

  function start(host, r) {
    var $ = function (s) { return r.querySelector(s); }, box = $('.box'), stage = $('.stage'), grey = $('.grey'), col = $('.col'), dlg = $('dialog'), view = $('.view'), big = view.firstChild;
    var item = host.closest('.it'), st = { a: 0 }, bs = { a: 0, z: 1, x: 0, y: 0 }, front = new Image(), was = null;
    var small = reel('s', function (k) { draw(k); }), large = reel('l', function () { if (dlg.open) look(); });
    function show(i) { if (i && i !== was) { was = i; paint(grey, i); paint(col, i); } }
    function draw() { show(small.near(mod(Math.round(st.a)))); }
    st.used = function () { box.classList.add('used'); st.load(); }; st.load = function () { small.all(mod(Math.round(st.a))); };
    function lit() { box.classList.toggle('lit', item ? item.classList.contains('on') : box.matches(':hover,:focus-within')); }
    function theme() { host.toggleAttribute('dark', document.documentElement.classList.contains('dark')); }
    function look() {
      var k = mod(Math.round(bs.a)), i = large.near(k); if (k === 0 && bs.z > 1.05) { if (!front.src) { front.onload = look; front.src = DIR + 'front.webp' + V; } if (front.complete && front.naturalWidth) i = front; }
      else if (!i || i !== large.get(k)) { var s = small.near(k); if (s && s === small.get(k)) i = s; }
      large.get(k); big.zoom = bs.z; paint(big, i || small.near(k)); big.style.transform = 'translate(' + bs.x + 'px,' + bs.y + 'px) scale(' + bs.z + ')';
    }
    var hold = {
      pan: function (dy) { bs.y += dy; hold.fit(); },
      fit: function () { var w = view.clientWidth * (bs.z - 1); bs.x = Math.max(-w, Math.min(0, bs.x)); bs.y = Math.max(-w, Math.min(0, bs.y)); },
      zoom: function (f, cx, cy) { var b = view.getBoundingClientRect(), z = Math.max(1, Math.min(ZOOM, bs.z * f)), x = cx - b.left, y = cy - b.top; bs.x = x - (x - bs.x) * z / bs.z; bs.y = y - (y - bs.y) * z / bs.z; bs.z = z; hold.fit(); look(); }
    };
    spin(stage, st, draw); spin(view, bs, look, hold);
    ['pointerenter', 'pointerdown'].forEach(function (n) { stage.addEventListener(n, st.load); });
    if (!item) ['pointerenter', 'pointerleave', 'focusin', 'focusout'].forEach(function (n) { box.addEventListener(n, function () { requestAnimationFrame(lit); }); });
    view.addEventListener('wheel', function (e) { e.preventDefault(); hold.zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * .004), e.clientX, e.clientY); }, { passive: false });
    view.addEventListener('dblclick', function (e) { hold.zoom(bs.z > 1.2 ? .01 : 2.6, e.clientX, e.clientY); });
    view.addEventListener('keydown', function (e) { var f = { '+': 1.3, '=': 1.3, '-': 1 / 1.3 }[e.key]; if (f) { var b = view.getBoundingClientRect(); hold.zoom(f, b.left + b.width / 2, b.top + b.height / 2); } if (bs.z > 1 && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); hold.pan(e.key === 'ArrowUp' ? 50 : -50); look(); } });
    $('.grow').addEventListener('click', function () { bs.a = Math.round(st.a); bs.z = 1; bs.x = bs.y = 0; dlg.showModal(); st.load(); look(); large.all(mod(bs.a)); view.focus({ preventScroll: true }); });
    $('.shut').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { st.a = Math.round(bs.a); draw(); });
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (item) new MutationObserver(lit).observe(item, { attributes: true, attributeFilter: ['class'] });
    new IntersectionObserver(function (l, o) { if (l[l.length - 1].isIntersecting) { o.disconnect(); small.get(0); } }, { rootMargin: '600px' }).observe(box);
    new ResizeObserver(function () { was = null; draw(); if (dlg.open) { hold.fit(); look(); } }).observe(box);
    addEventListener('resize', function () { if (dlg.open) { hold.fit(); look(); } });
    theme(); lit();
  }

  customElements.define('banyan-clinic', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      if (document.fonts && window.FontFace && !Array.from(document.fonts).some(function (f) { return /Reenie Beanie/.test(f.family); })) document.fonts.add(new FontFace('Reenie Beanie', 'url(' + FONT + ')', { display: 'swap' }));
      var r = this.attachShadow({ mode: 'open' }), href = this.getAttribute('href') || '/Research.html';
      r.innerHTML = '<style>' + CSS + '</style><div class="box"><a class="stage" draggable="false" aria-label="A clinic under a banyan tree in rural India: a doctor presses a microneedle patch onto a patient\'s arm while an older man, a mother with her baby, a girl and a young man wait in line. Arrow keys turn it; press Enter to open my Research page."><canvas class="grey" aria-hidden="true"></canvas><canvas class="col" aria-hidden="true"></canvas></a><span class="note" aria-hidden="true">' + NOTE + '</span>' +
        '<button class="grow" type="button" aria-label="Look closer at the clinic" title="Look closer"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2H14v4.500M14 2 9.300 6.700M6.500 14H2V9.500M2 14l4.700-4.700"/></svg></button></div>' +
        '<dialog aria-label="The clinic, close up"><button class="shut" type="button" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button><div class="view" tabindex="0" role="img" aria-label="The clinic, close up. Left and right arrows turn it, plus and minus zoom."><canvas></canvas></div><div class="bar"><span>Drag to turn, scroll or pinch to zoom</span><a class="go">See my research</a></div></dialog>';
      r.querySelector('.stage').href = r.querySelector('.go').href = href; start(this, r);
    }
  });
})();
