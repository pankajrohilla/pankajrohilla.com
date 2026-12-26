/* Research and project pages: a line with one stop per section (on project pages, one per heading). The line fills as you scroll, so it shows where you are and how much is left.
   Stops sit at their true place on the page. Click a stop to jump. Gray and faded, no text: names are kept only for screen readers. On phones it is a slim bar at the top.
   To remove it, delete this file and its script tag on each page. */
(function () {
  'use strict';
  var NAMES = ['Electroporation', 'Microneedles', 'Jet injection', 'Eye drops, tattoos', 'Living systems', 'Earlier work'];
  var AWAY = 114,   // px from the text to the line: the same as from the menu to the text, so the page is balanced
      RIM = 24,     // in narrower windows the line moves in, but stays this far from the window's edge
      ROOM = 64;    // with less free space than this beside the text, the line is left out
  var story = document.querySelector('.article'), secs = [].slice.call(document.querySelectorAll(story ? '.article h1, .article h2' : 'section.theme')); if (secs.length < 2) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = secs.length;
  var css = document.createElement('style'); css.textContent = [
    '.prog[hidden]{display:none}.prog{position:fixed;z-index:6;opacity:.75;transition:opacity .3s}.prog:hover,.prog:focus-within{opacity:1}',
    '.prog .rail,.prog .fill{position:absolute;border-radius:2px}.prog .rail{background:#e7e4e0}.prog .fill{background:#b9b5b0}',
    '.prog a{position:absolute;display:block}',
    '.prog i{position:absolute;box-sizing:border-box;width:9px;height:9px;border-radius:50%;background:#fff;border:1.5px solid #d6d2cd;transition:background .25s,border-color .25s,box-shadow .25s}',
    '.prog a.past i{background:#b9b5b0;border-color:#b9b5b0}.prog a.on i{background:#99948e;border-color:#99948e;box-shadow:0 0 0 3px #fff,0 0 0 4.5px #b0aba5}.prog a:hover i{border-color:#85807a}',
    '.prog a:focus-visible{outline:2px solid #1f6f78;outline-offset:3px;border-radius:4px}',
    '.prog.tall{top:22vh;height:56vh;width:22px}.prog.tall .rail,.prog.tall .fill{left:10.25px;top:0;width:1.5px}.prog.tall .rail{height:100%}',
    '.prog.tall a{left:0;height:26px;margin-top:-13px;width:22px}.prog.tall i{left:6.5px;top:8.5px}',
    '.prog.bar{top:0;left:0;right:0;height:22px;opacity:1;background:#fff;box-shadow:0 1px 4px rgba(60,50,40,.08);transform:translateY(-120%);transition:transform .3s}.prog.bar.show{transform:none}',
    '.prog.bar .rail,.prog.bar .fill{height:1.5px;top:10.25px;left:20px}.prog.bar .rail{width:calc(100% - 40px)}.prog.bar a{top:0;width:26px;height:22px;margin-left:-13px}.prog.bar i{left:9px;top:7px;width:8px;height:8px}.prog.bar a.on i{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #b0aba5}',
    '.with-bar .stick{top:22px}.with-bar .step .tx{top:calc(var(--sh,300px) + 62px)}',   // phones: pinned pictures sit just under the bar
    '@media (prefers-reduced-motion:reduce){.prog,.prog *{transition:none!important}}@media print{.prog{display:none}}'].join(''); document.head.appendChild(css);
  var nav = document.createElement('nav'); nav.className = 'prog'; nav.setAttribute('aria-label', 'Sections of this page'); nav.innerHTML = '<div class="rail"></div><div class="fill"></div>'; var fill = nav.lastChild, links = [], tall, P = [], V = [], H = 1, end = 1, due = false;
  secs.forEach(function (s, i) { if (!s.id) s.id = (story ? 'part-' : 'theme-') + (i + 1); var a = document.createElement('a'), name = story ? s.textContent.trim() : NAMES[i] || s.querySelector('h2').textContent; a.href = '#' + s.id; a.setAttribute('aria-label', name); a.innerHTML = '<i></i>'; a.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: Math.min(s.getBoundingClientRect().top + scrollY - (story ? tall ? 24 : 44 : tall ? 10 : 32), i < n - 1 ? P[i + 1] * end * H - 6 : 1e9), behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', a.href); }); nav.appendChild(a); links.push(a); });
  document.body.appendChild(nav);
  // Share of the scroll at which a heading becomes current: as it passes 40% down the screen, or lower near the end, where short last sections could never get that high
  function spot(y, vh) { var a = 0, b = 1, m, k; for (k = 0; k < 20; k++) { m = (a + b) / 2; if (m * H + vh * (.4 + .5 * Math.max(0, (m - .75) / .25)) < y) a = m; else b = m; } return Math.min(.99, a); }
  // Where the circles are drawn: true positions, with close neighbors eased apart by at least g
  function apart(p, g) { var v = p.slice(), k, i, d; g = Math.min(g, .95 / (n - 1)); for (k = 0; k < 400; k++) { for (i = 1; i < n; i++) { d = g - (v[i] - v[i - 1]); if (d > 1e-5) { v[i] += d / 2; v[i - 1] -= d / 2; } } v[0] = 0; v[n - 1] = 1; } return v; }
  function build() {
    var vw = document.documentElement.clientWidth, vh = innerHeight, edge = (story || secs[0]).getBoundingClientRect().right, gap = vw - edge; tall = vw > 900; H = Math.max(1, document.documentElement.scrollHeight - vh);
    nav.className = 'prog ' + (tall ? 'tall' : 'bar'); document.body.classList.toggle('with-bar', !tall); nav.hidden = tall && gap < ROOM; nav.style.left = tall ? Math.round(Math.min(edge + AWAY, vw - RIM) - 11) + 'px' : '';
    P = secs.map(function (s, i) { return i ? spot(s.getBoundingClientRect().top + scrollY, vh) : 0; });
    end = P[n - 1] || 1; P = P.map(function (q) { return q / end; });   // the line ends at the last stop
    V = apart(P, (tall ? 19 : 17) / (tall ? vh * .56 : vw - 40));
    links.forEach(function (a, i) { a.style.top = tall ? V[i] * 100 + '%' : ''; a.style.left = tall ? '' : 'calc(20px + (100% - 40px) * ' + V[i] + ')'; }); move();
  }
  function move() {
    due = false; var f = Math.min(1, Math.max(0, scrollY / H / end)), cur = 0, i; for (i = 0; i < n; i++) if (f >= P[i] - .0005) cur = i;
    if (cur < n - 1) f = V[cur] + (V[cur + 1] - V[cur]) * (f - P[cur]) / Math.max(1e-6, P[cur + 1] - P[cur]);
    if (tall) { fill.style.height = f * 100 + '%'; fill.style.width = ''; } else { fill.style.width = 'calc((100% - 40px) * ' + f + ')'; fill.style.height = ''; nav.classList.toggle('show', secs[0].getBoundingClientRect().top < (story ? 0 : 60)); }
    links.forEach(function (a, i) { a.className = i === cur ? 'on' : i < cur ? 'past' : ''; if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function ask() { if (!due) { due = true; requestAnimationFrame(move); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', build); addEventListener('load', build); if (document.fonts) document.fonts.ready.then(build); if (window.ResizeObserver) new ResizeObserver(build).observe(document.querySelector('.main-wrapper')); build();
})();
