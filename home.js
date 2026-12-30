/* Home page: the menu marks the section you are in (About, Research, Contact). The contact letter is in contact.js. */
(function () {
  'use strict';
  var D = document, links = [].slice.call(D.querySelectorAll('.link-box a[href^="#"]')), secs = links.map(function (a) { return D.querySelector(a.getAttribute('href')); }), due = false;
  function mark() {
    due = false; var n = 0, end = innerHeight + scrollY >= D.documentElement.scrollHeight - 4;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * (i === secs.length - 1 ? .75 : .45)) n = i; }); if (end && scrollY > 4) n = secs.length - 1;
    links.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(mark); } }, { passive: true }); addEventListener('resize', mark); addEventListener('load', mark); mark();
  links[0].addEventListener('click', function (e) { e.preventDefault(); scrollTo(0, 0); history.replaceState(null, '', location.pathname); });

  links[links.length - 1].addEventListener('click', function () { var p = D.querySelector('.pp'); if (p && p.unfold) setTimeout(p.unfold, 650); });   // "Contact me" goes there and opens the plane
})();
