/* Home page: the four project films play by themselves in gray, with a burgundy ring, while they are on the screen. Pointing at one brings back its color. Touch screens have no pointer, so there the films in the middle of the screen take on color as you scroll. With "reduce motion" on, nothing plays; color still returns. */
(function () {
  'use strict';
  var box = document.querySelector('.feat'), calm = matchMedia('(prefers-reduced-motion: reduce)'); if (!box) return;
  [].forEach.call(box.querySelectorAll('.t'), function (t) {
    var v = t.querySelector('video'), seen = false; if (!v) return;
    function color(x) { t.classList.toggle('play', x); }
    function run() { if (seen && !calm.matches && !document.hidden) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') color(true); });
    t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') color(false); });
    t.addEventListener('focus', function () { if (t.matches(':focus-visible')) color(true); }); t.addEventListener('blur', function () { if (!t.matches(':hover')) color(false); });
    if (!('IntersectionObserver' in window)) { seen = true; run(); return; }
    new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; run(); }, { rootMargin: '60px 0px' }).observe(v);
    if (matchMedia('(hover: none)').matches) new IntersectionObserver(function (l) { color(l[l.length - 1].isIntersecting); }, { rootMargin: '-38% 0px -38% 0px' }).observe(v);
    document.addEventListener('visibilitychange', run); if (calm.addEventListener) calm.addEventListener('change', run);
    t.addEventListener('pointerdown', run); // some phones hold films back in battery saver until a touch
  });
})();
