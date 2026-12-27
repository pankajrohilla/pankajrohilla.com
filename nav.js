/* Menu. Wide screens: glides from the list on the left to the row at the top on scroll, and back. Phones, main pages: adds a shadow once the row is pinned. Project and paper pages: shows the slim bar "name | section | title" after the title has scrolled away. */
(function () {
  'use strict';
  var D = document, box = D.querySelector('.link-box'), path = location.pathname, part = /\/Projects\//.test(path) ? 'Research' : /\/Publications\//.test(path) ? 'Publications' : '';
  if (!box) return;
  var here = part || (path.match(/([^\/]+)\.html$/) || [0, 'About'])[1]; if (here === 'index') here = 'About';
  [].forEach.call(box.querySelectorAll('a'), function (a) { if (a.href.indexOf('/' + here + '.html') > 0) a.setAttribute('aria-current', part ? 'true' : 'page'); });
  var title = part && D.querySelector('.article h1, .writing-sidebar h1, .writing-sidebar h2'), bar;
  if (title) {
    var logo = D.querySelector('.header-img-wrapper a'), pic = logo.querySelector('img'), up = box.querySelector('a[aria-current]');
    bar = D.createElement('div'); bar.className = 'topbar';
    bar.innerHTML = '<a class="nm"><img alt="Pankaj Rohilla"></a><p><a></a><span></span></p>';
    bar.firstChild.href = logo.href; bar.querySelector('img').src = pic.src;
    var s = bar.querySelector('p a'); s.href = up ? up.href : '/' + part + '.html'; s.textContent = part; bar.querySelector('span').textContent = title.textContent.replace(/\s+/g, ' ').trim();
    D.body.appendChild(bar);
  }
  var due = false, wide = matchMedia('(min-width: 901px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), items = [].slice.call(box.querySelectorAll('a')), runs = [];
  function place(up, still) {   // move the menu, then play each item from where it was to where it is now
    if (box.classList.contains('stuck') === up) return;
    var from = items.map(function (a) { return a.getBoundingClientRect(); });
    runs.forEach(function (r) { r.cancel(); }); runs = [];
    box.classList.toggle('stuck', up);
    if (still || calm.matches || !box.animate) return;
    runs = items.map(function (a, i) {
      var b = a.getBoundingClientRect();
var x = from[i].left - b.left, y = from[i].top + from[i].height / 2 - b.top - b.height / 2, k = [], n, t, p, q;
      for (n = 0; n <= 20; n++) {   // going up: rise along the margin first, then slide across; coming back: the same path in reverse. Faint while moving, so it never fights the headline
        t = n / 20; p = t * t * (3 - 2 * t); q = up ? 1 - Math.pow(1 - p, 2.6) : Math.pow(p, 2.6); p = up ? Math.pow(p, 1.7) : 1 - Math.pow(1 - p, 1.7);
        k.push({ transform: 'translate(' + x * (1 - p) + 'px,' + y * (1 - q) + 'px)', opacity: 1 - .8 * Math.pow(Math.sin(Math.PI * Math.pow(t, up ? .75 : 1.33)), 1.5) });
      }
      return a.animate(k, { duration: 650 });
    });
  }
  function look(first) {
    due = false;
    if (bar) bar.classList.toggle('show', title.getBoundingClientRect().bottom < 0);
    if (wide.matches) place(scrollY > 4, first === true);
    else if (bar) box.classList.remove('stuck');
    else box.classList.toggle('stuck', box.getBoundingClientRect().top <= 0 && scrollY > 4);
  }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true }); addEventListener('resize', look); look(true);
})();
