/* Top menu. Main pages: adds a shadow once the menu row is pinned. Project and paper pages: shows the slim bar "name | section | title" after the title has scrolled away. */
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
  var due = false;
  function look() { due = false; if (bar) bar.classList.toggle('show', title.getBoundingClientRect().bottom < 0); else box.classList.toggle('stuck', box.getBoundingClientRect().top <= 0 && scrollY > 4); }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true }); addEventListener('resize', look); look();
})();
