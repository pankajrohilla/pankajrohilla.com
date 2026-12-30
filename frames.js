/* "I came for" on the home page (frames.css): the frame you point at finishes the sentence. On a phone, the first tap on a picture picks it and the second opens the page; its button always opens the page. */
(function () {
  'use strict';
  var s = document.querySelector('.came'); if (!s) return;
  var links = [].slice.call(s.querySelectorAll('.wall a')), words = s.querySelectorAll('.say > span'), now = 0, tap = false;
  function pick(n) { if (n === now) return; now = n; links.forEach(function (a, i) { a.classList.toggle('on', i === n); words[i].classList.toggle('on', i === n); }); }
  links.forEach(function (a, i) {
    a.addEventListener('pointerdown', function (e) { tap = e.pointerType !== 'mouse' && i !== now && !e.target.closest('b'); });
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
    a.addEventListener('focus', function () { if (!tap) pick(i); });
    a.addEventListener('click', function (e) { if (tap) { e.preventDefault(); tap = false; } pick(i); });
  });
})();
