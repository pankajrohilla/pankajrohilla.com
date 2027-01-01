// Stands in for stage.src.js when the browser gives no 3D graphics (WebGL off, or its graphics process crashed). Same calls and same look, computed on the processor and put on a plain 2D canvas.
const fr = v => v - Math.floor(v), hs = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453), sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = hs(i, j), b = hs(i + 1, j), c = hs(i, j + 1), d = hs(i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
const grain = (x, y) => .92 + .13 * (ns(x * 5, y * 5) * .5 + ns(x * 13, y * 13) * .3 + ns(x * 60, y * 60) * .2);
const unit = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, D = unit(-.45, .6, .75), S = unit(-.25, .35, 1);
export function soft(cv, W, H, lift, shadow) {
  const ctx = cv.getContext('2d'); if (!ctx) return null;
  const TN = 256, GN = 256; let m = [], count = 0, w = 0, h = 0, img, Z, T, B1, B2, NX, NY, NZ, edge, P, text = new Uint8ClampedArray(TN * TN * 4), sheet, roll, look = {};
  const rgb = s => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [].slice.call(c.getImageData(0, 0, 1, 1).data, 0, 3).map(v => v / 255); };
  function size() {
    const a = Math.round((cv.clientWidth || W) * 2), b = Math.round(a * H / W); if (a === w && b === h) return; w = cv.width = a; h = cv.height = b; const n = w * h;
    img = ctx.createImageData(w, h); Z = new Float32Array(n); T = new Int32Array(n); B1 = new Float32Array(n); B2 = new Float32Array(n); NX = new Float32Array(n); NY = new Float32Array(n); NZ = new Float32Array(n); edge = new Uint8Array(n);
  }
  function bake() { // the paper's grain, worked out once
    sheet = new Float32Array(GN * GN * 3); roll = new Float32Array(GN * GN);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const o = j * GN + i, u = (i + .5) / GN, v = (j + .5) / GN, a = grain(u, v * 1.25), e = sm(0, .11, Math.min(u, 1 - u) + .03 * ns(u * 22, v * 1.25 * 22)); [.93, .83, .66].forEach((k, q) => { sheet[o * 3 + q] = a * (k + (1 - k) * e); }); roll[o] = grain((u - .5) * 200 * .012, (v - .5) * 200 * .012); }
  }
  return {
    soft: true, size, colors(ink, pap, red) { look = { ink: rgb(ink), pap: rgb(pap), red: rgb(red) }; },
    mesh(a) { m = a; count = a.length / 13; if (!P || P.length < count * 3) P = new Float32Array(count * 3); },
    texture(c) { const t = document.createElement('canvas'); t.width = t.height = TN; const x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, TN, TN); text = x.getImageData(0, 0, TN, TN).data; },
    draw(yaw, pitch, rl, fill) {
      size(); const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(rl), f = Math.sin(rl), tw = v => [v[0] * e - v[1] * f, v[0] * f + v[1] * e, v[2]], X = tw([a, d * b, -c * b]), Y = tw([0, c, d]), A = tw([b, -d * a, c * a]);
      for (let i = 0; i < count; i++) { const o = i * 13, x = m[o], y = m[o + 1], z = m[o + 2], qz = X[2] * x + Y[2] * y + A[2] * z, k = 620 / (620 - qz); P[i * 3] = ((X[0] * x + Y[0] * y + A[0] * z) * k / W + .5) * w; P[i * 3 + 1] = (.5 - (X[1] * x + Y[1] * y + A[1] * z + (lift || 0)) * k / H) * h; P[i * 3 + 2] = qz; }
      Z.fill(-1e9); T.fill(-1); edge.fill(0);
      for (let i = 0; i < count; i += 3) { // which piece is in front at every pixel
        const o = i * 3, x0 = P[o], y0 = P[o + 1], x1 = P[o + 3], y1 = P[o + 4], x2 = P[o + 6], y2 = P[o + 7], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue;
        const l = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), r = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2) - .5)), t = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), q = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2) - .5)), z0 = P[o + 2], dz1 = P[o + 5] - z0, dz2 = P[o + 8] - z0, ux = (y2 - y0) / ar, uy = -(x2 - x0) / ar, vx = -(y1 - y0) / ar, vy = (x1 - x0) / ar;
        for (let y = t; y <= q; y++) { const py = y + .5 - y0; let g = (l + .5 - x0) * ux + py * uy, k = (l + .5 - x0) * vx + py * vy, n = y * w + l; for (let x = l; x <= r; x++, n++, g += ux, k += vx) if (g >= -1e-5 && k >= -1e-5 && g + k <= 1.00001) { const z = z0 + g * dz1 + k * dz2; if (z > Z[n]) { Z[n] = z; T[n] = i; B1[n] = g; B2[n] = k; } } }
      }
      const N = w * h; for (let n = 0; n < N; n++) { const i = T[n]; if (i < 0) continue; const o = i * 13, g = B1[n], k = B2[n], j = 1 - g - k, x = m[o + 3] * j + m[o + 16] * g + m[o + 29] * k, y = m[o + 4] * j + m[o + 17] * g + m[o + 30] * k, z = m[o + 5] * j + m[o + 18] * g + m[o + 31] * k, l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); NX[n] = (X[0] * x + Y[0] * y + A[0] * z) * l; NY[n] = (X[1] * x + Y[1] * y + A[1] * z) * l; NZ[n] = (X[2] * x + Y[2] * y + A[2] * z) * l; }
      const near = (n, q) => { const i = T[n], j = T[q]; if (i === j) return; if (i < 0 || j < 0 || m[i * 13 + 11] !== m[j * 13 + 11]) { edge[n] = edge[q] = 1; return; } const s = NZ[n] < 0 ? -1 : 1, t = NZ[q] < 0 ? -1 : 1, x = NX[n] * s - NX[q] * t, y = NY[n] * s - NY[q] * t; if (x * x + y * y > 1.21) edge[n] = edge[q] = 1; };
      for (let y = 0; y < h - 1; y++) for (let x = 1, n = y * w + 1; x < w - 1; x++, n++) { near(n, n + 1); near(n, n + w); near(n, n + w + 1); near(n, n + w - 1); }
      if (fill > 0 && !sheet) bake();
      const px = img.data, { ink, pap, red } = look, R = fill * 1.3; let n = 0;
      for (let y = 0; y < h; y++) { const qy = 1 - (y + .5) / h, sy = (qy - shadow) * H / 4; for (let x = 0; x < w; x++, n++) {
        const i = T[n], p = n * 4, qx = (x + .5) / w, G = edge[n]; let M = fill <= 0 ? 0 : fill >= 1 ? 1 : 1 - sm(R - .02, R, Math.hypot(qx - .5, qy));
        if (i < 0 && !G) { const sx = (qx - .5) * 3.0303, L = Math.sqrt(sx * sx + sy * sy); px[p] = 74; px[p + 1] = 99; px[p + 2] = 120; px[p + 3] = M && L < 1 ? 46 * M * sm(1, .5, L) : 0; continue; }
        let r = 0, g = 0, v = 0;
        if (i >= 0) {
          const o = i * 13, b1 = B1[n], b2 = B2[n], b0 = 1 - b1 - b2, kind = m[o + 12], back = NZ[n] < 0, U = m[o + 9] * b0 + m[o + 22] * b1 + m[o + 35] * b2, V = m[o + 10] * b0 + m[o + 23] * b1 + m[o + 36] * b2; let t1 = 0, t2 = 0;
          if (kind === 1 && !back) { const s = Math.max(0, Math.min(TN - 1.001, U * TN - .5)), t = Math.max(0, Math.min(TN - 1.001, V * TN - .5)), si = s | 0, ti = t | 0, sf = s - si, tf = t - ti, k = (ti * TN + si) * 4, k2 = k + TN * 4, c0 = (1 - sf) * (1 - tf) / 255, c1 = sf * (1 - tf) / 255, c2 = (1 - sf) * tf / 255, c3 = sf * tf / 255; t1 = text[k] * c0 + text[k + 4] * c1 + text[k2] * c2 + text[k2 + 4] * c3; t2 = text[k + 1] * c0 + text[k + 5] * c1 + text[k2 + 1] * c2 + text[k2 + 5] * c3; }
          else if (kind === 2) { const s = Math.hypot(U, V); if (s <= .97) t1 = .8 * sm(.36, .5, Math.abs(fr(s * 3.6 - Math.atan2(V, U) / 6.2832) - .5)); }
          if (M < 1) { const wx = kind === 3; r = wx ? .66 : pap[0]; g = wx ? .19 : pap[1]; v = wx ? .3 : pap[2]; r += (ink[0] - r) * t1; g += (ink[1] - g) * t1; v += (ink[2] - v) * t1; r += (red[0] - r) * t2; g += (red[1] - g) * t2; v += (red[2] - v) * t2; }
          if (M > 0) {
            let cr = m[o + 6], cg = m[o + 7], cb = m[o + 8];
            if (kind === 1) { const k = (Math.max(0, Math.min(GN - 1, V * GN | 0)) * GN + Math.max(0, Math.min(GN - 1, U * GN | 0))) * 3; cr *= sheet[k]; cg *= sheet[k + 1]; cb *= sheet[k + 2]; }
            else if (kind > 3) { const lx = m[o] * b0 + m[o + 13] * b1 + m[o + 26] * b2, ly = m[o + 1] * b0 + m[o + 14] * b1 + m[o + 27] * b2; let k; if (kind === 4) k = roll[Math.max(0, Math.min(GN - 1, (ly / 200 + .5) * GN | 0)) * GN + Math.max(0, Math.min(GN - 1, (lx / 200 + .5) * GN | 0))]; else k = .86 + .24 * ns(lx * .12, Math.atan2(ly, m[o + 2] * b0 + m[o + 15] * b1 + m[o + 28] * b2) * 9); cr *= k; cg *= k; cb *= k; }
            cr += (.2 - cr) * t1 * .93; cg += (.13 - cg) * t1 * .93; cb += (.1 - cb) * t1 * .93; cr += (.6 - cr) * t2; cg += (.1 - cg) * t2; cb += (.2 - cb) * t2;
            const q = back ? -1 : 1, nx = NX[n] * q, ny = NY[n] * q, nz = NZ[n] * q, df = Math.max(0, nx * D[0] + ny * D[1] + nz * D[2]), sp = Math.pow(Math.max(0, nx * S[0] + ny * S[1] + nz * S[2]), 40) * (kind === 1 ? .03 : kind === 3 ? .3 : .18), li = kind === 3 ? .8 + .25 * df : .75 + .35 * df;
            r += (cr * li + sp - r) * M; g += (cg * li + sp - g) * M; v += (cb * li + sp - v) * M;
          }
        }
        if (G) { const k = 1 - .2 * M; r += (ink[0] + (.36 - ink[0]) * M - r) * k; g += (ink[1] + (.24 - ink[1]) * M - g) * k; v += (ink[2] + (.16 - ink[2]) * M - v) * k; }
        px[p] = r * 255; px[p + 1] = g * 255; px[p + 2] = v * 255; px[p + 3] = 255;
      } }
      ctx.putImageData(img, 0, 0);
    }
  };
}
