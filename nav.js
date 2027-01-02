/* Menu. Wide screens: a list that stays on the left. Narrower windows: glides from that list to a row at the top on scroll, and back. Phones, main pages: adds a shadow once the row is pinned. Project and paper pages: shows the slim bar "section | title" beside the name after the title has scrolled away. */
(function () {
  'use strict';
  var D = document, box = D.querySelector('.link-box'), path = location.pathname, part = /\/Projects\//.test(path) ? 'Research' : /\/Publications\//.test(path) ? 'Publications' : '';
  if (!box) return;
  var here = part || (path.match(/([^\/]+)\.html$/) || [0, 'index'])[1];
  [].forEach.call(box.querySelectorAll('a'), function (a) { if (a.href.indexOf('/' + here + '.html') > 0) a.setAttribute('aria-current', part ? 'true' : 'page'); });
  var title = part && D.querySelector('.article h1, .writing-sidebar h1, .writing-sidebar h2'), bar;
  if (title) {
    var up = box.querySelector('a[aria-current]');
    bar = D.createElement('div'); bar.className = 'topbar';
    bar.innerHTML = '<p><a></a><span></span></p>';
    var s = bar.querySelector('p a'); s.href = up ? up.href : '/' + part + '.html'; s.textContent = part; bar.querySelector('span').textContent = title.textContent.replace(/\s+/g, ' ').trim();
    D.body.appendChild(bar);
  }
  // Share and LinkedIn buttons. Phones open their own share menu; computers copy the link.
  var quick = D.createElement('div'), said; quick.className = 'quick';
  quick.innerHTML = '<button type="button" aria-label="Share this page" title="Share this page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 4.5 21.5 11.5 13.5 18.5V14.6C8.5 14.5 5 16 2.5 19.5 3.2 13 7 8.6 13.5 8.3Z"/></svg></button>' +
    '<a href="https://www.linkedin.com/in/pankajrohilla" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="4.2" cy="4.2" r="2.4"/><path d="M2.2 8.5h4V21.5h-4zM9 8.5h3.800v1.800c.7-1.200 2.200-2.100 4.200-2.100 3.900 0 5 2.500 5 6V21.5h-4v-6.600c0-1.700-.4-3.200-2.300-3.200S13 13.200 13 14.900V21.5H9z"/></svg></a><span role="status"></span>';
  D.body.appendChild(quick);
  function say(t) { var n = quick.lastChild; n.textContent = t; n.classList.add('on'); clearTimeout(said); said = setTimeout(function () { n.classList.remove('on'); }, 1800); }
  quick.firstChild.addEventListener('click', function () {
    var url = location.origin + location.pathname;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: D.title, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('Link copied'); }, function () { say('Could not copy the link'); });
    else say('Could not copy the link');
  });
  var due = false, wide = matchMedia('(min-width: 901px)'), roomy = matchMedia('(min-width: 1240px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), items = [].slice.call(box.querySelectorAll('a')), runs = [];
  function place(up, still) {   // move the menu, then play each item from where it was to where it is now
    if (box.classList.contains('stuck') === up) return;
    var from = items.map(function (a) { return a.getBoundingClientRect(); });
    runs.forEach(function (r) { r.cancel(); }); runs = [];
    box.classList.toggle('stuck', up);
    if (still || calm.matches || !box.animate) return;
    runs = items.map(function (a, i) {
      var b = a.getBoundingClientRect();
var x = from[i].left - b.left, y = from[i].top + from[i].height / 2 - b.top - b.height / 2, k = [], n, t, p, q;
      for (n = 0; n <= 20; n++) {   // going up: rise along the margin first, then slide across; coming back: the same path in reverse. Fades out mid-way, so it never crosses the name or the headline
        t = n / 20; p = t * t * (3 - 2 * t); q = up ? 1 - Math.pow(1 - p, 2.6) : Math.pow(p, 2.6); p = up ? Math.pow(p, 1.7) : 1 - Math.pow(1 - p, 1.7);
        k.push({ transform: 'translate(' + x * (1 - p) + 'px,' + y * (1 - q) + 'px)', opacity: Math.max(0, 1 - 1.1 * Math.pow(Math.sin(Math.PI * Math.pow(t, up ? .75 : 1.33)), 3)) });
      }
      return a.animate(k, { duration: 650 });
    });
  }
  function look(first) {
    due = false;
    if (bar) bar.classList.toggle('show', title.getBoundingClientRect().bottom < 44);
    D.documentElement.classList.toggle('up', wide.matches && scrollY > 4);
    D.documentElement.classList.toggle('moved', scrollY > 4);
    if (roomy.matches) box.classList.remove('stuck');
    else if (wide.matches) place(scrollY > 4, first === true);
    else if (bar) box.classList.remove('stuck');
    else box.classList.toggle('stuck', box.getBoundingClientRect().top <= 46 && scrollY > 4);
  }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true }); addEventListener('resize', look); look(true);
})();
