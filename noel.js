// Yılbaşı teması: girişteki karlı şerit, 7 günlük Noel reyonu eşyaları ve herkese hediye Noel şapkası.
// SHOP_ITEMS (index.html) window.NOEL_ITEMS'ı içine alır. Eşya id'leri SİLİNMEMELİ: satın alanların dolabında durur.
(() => {
  const SATIS_SONU = Date.UTC(2026, 11, 31, 21, 0, 0); // 1 Ocak 2027 00:00 (İstanbul)
  const TEMA_SONU = Date.UTC(2027, 0, 7, 21, 0, 0);    // 8 Ocak 2027 00:00: süs ve hediye dağıtımı biter
  const HEDIYE = "noelSapka", HEDIYE_RULO = 4000;
  const R = "#d3202f", RD = "#96121f", RL = "#ef4a55", W = "#ffffff", WD = "#d5dde6", G = "#1f8a3b", GD = "#12602a", GL = "#3fbf5f", Y = "#ffcc00", K = "#141010", BR = "#7a4a24";
  const ev = { limited: 7, event: true, noel: true, until: SATIS_SONU };

  // Uzun kollu üst + pantolon gövdesi
  const takim = ({ r, span }, c, cd, pants = c, pantsD = cd) => {
    r(3, 23, 3, 11, c); r(24, 23, 3, 11, c); r(5, 23, 1, 11, cd); r(24, 23, 1, 11, cd);
    span(22, 8, 21, c); r(6, 23, 18, 11, c); r(6, 23, 1, 11, cd); r(23, 23, 1, 11, cd);
    if (pants) { r(7, 34, 16, 4, pants); r(8, 38, 6, 8, pants); r(16, 38, 6, 8, pants); r(13, 37, 1, 9, pantsD); r(16, 37, 1, 9, pantsD); }
  };
  const noelSapkasi = ({ r, span, set }) => {
    span(-4, 13, 18, R); span(-3, 11, 21, R); span(-2, 10, 23, R); span(-1, 9, 24, R); span(0, 8, 24, R); span(1, 8, 25, R); span(2, 7, 25, R); span(3, 7, 22, R);
    span(-3, 12, 15, RL); span(-2, 11, 13, RL); set(10, -1, RL); set(9, 0, RL);
    r(21, 0, 1, 3, RD); set(20, -1, RD); r(23, 3, 3, 2, R); set(23, 3, RD);
    r(23, 5, 4, 4, W); span(8, 24, 26, WD); set(26, 7, WD); // ponpon
    r(6, 4, 17, 3, W); span(6, 7, 22, WD); set(9, 4, WD); set(14, 5, WD); set(19, 4, WD);
  };

  window.NOEL_ITEMS = [
    { id: HEDIYE, name: "Kırmızı Noel Şapkası", slot: "head", price: 0, gift: true, d: noelSapkasi },
    { ...ev, id: "noelKostum", name: "Noel Baba Kostümü", slot: "body", price: 1200, d: (p) => {
      const { r, span, set } = p;
      takim(p, R, RD); r(6, 34, 18, 4, R); span(37, 6, 23, W); span(38, 6, 23, WD);
      r(13, 22, 4, 12, W); r(16, 23, 1, 11, WD); r(13, 34, 4, 3, W); span(22, 9, 20, W); span(21, 9, 20, W);
      r(6, 31, 18, 3, K); r(12, 30, 6, 5, Y); r(14, 32, 2, 1, K); set(12, 30, "#fff2a8");
      r(2, 31, 4, 3, W); r(24, 31, 4, 3, W); span(33, 2, 5, WD); span(33, 24, 27, WD);
    } },
    { ...ev, id: "noelSakal", name: "Noel Baba Sakalı", slot: "face", price: 500, d: ({ r, span, set }) => {
      r(6, 12, 2, 6, W); r(22, 12, 2, 6, W); span(15, 11, 18, W); span(16, 8, 21, W); span(17, 7, 22, W); span(18, 7, 22, W); span(19, 7, 22, W); span(20, 7, 22, W); span(21, 8, 21, W); span(22, 9, 20, W); span(23, 9, 20, W); span(24, 10, 19, W); span(25, 11, 18, W); span(26, 13, 16, W);
      span(17, 13, 16, "#b5434d"); // ağız
      [[9, 18], [12, 20], [17, 20], [20, 18], [10, 22], [19, 22], [14, 23], [15, 23], [12, 24], [17, 24], [11, 16], [18, 16]].forEach(([x, y]) => set(x, y, WD));
    } },
    { ...ev, ustte: true, id: "noelBot", name: "Noel Baba Çizmesi", slot: "feet", price: 500, d: ({ r, span, set }) => {
      r(7, 41, 7, 7, "#26262e"); r(16, 41, 7, 7, "#26262e"); r(6, 46, 8, 2, "#26262e"); r(16, 46, 8, 2, "#26262e"); span(48, 6, 13, K); span(48, 16, 23, K);
      r(7, 40, 7, 2, W); r(16, 40, 7, 2, W); r(8, 43, 1, 3, "#5b5b68"); r(17, 43, 1, 3, "#5b5b68"); set(10, 45, Y); set(19, 45, Y);
    } },
    { ...ev, id: "hediyeCuvali", name: "Hediye Çuvalı", slot: "hand", price: 700, acc: true, d: ({ r, span, set }) => {
      const c = "#a8703a", cd = "#7a4e24";
      r(24, 34, 6, 1, c); span(35, 23, 30, c); r(22, 36, 9, 9, c); span(45, 23, 30, cd); r(29, 37, 2, 8, cd); span(33, 25, 29, Y);
      r(23, 28, 3, 5, G); set(24, 28, Y); r(24, 28, 1, 5, Y); r(27, 27, 3, 6, R); r(28, 27, 1, 6, W); span(26, 27, 29, W); set(25, 38, "#c98f55"); set(24, 40, "#c98f55");
    } },
    { ...ev, id: "geyikBoynuz", name: "Geyik Boynuzları", slot: "head", price: 600, d: ({ r, span, set }) => {
      const c = "#8a5a2e", cl = "#b07a45";
      [[9, 1], [21, -1]].forEach(([x, s]) => {
        for (let y = -4; y <= 2; y++) set(x - s * (y < 0 ? 1 : 0), y, c), set(x - s * (y < 0 ? 2 : 1), y, cl);
        [[3, -2], [4, -3], [5, -4], [3, 0], [4, 0], [5, -1], [0, -3], [-1, -4]].forEach(([dx, y]) => set(x - s * dx, y, c));
      });
      span(3, 8, 21, R); span(4, 7, 22, RD); r(5, 5, 3, 3, c); r(22, 5, 3, 3, c); set(6, 6, "#f2b8a0"); set(23, 6, "#f2b8a0"); r(14, 3, 2, 2, Y);
    } },
    { ...ev, id: "geyikBurnu", name: "Işıklı Geyik Burnu", slot: "burun", price: 250, d: ({ r, set }) => {
      r(13, 13, 4, 3, "#ff2a2a"); set(13, 13, "#ff9a9a"); set(14, 13, W); set(16, 15, RD);
    } },
    { ...ev, id: "cinSapka", name: "Noel Cini Şapkası", slot: "head", price: 450, d: ({ r, span, set }) => {
      for (let y = -4; y <= 3; y++) { const w = Math.floor((y + 5) * 0.85); span(y, 14 - w, 15 + w, y % 3 === 0 ? RL : G); }
      r(6, 4, 18, 2, R); span(6, 7, 22, RD); [7, 11, 15, 19, 23].forEach(x => set(x, 6, Y)); set(14, -4, Y); set(15, -4, Y);
      [[5, 10], [4, 9], [3, 8], [24, 10], [25, 9], [26, 8]].forEach(([x, y]) => { set(x, y, "#f2c1a0"); set(x, y + 1, "#f2c1a0"); set(x, y + 2, "#d99a78"); });
    } },
    { ...ev, id: "cinKostum", name: "Noel Cini Kostümü", slot: "body", price: 850, d: (p) => {
      const { r, span, set } = p;
      takim(p, G, GD, W, WD); for (let y = 39; y < 46; y += 2) { span(y, 8, 13, R); span(y, 16, 21, R); }
      r(6, 34, 18, 3, G); for (let x = 6; x <= 22; x += 4) { r(x, 37, 3, 1, G); set(x + 1, 38, G); set(x + 1, 39, Y); }
      for (let x = 7; x <= 21; x += 4) { r(x, 22, 3, 2, R); set(x + 1, 24, R); set(x + 1, 25, Y); }
      r(6, 31, 18, 2, K); r(13, 30, 4, 4, Y); r(14, 31, 2, 2, K); r(3, 32, 3, 2, R); r(24, 32, 3, 2, R);
    } },
    { ...ev, ustte: true, id: "cinAyakkabi", name: "Zilli Cin Ayakkabısı", slot: "feet", price: 400, d: ({ r, span, set }) => {
      r(8, 44, 6, 4, G); r(16, 44, 6, 4, G); r(5, 46, 9, 2, G); r(16, 46, 9, 2, G); span(48, 6, 13, GD); span(48, 16, 23, GD);
      set(4, 45, G); set(4, 44, G); set(25, 45, G); set(25, 44, G); r(3, 42, 2, 2, Y); r(25, 42, 2, 2, Y); r(8, 43, 6, 1, R); r(16, 43, 6, 1, R);
    } },
    { ...ev, id: "yilbasiKazak", name: "Çirkin Yılbaşı Kazağı", slot: "body", price: 600, d: (p) => {
      const { r, span, set } = p;
      takim(p, RD, "#6d0b16", null); span(22, 11, 18, G); span(33, 6, 23, G); span(33, 3, 5, G); span(33, 24, 26, G);
      for (let x = 6; x <= 23; x++) { set(x, 24 + (x % 2), W); set(x, 31 + (x % 2), W); }
      [3, 5, 24, 26].forEach(x => { set(x, 26, W); set(x, 30, W); }); set(4, 27, W); set(25, 27, W); set(4, 31, W); set(25, 31, W);
      set(14, 26, Y); set(15, 26, Y); span(27, 13, 16, GL); span(28, 12, 17, GL); span(29, 11, 18, GL); r(14, 30, 2, 1, BR); set(13, 28, W); set(16, 29, Y); set(12, 29, "#00f0ff");
    } },
    { ...ev, uzun: true, id: "kardanAdam", name: "Kardan Adam Kostümü", slot: "body", price: 1000, d: (p) => {
      const { r, span, set } = p;
      r(3, 23, 3, 9, W); r(24, 23, 3, 9, W); span(22, 8, 21, W); r(5, 23, 20, 10, W); span(33, 6, 23, WD);
      for (let y = 34; y <= 46; y++) { const w = y < 36 ? 10 : y > 44 ? 10 : 12; span(y, 15 - w, 14 + w, W); }
      r(24, 36, 3, 8, WD); span(46, 6, 23, WD); r(23, 24, 2, 8, WD);
      [25, 29, 37, 41].forEach(y => r(14, y, 2, 2, K)); span(21, 8, 21, G); span(22, 7, 22, G); r(8, 23, 3, 7, G); [23, 25, 27, 29].forEach(y => span(y, 8, 10, R));
    } },
    { ...ev, id: "agacSapka", name: "Çam Ağacı Şapkası", slot: "head", price: 900, d: ({ r, span, set }) => {
      [[-2, 13, 16], [-1, 12, 17], [0, 10, 19], [1, 12, 17], [2, 10, 19], [3, 8, 21], [4, 10, 19], [5, 7, 22], [6, 5, 24]].forEach(([y, a, b], i) => { span(y, a, b, G); set(b, y, GD); set(a, y, GL); });
      span(6, 6, 23, GD); r(14, -4, 2, 2, Y); set(13, -3, Y); set(16, -3, Y);
      [[14, 0, R], [17, 1, "#00f0ff"], [12, 2, Y], [16, 3, "#ff00aa"], [10, 3, R], [19, 5, Y], [13, 5, "#00f0ff"], [8, 5, "#ff00aa"], [16, 5, R]].forEach(([x, y, c]) => set(x, y, c));
    } },
    { ...ev, id: "sekerBaston", name: "Dev Şeker Bastonu", slot: "hand", price: 350, acc: true, d: ({ r, set }) => {
      const at = (x, y, i) => r(x, y, 2, 1, Math.floor(i / 2) % 2 ? R : W);
      for (let y = 17; y <= 42; y++) at(27, y, y); r(23, 14, 5, 2, W); r(22, 15, 2, 4, W); set(26, 14, R); set(27, 14, R); set(26, 15, R); set(23, 14, R); set(24, 14, R); set(23, 15, R); r(22, 17, 2, 1, R); r(27, 15, 2, 2, W);
    } },
    { ...ev, id: "isikKolye", name: "Işıklı Kolye", slot: "neck", price: 400, acc: true, d: ({ r, set }) => {
      const c = [R, Y, GL, "#00c8ff", "#ff5fc8"], pts = [[8, 22], [9, 23], [10, 24], [11, 25], [12, 26], [13, 27], [14, 27], [15, 27], [16, 27], [17, 26], [18, 25], [19, 24], [20, 23], [21, 22]];
      pts.forEach(([x, y]) => set(x, y, GD)); pts.filter((_, i) => i % 3 === 0 || i === 7).forEach(([x, y], i) => r(x, y + 1, 1, 2, c[i % 5])); [[8, 23], [21, 23]].forEach(([x, y], i) => set(x, y, c[i]));
    } },
    { ...ev, id: "yilbasiAtki", name: "Yılbaşı Atkısı", slot: "neck", price: 350, acc: true, d: ({ r, span }) => {
      for (let x = 8; x <= 21; x++) r(x, 21, 1, 2, Math.floor(x / 2) % 2 ? R : G); for (let y = 23; y <= 31; y++) span(y, 8, 11, Math.floor(y / 2) % 2 ? G : R); r(8, 32, 1, 1, W); r(10, 32, 1, 1, W); span(23, 8, 11, W);
    } },
    { ...ev, id: "susKupe", name: "Yılbaşı Topu Küpe", slot: "ear", price: 250, acc: true, d: ({ r, set }) => {
      [[5, R, RL], [22, G, GL]].forEach(([x, c, l]) => { set(x + 1, 14, Y); r(x, 15, 3, 3, c); set(x, 15, l); });
    } },
  ];

  // ---------- Girişteki karlı şerit ----------
  let serit = () => {}; // oyun oynanırken kar durur (performans)
  const bar = document.getElementById("noelBar");
  const acik = () => Date.now() < TEMA_SONU;
  function sayac() {
    const ms = SATIS_SONU - Date.now();
    if (ms <= 0) return "Mutlu yıllar! Hoş geldin 2027";
    const dk = Math.ceil(ms / 6e4), g = Math.floor(dk / 1440), s = Math.floor((dk % 1440) / 60), d = dk % 60;
    return "2027'ye " + (g ? `${g} gün ${s} saat` : s ? `${s} saat ${d} dakika` : `${d} dakika`) + " kaldı";
  }
  function kur() {
    if (!bar || !acik()) return;
    bar.innerHTML = `
      <style>
        #noelBar { position: relative; display: block; width: 100%; height: 84px; padding: 0; border: 0; border-bottom: 2px solid #000; background: #0b1440; overflow: hidden; cursor: pointer; }
        #noelBar canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
        #noelBar span { position: absolute; left: 50%; top: 21px; transform: translateX(-50%); color: #fff; white-space: nowrap; text-align: center; text-shadow: 2px 2px 0 #0b1440, -1px -1px 0 #0b1440, 1px -1px 0 #0b1440, -1px 1px 0 #0b1440; }
        #noelBar b { display: block; font-size: 15px; line-height: 1.3; }
        #noelBar i { display: block; font-style: normal; font-size: 12px; color: #ffe07a; }
        #noelBar:focus-visible { outline: 3px solid #ffcc00; outline-offset: -3px; }
        @media (min-width: 640px) { #noelBar b { font-size: 20px; } #noelBar span { top: 17px; } }
      </style><canvas aria-hidden="true"></canvas><span><b></b><i></i></span>`;
    const cv = bar.querySelector("canvas"), c = cv.getContext("2d"), H = 42;
    const yaz = () => {
      if (!acik()) { bar.style.display = "none"; return; }
      bar.querySelector("b").textContent = sayac();
      bar.querySelector("i").textContent = Date.now() < SATIS_SONU ? "Noel reyonu açık, bakmak için dokun" : "";
    };
    yaz(); setInterval(yaz, 30000);
    let calis = true; serit = (a) => { calis = a; }; let WW = 0, kar = [], gorunur = true;
    const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const boy = () => { WW = Math.max(120, Math.round(bar.clientWidth / 2)); cv.width = WW; cv.height = H; kar = Array.from({ length: Math.round(WW / 6) }, () => ({ x: Math.random() * WW, y: Math.random() * H, v: .25 + Math.random() * .45, s: Math.random() * 6, b: Math.random() < .25 ? 2 : 1 })); };
    const ampul = ["#ff3b30", "#ffcc00", "#34c759", "#00c8ff", "#ff5fc8"];
    const agac = (x, y, n, t, sus) => {
      p(x - 1, y - 2, 2, 3, BR);
      for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) { const w = i + 1 + k, yy = y - 2 - (n - k) * 4 + i; p(x - w, yy, w * 2, 1, i === 4 ? GD : G); if (i === 0) p(x - w, yy, w * 2, 1, "#eaf4ff"); }
      if (sus) { p(x - 1, y - 4 - n * 4, 2, 2, Y); for (let k = 1; k < n; k++) for (let j = -1; j <= 1; j++) p(x + j * (k + 1), y + 1 - (n - k) * 4, 1, 1, ampul[(k * 3 + j + 1 + Math.floor(t / 500)) % 5]); }
    };
    const ciz = (t) => {
      p(0, 0, WW, 14, "#0b1440"); p(0, 14, WW, 12, "#14235f"); p(0, 26, WW, H, "#233a86");
      for (let i = 0; i < WW / 14; i++) p((i * 37) % WW, 8 + (i * 13) % 16, 1, 1, i % 3 ? "#8fa8e8" : "#fff");
      for (let x = 0; x < WW; x++) { const h = 6 + Math.sin(x / 17) * 2 + Math.sin(x / 41 + 1) * 3; p(x, H - h - 3, 1, 14, "#9db4e6"); }
      for (let x = 0; x < WW; x++) { const h = 4 + Math.sin(x / 23 + 2) * 1.5; p(x, H - h, 1, 10, "#fff"); }
      agac(8, H - 5, 3, t); agac(24, H - 3, 5, t, true); agac(WW - 9, H - 5, 4, t);
      // hediyeler
      p(33, H - 9, 7, 6, R); p(36, H - 9, 1, 6, Y); p(33, H - 10, 7, 1, Y); p(41, H - 7, 5, 4, "#2a7fff"); p(43, H - 7, 1, 4, W);
      // kardan adam
      const kx = WW - 27; p(kx - 4, H - 11, 9, 8, W); p(kx - 5, H - 10, 11, 6, W); p(kx + 3, H - 10, 2, 6, WD); p(kx - 3, H - 18, 7, 7, W); p(kx - 3, H - 12, 7, 1, R); p(kx - 4, H - 19, 9, 1, K); p(kx - 2, H - 23, 5, 4, K); p(kx - 2, H - 20, 5, 1, R); p(kx - 1, H - 16, 1, 1, K); p(kx + 2, H - 16, 1, 1, K); p(kx, H - 15, 3, 1, "#ff9500"); p(kx, H - 9, 1, 1, K); p(kx, H - 6, 1, 1, K);
      // ışık zinciri
      for (let x = 0; x < WW; x++) p(x, 1 + Math.round(Math.sin((x % 20) / 20 * Math.PI) * 3), 1, 1, "#0f3d1c");
      for (let i = 0; i * 5 < WW; i++) { const x = i * 5 + 1, y = 2 + Math.round(Math.sin((x % 20) / 20 * Math.PI) * 3), on = (i + Math.floor(t / 600)) % 3; c.globalAlpha = on ? 1 : .4; p(x, y, 2, 2, ampul[i % 5]); c.globalAlpha = 1; }
      kar.forEach(k => p(k.x + Math.sin(t / 900 + k.s) * 2, k.y, k.b, k.b, "#fff"));
    };
    const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
    boy(); ciz(0);
    new ResizeObserver(() => { boy(); ciz(performance.now()); }).observe(bar);
    new IntersectionObserver(e => { gorunur = e[0].isIntersecting; }).observe(bar);
    if (!az) setInterval(() => { if (!gorunur || !calis || document.hidden || !acik()) return; kar.forEach(k => { k.y += k.v; if (k.y > H) { k.y = -2; k.x = Math.random() * WW; } }); ciz(performance.now()); }, 60);
    bar.addEventListener("click", () => {
      document.querySelector('.y2k-tab[data-tab="shop"]')?.click();
      document.querySelector('#shopCats [data-cat="limited"]')?.click();
      document.getElementById("tab-shop")?.scrollIntoView({ behavior: az ? "auto" : "smooth" });
    });
    bar.style.display = "block";
  }
  kur();

  // ---------- Herkese hediye Noel şapkası + 4000 rulo (hesap başına birer kez, ayrı bayraklarla) ----------
  let api = null, calisiyor = false, deneme = 0;
  async function onProfileChanged() {
    const pr = api?.profile, u = api?.user;
    if (!u || !pr || (pr.noelHediye2027 && pr.noelRulo2027) || calisiyor || deneme >= 3 || !acik()) return;
    calisiyor = true; deneme++;
    try {
      let verildi = null;
      await api.fs.runTransaction(api.db, async (tx) => {
        verildi = null;
        const ref = api.fs.doc(api.db, "users", u.uid), snap = await tx.get(ref);
        if (!snap.exists()) return;
        const data = snap.data();
        const upd = {};
        if (!data.noelHediye2027) { upd.owned = [...new Set([...(data.owned || []), HEDIYE])]; upd.noelHediye2027 = true; }
        if (!data.noelRulo2027) { upd.rulo = Math.max(0, Math.floor(data.rulo || 0)) + HEDIYE_RULO; upd.noelRulo2027 = true; }
        if (!Object.keys(upd).length) return;
        tx.update(ref, upd);
        verildi = { sapka: !!upd.noelHediye2027, rulo: !!upd.noelRulo2027 };
      });
      if (verildi) { deneme = 0; const ac = () => window.Tablolar?.mesgul ? setTimeout(ac, 1000) : goster(u.uid, verildi); setTimeout(ac, 900); } // ilk kutusunu kapan kişinin önüne çıkmaz
    } catch (e) { console.warn("Noel hediyesi verilemedi:", e); }
    finally { calisiyor = false; }
  }

  function goster(uid, h) {
    if (api.user?.uid !== uid) return;
    const w = document.createElement("div");
    w.id = "noelPopup"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "noelBaslik");
    w.style.cssText = "position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.75);display:flex;padding:12px;overflow-y:auto;";
    w.innerHTML = `
      <div class="win-window" style="margin:auto;width:100%;max-width:320px;">
        <div class="win-titlebar px-3 py-1.5 font-pixel text-[10px]">YENİ YIL HEDİYESİ</div>
        <div class="p-3" style="text-align:center;">
          <p id="noelBaslik" class="text-sm font-bold mb-2">${h.sapka && h.rulo ? "Noel şapkası ve 4.000 rulo senin!" : h.rulo ? "Yılbaşı hediyen: 4.000 rulo!" : "Kırmızı Noel şapkası artık senin!"}</p>
          <div style="background:#14235f;color:#fff;border:2px solid #000;padding:12px;margin-bottom:10px;">
            ${h.rulo ? `<div style="font-size:28px;font-weight:700;line-height:1.4;">🧻 +4.000</div>` : ""}
            ${h.sapka ? `<canvas width="128" height="248" style="image-rendering:pixelated;display:block;margin:auto;"></canvas>` : ""}
          </div>
          <p class="text-xs mb-3">${h.rulo ? "Rulolar hesabına eklendi. " : ""}${h.sapka ? "Şapkayı Dolabım > Saç > Başlık bölümünden takıp çıkarabilirsin." : "Mutlu yıllar!"}</p>
          <p data-hata role="alert" class="text-xs font-bold" style="color:#b00020;"></p>
          ${h.sapka ? `<button type="button" data-giy class="win-btn-primary text-xs font-bold cursor-pointer" style="width:100%;padding:12px;margin-bottom:6px;">ŞAPKAYI TAK</button>` : ""}
          <button type="button" data-kapat class="${h.sapka ? "win-btn" : "win-btn-primary"} text-xs font-bold cursor-pointer" style="width:100%;padding:11px;">${h.sapka ? "SONRA" : "TAMAM"}</button>
        </div>
      </div>`;
    const av = api.avatarOf(uid);
    if (h.sapka) api.drawAvatar(w.querySelector("canvas").getContext("2d"), { ...av, shop: { ...(av.shop || {}), head: HEDIYE } }, 0, 0, 4, false);
    const kapat = () => w.remove();
    w.querySelector("[data-kapat]").addEventListener("click", kapat);
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") kapat(); });
    w.querySelector("[data-giy]")?.addEventListener("click", async (e) => {
      e.target.disabled = true;
      try { await api.fs.updateDoc(api.fs.doc(api.db, "users", uid), { "equipped.head": HEDIYE }); api.playSfx("win"); kapat(); }
      catch { w.querySelector("[data-hata]").textContent = "Takılamadı, tekrar dene."; e.target.disabled = false; }
    });
    document.body.append(w);
    (w.querySelector("[data-giy]") || w.querySelector("[data-kapat]")).focus();
  }

  window.Noel = { serit: (a) => serit(a), init: (a) => { api = a; }, onProfileChanged };
})();
