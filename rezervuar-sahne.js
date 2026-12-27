/* Rezervuar (balık tutma) sahnesi: 320x220 piksel, yeni avatarla aynı piksel boyunda (avatar 1:1 basılır).
   Arka plan ve iskele bir kez çizilip saklanır; her karede sadece bulut, dalga, ördek ve ışık oynar. */
(() => {
  "use strict";
  const W = 320, H = 220, UFUK = 92, ISKELE = 127, TAU = Math.PI * 2; // ISKELE: ayakların bastığı satır
  const oku = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const kar = (a, b, k) => { const p = oku(a), q = oku(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  const gecis = (d, k) => { k = Math.max(0, Math.min(.9999, k)) * (d.length - 1); const i = Math.floor(k); return kar(d[i], d[i + 1], k - i); };
  const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tuval = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };
  const kutu = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const disk = (g, cx, cy, r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + r * .6 - y * y)); if (w >= 0) g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };

  const RENK = {
    gunduz: { gok: ["#2f8fe0", "#58b4f0", "#8fd3f8", "#c9ecfb", "#eefaf6"], gunes: "#fff6c4", hale: "255,248,200", gx: 236, gy: 30, dag: ["#a9cbe4", "#7fb0cf", "#5a93ad"], kar: "#f4fbff", agac: ["#3f8f5c", "#2c7349", "#1d5638"], su: ["#9bdcee", "#4fb0dc", "#2b86c4", "#1d64a0", "#164a7e"], isik: "#e8fbff", bulut: ["#ffffff", "#e3f1fb", "#bcd8ec"], ton: null },
    aksam: { gok: ["#4a3a7c", "#8a4a86", "#d9657a", "#f79a62", "#ffd489"], gunes: "#fff0b0", hale: "255,214,130", gx: 236, gy: 64, dag: ["#c07a8e", "#8f5a86", "#64457a"], kar: "#ffd9b8", agac: ["#5a3f6c", "#432f58", "#2f2145"], su: ["#ffbf82", "#e27f78", "#a4567c", "#643f70", "#3c2b58"], isik: "#ffe9b8", bulut: ["#ffd9b0", "#f3a08c", "#b86c8c"], ton: "rgba(255,120,60,.10)" },
    gece: { gok: ["#070b24", "#0d1538", "#172350", "#263869", "#3b5285"], gunes: "#f3f5ff", hale: "170,195,255", gx: 236, gy: 30, dag: ["#2f426f", "#22315a", "#182447"], kar: "#6c86b8", agac: ["#1b2c4c", "#13203a", "#0c162b"], su: ["#3a5688", "#24396a", "#182850", "#101c3c", "#0a132b"], isik: "#a9c2f2", bulut: ["#4b5d8d", "#37477a", "#28365f"], ton: "rgba(10,20,70,.26)" }
  };
  const vakit = (h) => h >= 6.5 && h < 17 ? "gunduz" : h >= 17 && h < 20 ? "aksam" : "gece";

  // ---------- arka plan ----------
  function agac(g, x, y, b, r, yon) { // çam: kat kat dallar, güneş tarafı açık
    kutu(g, x, y - 2, 2, 3, r[2]);
    const kat = Math.max(2, Math.round(b / 5));
    for (let j = 0; j < b; j++) {
      const k = j / b, dis = (j % Math.ceil(b / kat)) / Math.ceil(b / kat), w = Math.max(0, Math.round(k * b * .3 + dis * 2));
      kutu(g, x - w, y - b + j - 1, w * 2 + 2, 1, r[1]);
      if (w > 0) kutu(g, yon > 0 ? x + 1 : x - w, y - b + j - 1, w, 1, r[dis > .7 ? 1 : 0]);
      if (w > 1 && dis > .7) kutu(g, x - w + 1, y - b + j - 1, w * 2, 1, r[2]);
    }
  }
  function arka(ad) {
    const R = RENK[ad], [c, g] = tuval(), rs = tohum(77);
    for (let y = 0; y < UFUK; y++) kutu(g, 0, y, W, 1, gecis(R.gok, y / UFUK));
    if (ad === "gece") for (let i = 0; i < 90; i++) kutu(g, rs() * W, rs() * 70, 1, 1, ["#8fa3d6", "#c9d6ff", "#ffffff"][i % 3]);
    // güneş / ay ve halesi
    [[34, .10], [25, .14], [18, .22]].forEach(([r, a]) => disk(g, R.gx, R.gy, r, `rgba(${R.hale},${a})`));
    disk(g, R.gx, R.gy, 11, R.gunes);
    if (ad === "gece") { disk(g, R.gx - 4, R.gy - 3, 2, "#cfd8f2"); disk(g, R.gx + 4, R.gy + 3, 3, "#cfd8f2"); kutu(g, R.gx + 1, R.gy - 7, 3, 2, "#cfd8f2"); }
    // iki sıra dağ: sırt çizgisi noktalarla, güneşe bakan yüz açık, zirvede kar
    const sirt = (n, alt, ust, s) => { const q = tohum(s), p = []; for (let i = 0; i <= n; i++) p.push([i * W / n + (q() - .5) * 14, i % 2 ? ust + q() * 9 : alt + q() * 8]); p[0][0] = -4; p[n][0] = W + 4; return p; };
    [[sirt(9, 70, 42, 5), R.dag[0], R.dag[1], 1], [sirt(7, 80, 60, 21), R.dag[1], R.dag[2], 0]].forEach(([p, acik, koyu, karli]) => {
      for (let i = 0; i < p.length - 1; i++) for (let x = Math.max(0, Math.ceil(p[i][0])); x < Math.min(W, p[i + 1][0]); x++) {
        const k = (x - p[i][0]) / (p[i + 1][0] - p[i][0]), cik = p[i + 1][1] < p[i][1], kir = Math.round(Math.sin(x * .9) * .8 + Math.sin(x * .37) * 1.3), y = Math.round(p[i][1] + (p[i + 1][1] - p[i][1]) * k) + kir;
        for (let yy = y; yy < UFUK; yy++) kutu(g, x, yy, 1, 1, kar(cik ? kar(acik, koyu, .55) : acik, gecis(R.gok, .96), Math.max(0, (yy - y) / (UFUK - y)) * .5));
        const zirve = Math.min(p[i][1], p[i + 1][1]), kr = zirve + 7 + Math.round(Math.sin(x * 1.3) * 2) - y;
        if (karli && zirve < 52 && kr > 0) kutu(g, x, y, 1, kr, cik ? kar(R.kar, acik, .45) : R.kar);
      }
    });
    // kıyı ormanı, kulübe, deniz feneri
    const q = tohum(9), kiyi = (x) => UFUK - 1 - Math.round(1.5 + Math.sin(x / 31) * 1.2);
    for (let x = 0; x < W; x++) kutu(g, x, kiyi(x) - 2, 1, UFUK - kiyi(x) + 3, kar(R.agac[1], R.agac[2], (x % 7) / 9));
    for (let x = -2; x < W + 4; x += 4 + Math.floor(q() * 3)) if (!(x > 156 && x < 184) && !(x > 292 && x < 312)) agac(g, x, kiyi(x), 8 + Math.floor(q() * 7) + Math.round(Math.sin(x / 26) * 3), [R.agac[0], R.agac[1], R.agac[2]].map(v => kar(v, R.dag[2], .28)), x < R.gx ? 1 : -1);
    for (let x = 3; x < W; x += 7 + Math.floor(q() * 7)) if (!(x > 152 && x < 188) && !(x > 288 && x < 314)) agac(g, x, kiyi(x) + 2, 12 + Math.floor(q() * 10), R.agac, x < R.gx ? 1 : -1);
    const golge = (v, k = .5) => ad === "gunduz" ? v : kar(v, ad === "gece" ? "#141f45" : "#6a3b62", ad === "gece" ? k + .15 : k * .7), cam = ad === "gunduz" ? "#7fb7d8" : "#ffd873";
    kutu(g, 160, 81, 20, 10, golge("#9a6238")); for (let y = 83; y < 91; y += 2) kutu(g, 160, y, 20, 1, golge("#7c4a28")); // kulübe
    for (let i = 0; i < 8; i++) kutu(g, 158 + i, 80 - i, 24 - i * 2, 1, golge(i % 2 ? "#a83c34" : "#c24c40")); kutu(g, 175, 72, 3, 6, golge("#6c5a58"));
    kutu(g, 163, 84, 4, 4, cam); kutu(g, 173, 84, 4, 4, cam); kutu(g, 168, 84, 4, 7, golge("#5a3018"));
    for (let y = 0; y < 34; y++) { const w = 4 + Math.round(y / 11); kutu(g, 301 - w / 2, 57 + y, w, 1, golge(Math.floor(y / 6) % 2 ? "#e9eef2" : "#d84a44")); kutu(g, 301 - w / 2 + w - 2, 57 + y, 2, 1, golge(Math.floor(y / 6) % 2 ? "#bcc7d2" : "#a83038")); } // deniz feneri
    kutu(g, 297, 55, 9, 2, golge("#4a4f5c")); kutu(g, 299, 50, 5, 5, ad === "gunduz" ? "#dff2fa" : "#fff0a8"); kutu(g, 298, 48, 7, 2, golge("#a83038")); kutu(g, 300, 46, 3, 2, golge("#a83038"));
    kutu(g, 0, UFUK - 1, W, 1, kar(R.su[0], R.agac[2], .55));
    // su: derinleştikçe koyulur, kıyının yansıması kırılarak iner
    for (let y = UFUK; y < H; y++) kutu(g, 0, y, W, 1, gecis(R.su, Math.pow((y - UFUK) / (H - UFUK), .8)));
    for (let y = 0; y < 30; y++) { g.globalAlpha = .5 * (1 - y / 30); g.drawImage(c, 0, UFUK - 2 - Math.round(y * 1.15), W, 1, Math.round(Math.sin(y * 1.15) * (1 + y / 11)), UFUK + y, W, 1); }
    g.globalAlpha = 1;
    return c;
  }

  // ---------- iskele ----------
  const SAG = 108; // iskelenin ucu
  function iskele(ad) {
    const [c, g] = tuval(), t = ["#c98a4e", "#b27440", "#985c30", "#774422", "#573017", "#3a1e0e"], su = RENK[ad].su;
    const direk = (x, y0, y1, w) => { // yuvarlak ağaç direk + sudaki kırık yansıması
      for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const k = i / (w - 1); kutu(g, x + i, y, 1, 1, y > y1 - 7 ? t[k < .3 ? 4 : 5] : t[k < .15 ? 3 : k < .45 ? 1 + ((y + i * 3) % 13 === 0 ? 1 : 0) : k < .75 ? 3 : 4]); }
      kutu(g, x - 2, y1 - 1, w + 4, 1, su[0]); kutu(g, x - 1, y1, w + 2, 1, kar(su[0], su[2], .5));
      for (let y = y1 + 2; y < Math.min(H, y1 + 40); y++) { if (y % 5 === 0) continue; g.globalAlpha = .42 * (1 - (y - y1) / 40); kutu(g, x + Math.round(Math.sin(y * .9) * 1.6), y, w, 1, t[5]); } g.globalAlpha = 1;
    };
    direk(26, 134, 150, 5); direk(78, 134, 150, 5);
    direk(6, 138, 182, 8); direk(52, 138, 182, 8); direk(97, 138, 182, 8);
    // çapraz destek
    for (let i = 0; i < 36; i++) { kutu(g, 15 + i, 144 + Math.round(i * .55), 1, 3, t[4]); kutu(g, 15 + i, 144 + Math.round(i * .55), 1, 1, t[2]); kutu(g, 61 + i, 164 - Math.round(i * .55), 1, 3, t[4]); kutu(g, 61 + i, 164 - Math.round(i * .55), 1, 1, t[2]); }
    // üst tahtalar: derinliğe doğru kayan aralıklar
    for (let y = 0; y < 13; y++) { const sag = SAG - 6 + Math.round(y * .5); for (let x = 0; x < sag; x++) { const u = x - y * .5 + 40, n = Math.floor(u / 12), i = u - n * 12, damar = (Math.round(u * .7) + n * 5 + Math.floor(y / 2) * 3) % 11 === 0; kutu(g, x, 119 + y, 1, 1, i < 1 ? t[4] : i < 2 ? t[0] : damar ? t[2] : t[n % 3 === 0 ? 1 : n % 3 === 1 ? 0 : 1]); } }
    for (let x = 0; x < SAG; x++) { const n = Math.floor((x + 34) / 12); kutu(g, x, 132, 1, 1, t[0]); kutu(g, x, 133, 1, 5, (x + 34) % 12 < 1 ? t[5] : t[n % 2 ? 2 : 3]); kutu(g, x, 138, 1, 1, t[5]); if ((x + 34) % 12 === 6) kutu(g, x, 135, 1, 1, "#d9c2a0"); }
    // uçtaki babalar, halat
    for (const [x, y, w] of [[92, 104, 6], [101, 110, 7]]) { for (let j = 0; j < 20 - (y - 104) / 3; j++) for (let i = 0; i < w; i++) kutu(g, x + i, y + j, 1, 1, t[i === 0 ? 3 : i < w * .5 ? 1 : i < w * .8 ? 3 : 4]); kutu(g, x, y - 1, w, 1, t[0]); kutu(g, x + 1, y - 2, w - 2, 1, t[1]); for (let j = 0; j < 3; j++) { kutu(g, x - 1, y + 5 + j * 2, w + 2, 1, "#e6d3a4"); kutu(g, x - 1, y + 6 + j * 2, w + 2, 1, "#a98f5e"); } }
    // kova ve içindeki balık
    for (let j = 0; j < 12; j++) { const w = 12 - Math.round(j / 4), x = 74 + Math.round(j / 8); for (let i = 0; i < w; i++) kutu(g, x + i, 114 + j, 1, 1, ["#dfe8f0", "#b9c6d4", "#8fa0b4", "#66768c"][Math.min(3, Math.floor(i / w * 4))]); }
    kutu(g, 73, 113, 14, 1, "#f4f8fb"); kutu(g, 74, 114, 12, 1, "#4a586c"); kutu(g, 74, 119, 11, 1, "#7a8a9e");
    kutu(g, 77, 109, 3, 5, "#4fa8d8"); kutu(g, 76, 107, 5, 2, "#7cc8ec"); kutu(g, 75, 106, 2, 1, "#7cc8ec"); kutu(g, 80, 106, 2, 1, "#7cc8ec"); kutu(g, 79, 110, 1, 4, "#2f7cae");
    const [d, h] = tuval(); h.drawImage(c, 0, 0);
    if (RENK[ad].ton) { h.globalCompositeOperation = "source-atop"; h.fillStyle = RENK[ad].ton; h.fillRect(0, 0, W, H); }
    return d;
  }

  // ---------- oynayan parçalar ----------
  function bulutYap(R, s) { // kabarık, altı gölgeli
    const [c, g] = tuval(76, 30), q = tohum(s), top = []; for (let i = 0; i < 7; i++) top.push([10 + i * 8.5 + q() * 4, 20 - Math.sin((i + .6) / 7 * Math.PI) * (6 + q() * 6), 5 + Math.sin((i + .5) / 7 * Math.PI) * 5]);
    top.forEach(([x, y, r]) => disk(g, Math.round(x), Math.round(y) + 1, Math.round(r), R.bulut[2])); top.forEach(([x, y, r]) => disk(g, Math.round(x), Math.round(y) - 1, Math.round(r) - 1, R.bulut[1])); top.forEach(([x, y, r]) => disk(g, Math.round(x) + 1, Math.round(y) - 3, Math.max(1, Math.round(r) - 3), R.bulut[0]));
    g.clearRect(0, 25, 76, 5); return c;
  }
  const dq = tohum(1234), DALGA = Array.from({ length: 84 }, () => { const k = Math.pow(dq(), .75); return { y: Math.round(UFUK + 4 + k * (H - UFUK - 6)), x: dq() * (W + 40), b: 3 + Math.round(k * 13 + dq() * 4), h: .05 + k * .16, f: dq() * TAU, p: dq() }; }).sort((a, b) => a.y - b.y);
  const bellek = {}, sakla = (k, f) => bellek[k] || (bellek[k] = f());

  function ordek(g, x, y, ad) { // yüzen banyo ördeği
    const s = ["#ffe25a", "#f5bf2c", "#c98a14"], n = ad === "gece" ? v => kar(v, "#1a2650", .5) : v => v;
    kutu(g, x + 1, y + 4, 11, 4, n(s[1])); kutu(g, x + 2, y + 3, 9, 1, n(s[0])); kutu(g, x + 2, y + 8, 9, 1, n(s[2])); kutu(g, x + 11, y + 2, 2, 3, n(s[1]));
    kutu(g, x + 1, y - 2, 6, 6, n(s[0])); kutu(g, x + 2, y - 3, 4, 1, n(s[0])); kutu(g, x + 6, y - 1, 1, 5, n(s[1])); kutu(g, x + 5, y + 5, 5, 2, n(s[2])); kutu(g, x + 5, y + 4, 4, 1, n(s[0]));
    kutu(g, x - 2, y + 1, 3, 2, n("#f07a28")); kutu(g, x + 2, y - 1, 2, 2, n("#1c1a24")); kutu(g, x + 2, y - 1, 1, 1, n("#ffffff"));
    kutu(g, x - 2, y + 9, 17, 1, RENK[ad].isik); kutu(g, x, y + 10, 12, 1, n(s[2]));
  }

  // t: oyunun kare sayacı, saat: 0-24
  function ciz(g, t, saat) {
    const ad = vakit(saat), R = RENK[ad];
    g.drawImage(sakla("a" + ad, () => arka(ad)), 0, 0);
    if (ad === "gece") for (let i = 0; i < 9; i++) if (Math.sin(t / 26 + i * 2.1) > .5) { const x = (i * 71 + 13) % W, y = (i * 29 + 7) % 50; kutu(g, x - 1, y, 3, 1, "#ffffff"); kutu(g, x, y - 1, 1, 3, "#ffffff"); }
    [[0, .05, 6, 11], [1, .035, 24, 23], [2, .07, -2, 47]].forEach(([i, h, y, s]) => { const b = sakla("b" + ad + i, () => bulutYap(R, s)); g.globalAlpha = i === 1 ? .75 : .95; g.drawImage(b, Math.round((t * h + i * 137 + 40) % (W + 90)) - 80, y); }); g.globalAlpha = 1;
    // güneşin/ayın sudaki yolu
    for (let y = UFUK + 2; y < H - 14; y += 2) { const k = (y - UFUK) / (H - UFUK), w = Math.round(3 + k * 15 + Math.sin(y * 1.7 + t / 14) * 3); g.globalAlpha = .8 - k * .65; if (Math.sin(y * 2.3 + t / 22) > -.6) kutu(g, R.gx - w / 2 + Math.sin(y * .7 + t / 18) * (1 + k * 4), y, w, 1, R.isik); } g.globalAlpha = 1;
    // dalgalar: uzakta ince ve yavaş, yakında uzun
    for (const d of DALGA) { const x = Math.round((d.x + t * d.h) % (W + 40)) - 20, b = Math.max(2, Math.round(d.b * (.75 + .25 * Math.sin(t / 30 + d.f)))); g.globalAlpha = .28 + d.p * .4; kutu(g, x, d.y, b, 1, R.isik); if (d.b > 9) { kutu(g, x + 2, d.y - 1, b - 5, 1, R.isik); g.globalAlpha = .3; kutu(g, x + 1, d.y + 1, b, 1, R.su[4]); } } g.globalAlpha = 1;
    ordek(g, Math.round(205 + Math.sin(t / 210) * 22), Math.round(104 + Math.sin(t / 24) * .8), ad);
    if (ad === "gece" && Math.floor(t / 70) % 3 === 0) { disk(g, 301, 52, 6, "rgba(255,240,168,.28)"); }
    g.drawImage(sakla("i" + ad, () => iskele(ad)), 0, 0);
  }

  // piksel çizgi: kalından inceye
  function cizgi(g, x0, y0, x1, y1, w0, w1, c) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const k = i / n, w = Math.max(1, Math.round(w0 + (w1 - w0) * k)); kutu(g, x0 + (x1 - x0) * k - (w - 1) / 2, y0 + (y1 - y0) * k - (w - 1) / 2, w, w, c); } }
  function olta(g, x, y, aci, boy, altin) {
    const t = altin ? ["#7a4e08", "#e0a41c", "#fff0a0"] : ["#2e170a", "#7c4a22", "#c88a50"], cx = Math.cos(aci), cy = Math.sin(aci), ux = x + cx * boy, uy = y + cy * boy;
    cizgi(g, x - cx * 9, y - cy * 9, ux, uy, 4, 2, t[0]); cizgi(g, x - cx * 8, y - cy * 8, ux, uy, 2, 1, t[1]); cizgi(g, x + cx * 8 - 1, y + cy * 8 - 1, ux - cx * 12, uy - cy * 12, 1, 1, t[2]);
    cizgi(g, x - cx * 9, y - cy * 9, x + cx * 6, y + cy * 6, 4, 4, "#1c1620"); cizgi(g, x - cx * 8, y - cy * 8, x + cx * 5, y + cy * 5, 2, 2, "#4a3a44");
    const mx = Math.round(x + cx * 11 + cy * -3), my = Math.round(y + cy * 11 + 3); disk(g, mx, my, 3, "#2a2f3c"); disk(g, mx, my, 2, "#b8c4d2"); kutu(g, mx - 1, my - 1, 1, 1, "#ffffff"); kutu(g, mx + 3, my, 2, 1, "#2a2f3c");
    return { x: ux, y: uy };
  }
  function misina(g, a, b, sarkma) { let ox = null; for (let i = 0; i <= 60; i++) { const k = i / 60, x = Math.round((1 - k) ** 2 * a.x + 2 * k * (1 - k) * (a.x + b.x) / 2 + k * k * b.x), y = Math.round((1 - k) ** 2 * a.y + 2 * k * (1 - k) * (Math.max(a.y, b.y) + sarkma) + k * k * b.y); if (ox) cizgi(g, ox[0], ox[1], x, y, 1, 1, "rgba(255,255,255,.82)"); ox = [x, y]; } }
  function samandira(g, x, y) { x = Math.round(x); y = Math.round(y); kutu(g, x, y - 8, 1, 3, "#ffe25a"); kutu(g, x - 1, y - 5, 3, 1, "#ff6a5c"); kutu(g, x - 2, y - 4, 5, 3, "#e8322c"); kutu(g, x - 2, y - 4, 2, 2, "#ff8a7a"); kutu(g, x - 2, y - 1, 5, 2, "#f7f9fb"); kutu(g, x + 1, y - 4, 2, 5, "rgba(60,0,20,.28)"); kutu(g, x - 1, y + 1, 3, 1, "#c9d2dc"); }
  function halka(g, x, y, r, a) { g.globalAlpha = Math.max(0, a); for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; kutu(g, x + Math.cos(q) * r, y + Math.sin(q) * r * .35, r > 7 ? 2 : 1, 1, "#ffffff"); } g.globalAlpha = 1; }

  window.RezervuarSahne = { W, H, ISKELE, tuval, ciz, olta, misina, samandira, halka, kutu };
})();
