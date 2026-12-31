// PISS POST LOGOSU (31 Aralık 2026): rulo = saat, akrep ile yelkovan ✓ işareti olur. Piksel + noktalı geçiş, tek renk neon + beyaz.
// Çizim DOM'suz: `ciz(ayar)` piksel listesi verir (node'da da çalışır, videolar araclar/logo/ ile aynı koddan çıkar). Sitede [data-logo] tuvallerine yerleşir.
// Oynadığı anlar: sayfa açılınca, her dakika değişince, üstüne gelince / dokununca. Sürekli dönmez.
(function () {
  "use strict";
  const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const acik = (v, x, y) => v > (B[y & 3][x & 3] + .5) / 16, sik = (v) => Math.max(0, Math.min(1, v)), RAD = Math.PI / 180;
  const HARF = { P: ["1111", "1001", "1111", "1000", "1000"], I: ["111", "010", "010", "010", "111"], S: ["1111", "1000", "1111", "0001", "1111"], O: ["1111", "1001", "1001", "1001", "1111"], T: ["111", "010", "010", "010", "010"] };
  const AKREP = 310, YELKOVAN = 42; // tik işareti
  // R: rulo yarıçapı (piksel). Sonuç: 0 boş, 1 beyaz, 2 neon
  function rulo(R, ha, ma, boy) {
    const k = R / 21.5, w = Math.ceil(R * 2) + 1, tam = Math.round(12 * k), cx = R, cy = R, sx1 = Math.floor(cx + R), sx0 = sx1 - Math.round(16 * k), yb = cy + R - 7 * k, ye = cy + R + 12 * k * boy;
    const kol = (x, y, a, l, g) => { const s = Math.sin(a * RAD), c = -Math.cos(a * RAD), t = Math.max(0, Math.min(l, (x - cx) * s + (y - cy) * c)); return Math.hypot(x - cx - s * t, y - cy - c * t) - g; };
    return { w, h: w + tam + Math.ceil(3 * k), al(x, y) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= R) {
        const m = Math.min(kol(x, y, ha, 10.5 * k, Math.max(1.1, 2.1 * k)), kol(x, y, ma, 18 * k, Math.max(1.1, 1.9 * k)), d - 2.6 * k);
        if (m <= 0) return 2; if (m <= Math.max(1, 1.25 * k) || d < 7.6 * k) return 0;
        if (R > 18) for (const r of [16.6, 12.4]) if (Math.abs(d - r * k) < .5 && (x + y) % 2) return 0;
        return acik(sik(.78 - .6 * ((x - cx) * .6 + (y - cy) * .8) / R), x, y) ? 1 : 0;
      }
      return x >= sx0 && x <= sx1 && y > cy && d > R + 1.2 && y <= ye && acik(Math.pow(sik(1 - (y - yb) / (ye - yb)), .8), x, y) ? 2 : 0;
    } };
  }
  // Yazı: hücre = bir harf karesi (piksel). tara: 0-1 arası süpürme (animasyonda harfler sırayla noktalanıp dolar), -1 = sabit
  function yazi(satirlar, hucre, tara) {
    const gen = (t) => [...t].reduce((a, h) => a + HARF[h][0].length + 1, -1), W = Math.max(...satirlar.map(gen)) * hucre, ara = Math.round(hucre * 1.5), H = satirlar.length * 5 * hucre + (satirlar.length - 1) * ara;
    const dolu = new Uint8Array(W * H);
    satirlar.forEach((t, i) => { let x0 = 0; for (const h of t) { HARF[h].forEach((s, r) => [...s].forEach((b, c) => { if (b === "1") for (let y = 0; y < hucre; y++) for (let x = 0; x < hucre; x++) dolu[((i * (5 * hucre + ara)) + r * hucre + y) * W + (x0 + c) * hucre + x] = i + 1; })); x0 += HARF[h][0].length + 1; } });
    return { w: W, h: H, al(x, y) { const v = dolu[y * W + x]; if (!v) return 0; if (tara >= 0) { const u = Math.abs(x / W - (tara * 1.6 - .3)) / .3; if (u < 1 && !acik(.25 + .75 * u, x, y)) return 0; } return v; } };
  }
  const yumusak = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  // t: 0-1 (animasyon), 1 = duran hal
  function durum(t) {
    if (t <= 0 || t >= 1) return { ha: AKREP, ma: YELKOVAN, boy: 1, tara: -1 };
    const d = sik(t / .68), e = yumusak(d), s = sik((t - .68) / .32), yay = t > .68 ? Math.sin(s * Math.PI * 3) * (1 - s) * (1 - s) : 0;
    return { ha: AKREP + 360 * e + yay * 7, ma: YELKOVAN + 1080 * e + yay * 16, boy: t < .68 ? 1 - .85 * Math.sin(Math.min(1, d * 1.7) * Math.PI / 2) * (d < .6 ? 1 : 1 - (d - .6) / .4) : 1 + yay * .22, tara: t > .55 ? sik((t - .55) / .42) : -1 };
  }
  // ayar: {R, t, satir: ["PISS","POST"] | ["PISSPOST"] | null, hucre, ara}
  function ciz(a) {
    const s = durum(a.t ?? 1), r = rulo(a.R, s.ha, s.ma, s.boy), z = a.satir ? yazi(a.satir, a.hucre, s.tara) : null, w = r.w + (z ? a.ara + z.w : 0), h = r.h, p = new Uint8Array(w * h);
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) p[y * w + x] = r.al(x, y);
    if (z) { const y0 = Math.max(0, Math.round((r.w - z.h) / 2)); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { const v = z.al(x, y); if (v) p[(y0 + y) * w + r.w + a.ara + x] = a.satir.length > 1 ? v : (x < z.w / 2 ? 1 : 2); } }
    return { w, h, p };
  }
  const M = { ciz, durum };
  if (typeof module !== "undefined") { module.exports = M; return; }
  window.PissLogo = M;

  const SURE = 1900, sakin = matchMedia("(prefers-reduced-motion: reduce)");
  function kur(cv) {
    const kck = matchMedia("(max-width: 767px)"); let raf = 0, bas = 0, son = 0;
    const ayar = (t) => ({ R: kck.matches ? 10.5 : 14.5, t, satir: kck.matches ? null : ["PISSPOST"], hucre: 3, ara: 8 });
    const bas_ = (t) => { const r = ciz(ayar(t)); if (cv.width !== r.w || cv.height !== r.h) { cv.width = r.w; cv.height = r.h; cv.style.width = r.w + "px"; cv.style.height = r.h + "px"; } const c = cv.getContext("2d"), im = c.createImageData(r.w, r.h); for (let i = 0; i < r.p.length; i++) if (r.p[i]) { im.data[i * 4] = r.p[i] === 1 ? 255 : 170; im.data[i * 4 + 1] = 255; im.data[i * 4 + 2] = r.p[i] === 1 ? 255 : 0; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); };
    const kare = (n) => { const t = (n - bas) / SURE; if (t >= 1) { raf = 0; bas_(1); return; } raf = requestAnimationFrame(kare); if (n - son > 30) { son = n; bas_(Math.max(0, t)); } };
    const oyna = () => { if (raf || sakin.matches || document.hidden || document.body.classList.contains("oyunda") || !cv.offsetParent) return; bas = performance.now(); raf = requestAnimationFrame(kare); };
    bas_(1); setTimeout(oyna, 700); kck.addEventListener("change", () => bas_(1));
    cv.parentElement.addEventListener("pointerenter", oyna); cv.parentElement.addEventListener("click", oyna);
    const dk = () => setTimeout(() => { oyna(); dk(); }, 60000 - Date.now() % 60000 + 40); dk();
  }
  document.querySelectorAll("canvas[data-logo]").forEach(kur);
})();
