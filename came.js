/* "I came for" on the home page (came.css): the picture you point at fills with color and finishes the sentence. On a phone, the first tap on a drawing picks it and the second opens the page; its button always opens the page. The globe and the scroll never open a page, only their buttons do; a tap on the turntable opens the CV. */
(function () {
  'use strict';
  var s = document.querySelector('.came'); if (!s) return;
  var items = [].slice.call(s.querySelectorAll('.it')), words = s.querySelectorAll('.say > span'), now = 0, tap = false;
  function pick(n) { if (n === now) return; now = n; items.forEach(function (a, i) { a.classList.toggle('on', i === n); words[i].classList.toggle('on', i === n); }); }
  items.forEach(function (a, i) {
    a.addEventListener('pointerdown', function (e) { tap = e.pointerType !== 'mouse' && i !== now && a.tagName === 'A' && !e.target.closest('b'); if (a.tagName !== 'A') pick(i); });
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
    a.addEventListener('focusin', function () { if (!tap) pick(i); });
    a.addEventListener('click', function (e) { if (tap) { e.preventDefault(); tap = false; } pick(i); });
  });
})();
