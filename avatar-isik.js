// Avatar ekranlarının cam ışığı: karakterin renkleri arkadaki cama yumuşakça vurur, parlak yerleri hafifçe taşar.
// Bulanıklık küçük bir tuvalde BİR KERE hesaplanır (CSS filter/blend yok, telefonu yormaz). Kullanım: avatar çizildikten sonra AvatarIsik(tuval).
(() => {
  "use strict";
  const KAT = 6, bekleyen = new Set(), izlenen = new WeakMap(); // KAT: 1 ışık pikseli = 6 ekran pikseli
  const gozcu = window.ResizeObserver && new ResizeObserver(l => l.forEach(e => { const cv = izlenen.get(e.target); if (cv) sirala(cv); }));

  function bulanik(a, w, h, r) { // premultiplied RGBA, 3 geçiş kutu bulanıklığı
    let b = new Float32Array(a.length);
    const gec = (n, m, adim, atla) => {
      for (let j = 0; j < m; j++) for (let c = 0; c < 4; c++) {
        let t = 0; const o = j * atla * 4 + c, s = adim * 4;
        for (let q = 0; q <= Math.min(r, n - 1); q++) t += a[o + q * s];
        for (let i = 0; i < n; i++) { b[o + i * s] = t / (2 * r + 1); if (i + r + 1 < n) t += a[o + (i + r + 1) * s]; if (i - r >= 0) t -= a[o + (i - r) * s]; }
      }
      [a, b] = [b, a];
    };
    for (let k = 0; k < 3; k++) { gec(w, h, 1, w); gec(h, w, w, 1); }
    return a;
  }

  function ciz(cv) {
    const cam = cv.closest(".dj-cam"); if (!cam || !cam.clientWidth || !cv.offsetWidth) return; // gizliyse görününce çizilir
    const w = Math.max(8, Math.round(cam.clientWidth / KAT)), h = Math.max(8, Math.round(cam.clientHeight / KAT));
    const kc = document.createElement("canvas"); kc.width = w; kc.height = h;
    const k = kc.getContext("2d", { willReadFrequently: true }); k.imageSmoothingQuality = "high";
    k.drawImage(cv, cv.offsetLeft / KAT, cv.offsetTop / KAT, cv.offsetWidth / KAT, cv.offsetHeight / KAT);
    const s = k.getImageData(0, 0, w, h).data, tum = new Float32Array(w * h * 4), parlak = new Float32Array(w * h * 4);
    for (let i = 0; i < s.length; i += 4) {
      const al = s[i + 3] / 255; if (!al) continue;
      const en = Math.max(s[i], s[i + 1], s[i + 2]), az = Math.min(s[i], s[i + 1], s[i + 2]), guc = al * (en / 255) * (.55 + .45 * (en - az) / (en || 1)); // canlı renk çok, koyu renk az ışık verir
      for (let c = 0; c < 3; c++) { const v = Math.max(0, Math.min(255, en - (en - s[i + c]) * 1.6)); tum[i + c] = v * guc; parlak[i + c] = v * guc * guc; }
      tum[i + 3] = guc; parlak[i + 3] = guc * guc;
    }
    const yakin = bulanik(tum.slice(), w, h, 3), uzak = bulanik(tum, w, h, 8), tas = bulanik(parlak, w, h, 1);
    const bas = (sinif, f) => {
      let t = cam.querySelector("." + sinif);
      if (!t) { t = document.createElement("canvas"); t.className = "av-isik " + sinif; t.setAttribute("aria-hidden", "true"); cam.prepend(t); }
      t.width = w; t.height = h; const g = t.getContext("2d"), d = g.createImageData(w, h);
      for (let i = 0; i < d.data.length; i += 4) f(d.data, i);
      g.putImageData(d, 0, 0);
    };
    bas("av-arka", (d, i) => { const a = yakin[i + 3] * 1.25 + uzak[i + 3] * 2.1; if (a > .002) { for (let c = 0; c < 3; c++) d[i + c] = (yakin[i + c] * 1.25 + uzak[i + c] * 2.1) / a; d[i + 3] = 255 * Math.min(.82, a); } });
    bas("av-on", (d, i) => { const a = tas[i + 3]; if (a > .002) { for (let c = 0; c < 3; c++) d[i + c] = tas[i + c] / a; d[i + 3] = 255 * a * .26; } });
  }
  function sirala(cv) {
    if (!bekleyen.size) requestAnimationFrame(() => { const l = [...bekleyen]; bekleyen.clear(); l.forEach(ciz); });
    bekleyen.add(cv);
  }
  window.AvatarIsik = (cv) => {
    const cam = cv && cv.closest(".dj-cam"); if (!cam) return;
    if (gozcu && !izlenen.has(cam)) { izlenen.set(cam, cv); gozcu.observe(cam); }
    sirala(cv);
  };
})();
