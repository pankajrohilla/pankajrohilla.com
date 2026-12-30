/* Light and dark theme for every page. Follows the visitor's device until they press the sun/moon button; that choice is then remembered.
   It reads the page's own styles and writes a dark version of each colour, so pages keep their light colours in one place and need nothing extra.
   Load it in <head>, after the styles, without defer: the page is then never shown in the wrong theme first.
   Illustrations keep their own colours: their blocks are listed in ART. For anything else that should stay as it is, use a class starting with keep-light. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, KEY = 'theme', sys = matchMedia('(prefers-color-scheme: dark)'), made = [], ART = /^\.(hero|tank|cutfig|cut-btn|cart|live-btn|keep-light)\b|\.live-btn/, ICON = /\.ic\b|\.mp\b|\.net\b|\.face\b|\.fc\b/;
  var BG = [20, 23, 27], HUE = { accent: [232, 143, 160], link: [126, 184, 240] };
  function saved() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : ''; } catch (e) { return ''; } }
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
  function out(c, a) { return a < 1 ? 'rgba(' + c.map(Math.round).join(', ') + ', ' + a + ')' : 'rgb(' + c.map(Math.round).join(', ') + ')'; }
  function toRgb(h, s, l) { function f(n) { var k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); } return [f(0), f(8), f(4)]; }
  function red(q) { return (q[0] > 330 || q[0] < 5) && q[1] > .5 && q[2] < .4; }
  function ink(r, g, b, a) { var q = hsl(r, g, b); if (red(q)) return out(HUE.accent, a); if (q[2] > .6) return out([r, g, b], a); if (q[1] > .35 && q[0] > 195 && q[0] < 270) return out(HUE.link, a); return out(toRgb(q[0], q[1] * .6, Math.min(.92, .9 - q[2] * .55)), a); }
  function paper(r, g, b, a) { var q = hsl(r, g, b); if (red(q)) return out([150, 38, 64], a); if (q[2] < .66 || (q[2] < .88 && q[1] > .4)) return out([r, g, b], a); if (q[2] < .88) return out([82, 88, 96], a); var k = (1 - q[2]) * 60, w = q[1] > .1 && q[2] < .99 ? 3 : 0; return out([BG[0] + k + w + (q[2] < .999 ? 7 : 0), BG[1] + k + (q[2] < .999 ? 7 : 0), BG[2] + k - w + (q[2] < .999 ? 7 : 0)], a); }
  function line(r, g, b, a) { var q = hsl(r, g, b); if (red(q)) return out([190, 92, 112], a); if (q[2] > .75) return out([58, 64, 71], a); if (q[2] < .3) return out([150, 156, 163], a < 1 ? Math.min(1, a * 1.6) : 1); return out([r, g, b], a); }
  function tint(r, g, b, a) { var q = hsl(r, g, b); return red(q) ? out(HUE.accent, a) : q[2] > .85 ? out(q[2] > .99 ? BG : [58, 64, 71], a) : out([r, g, b], a); }
  function shade(r, g, b, a) { return hsl(r, g, b)[2] > .9 ? out(BG, a) : red(hsl(r, g, b)) ? out([190, 92, 112], a) : out([0, 0, 0], Math.min(1, a * 1.7)); }
  function swap(v, f) { return v.replace(/rgba?\(([^)]+)\)/g, function (m, p) { p = p.split(/[\s,\/]+/).map(parseFloat); return f(p[0], p[1], p[2], p.length > 3 ? p[3] : 1); }); }
  var WHAT = { 'color': ink, '-webkit-text-fill-color': ink, 'text-decoration-color': ink, 'background-color': paper, 'background-image': paper, 'box-shadow': shade, 'fill': null, 'stroke': null };
  ['top', 'right', 'bottom', 'left'].forEach(function (s) { WHAT['border-' + s + '-color'] = line; }); WHAT['outline-color'] = line;
  function rules(list) {   // the dark twin of each rule that sets a colour
    var o = ''; [].forEach.call(list, function (r) {
      if (r.media && r.cssRules) { if (!/print|prefers-color/.test(r.media.mediaText)) { var k = rules(r.cssRules); if (k) o += '@media ' + r.media.mediaText + '{' + k + '}'; } return; }
      if (!r.style || !r.selectorText || /^html\.dark/.test(r.selectorText)) return; var b = '', s = r.style, art = ART.test(r.selectorText.trim()), icon = ICON.test(r.selectorText);
      Object.keys(WHAT).forEach(function (p) { var f = WHAT[p] || (icon ? tint : null), v = s.getPropertyValue(p); if (!f || !v || !/rgb/.test(v = named(v))) return; var n = art ? v : swap(v, f); b += p + ':' + n + (s.getPropertyPriority(p) ? ' !important' : '') + ';'; });
      if (b) o += r.selectorText.split(/,(?![^(]*\))/).map(function (q) { q = q.trim(); return /^(html|:root)/.test(q) ? q.replace(/^(html|:root)/, 'html.dark') : 'html.dark ' + q; }).join(',') + '{' + b + '}';
    }); return o;
  }
  function named(v) { return v.replace(/\bwhite\b/g, 'rgb(255, 255, 255)').replace(/\bblack\b/g, 'rgb(0, 0, 0)').replace(/#([0-9a-f]{3,6})\b/gi, function (m, h) { if (h.length < 6) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return 'rgb(' + (n >> 16) + ', ' + (n >> 8 & 255) + ', ' + (n & 255) + ')'; }); }
  function build() {
    [].forEach.call(D.styleSheets, function (t) { if (made.indexOf(t.ownerNode) > -1 || (t.ownerNode && t.ownerNode.hasAttribute('data-theme'))) return; made.push(t.ownerNode); var r; try { r = rules(t.cssRules); } catch (e) { return; } if (!r) return;
      var n = D.createElement('style'); n.setAttribute('data-theme', ''); n.textContent = '@media screen{' + r + '}'; D.head.appendChild(n); });
  }
  function apply() {
    var dark = (saved() || (sys.matches ? 'dark' : 'light')) === 'dark'; if (dark) build();
    R.classList.toggle('dark', dark); R.style.colorScheme = dark ? 'dark' : 'light';
    var m = D.querySelector('meta[name=theme-color]'); if (!m) { m = D.createElement('meta'); m.name = 'theme-color'; D.head.appendChild(m); } m.content = dark ? out(BG, 1) : '#ffffff';
    var b = D.querySelector('.theme-btn'); if (b) { b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); b.title = b.getAttribute('aria-label'); }
    dispatchEvent(new Event('themechange'));
  }
  apply(); sys.addEventListener('change', apply); addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  D.addEventListener('DOMContentLoaded', function () {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'theme-btn';
    b.innerHTML = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.200z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.300"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/></svg>';
    b.addEventListener('click', function () { var v = R.classList.contains('dark') ? 'light' : 'dark'; try { if ((v === 'dark') === sys.matches) localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {} if (saved() || (v === 'dark') === sys.matches) apply(); else { R.classList.toggle('dark'); build(); } });
    var q = D.querySelector('.quick'); if (q) q.insertBefore(b, q.lastChild); else D.body.appendChild(b);   // one group with Share and LinkedIn (nav.js)
    apply(); if (R.classList.contains('dark')) build();
  });
  addEventListener('load', function () { if (R.classList.contains('dark')) build(); });
})();
