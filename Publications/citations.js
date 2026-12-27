/* Publications page: Google Scholar totals and "Cited by" counts from scholar.json, which is refreshed every week. */
(function () {
  'use strict';
  var user = 'rTeuJmkAAAAJ', url = 'https://scholar.google.com/citations?user=' + user + '&hl=en', box = document.querySelector('.gs');
  function link(h, t, c) { return '<a href="' + h + '" target="_blank" rel="noopener noreferrer"' + (c ? ' class="' + c + '"' : '') + '>' + t + '</a>'; }
  if (!window.fetch || !box) return;
  fetch('/scholar.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (g) {
    if (!(g.citations > 0 && g.h_index > 0)) return;
    var d = g.updated.split('-'), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    box.innerHTML = link(url, '<b>' + (+g.citations).toLocaleString('en-US') + '</b>citations') + link(url, '<b>' + (+g.h_index) + '</b>h-index') + '<small>Google Scholar, updated ' + M[d[1] - 1] + ' ' + (+d[2]) + ', ' + d[0] + '</small>';
    box.hidden = false;
    [].forEach.call(document.querySelectorAll('.pub[data-g]'), function (l) {
      var id = l.getAttribute('data-g'), p = g.papers[id]; if (!p || !(p.cited > 0)) return;
      l.querySelector('.cit').insertAdjacentHTML('beforeend', ' ' + link('https://scholar.google.com/citations?view_op=view_citation&hl=en&user=' + user + '&citation_for_view=' + user + ':' + id, 'Cited by ' + (+p.cited), 'ct1'));
    });
  }).catch(function () {});
})();
