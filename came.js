/* "I came for" on the home page (came.css). At rest the four drawings move by themselves in black and burgundy. The one you point at fills with color and finishes the sentence; when you leave, it goes back to ink and its note returns. On a phone a tap picks a drawing and a tap elsewhere lets go; the button under it always opens the page. The globe and the scroll never open a page, only their buttons do; a tap on the turntable opens the CV. */
(function () {
  'use strict';
  var s = document.querySelector('.came'); if (!s) return;
  var items = [].slice.call(s.querySelectorAll('.it')), say = s.querySelector('.say'), words = [].slice.call(say.querySelectorAll(':scope > span')), now = -1, word = 0;
  function rest(a) { // bring back "unroll me", "spin me" and the others
    [a].concat([].slice.call(a.querySelectorAll('*'))).forEach(function (e) { e.classList.remove('used'); if (e.shadowRoot) [].forEach.call(e.shadowRoot.querySelectorAll('.used'), function (q) { q.classList.remove('used'); }); });
  }
  function pick(n) {
    if (n === now) return; if (now >= 0) rest(items[now]); now = n; items.forEach(function (a, i) { a.classList.toggle('on', i === n); });
    if (n >= 0) { word = n; words.forEach(function (w, i) { w.classList.toggle('on', i === n); }); }
  }
  items.forEach(function (a, i) {
    a.addEventListener('pointerdown', function () { pick(i); });
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); });
    a.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && now === i) pick(-1); });
    a.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) pick(i); });
    a.addEventListener('focusout', function (e) { if (now === i && !a.contains(e.relatedTarget) && !a.matches(':hover')) pick(-1); });
  });
  document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && now >= 0 && !items[now].contains(e.target)) pick(-1); });
})();
