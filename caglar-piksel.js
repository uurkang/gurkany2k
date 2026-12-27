// TAHT SAVAŞLARI — piksel çizim motoru. Şekiller (kapsül, elips, çokgen) piksel piksel basılır: ışık sol üstten, 7 ton, noktalı geçiş,
// parçalar arasında ince gölge, dışta koyu (siyah değil) kontur. Asker/üs/dekor bir kez çizilir, sonuç tuvali saklanır. window.CaglarPiksel
(function () {
  "use strict";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const LX = -.46, LY = -.66, LZ = .6, rampa = {};
  const oku = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  function ton(h) { // 7 ton: koyular maviye, açıklar sıcağa kayar
    if (rampa[h]) return rampa[h]; const [r, g, b] = oku(h), l = [];
    for (const [k, w] of [[.36, 0], [.52, 0], [.7, 0], [.87, 0], [1, 0], [1, .2], [1, .42]]) l.push([r * k * (k < 1 ? .96 : 1) + (255 - r) * w, g * k * (k < .8 ? .97 : 1) + (250 - g) * w, b * (k < 1 ? k + (1 - k) * .16 : 1) + (228 - b) * w]);
    return rampa[h] = l;
  }
  function yeni(w, h, ox, oy) {
    const D = new Uint8ClampedArray(w * h * 4), M = new Uint16Array(w * h); let no = 0, T = [1, 0, 0, 1, ox, oy]; const yigin = [];
    const n = (x, y) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]];
    function boya(x0, y0, x1, y1, renk, isik, o) { // isik(x,y) → null dışarıda, sayı = ışık
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w - 1, Math.ceil(x1)); y1 = Math.min(h - 1, Math.ceil(y1)); const r = ton(renk), id = ++no; if (id > 65000) no = 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const L = isik(x + .5, y + .5); if (L === null) continue; const i = y * w + x; let t = o?.duz ? 4 + (o.ton || 0) : (L + (o?.ton || 0) * .14) * 6.4 + BAYER[(y & 3) * 4 + (x & 3)] * (o?.puruz ?? .7); t = t < 0 ? 0 : t > 6 ? 6 : Math.round(t);
        const c = r[t], a = o?.saydam ?? 1, j = i * 4; if (a < 1 && D[j + 3]) { D[j] += (c[0] - D[j]) * a; D[j + 1] += (c[1] - D[j + 1]) * a; D[j + 2] += (c[2] - D[j + 2]) * a; } else { D[j] = c[0]; D[j + 1] = c[1]; D[j + 2] = c[2]; } D[j + 3] = o?.isin || 255; M[i] = id;
      }
      if (o?.ek) return; // parçanın hemen dışındaki eski pikseller koyulaşır (ara kontur)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (M[y * w + x] !== id) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h) continue; const i = v * w + u, j = i * 4; if (D[j + 3] && M[i] !== id && !(M[i] & 0x8000)) { D[j] *= .58; D[j + 1] *= .58; D[j + 2] *= .64; M[i] |= 0x8000; } } }
    }
    const S = {
      w, h, ox, oy,
      it(x, y, a = 0, sx = 1, sy = 1) { yigin.push(T); const c = Math.cos(a), s = Math.sin(a), [A, B, C, E, F, G] = T; const m = [c * sx, s * sx, -s * sy, c * sy, x, y]; T = [A * m[0] + C * m[1], B * m[0] + E * m[1], A * m[2] + C * m[3], B * m[2] + E * m[3], A * x + C * y + F, B * x + E * y + G]; return S; },
      geri() { T = yigin.pop(); return S; },
      kap(ax, ay, r0, bx, by, r1, renk, o) {
        const [x0, y0] = n(ax, ay), [x1, y1] = n(bx, by), k = Math.sqrt(Math.abs(T[0] * T[3] - T[1] * T[2])); r0 *= k; r1 *= k; const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1e-6, m = Math.max(r0, r1) + 1;
        boya(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, renk, (x, y) => { let t = ((x - x0) * dx + (y - y0) * dy) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = r0 + (r1 - r0) * t, u = x - x0 - dx * t, v = y - y0 - dy * t, q = (u * u + v * v) / (r * r); return q > 1 ? null : .16 + .84 * Math.max(0, (u * LX + v * LY) / r + Math.sqrt(1 - q) * LZ); }, o); return S;
      },
      el(cx, cy, rx, ry, renk, o) {
        const [x0, y0] = n(cx, cy), a = (o?.a || 0) + Math.atan2(T[1], T[0]) * 1, sx = Math.hypot(T[0], T[1]), sy = Math.hypot(T[2], T[3]), ters = T[0] * T[3] - T[1] * T[2] < 0 ? -1 : 1; rx *= sx; ry *= sy; const c = Math.cos(a), s = Math.sin(a) * 1, m = Math.max(rx, ry) + 1;
        boya(x0 - m, y0 - m, x0 + m, y0 + m, renk, (x, y) => { const u = (x - x0) * c + (y - y0) * s, v = (-(x - x0) * s + (y - y0) * c) * ters, p = u / rx, q = v / ry, z = p * p + q * q; if (z > 1) return null; let nx = p / rx, ny = q / ry; const nz = Math.sqrt(1 - z) / Math.min(rx, ry), b = Math.hypot(nx, ny, nz) || 1; const vx = (nx * c - ny * ters * s) / b, vy = (nx * s + ny * ters * c) / b; return .16 + .84 * Math.max(0, vx * LX + vy * LY + nz / b * LZ); }, o); return S;
      },
      cok(p, renk, o) { // p: [x,y,x,y...]; kenarları pahlı düz yüzey
        const P = []; for (let i = 0; i < p.length; i += 2) P.push(n(p[i], p[i + 1])); const X = P.map(q => q[0]), Y = P.map(q => q[1]), y0 = Math.min(...Y), y1 = Math.max(...Y), x0 = Math.min(...X), x1 = Math.max(...X), pah = o?.pah ?? 2.6, N = P.length; let alan = 0; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; alan += a[0] * b[1] - b[0] * a[1]; } const yon = alan > 0 ? 1 : -1;
        const K = P.map((a, i) => { const b = P[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0], a[1], dx, dy, l, (dy / l * yon * LX - dx / l * yon * LY) * .42]; });
        boya(x0, y0, x1, y1, renk, (x, y) => {
          let ic = false; for (let i = 0, j = N - 1; i < N; j = i++) if ((Y[i] > y) !== (Y[j] > y) && x < (X[j] - X[i]) * (y - Y[i]) / (Y[j] - Y[i]) + X[i]) ic = !ic; if (!ic) return null;
          let L = .62 - (y - y0) / (y1 - y0 + 1) * (o?.gec ?? .2); if (pah) { let en = pah, e = 0; for (const k of K) { let t = ((x - k[0]) * k[2] + (y - k[1]) * k[3]) / (k[4] * k[4]); t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(x - k[0] - k[2] * t, y - k[1] - k[3] * t); if (d < en) { en = d; e = k[5]; } } L += e * (1 - en / pah); } return L;
        }, o); return S;
      },
      kutu(x, y, a, b, renk, o) { return S.cok([x, y, x + a, y, x + a, y + b, x, y + b], renk, o); },
      p(x, y, renk, t = 4) { const [u, v] = n(x, y), X = Math.floor(u), Y = Math.floor(v); if (X < 0 || Y < 0 || X >= w || Y >= h) return S; const c = ton(renk)[t], j = (Y * w + X) * 4; D[j] = c[0]; D[j + 1] = c[1]; D[j + 2] = c[2]; D[j + 3] = 255; return S; },
      tuval(kontur = 1) {
        if (kontur) { const E = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) E[i] = D[i * 4 + 3] === 255 ? 1 : 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (D[i * 4 + 3]) continue; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h || !E[v * w + u]) continue; const j = i * 4, k = (v * w + u) * 4; D[j] = D[k] * .26 + 8; D[j + 1] = D[k + 1] * .24 + 7; D[j + 2] = D[k + 2] * .3 + 16; D[j + 3] = 255; break; } } }
        const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(new ImageData(D, w, h), 0, 0); return c;
      }
    };
    return S;
  }
  window.CaglarPiksel = { yeni, ton, oku, BAYER };
})();
