/* Home page: the three project films play only while on screen. They start paused for visitors who ask for less motion. */
(function () {
  'use strict';
  var box = document.querySelector('.feat'), v = box && [].slice.call(box.querySelectorAll('video')), btn = box && box.querySelector('.fplay'), on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = [];
  if (!box || !('IntersectionObserver' in window)) return;
  function go(i) { if (on && seen[i]) { var p = v[i].play(); if (p) p.catch(function () {}); } else v[i].pause(); }
  function say() { btn.textContent = on ? 'Pause' : 'Play'; btn.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' the project films'); }
  v.forEach(function (e, i) { new IntersectionObserver(function (x) { seen[i] = x[x.length - 1].isIntersecting; go(i); }, { threshold: .25 }).observe(e); });
  btn.hidden = false; say(); btn.addEventListener('click', function () { on = !on; say(); v.forEach(function (e, i) { go(i); }); });
})();
