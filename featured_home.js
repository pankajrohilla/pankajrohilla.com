/* Home page: the four project films rest in gray with a burgundy ring. Pointing at one brings back its color and plays it; leaving returns it to its first picture. Touch screens have no pointer, so there the films in the middle of the screen come alive as you scroll. With "reduce motion" on, color returns but nothing plays. */
(function () {
  'use strict';
  var box = document.querySelector('.feat'), calm = matchMedia('(prefers-reduced-motion: reduce)'); if (!box) return;
  [].forEach.call(box.querySelectorAll('.t'), function (t) {
    var v = t.querySelector('video'), on = false, back = 0; if (!v) return;
    function set(x) {
      if (x === on) return; on = x; t.classList.toggle('play', x); clearTimeout(back);
      if (!x) { v.pause(); back = setTimeout(function () { if (v.currentTime) v.load(); }, 500); return; } // load() puts the still picture back, once the gray has returned
      if (!calm.matches) { var p = v.play(); if (p) p.catch(function () {}); }
    }
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(true); });
    t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') set(false); });
    t.addEventListener('focus', function () { if (t.matches(':focus-visible')) set(true); }); t.addEventListener('blur', function () { if (!t.matches(':hover')) set(false); });
    if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) new IntersectionObserver(function (l) { set(l[l.length - 1].isIntersecting); }, { rootMargin: '-38% 0px -38% 0px' }).observe(v);
  });
})();
