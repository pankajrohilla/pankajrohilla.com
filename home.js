/* Home page. 1: the menu marks the section you are in (About, Research, Contact). 2: the contact form, folded away until "Message me" or "Contact me" is pressed. */
(function () {
  'use strict';
  var D = document, links = [].slice.call(D.querySelectorAll('.link-box a[href^="#"]')), secs = links.map(function (a) { return D.querySelector(a.getAttribute('href')); }), due = false;
  function mark() {
    due = false; var n = 0, end = innerHeight + scrollY >= D.documentElement.scrollHeight - 4;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .45) n = i; }); if (end && scrollY > 4) n = secs.length - 1;
    links.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(mark); } }, { passive: true }); addEventListener('resize', mark); addEventListener('load', mark); mark();
  links[0].addEventListener('click', function (e) { e.preventDefault(); scrollTo(0, 0); history.replaceState(null, '', location.pathname); });

  var f = D.querySelector('.cform'); if (!f) return;
  var say = f.querySelector('[role=status]'), btn = f.querySelector('button'), to = f.dataset.to, fold = D.getElementById('fold'), key = D.getElementById('msg'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function open(yes, first) {
    fold.classList.toggle('shut', !yes); key.setAttribute('aria-expanded', yes); if (!yes || first) return;
    setTimeout(function () { f.elements.email.focus({ preventScroll: true }); var b = f.getBoundingClientRect().bottom - innerHeight + 30; if (b > 0) scrollBy({ top: b, behavior: calm ? 'auto' : 'smooth' }); }, calm ? 0 : 480);
  }
  open(false, true); key.addEventListener('click', function () { open(fold.classList.contains('shut')); });
  links[links.length - 1].addEventListener('click', function () { if (fold.classList.contains('shut')) open(true); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (f.elements._gotcha.value) return;
    var mail = f.elements.email.value.trim(), text = f.elements.message.value.trim();
    if (!text) { say.textContent = 'Please say what you are working on.'; return; }
    if (!f.dataset.endpoint) {
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Message from your website') + '&body=' + encodeURIComponent(text + '\n\n' + mail);
      say.textContent = 'Your email app should open with this message. Press send there. If nothing opens, please write to ' + to + '.'; return;
    }
    btn.disabled = true; say.textContent = 'Sending\u2026';
    fetch(f.dataset.endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; f.reset(); say.textContent = 'Thank you. Your message was sent.'; })
      .catch(function () { say.textContent = 'The message could not be sent. Please write to ' + to + '.'; }).then(function () { btn.disabled = false; });
  });
})();
