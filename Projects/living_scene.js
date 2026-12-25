/* Living-systems scene: flamingos dip and lift their heads, a person does a Manu jump, an elephant sprays water.
   Drawn on a canvas over the still picture. Hover (or focus) a subject to trigger it. Without JavaScript, or with
   "reduce motion" switched on, the still picture stays. */
(function () {
  'use strict';
  var box = document.querySelector('.scene'), img = box && box.querySelector('img');
  if (!img || !window.requestAnimationFrame) return;
  var W = 2630, H = 880, SHIFT = { f: [0, 100], m: [240, 100], e: [480, 100] }, off = SHIFT.f, EY = 140, WL = 507, TAU = Math.PI * 2;
  var phone = window.matchMedia('(max-width: 900px)'), calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var names = ['bg2', 'neck0', 'neck1', 'trunk', 'swirl0', 'swirl1', 'crown'], A = {}, left = names.length;
  var base = 'Projects/scene/';

  // seeded random numbers, so every visit looks the same
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function gs() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd()); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  function patch(c, x, y, w, h) { c.drawImage(A.bg2, x + off[0], y + off[1], w, h, x, y, w, h); }   // redraw a piece of the background, e.g. water in front of a body

  /* ---------- flamingos ---------- */
  var birds = [
    { spine: [[355, 299], [355, 308], [357, 318], [362, 327], [370, 331], [378, 330], [385, 327], [391, 331], [394, 341]], ox: 338, oy: 290, img: 'neck0', cut: 341, cx: 380, sw: 'swirl0', sx: 354, sy: 369, off: 0 },
    { spine: [[505, 289], [505, 299], [508, 309], [514, 317], [521, 319], [528, 316], [534, 313], [540, 319], [542, 331]], ox: 490, oy: 276, img: 'neck1', cut: 331, cx: 526, sw: 'swirl1', sx: 504, sy: 369, off: 2.3 }
  ];
  var BEND = [0, .5, .4, .1, -.1, -.25, -.25, -.12], CYC = 4.6;
  function lift(p) { return p < 2.2 ? 0 : p < 2.6 ? ease((p - 2.2) / .4) : p < 3.4 ? 1 : 1 - ease((p - 3.4) / .9); }
  function tri(c, im, s, d) {   // draw one textured triangle
    var x0 = s[0][0], y0 = s[0][1], x1 = s[1][0] - x0, y1 = s[1][1] - y0, x2 = s[2][0] - x0, y2 = s[2][1] - y0, k = x1 * y2 - x2 * y1;
    if (Math.abs(k) < 1e-6) return;
    var u0 = d[0][0], v0 = d[0][1], u1 = d[1][0] - u0, v1 = d[1][1] - v0, u2 = d[2][0] - u0, v2 = d[2][1] - v0;
    var a = (u1 * y2 - u2 * y1) / k, b = (v1 * y2 - v2 * y1) / k, e = (u2 * x1 - u1 * x2) / k, f = (v2 * x1 - v1 * x2) / k;
    var mx = (d[0][0] + d[1][0] + d[2][0]) / 3, my = (d[0][1] + d[1][1] + d[2][1]) / 3;
    c.save(); c.beginPath();
    for (var i = 0; i < 3; i++) { var dx = d[i][0] - mx, dy = d[i][1] - my, l = Math.sqrt(dx * dx + dy * dy) || 1; c.lineTo(d[i][0] + dx / l * .9, d[i][1] + dy / l * .9); }
    c.closePath(); c.clip(); c.transform(a, b, e, f, u0 - a * x0 - e * y0, v0 - b * x0 - f * y0); c.drawImage(im, 0, 0); c.restore();
  }
  function rails(P, w) {
    var L = [], R = [];
    for (var i = 0; i < P.length; i++) {
      var a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy), h = i < 2 ? 14 : w;
      L.push([P[i][0] - dy / l * h, P[i][1] + dx / l * h]); R.push([P[i][0] + dy / l * h, P[i][1] - dx / l * h]);
    }
    return [L, R];
  }
  function bird(c, b, t) {
    var p = ((t - b.t0) % CYC + CYC) % CYC, up = lift(p), S = b.spine, n = S.length, i;
    var th = -up * 1.38 + (up < .02 ? .035 * Math.sin(t * 38) * (.5 + .5 * Math.sin(t * 5)) : 0), Q = [S[0].slice()], ang = 0;
    for (i = 0; i < n - 1; i++) {
      ang += BEND[i] * th; var dx = S[i + 1][0] - S[i][0], dy = S[i + 1][1] - S[i][1], co = Math.cos(ang), si = Math.sin(ang);
      Q.push([Q[i][0] + dx * co - dy * si, Q[i][1] + dx * si + dy * co]);
    }
    // vortex column under the beak: strongest just after the head is pulled up
    var g = p > 2.2 ? 1 : p < 1.2 ? 1 - .35 * ease(p / 1.2) : .65, im = A[b.sw], am = 1.2 + 2.6 * (p > 2.2 ? 1 : .35), y;
    c.globalAlpha = g; for (y = 0; y < im.height; y += 3) c.drawImage(im, 0, y, im.width, 3, b.sx + am * Math.sin(y * .13 - t * 6) * Math.min(1, y / 25) * Math.min(1, (im.height - y) / 25), b.sy + EY + y, im.width, 3.4);
    c.globalAlpha = 1;
    c.save(); c.translate(0, EY);
    var a = rails(S, 10.5), d = rails(Q, 10.5), o = function (q) { return [q[0] - b.ox, q[1] - b.oy]; };
    for (i = 0; i < n - 1; i++) {
      tri(c, A[b.img], [o(a[0][i]), o(a[1][i]), o(a[0][i + 1])], [d[0][i], d[1][i], d[0][i + 1]]);
      tri(c, A[b.img], [o(a[1][i]), o(a[1][i + 1]), o(a[0][i + 1])], [d[1][i], d[1][i + 1], d[0][i + 1]]);
    }
    var e = S[n - 1], q = Q[n - 1], im2 = A[b.img], sx = b.cx - b.ox, sy = b.cut - b.oy - 2;
    c.save(); c.translate(q[0], q[1]); c.rotate(ang); c.drawImage(im2, sx, sy, im2.width - sx, im2.height - sy, b.cx - e[0], b.cut - 2 - e[1], im2.width - sx, im2.height - sy); c.restore();
    c.restore();
    // the water surface passes in front of the head
    c.globalAlpha = .6; patch(c, b.cx - 12, WL - 6, 62, 9); c.globalAlpha = 1;
    var rx = q[0] + 4;
    for (i = 0; i < 3; i++) { var u = ((t * .8 + i / 3) % 1); c.globalAlpha = (1 - u) * .55; c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(b.spine[n - 1][0], WL - 5, 10 + 24 * u, 2 + 3.6 * u, 0, 0, TAU); c.stroke(); }
    if (p > 2.45 && p < 4) for (i = 0; i < 7; i++) {   // drops falling off the beak
      var s = p - 2.45 - i * .13; if (s < 0) continue; var yy = q[1] + EY + 46 + 420 * s * s; if (yy > WL) continue;
      c.globalAlpha = .9; drop(c, rx - 14 + (i % 3) * 4, yy, 1.5);
    }
    c.globalAlpha = 1;
  }

  /* ---------- water drops ---------- */
  var drops = [];
  function makeDrops() {
    var fill = ['#a5d0e3', '#c4e2ee', '#86bdd6', '#d9eef6'];
    fill.forEach(function (f) { var k = document.createElement('canvas'); k.width = k.height = 32; var c = k.getContext('2d'); c.beginPath(); c.arc(16, 16, 12, 0, TAU); c.fillStyle = f; c.globalAlpha = .88; c.fill(); c.globalAlpha = .75; c.strokeStyle = '#5a8ba0'; c.lineWidth = 2.8; c.stroke(); c.globalAlpha = .95; c.fillStyle = '#fff'; c.beginPath(); c.arc(12.5, 12, 3.6, 0, TAU); c.fill(); drops.push(k); });
  }
  function drop(c, x, y, r, k) { var s = r * 2.67; c.drawImage(drops[(k || 0) & 3], x - s / 2, y - s / 2, s, s); }

  /* ---------- Manu jump: a jointed figure moving through the stages of Fig. 1b (Interface Focus 15, 20240056) ----------
     stand, arched leap, tuck, V-shape entry, underwater body opening, enlarged air cavity, pinch-off, Worthington splash */
  var RAD = Math.PI / 180, SC = .84, JT = 8.6, T1 = 2.12, FL = 1.0, IMP = T1 + FL, jump0 = 0, hop = [], bub = [], col = [], i;
  for (i = 0; i < 900; i++) { var sd = rnd() < .5 ? -1 : 1, an = 1.0 + rnd() * .5; hop.push([sd * (12 + rnd() * 62), sd * Math.cos(an), Math.sin(an), 260 + 520 * Math.pow(rnd(), .8), rnd() * .3, .9 + 2.1 * rnd() * rnd(), i]); }
  for (i = 0; i < 150; i++) bub.push([gs() * 26, 40 + rnd() * 190, 30 + 60 * rnd(), rnd() * 6, 1 + 2.8 * rnd() * rnd(), rnd() * .9]);
  for (i = 0; i < 620; i++) col.push([gs() * 13, gs() * 46, 300 + 470 * Math.pow(rnd(), .7), 1.08 + rnd() * .34, 1 + 2.8 * rnd() * rnd(), i]);
  // One continuous motion. Each row: time, then angles in degrees (0 = right, 90 = down): torso, forward bend, head tuck,
  // thigh, shin, foot, upper arm and forearm (both relative to torso)
  var KEYS = [
    [0, -90, 0, 6, 91, 89, 0, 7, -5], [.85, -90, 0, 6, 91, 89, 0, 7, -5],            // stands, hands up
    [1.2, -92, -5, 0, 92, 87, 6, 10, -4],                                            // stretches up
    [1.72, -50, 26, -12, 26, 128, 6, 200, 186],                                      // sinks into a crouch, arms swing down and back
    [T1, -74, -2, 0, 92, 108, 50, 48, 22],                                           // drives off the toes, arms swing up
    [T1 + .32, -98, -15, 10, 74, 104, 74, 14, -8],                                   // long, arched leap
    [T1 + .66, -114, 24, 42, -8, 34, -34, 104, 52],                                  // folds
    [IMP, -127, 40, 64, -74, -38, -104, 158, 33],                                    // V-shape entry
    [IMP + .3, -141, 42, 66, -85, -68, -152, 162, 33],                               // under the surface
    [IMP + .8, -212, 28, 60, -91, -78, -166, 161, 33],                               // the body opens
    [IMP + 1.35, -256, 10, 52, -94, -83, -170, 160, 33], [IMP + 2.6, -266, 6, 48, -96, -86, -172, 156, 30], [99, -266, 6, 48, -96, -86, -172, 156, 30]
  ];
  var LAG = [0, .015, .04, 0, .025, .05, .02, .06];   // the ends of the body trail the middle a little
  var TAN = KEYS.map(function (K, k) {   // slopes that keep the speed continuous without overshooting
    var a = KEYS[k - 1], b = KEYS[k + 1]; return K.map(function (v, z) { if (!a || !b || !z) return 0; var h0 = K[0] - a[0], h1 = b[0] - K[0], d0 = (v - a[z]) / h0, d1 = (b[z] - v) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); });
  });
  function curveAt(z, x) { for (var k = 0; k < KEYS.length - 2 && x > KEYS[k + 1][0]; k++); var a = KEYS[k], b = KEYS[k + 1], h = b[0] - a[0], u = clamp((x - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[z] + (u3 - 2 * u2 + u) * h * TAN[k][z] + (3 * u2 - 2 * u3) * b[z] + (u3 - u2) * h * TAN[k + 1][z]; }
  function poseAt(p) { return LAG.map(function (l, z) { var v = 0; for (var m = -3; m <= 3; m++) v += (4 - Math.abs(m)) * curveAt(z + 1, p - l + m * .025); return v / 16; }); }
  function onFeet(p, P) {   // hips when the toes are planted on the jetty: the heel lifts around the toes
    var a = P[5] * RAD, x = STANDX + (28 - 28 * Math.cos(a) + 12 * Math.sin(a)) * SC, y = FEETY - (12 * Math.cos(a) + 28 * Math.sin(a)) * SC;
    return [x - (Math.cos(P[3] * RAD) * 78 + Math.cos(P[4] * RAD) * 74) * SC, y - (Math.sin(P[3] * RAD) * 78 + Math.sin(P[4] * RAD) * 74) * SC];
  }
  var FLY = null;
  function flight() {   // leaves the jetty at the speed his legs gave him, falls freely, and enters the water at that speed
    var a = onFeet(T1 - .03, poseAt(T1 - .03)), b = onFeet(T1, poseAt(T1)), vx = (b[0] - a[0]) / .03, vy = (b[1] - a[1]) / .03, ex = 1154, ey = 366, g = 2 * (ey - b[1] - vy * FL) / (FL * FL);
    var ax = (ex - b[0]) / FL; FLY = { x: b[0], y: b[1], vx: vx, vy: vy, g: g, ex: ex, ey: ey, ox: ax * .8, oy: vy + g * FL }; FLY.log = [vx, vy, g, ax];
  }
  function hipAt(p, P) {
    if (!FLY) flight(); var F = FLY, u = p - T1; if (u <= 0) return onFeet(p, P);
    if (u < FL) { var k = u / FL, k2 = k * k, k3 = k2 * k; return [(2 * k3 - 3 * k2 + 1) * F.x + (k3 - 2 * k2 + k) * FL * F.vx + (3 * k2 - 2 * k3) * F.ex + (k3 - k2) * FL * F.ox, F.y + F.vy * u + F.g * u * u / 2]; }
    var s = u - FL, D = 126, q = F.oy / D; return [F.ex + F.ox / 6 * (1 - Math.exp(-6 * s)), F.ey + D * (1 - Math.exp(-q * s)) + 5 * Math.max(0, s - 1.2)];
  }
  function go(p, a, l) { return [p[0] + Math.cos(a * RAD) * l, p[1] + Math.sin(a * RAD) * l]; }
  function spline(P, n) {   // smooth line through [x, y, front radius, back radius]
    var o = []; for (var k = 0; k < P.length - 1; k++) for (var m = 0; m < n; m++) {
      var u = m / n, a = P[Math.max(0, k - 1)], b = P[k], e = P[k + 1], d = P[Math.min(P.length - 1, k + 2)], q = [];
      for (var z = 0; z < 4; z++) q.push(b[z] + .5 * u * ((e[z] - a[z]) + u * ((2 * a[z] - 5 * b[z] + 4 * e[z] - d[z]) + u * (3 * (b[z] - e[z]) + d[z] - a[z])))); o.push(q);
    } o.push(P[P.length - 1]); return o;
  }
  function limb(c, P, base, dark, light, line, open) {
    var C = spline(P, 9), F = [], B = [], k, n = C.length;
    for (k = 0; k < n; k++) { var a = C[Math.max(0, k - 1)], b = C[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; F.push([C[k][0] - dy * C[k][2], C[k][1] + dx * C[k][2], dy * -1, dx]); B.push([C[k][0] + dy * C[k][3], C[k][1] - dx * C[k][3], dy, -dx]); }
    function path() { c.beginPath(); c.moveTo(F[0][0], F[0][1]); for (k = 1; k < n; k++) c.lineTo(F[k][0], F[k][1]); var e = C[n - 1], s = C[0]; c.arc(e[0], e[1], (e[2] + e[3]) / 2, Math.atan2(F[n - 1][1] - e[1], F[n - 1][0] - e[0]), Math.atan2(B[n - 1][1] - e[1], B[n - 1][0] - e[0]), true); for (k = n - 1; k >= 0; k--) c.lineTo(B[k][0], B[k][1]); c.arc(s[0], s[1], (s[2] + s[3]) / 2, Math.atan2(B[0][1] - s[1], B[0][0] - s[0]), Math.atan2(F[0][1] - s[1], F[0][0] - s[0]), true); c.closePath(); }
    path(); c.fillStyle = base; c.fill(); c.save(); c.clip(); c.lineCap = 'butt';
    [F, B].forEach(function (S) {   // light comes from the upper left
      for (k = 0; k < n - 1; k++) { var li = -(S[k][2] * .55 + S[k][3] * .83), w = C[k][2] + C[k][3]; if (Math.abs(li) < .12) continue; c.strokeStyle = li < 0 ? dark : light; c.globalAlpha = Math.min(1, Math.abs(li)) * (li < 0 ? .34 : .4); c.lineWidth = w * .42; c.beginPath(); c.moveTo(S[k][0], S[k][1]); c.lineTo(S[k + 1][0], S[k + 1][1]); c.stroke(); c.lineWidth = w * .2; c.stroke(); }
    });
    c.restore(); if (line) { path(); c.lineWidth = 1.5; c.strokeStyle = line; c.lineJoin = 'round'; c.stroke(); }
  }
  function curve(c, P, close) { var q = P.map(function (p) { return [p[0], p[1], 0, 0]; }); if (close) q = [q[q.length - 1]].concat(q, [q[0], q[1]]); var C = spline(q, 6); if (close) C = C.slice(6, C.length - 6); c.beginPath(); C.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); if (close) c.closePath(); }
  var SK = '#dba66f', SD = '#9a5f33', SL = '#f6d3a4', LN = '#573722', FK = '#c48f5b';
  function hand(c, w, a, far) { c.save(); c.translate(w[0], w[1]); c.rotate(a * RAD); curve(c, [[-3, -4.5], [6, -6], [15, -4.5], [20, -1], [18, 3], [9, 5.5], [-3, 4.5]], true); c.fillStyle = far ? FK : SK; c.fill(); c.strokeStyle = LN; c.lineWidth = 1.3; c.stroke(); c.lineWidth = .9; c.globalAlpha *= .75; c.beginPath(); c.moveTo(9, -3); c.lineTo(18, -2.4); c.moveTo(9, 0); c.lineTo(19, .3); c.moveTo(8, 2.8); c.lineTo(17, 2.4); c.stroke(); c.restore(); }
  function foot(c, an, a, sh, far) {   // sole faces away from the shin; toes point along a
    c.save(); c.translate(an[0], an[1]); c.rotate(a * RAD); curve(c, [[-6, -8], [5, -8], [14, -2], [25, 4], [31, 8], [30, 12], [18, 12.5], [2, 12], [-8, 12.5], [-12, 8], [-9, 0]], true); c.fillStyle = far ? FK : SK; c.fill(); c.strokeStyle = LN; c.lineWidth = 1.4; c.stroke(); c.lineWidth = .9; c.beginPath(); c.moveTo(26, 8); c.lineTo(30.5, 9); c.moveTo(-6, 9); c.quadraticCurveTo(6, 11, 16, 9.5); c.stroke(); c.restore();
  }
  var ghost = document.createElement('canvas'); ghost.width = ghost.height = 900;
  function figure(c, hx, hy, P, alpha) {   // when fading, draw him whole on a spare canvas first, so limbs don't show through each other
    if (alpha <= 0) return;
    if (alpha < 1) { var q = ghost.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 900, 900); q.setTransform(2, 0, 0, 2, 450 - 2 * hx, 450 - 2 * hy); figure(q, hx, hy, P, 1); c.save(); c.globalAlpha = alpha; c.drawImage(ghost, hx - 225, hy - 225, 450, 450); c.restore(); return; }
    var la = 78, lb = 74, T = 99, hip = [0, 0], tor = P[0], bd = P[1], k;
    c.save(); c.translate(hx, hy); c.scale(SC, SC); c.globalAlpha = alpha;
    var sp = [hip]; for (k = 0; k < 10; k++) sp.push(go(sp[k], tor + bd * 1.35 * ((k + .5) / 5 - 1), T / 10));   // the spine, one smooth curve
    var m2 = sp[7], ne = sp[10], sh = [mid(sp[8], sp[9], .8, 0), mid(sp[8], sp[9], .8, 1)], low = tor - bd * 1.2;
    function mid(a, b, u, z) { return a[z] + (b[z] - a[z]) * u; }
    function leg(o, far) {
      var kn = go(hip, P[3] + o, la), an = go(kn, P[4] + o * .7, lb); foot(c, an, P[5] + o * .6, P[4], far);
      var cu = clamp((P[4] - P[3]) / 60, -1, 1), kv = [kn[0], kn[1]];
      limb(c, [[0, 0, 17, 18], go(hip, P[3] + o, la * .5).concat([16.5, 15.5]), kv.concat([11.5, 11]), go(kn, P[4] + o * .7, lb * .33).concat([9.5, 13]), go(kn, P[4] + o * .7, lb * .7).concat([7, 8.5]), an.concat([6, 6])].map(function (q) { return [q[0], q[1], q[3], q[2]]; }), far ? FK : SK, SD, far ? SK : SL, LN);
      if (!far && Math.abs(P[4] - P[3]) < 70) { c.strokeStyle = LN; c.globalAlpha = alpha * .5; c.lineWidth = 1; var f = go(kn, P[3] - 90, 8); c.beginPath(); c.arc(kn[0], kn[1], 7, (P[3] - 120) * RAD, (P[3] - 40) * RAD); c.stroke(); c.globalAlpha = alpha; }
    }
    function shorts(o, far) { var e = go(hip, P[3] + o, la * .47), st = go(hip, low, 21); limb(c, [st.concat([17.5, 17.5]), go(hip, low, 5).concat([19, 20]), go(hip, P[3] + o, 14).concat([19, 20.5]), e.concat([18, 18.5])].map(function (q) { return [q[0], q[1], q[3], q[2]]; }), far ? '#511527' : '#74203a', '#2c0813', '#a8465f', '#2f0c17'); }
    function arm(o, far) { var s = far ? go(sh, tor + 90, 3) : sh, el = go(s, tor + P[6] + o, 50), w = go(el, tor + P[7] + o * .5, 44); hand(c, w, tor + P[7] + o * .5 - (P[6] > 100 ? 8 : 0), far); limb(c, [s.concat([10.5, 10.5]), go(s, tor + P[6] + o, 24).concat([10, 9.8]), el.concat([7.4, 7.4]), go(el, tor + P[7] + o * .5, 16).concat([7.6, 7.6]), w.concat([4.8, 4.8])], far ? FK : SK, SD, far ? SK : SL, LN); }
    arm(P[6] > 100 ? -7 : 10, true); leg(7, true); shorts(7, true);
    // neck and head
    var hd = tor + bd * .8 + P[2]; limb(c, [sp[8].concat([10, 10]), ne.concat([8.5, 8.5]), go(ne, hd, 14).concat([8, 8])], SK, SD, SL, LN);
    function head() {
      c.save(); var hb = go(ne, hd, -1); c.translate(hb[0], hb[1]); c.rotate((hd + 90) * RAD);
      curve(c, [[8, -6], [14, -8], [18, -12], [17.5, -16], [19.5, -18.5], [19, -21], [24, -25], [19.5, -31], [20, -37], [16, -45], [3, -50], [-12, -46], [-18, -33], [-15, -18], [-9, -8]], true); c.fillStyle = SK; c.fill(); c.strokeStyle = LN; c.lineWidth = 1.5; c.stroke();
      curve(c, [[20, -39], [17, -48], [4, -55], [-13, -51], [-22, -36], [-19, -20], [-12, -12], [-9, -20], [-6, -31], [0, -33], [2, -40], [10, -41]], true); c.fillStyle = '#3b2618'; c.fill(); c.strokeStyle = '#20130b'; c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = '#76513a'; c.lineWidth = 1; c.globalAlpha = alpha * .7; for (k = 0; k < 5; k++) { c.beginPath(); c.moveTo(12 - k * 6, -50 + k * k * .5); c.quadraticCurveTo(-2 - k * 5, -50 + k * 4, -8 - k * 2.4, -38 + k * 5); c.stroke(); } c.globalAlpha = alpha;
      c.beginPath(); c.ellipse(-4, -26, 3.4, 5, .15, 0, TAU); c.fillStyle = SK; c.fill(); c.strokeStyle = LN; c.lineWidth = 1.2; c.stroke();
      c.beginPath(); c.moveTo(12.5, -31); c.quadraticCurveTo(15.5, -29, 18, -31); c.moveTo(11, -36); c.lineTo(18, -36.5); c.moveTo(12.5, -15.5); c.lineTo(17.5, -16); c.stroke(); c.restore();
    }
    var up = P[6] < 100; if (!up) head();
    limb(c, [go(hip, low, 4).concat([17, 17]), sp[2].concat([16, 17]), sp[4].concat([16, 17.2]), sp[6].concat([19, 18.6]), sp[7].concat([20.2, 19]), sp[8].concat([18.6, 18]), sp[9].concat([14, 14.5]), ne.concat([7.5, 9])].map(function (q) { return [q[0], q[1], q[3], q[2]]; }), SK, SD, SL, LN);
    if (up) head();
    leg(0, false); shorts(0, false); arm(0, false);
    c.restore();
  }
  function crown(c, X, Y, w, h, a) { if (h < .02 || a <= 0) return; c.save(); c.globalAlpha = a; c.translate(X, Y - 2); c.scale(w, h); c.drawImage(A.crown, -178, -163); c.restore(); }
  function cavity(c, X, s, bot, front) {   // air pulled down behind the body; it necks in, pinches off, and leaves a bubble
    var pin = clamp(s / 1.05, 0, 1), a = (1 - ease((s - 1.75) / .7)); a *= ease((s - .06) / .16); if (a <= 0) return;
    var z0 = WL - 2, dep = bot - z0, zn = z0 + dep * .3, top = 30 + 34 * ease(s / .5) + 16 * pin, ne = (34 + 14 * ease(s / .4)) * Math.pow(1 - Math.pow(pin, 2.6), .8), be = (44 + 20 * ease(s / .6)) * (1 - .35 * ease((s - 1.05) / 1)), tz = s > 1.05 ? ease((s - 1.05) / .45) : 0, g, k;
    function side(sg) { return [[X + sg * top, z0], [X + sg * (ne + (top - ne) * .32), z0 + dep * .12], [X + sg * ne, zn], [X + sg * (ne * .4 + be * .62), z0 + dep * .5], [X + sg * be, z0 + dep * .74], [X + sg * be * .62, z0 + dep * .94]]; }
    var L = side(-1), R = side(1);
    if (front) { c.strokeStyle = '#fff'; c.globalAlpha = .5 * a; c.lineWidth = 1.6; if (!tz) { curve(c, L.concat([[X, bot + 5]], R.slice().reverse())); c.stroke(); } else { curve(c, [[X, zn + 6 + 30 * tz]].concat(L.slice(3), [[X, bot + 5]], R.slice(3).reverse()), true); c.stroke(); } c.globalAlpha = 1; return; }
    g = c.createLinearGradient(0, z0, 0, bot); g.addColorStop(0, 'rgba(236,247,250,.9)'); g.addColorStop(.35, 'rgba(178,218,229,.72)'); g.addColorStop(1, 'rgba(120,184,202,.6)'); c.fillStyle = g; c.globalAlpha = a;
    if (!tz) { curve(c, L.concat([[X, bot + 5]], R.reverse())); c.closePath(); c.fill(); }
    else {
      curve(c, [[X, zn + 6 + 30 * tz]].concat(L.slice(3), [[X, bot + 5]], R.slice(3).reverse()), true); c.fill();
      c.globalAlpha = a * (1 - tz); var up = zn - 3 - (zn - z0) * tz; curve(c, [[X - top, z0], [X - top * .4, z0 + (up - z0) * .4], [X, up], [X + top * .4, z0 + (up - z0) * .4], [X + top, z0]]); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  }
  function spike(c, x, y, h, w, lean, t) { if (h < 6) return; var g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(96,152,175,.9)'); g.addColorStop(.35, 'rgba(238,249,252,.96)'); g.addColorStop(.72, 'rgba(178,214,226,.93)'); g.addColorStop(1, 'rgba(82,139,163,.9)'); c.fillStyle = g; var l = [], r = [], k; for (k = 0; k <= 9; k++) { var u = k / 9, ww = w * Math.pow(1 - u, 1.25) * (1 + .16 * Math.sin(k * 2.1 - t * 15 + x)) + .4, xx = x + lean * u * u + 2 * Math.sin(u * 5 + t * 7 + x) * u; l.push([xx - ww, y - h * u]); r.unshift([xx + ww, y - h * u]); } curve(c, l.concat(r)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(64,118,142,.35)'; c.lineWidth = .8; c.stroke(); }
  var STANDX = 946, FEETY = 283;
  function jumper(c, t) {
    var p = ((t - jump0) % JT + JT) % JT, s = p - IMP, X = 1146, Y = 369 + EY, j, q, P, u;
    P = poseAt(p); if (p < 1.1) { var br = 1 - ease((p - .7) / .4); P[0] += .9 * br * Math.sin(t * 2.4); P[1] += .8 * br * Math.sin(t * 2.4 + .6); P[6] += 1.8 * br * Math.sin(t * 2.4 + 1.2); P[7] += 2.4 * br * Math.sin(t * 2.4 + 1.6); }
    var hp = hipAt(p, P); if (s < 0) { figure(c, hp[0], hp[1] + EY, P, ease(p / .45)); return; }
    c.strokeStyle = '#fff'; for (j = 0; j < 4; j++) { q = s - j * .28; if (q > 0 && q < 2.4) { c.globalAlpha = .6 * (1 - q / 2.4); c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, WL - 5, 50 + 105 * q, 3 + 4 * q, 0, 0, TAU); c.stroke(); } }
    c.globalAlpha = 1;
    var hipy = hp[1], hx1 = hp[0], fade = 1 - ease((s - 2.0) / .9);
    var low = Math.max(hipy + 20, hipy + SC * (92 * Math.max(0, Math.sin(P[0] * RAD)) + 46 * Math.max(0, Math.sin((P[0] + P[2]) * RAD)))) + 6 + EY;
    cavity(c, X - 4 - 16 * ease((s - .2) / .5), s, low, false);
    // splash behind the body
    if (s < 1.6) crown(c, X, Y, .42 + .95 * (1 - Math.exp(-2.4 * s)), 1.7 * Math.pow(Math.sin(Math.PI * clamp(s / 1.6, 0, 1)), .7), (1 - ease((s - 1.15) / .45)) * .85);
    if (fade > 0) {
      figure(c, hx1, hipy + EY, P, fade);
      c.save(); c.beginPath(); c.rect(1000, WL + 1, 330, 260); c.clip(); c.globalAlpha = .2 + .28 * ease((s - 1) / 1); patch(c, 1000, WL + 1, 330, 260); c.restore();
    }
    cavity(c, X - 4 - 16 * ease((s - .2) / .5), s, low, true);
    for (j = 0; j < bub.length; j++) { q = bub[j]; var bs = s - .25 - q[5]; if (bs < 0 || bs > 2.8) continue; var by = Math.min(Y + q[1], low) - q[2] * bs; if (by < WL + 3) continue; c.globalAlpha = .85 * (1 - bs / 2.8); c.strokeStyle = '#eefafc'; c.lineWidth = 1; c.beginPath(); c.arc(X + q[0] * 1.3 + 3 * Math.sin(bs * 5 + q[3]), by, q[4], 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
    // lip of the crown in front of the body
    if (s < 1.3) { c.save(); c.beginPath(); c.rect(X - 260, WL - 34, 520, 40); c.clip(); crown(c, X, Y, .5 + .8 * (1 - Math.exp(-2.4 * s)), .8 * Math.sin(Math.PI * clamp(s / 1.3, 0, 1)), .8); c.restore(); }
    // Worthington splash after pinch-off
    var w = s - 1.08;
    if (w > 0 && w < 1.6) {
      var h = 660 * w - 455 * w * w, al = 1 - ease((w - 1.2) / .3); c.globalAlpha = al;
      crown(c, X, Y, .42 + .1 * w, Math.max(0, h / 150), al * .95); c.globalAlpha = al;
[[-15, .5, 15, -62], [15, .46, 15, 60], [-9, .74, 14, -30], [9, .66, 14, 32], [-3, .58, 12, -10], [0, 1, 17, 3]].forEach(function (z) { spike(c, X + z[0], WL - 1, h * z[1], z[2] * (1 - .25 * w), z[3] * (.5 + .7 * w), t); });
      c.save(); c.beginPath(); c.rect(X - 200, WL - 40, 400, 42); c.clip(); crown(c, X, Y, .36 + .1 * w, .55 * clamp(h / 90, 0, 1), al); c.restore(); c.globalAlpha = 1;
    }
    c.globalAlpha = .95;
    for (j = 0; j < col.length; j++) { q = col[j]; var cs = s - q[3]; if (cs < 0) continue; var cy = WL - 4 - q[2] * cs + 450 * cs * cs; if (cy > WL - 2) continue; drop(c, X + q[0] + q[1] * cs, cy, q[4], q[5]); }
    for (j = 0; j < hop.length; j++) { q = hop[j]; var hs = s - q[4]; if (hs < 0) continue; var hy2 = WL - 6 - q[2] * q[3] * hs + 450 * hs * hs; if (hy2 > WL - 2) continue; drop(c, X + q[0] + q[1] * q[3] * hs * .8, hy2, q[5], q[6]); }
    c.globalAlpha = 1;
  }

  /* ---------- elephant's jet: drops thrown from the trunk tip, slowed by air ---------- */
  var OX = 1578, OY = 219, G = 900, D = [], F = [], PAL = ['#a9d2e4', '#4d8bab', '#bfe0ed', '#86b9d0', '#cfe8f2', '#6aa3be', '#b4d9e8', '#97c6da'], boost = -9;
  function part(wide) { return { a: (50 + gs() * 5.6 * wide) * Math.PI / 180, v: 905 + gs() * 55 * wide, k: 2.3 * Math.exp(gs() * .11), o: rnd() * 9, L: 0, r: 0, c: 0, d: 0, u: gs() * 3.2 }; }
  for (i = 0; i < 4200; i++) { var z = part(1.3); z.r = Math.min(3.1, Math.exp(-.3 + gs() * .5)); z.k *= Math.pow(1.1 / (z.r + .5), .22); z.L = .3 + 1.45 * Math.pow(rnd(), .62); z.c = i; D.push(z); }
  for (i = 0; i < 2400; i++) { var y1 = part(.72 + .3 * rnd()); y1.L = .06 + .85 * Math.pow(rnd(), 1.9); y1.c = i & 7; y1.r = .6 + 1.6 * rnd(); y1.d = .012 + .022 * rnd(); F.push(y1); }
  var PER = 6.4;
  function pump(t) { if (t - boost > -.05 && t - boost < 2.6) return 1.14; var p = (t % PER + PER) % PER; return p < .7 ? ease(p / .7) : p < 5 ? 1 - .06 * Math.sin(t * 7) : 1 - ease((p - 5) / .5); }
  // the trunk swings while it sprays: a wave of bending runs from the face to the tip
  var TR = [[1626, 339, 40], [1606, 348, 36], [1585, 346, 33], [1570, 331, 28], [1564, 310, 23], [1568, 288, 21], [1578, 269, 19], [1590, 251, 17], [1595, 236, 17], [1592, 222, 18], [1580, 210, 18]];
  var TB = [0, 1.2, 2.6, 3.6, 4, 4, 3.8, 3.2, 2, 0], OM = TAU * .62, TIP = [];
  function swing(t) { var p = (t % PER + PER) % PER, a = p < .7 ? ease(p / .7) : p < 5.2 ? 1 : 1 - ease((p - 5.2) / 1), b = t - boost, e = b > 0 && b < 3.2 ? ease(b / .5) * (1 - ease((b - 2.4) / .8)) : 0; return .22 + .78 * Math.max(a, e); }
  function bent(ph, amp) { var Q = [TR[0].slice()], ang = 0; for (var k = 0; k < TR.length - 1; k++) { ang += amp * TB[k] * Math.sin(ph - k * .16) * Math.PI / 180; var dx = TR[k + 1][0] - TR[k][0], dy = TR[k + 1][1] - TR[k][1], co = Math.cos(ang), si = Math.sin(ang); Q.push([Q[k][0] + dx * co - dy * si, Q[k][1] + dx * si + dy * co, TR[k + 1][2]]); } Q.a = ang; return Q; }
  for (i = 0; i < 96; i++) { var q0 = bent(i / 96 * TAU, 1), e0 = q0[q0.length - 1]; TIP.push([e0[0] - 1580, e0[1] - 210, q0.a]); }
  function side(P, w) { var L = [], R = []; for (var k = 0; k < P.length; k++) { var a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy); L.push([P[k][0] - dy / l * P[k][2], P[k][1] + dx / l * P[k][2]]); R.push([P[k][0] + dy / l * P[k][2], P[k][1] - dx / l * P[k][2]]); } return [L, R]; }
  function trunk(c, t) {
    var Q = bent(OM * t, swing(t)), a = side(TR), d = side(Q), o = function (q) { return [q[0] - 1536, q[1] - 200]; };
    // carry the last piece past the tip so the finger is not cut off
    for (var k = 0; k < TR.length - 1; k++) { tri(c, A.trunk, [o(a[0][k]), o(a[1][k]), o(a[0][k + 1])], [d[0][k], d[1][k], d[0][k + 1]]); tri(c, A.trunk, [o(a[1][k]), o(a[1][k + 1]), o(a[0][k + 1])], [d[1][k], d[1][k + 1], d[0][k + 1]]); }
  }
  function where(z, age, s, born) { var f = ((OM * born / TAU % 1 + 1) % 1) * 96, w = TIP[f | 0], w2 = TIP[(f + 1 | 0) % 96], u = f - (f | 0), am = swing(born), an = z.a + am * (w[2] + (w2[2] - w[2]) * u), v = z.v * (.3 + .7 * s), e = Math.exp(-z.k * age), vx = -v * Math.cos(an), vy = -v * Math.sin(an); return [OX + am * (w[0] + (w2[0] - w[0]) * u) + vx / z.k * (1 - e), OY + am * (w[1] + (w2[1] - w[1]) * u) + (vy - G / z.k) / z.k * (1 - e) + G * age / z.k]; }
  function jet(c, t, few) {
    var g, m, p, q, z, age, s, wet = 0; c.lineCap = 'round';
    for (g = 0; g < 8; g++) {
      c.strokeStyle = PAL[g]; c.globalAlpha = .48; c.lineWidth = .9 + (g % 3) * .55; c.beginPath();
      for (m = g; m < F.length; m += few ? 16 : 8) { z = F[m]; age = (t + z.o) % z.L; s = pump(t - age); if (s < .06) continue; p = where(z, age, s, t - age); q = where(z, age + z.d, s, t - age); if (q[1] > WL - 4) continue; var o = z.u * Math.max(0, 1 - age * 3); c.moveTo(p[0] + o * .77, p[1] - o * .64); c.lineTo(q[0] + o * .77, q[1] - o * .64); }
      c.stroke();
    }
    c.globalAlpha = .95;
    for (m = 0; m < D.length; m += few ? 2 : 1) { z = D[m]; age = .1 + (t + z.o) % z.L; s = pump(t - age); if (s < .06) continue; p = where(z, age, s, t - age); if (p[1] > WL - 3) { wet++; continue; } if (p[0] < 1130 + (m % 60)) continue; drop(c, p[0], p[1], z.r, z.c); }
    var fo = clamp(pump(t - 1.25), 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 1;
    for (m = 0; m < 34 * fo; m++) { var ph = (t * 1.7 + m * .37) % 1, hx = 1385 + 62 * Math.sin(m * 12.9 + Math.floor(t * 1.7 + m * .37) * 4.1); c.globalAlpha = (1 - ph) * .7; c.beginPath(); c.ellipse(hx, WL - 6 + (m % 7), 3 + 12 * ph, .8 + 2.4 * ph, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  }

  /* ---------- composing ---------- */
  var wideView = [{ r: [0, 0, W, H], to: [0, 0, W], who: 'fme' }];
  var tall = [{ r: [0, 250, 678, 530], who: 'f' }, { r: [800, 50, 580, 730], who: 'm' }, { r: [1262, 0, 888, 780], who: 'e' }], TH = 0;
  tall.forEach(function (v) { v.to = [0, TH, 1080]; TH += 1080 * v.r[3] / v.r[2] + 28; }); TH -= 28;
  birds.forEach(function (b) { b.t0 = -b.off; });

  var can = document.createElement('canvas'), ctx = can.getContext('2d'), clock = 0, last = 0, on = false, seen = true, lite = false, cost = 0, btn;
  can.className = 'live'; can.setAttribute('aria-hidden', 'true');
  function size() { var w = Math.round(box.clientWidth * Math.min(window.devicePixelRatio || 1, 1.75)); w = Math.min(w, phone.matches ? 1080 : W); var h = Math.round(w * (phone.matches ? TH / 1080 : H / W)); if (can.width !== w || can.height !== h) { can.width = w; can.height = h; } }
  function draw(t) {
    var ph = phone.matches, V = ph ? tall : wideView, k = can.width / (ph ? 1080 : W), bb = can.getBoundingClientRect(), vh = window.innerHeight;
    if (ph && !draw.done) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, can.width, can.height); }
    V.forEach(function (v) {
      var s = k * v.to[2] / v.r[2], top = v.to[1] * k, hh = v.r[3] * s, y0 = bb.top + top / can.height * bb.height, y1 = y0 + hh / can.height * bb.height;
      if (ph && draw.done && (y1 < -40 || y0 > vh + 40)) return;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, top, can.width, hh); ctx.clip(); ctx.setTransform(s, 0, 0, s, -v.r[0] * s, top - v.r[1] * s);
      var o1 = SHIFT[v.who]; ctx.drawImage(A.bg2, o1 ? -o1[0] : 0, o1 ? -o1[1] : 0);
      'fem'.split('').forEach(function (w) {
        if (v.who.indexOf(w) < 0) return;
        off = SHIFT[w]; ctx.save(); if (!o1) ctx.translate(off[0], off[1]);
        if (w === 'f') birds.forEach(function (b) { bird(ctx, b, t); }); else if (w === 'e') { jet(ctx, t, ph || lite); trunk(ctx, t); } else jumper(ctx, t);
        ctx.restore();
      });
      ctx.restore();
    });
    draw.done = true;
  }
  function frame(now) { if (!on || !seen) { last = 0; return; } window.requestAnimationFrame(frame); if (last && now - last < (lite ? 24 : 12)) return; clock += last ? Math.min(.06, (now - last) / 1000) : 0; last = now; var a = performance.now(); draw(clock); cost += ((performance.now() - a) - cost) * .05; if (cost > 17) lite = true; }
  function play(v) { on = v; btn.textContent = v ? 'Pause' : 'Play'; btn.setAttribute('aria-label', v ? 'Pause the animation' : 'Play the animation'); if (v) { can.style.display = 'block'; last = 0; window.requestAnimationFrame(frame); } }
  function trigger(kind) {
    if (!on) return;
    if (kind === 'flamingo') birds.forEach(function (b, k) { var p = ((clock - b.t0) % CYC + CYC) % CYC; if (p < 2 - k * .25) b.t0 = clock - 2.1 + k * .25; });
    if (kind === 'manu') { var p = ((clock - jump0) % JT + JT) % JT; if (p < 1.15) jump0 = clock - 1.15; else if (p > IMP + 3) jump0 = clock - .3; }
    if (kind === 'elephant' && clock - boost > 2.6) boost = clock;
  }
  function start() {
    makeDrops(); box.insertBefore(can, box.querySelector('.hot')); btn = document.createElement('button'); btn.type = 'button'; btn.className = 'live-btn'; box.appendChild(btn);
    btn.addEventListener('click', function () { play(!on); });
    size(); window.addEventListener('resize', function () { size(); draw.done = false; if (can.style.display === 'block') draw(clock); });
    ['flamingo', 'manu', 'elephant'].forEach(function (n) { var a = box.querySelector('.hot.' + n); if (a) ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { trigger(n); }); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !seen && on) { seen = v; last = 0; window.requestAnimationFrame(frame); } seen = v; }).observe(box);
    can.style.display = 'none'; play(!calm.matches);
    window.livingScene = { draw: function (t) { on = false; can.style.display = 'block'; draw.done = false; draw(t); }, trigger: trigger, state: function () { return { on: on, clock: clock }; } };
  }
  names.forEach(function (n) { var m = new Image(); m.onload = function () { A[n] = m; if (!--left) start(); }; m.src = base + n + '.webp'; });
})();
