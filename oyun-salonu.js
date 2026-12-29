// OYUN SALONU — Oyunlar sekmesinin açılış ekranı. window.OyunSalonu.{AD,init,ciz,ust}
// Kapaklar 120x72 piksel, tamamen kodla çizilir. Yeni oyun: OYUNLAR'a satır + KAPAK'a çizim.
(() => {
  const W = 120, H = 72;
  const OYUNLAR = [
    { id: "kul", ad: "Kül Krallığı", tur: "4 kişilik ekip kur, 20 durağı geç", rekor: u => u.kul3?.sf && `${tl(u.kul3.sf)} sefere çıktın` },
    { id: "caglar", ad: "Taht Savaşları", tur: "Asker sür, kule dik, çağ atla" },
    { id: "jumper", ad: "Lağımdan Uzaya", tur: "Zıpla, kat kat yüksel", rekor: u => u.boingBest && `Rekorun ${tl(u.boingBest)}` },
    { id: "fishing", ad: "Rezervuar", tur: "Olta at, balık ve hazine çıkar", rekor: u => u.fishCaught && `${tl(u.fishCaught)} balık tuttun` },
    { id: "cubun", ad: "Cubun", tur: "Yumurta çatlat, büyüt, savaştır", rekor: u => { const n = Object.keys(u.cubuns || {}).length; return n && `${tl(n)} Cubun'un var`; } },
    { id: "pinball", ad: "Klozet Pinball", tur: "Topu düşürme, rekor kır", rekor: u => u.pinball?.best && `Rekorun ${tl(u.pinball.best)}` },
    { id: "tugla", ad: "Fayans Kıran", tur: "20 bölüm, fayansları kır, pulları topla", rekor: u => u.tugla?.bitirdi ? "20 bölümü de bitirdin" : u.tugla?.bolum > 1 && `${u.tugla.bolum}. bölümdesin` },
    { id: "yilan", ad: "Kâğıt Yılan", tur: "Ye, uza, kendine çarpma", rekor: u => u.yilan?.best && `Rekorun ${tl(u.yilan.best)}` },
    { id: "ritim", ad: "Rulo Ritmi", tur: "Kâğıt akarken bas, şarkıyı sen çal", rekor: u => { const n = Math.max(0, ...Object.entries(u.ritim || {}).map(([k, v]) => /[01]$/.test(k) && v || 0)); return n && `Rekorun ${tl(n)}`; } },
    { id: "blackjack", ad: "Rulo 21", tur: "Blackjack: 21'e yaklaş", sans: 1, rekor: u => u.bj?.el && `${tl(u.bj.el)} el oynadın` },
    { id: "rulet", ad: "Şans Sifonu", tur: "Rulet: sayını seç, çevir", sans: 1, rekor: u => u.rulet?.el && `${tl(u.rulet.el)} el oynadın` }
  ].filter(o => o.id !== "kul" || window.KulVeri); // dosyaları gelmediyse kapağı da görünmez
  // Bakımda olan oyunlar: kapakta yazar, tıklayınca açılmaz. Değer = yine de girebilenlerin uid'leri. Açmak için satırı sil.
  const BAKIMDA = { cubun: [], kul: ["z5p4XArilgMO0yXGtpkuO0ILxQX2", "dVPPLBzSNtRPPaCHtblaVaFCnc93"] }; // kul: sadece nemo ve Yeis (Gürkan, 28 Aralık 2026)
  const BAKIM = { has: (id) => !!BAKIMDA[id] && !BAKIMDA[id].includes(api?.user?.uid) };
  const LISTE = () => OYUNLAR.filter(o => (o.id !== "kul" || window.KulVeri) && (o.id !== "ritim" || window.Ritim)); // sayfa henüz yenilenmediyse kart çıkmasın
  const AD = Object.fromEntries(OYUNLAR.map(o => [o.id, o.ad]));
  const tl = (n) => Number(n).toLocaleString("tr-TR");
  let api = null;

  // ---------- Çizim yardımcıları ----------
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function fircala(c) {
    const p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const daire = (cx, cy, r, renk) => { for (let y = -r; y <= r; y++) { const g = Math.floor(Math.sqrt(r * r + r * .7 - y * y)); p(cx - g, cy + y, g * 2 + 1, 1, renk); } };
    const cizgi = (x0, y0, x1, y1, renk, k = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) p(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, k, renk); };
    // Yukarıdan aşağı, piksel taramalı renk geçişi
    const gok = (y0, y1, ...r) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const t = (y - y0) / (y1 - y0) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(t)); p(x, y, 1, 1, (t - i) * 16 > BAYER[(y % 4) * 4 + x % 4] ? r[i + 1] : r[i]); } };
    const resim = (x, y, satir, pal, s = 1) => satir.forEach((l, j) => [...l].forEach((k, i) => pal[k] && p(x + i * s, y + j * s, s, s, pal[k])));
    return { p, daire, cizgi, gok, resim };
  }
  const RULO = ["..kkkkkk..", ".kwwwwwwk.", "kwwkkkkwwk", "kwkbbbbkwk", "kwwkkkkwwk", "ksswwwwssk", "kswwwwwwsk", "kwwwwwwwsk", "kwwwwwwwsk", ".kkkkkwwsk", ".....kwwsk", ".....kwskk", ".....kkk.."];
  const RPAL = { k: "#1a1626", w: "#ffffff", s: "#c9cfe6", b: "#b58a5a" };
  // Yandan klozet (taht): sırt rezervuar, önde oturak
  const TAHT = ["kkkkkkk..........", "kaaaaak..........", "kabbbak..........", "kabbbak..........", "kabbbak..........", "kabbbakkkkkkkkkk.", "kabbbakaaaaaaaaak", "kaaaaakkkkkkkkkkk", "kkkkkkkabbbbbbak.", "....kaabbbbbbak..", ".....kaabbbbak...", "......kabbbak....", "......kabbak.....", ".....kaabbbak....", ".....kkkkkkkk...."];
  const ASKER = ["..kkk...", ".kmmmk.y", ".kttk..y", ".kkkk.y.", "kmmmmky.", "kmmmmk..", ".kmmk...", ".k..k..."];

  const KAPAK = {
    kul({ p, daire, cizgi, gok }) {
      gok(0, 54, "#0c0a12", "#3a1a24", "#8a3420", "#e8752a"); daire(60, 26, 19, "#ff9a3c"); daire(60, 26, 16, "#17111a");
      for (let x = 0; x < W; x++) { const h = Math.round(9 + 6 * Math.abs(Math.sin(x / 9)) + 4 * Math.sin(x / 4)); p(x, 54 - h, 1, h, "#2a1a22"); }
      p(0, 53, W, 19, "#241a20"); p(0, 53, W, 1, "#6a4a48"); for (let i = 0; i < 40; i++) p((i * 37) % W, 56 + (i * 13) % 15, 3, 1, i % 4 ? "#33262c" : "#ff7a2e");
      const y = window.KulYaratik && window.KulCizim; if (!y) return; const c = document.querySelector('[data-kapak="kul"]').getContext("2d"); c.imageSmoothingEnabled = true;
      const koy = (r, x, y0, k, ters) => { if (!r) return; c.save(); c.translate(x, y0); c.scale(ters ? -k : k, k); c.drawImage(r.cv, -r.ox, -r.oy); c.restore(); };
      koy(window.KulYaratik.ciz(55), 98, 66, .33); koy(window.KulYaratik.ciz(69), 72, 67, .33); koy(window.KulCizim.kahraman({ skin: "#f9d0b9", hair: "kisa", hairColor: "#3a2418", eyes: "normal", brows: "normal", mouth: "gulumseme", govde: "erkek" }, { zirh: "z70", pant: "p70", bot: "c71", silah: "k72" }), 27, 69, .52, 1);
      for (let i = 0; i < 26; i++) p((i * 53) % W, (i * 31) % 60, 1, 1, i % 2 ? "#ffb03a" : "#ff6a2e");
    },
    caglar({ p, daire, cizgi, gok, resim }) {
      gok(0, 50, "#3b1d5e", "#a52f63", "#f2704a", "#ffc85a"); daire(60, 40, 17, "#ffe08a"); daire(60, 40, 14, "#fff1b8");
      [[0, 34], [9, 30], [22, 36], [38, 41], [72, 41], [88, 35], [102, 29], [113, 34]].forEach(([x, y]) => p(x, y, 14, 60 - y, "#7a2a56"));
      const kale = (x, a, b, bay) => { p(x, 26, 22, 34, a); p(x + 2, 28, 18, 32, b); for (let i = 0; i < 4; i++) p(x + i * 6, 22, 4, 5, a); p(x + 8, 46, 6, 14, "#1a1626"); p(x + 5, 34, 3, 5, "#ffd95a"); p(x + 14, 34, 3, 5, "#ffd95a"); p(x + 10, 9, 1, 14, "#1a1626"); p(x + 11, 9, 8, 5, bay); };
      kale(3, "#27418f", "#3a62c9", "#00f0ff"); kale(95, "#8f2338", "#cf3b4c", "#ff5cc8");
      p(0, 58, W, 14, "#4d8a3a"); p(0, 58, W, 2, "#7cc253"); for (let x = 2; x < W; x += 7) p(x, 63 + x % 5, 3, 1, "#3b6e2d");
      for (const [dx, dy] of [[-17, -8], [0, -20], [17, -8]]) cizgi(60, 38, 60 + dx, 38 + dy, "#fff6cf");
      resim(43, 29, TAHT, { k: "#5e3a00", a: "#ffcf33", b: "#fff0a0" }, 2);
      resim(27, 52, ASKER, { k: "#111", m: "#3a62c9", t: "#f0c090", y: "#fff" }); resim(35, 55, ASKER, { k: "#111", m: "#3a62c9", t: "#a86a3c", y: "#fff" });
      const ters = ASKER.map(l => [...l].reverse().join("")); resim(82, 52, ters, { k: "#111", m: "#cf3b4c", t: "#f0c090", y: "#fff" }); resim(75, 56, ters, { k: "#111", m: "#cf3b4c", t: "#a86a3c", y: "#fff" });
    },
    jumper({ p, daire, cizgi, gok, resim }) {
      gok(0, 22, "#0a0826", "#2b1a66"); gok(22, 40, "#4a7fe0", "#a8e4ff"); gok(40, 56, "#1b9fc4", "#0d4f8a"); gok(56, 72, "#4a3222", "#2a1a14");
      [[6, 4], [20, 12], [35, 3], [48, 9], [74, 5], [90, 15], [112, 4], [103, 10]].forEach(([x, y]) => p(x, y, 1, 1, "#fff"));
      daire(102, 9, 7, "#ffb54a"); p(92, 10, 21, 2, "#ff5cc8"); daire(102, 7, 4, "#ffd488");
      [[8, 28, 16], [84, 31, 20], [50, 25, 10]].forEach(([x, y, w]) => { p(x, y, w, 4, "#fff"); p(x + 3, y - 2, w - 7, 2, "#fff"); p(x, y + 3, w, 1, "#cbeaff"); });
      for (let x = 0; x < W; x += 8) p(x + (x % 16 ? 2 : 0), 40, 5, 1, "#d8fbff");
      [[14, 50], [95, 46], [28, 45], [108, 52]].forEach(([x, y]) => { p(x, y, 2, 2, "#8fe6ff"); }); p(100, 50, 6, 3, "#ff9a3c"); p(106, 49, 2, 5, "#ff9a3c"); p(101, 51, 1, 1, "#111");
      for (let y = 57; y < 72; y += 5) for (let x = (y % 2) * 5; x < W; x += 12) p(x, y, 11, 4, "#5e4230"); p(0, 66, W, 6, "#5fae2e"); for (let x = 0; x < W; x += 9) p(x, 65, 5, 1, "#8fe04a");
      const pl = (x, y, r) => { p(x, y, 20, 4, "#1a1626"); p(x + 1, y + 1, 18, 2, r); };
      pl(12, 61, "#aaff00"); pl(40, 50, "#00f0ff"); pl(66, 38, "#ff5cc8"); pl(38, 22, "#ffd95a");
      cizgi(57, 47, 63, 30, "#ffffff"); cizgi(61, 48, 67, 32, "#d8e6ff");
      resim(62, 9, ["..kkkkkk..", ".kwwwwwwk.", "kwwkkkkwwk", "kwkbbbbkwk", "kwwkkkkwwk", "kswwwwwwsk", "kwkwwwwkwk", "kwkwwwwkwk", "kwwwkkwwsk", "kwwwwwwwsk", ".kkkkkkkk.", ".kk....kk."], RPAL, 2);
    },
    fishing({ p, daire, cizgi, gok }) {
      gok(0, 38, "#0b0f33", "#1e2766", "#4b3f8f"); daire(92, 13, 8, "#fff6cf"); daire(95, 11, 6, "#1c2460");
      [[8, 6], [22, 14], [38, 5], [55, 11], [70, 4], [112, 8], [106, 22], [47, 20]].forEach(([x, y]) => p(x, y, 1, 1, "#fff"));
      for (let x = 0; x < W; x++) { const h = Math.round(5 + 4 * Math.sin(x / 11) + 2 * Math.sin(x / 5)); p(x, 38 - h, 1, h, "#141a45"); }
      gok(38, 72, "#1f4fa0", "#123070", "#0a1c4a");
      for (let y = 41, i = 0; y < 71; y += 3, i++) { p(84 + (i % 2) * 3, y, 14 - (i % 3) * 3, 1, "#ffe9a8"); p((i * 37) % 70 + 30, y + 1, 9, 1, "#3b72cc"); }
      p(0, 47, 40, 4, "#8a5a30"); p(0, 47, 40, 1, "#c08a50"); [6, 20, 34].forEach(x => p(x, 51, 3, 21, "#5e3a1e")); for (let x = 9; x < 40; x += 10) p(x, 48, 1, 3, "#5e3a1e");
      // balıkçı
      p(21, 24, 11, 3, "#d9a441"); p(18, 27, 17, 2, "#a87622"); p(22, 29, 9, 6, "#e8b080"); p(28, 31, 1, 2, "#111"); p(20, 35, 12, 9, "#aaff00"); p(20, 41, 12, 3, "#7fc400"); p(21, 44, 14, 3, "#2f4170"); p(32, 45, 4, 6, "#2f4170"); p(30, 36, 8, 3, "#e8b080");
      cizgi(37, 37, 68, 14, "#c98d4a", 2); cizgi(69, 14, 76, 44, "#e8ecff");
      // sıçrayan balık
      p(70, 26, 12, 7, "#1a1626"); p(71, 27, 10, 5, "#ff9a3c"); p(71, 30, 9, 2, "#ffd08a"); p(67, 24, 4, 4, "#1a1626"); p(67, 31, 4, 4, "#1a1626"); p(68, 25, 3, 3, "#ff9a3c"); p(68, 31, 3, 3, "#ff9a3c"); p(78, 28, 1, 2, "#111"); p(73, 25, 5, 2, "#ff7a1c");
      [[66, 40], [85, 39], [70, 37], [81, 36], [63, 43], [88, 43]].forEach(([x, y]) => p(x, y, 2, 3, "#c8f0ff")); p(64, 45, 26, 1, "#c8f0ff"); p(69, 47, 16, 1, "#7db8ff");
    },
    cubun({ p, daire, gok }) {
      gok(0, 46, "#3fa9f5", "#8fdcff", "#e6fbff"); daire(101, 13, 8, "#fff3b0"); daire(101, 13, 6, "#ffe25a");
      [[12, 10, 20], [52, 6, 16], [74, 17, 13]].forEach(([x, y, w]) => { p(x, y, w, 4, "#fff"); p(x + 3, y - 2, w - 7, 2, "#fff"); p(x + 1, y + 3, w - 2, 1, "#cbeaff"); });
      for (let x = 0; x < W; x++) { const h = Math.round(9 + 5 * Math.sin(x / 15 + 1) + 2 * Math.sin(x / 6)); p(x, 46 - h, 1, h, "#4fae6a"); p(x, 46 - h, 1, 1, "#8fe08a"); }
      p(0, 46, W, 26, "#6fc04a"); p(0, 46, W, 2, "#a5e36a"); for (let i = 0; i < 34; i++) p((i * 41) % W, 50 + (i * 17) % 21, 3, 1, i % 3 ? "#57a63a" : "#a5e36a");
      [[6, 66], [47, 68], [113, 55], [70, 52]].forEach(([x, y], i) => { p(x - 1, y, 3, 1, i % 2 ? "#ff8ac4" : "#fff"); p(x, y - 1, 1, 3, i % 2 ? "#ff8ac4" : "#fff"); p(x, y, 1, 1, "#ffd23f"); });
      // çatlayan benekli yumurta
      const EN = [4, 7, 9, 10, 11, 12, 13, 13, 14, 14, 14, 14, 13, 13, 12, 10, 8, 5], ex = 60, ey = 47; p(ex - 14, ey + 17, 29, 3, "#4a8f33");
      EN.forEach((w, j) => { p(ex - w - 1, ey + j, w * 2 + 3, 1, "#1a1626"); p(ex - w, ey + j, w * 2 + 1, 1, "#fff6e0"); p(ex + Math.floor(w * .4), ey + j, Math.ceil(w * .6), 1, "#ecd9b4"); }); p(ex - 4, ey - 1, 9, 1, "#1a1626");
      daire(ex - 6, ey + 7, 2, "#ff5cc8"); daire(ex + 5, ey + 12, 2, "#5ac8fa"); daire(ex + 4, ey + 4, 1, "#aaff00");
      [[-2, 0], [-1, 1], [-2, 2], [-1, 3], [0, 4], [1, 5], [0, 6], [1, 7]].forEach(([x, y]) => p(ex + x, ey + y, 1, 1, "#1a1626"));
      // iki yanında sitenin kendi Cubun çizimleri
      const cub = (id, evre, cx, alt, s) => { const g = window.Cubun?.spritePixels?.(id, evre); if (!g) return; const en = g.w; p(cx - en * s / 2 + 2, alt - 1, en * s - 4, 3, "#4a8f33"); g.buf.forEach((l, y) => l.forEach((r, x) => r && p(cx - en * s / 2 + x * s, alt - (g.h - y) * s, s, s, r))); };
      cub("kivilcik", 1, 24, 66, 2); cub("salyo", 1, 97, 68, 2);
    },
    pinball({ p, daire, cizgi, gok, resim }) {
      gok(0, 72, "#24104f", "#3c1670", "#160a38"); for (let i = 0; i < 26; i++) p((i * 47) % W, (i * 29) % 60, 1, 1, i % 3 ? "#7f5fd0" : "#fff");
      cizgi(4, 0, 4, 46, "#00f0ff", 2); cizgi(4, 46, 34, 63, "#00f0ff", 2); cizgi(114, 0, 114, 46, "#ff5cc8", 2); cizgi(114, 46, 84, 63, "#ff5cc8", 2);
      const tampon = (x, y, r, a, b) => { daire(x, y, r + 2, a + "55"); daire(x, y, r, "#1a1626"); daire(x, y, r - 1, a); daire(x, y, r - 4, b); daire(x, y, r - 6, "#fff"); };
      tampon(24, 20, 10, "#ff00aa", "#ffb0e4"); tampon(96, 20, 10, "#00c8ff", "#c0f6ff"); tampon(26, 45, 7, "#aaff00", "#eaffb0"); tampon(94, 44, 7, "#ffb000", "#ffe9a0");
      resim(43, 4, TAHT, { k: "#1a1626", a: "#ffffff", b: "#cfd8f5" }, 2); p(57, 15, 19, 1, "#7db8ff");
      const kol = (x0, y0, x1, y1) => { cizgi(x0, y0, x1, y1, "#1a1626", 6); cizgi(x0 + 1, y0 + 1, x1 + 1, y1 + 1, "#ff3b5c", 4); cizgi(x0 + 1, y0 + 1, x1 + 1, y1 + 1, "#ff9aa8", 1); };
      kol(33, 60, 52, 66); kol(81, 60, 62, 53);
      cizgi(38, 34, 66, 46, "#ffffff44", 3); cizgi(48, 38, 66, 46, "#ffffff88", 3); daire(69, 46, 5, "#1a1626"); daire(69, 46, 4, "#c9d2e6"); daire(68, 45, 2, "#fff");
    },
    tugla({ p, daire, cizgi, gok }) {
      gok(0, 72, "#4a0f3f", "#2a0a33", "#0d3a36"); for (let i = 0; i < 18; i++) { const t = i * Math.PI / 9; cizgi(60, 46, 60 + Math.cos(t) * 80, 46 + Math.sin(t) * 80, "#5a1650"); }
      const R = { a: ["#ff6b7f", "#e0263f", "#8d1026"], b: ["#7db8ff", "#2f7be8", "#174a9e"], c: ["#7fe0a0", "#22a556", "#0e6432"], d: ["#ffc069", "#f08a1c", "#9c5206"], f: ["#fff", "#e9e4d6", "#a9a290"], s: ["#fff3b0", "#f0bb2a", "#9a6a00"] };
      ["afafafa", "bbbsbbb", "c.ccc.c", "d.....d"].forEach((s, r) => [...s].forEach((k, i) => { if (!R[k]) return; const x = 5 + i * 16, y = 5 + r * 9; p(x + 1, y + 1, 15, 8, "#00000066"); p(x, y, 15, 8, "#1a1626"); p(x + 1, y + 1, 13, 5, R[k][1]); p(x + 1, y + 1, 13, 1, R[k][0]); p(x + 1, y + 6, 13, 1, R[k][2]); p(x + 2, y + 2, 5, 1, "#fff"); }));
      [[26, 31], [44, 30], [31, 25], [40, 36]].forEach(([x, y]) => p(x, y, 2, 2, "#7fe0a0")); for (let i = 1; i < 6; i++) daire(33 + i * 6, 34 + i * 4, 1, "#ffffff" + "2468a"[i - 1] + "0"); daire(69, 57, 4, "#1a1626"); daire(69, 57, 3, "#fff"); p(70, 58, 2, 2, "#b9c2d6");
      const pul = (x, y, r) => { daire(x, y, 8, "#1a1626"); daire(x, y, 7, r); [[0, -6], [0, 5], [-6, 0], [5, 0]].forEach(([a, b]) => p(x + a, y + b, 2, 2, "#fff")); }; pul(96, 45, "#2fb35a"); p(93, 45, 7, 1, "#fff"); p(94, 44, 1, 3, "#fff"); p(98, 44, 1, 3, "#fff"); pul(18, 52, "#ff7a1c"); p(17, 49, 2, 3, "#fff"); p(16, 52, 4, 3, "#fff");
      p(45, 63, 42, 7, "#1a1626"); p(46, 64, 40, 5, "#b36a30"); p(46, 64, 40, 1, "#f0b070"); p(46, 64, 8, 5, "#f0bb2a"); p(78, 64, 8, 5, "#f0bb2a"); p(46, 64, 8, 1, "#fff3b0"); p(78, 64, 8, 1, "#fff3b0");
    },
    yilan({ p, daire, resim }) {
      for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) { p(x * 12, y * 12, 12, 12, (x + y) % 2 ? "#0f6b4e" : "#0b553e"); p(x * 12 + 1, y * 12 + 1, 10, 1, "#1f8262"); }
      const yol = [[0, 18, 40, 18], [40, 18, 40, 42], [16, 42, 40, 42], [16, 42, 16, 60], [16, 60, 74, 60], [74, 34, 74, 60]], b = (x0, y0, x1, y1, k, r, d = 0) => p(x0 - k + d, y0 - k + d, x1 - x0 + k * 2, y1 - y0 + k * 2, r);
      yol.forEach(l => b(...l, 6, "#00000055", 2)); yol.forEach(l => b(...l, 6, "#1a1626")); yol.forEach(l => b(...l, 5, "#c3cbdd")); yol.forEach(l => b(...l, 4, "#ffffff"));
      const del = (x, y, u) => { for (let i = -4; i < 4; i += 2) u ? p(x, y + i, 1, 1, "#98a2bd") : p(x + i, y, 1, 1, "#98a2bd"); }; [6, 18, 30].forEach(x => del(x, 18, 1)); del(40, 30, 0); del(28, 42, 1); del(16, 51, 0);[28, 40, 52, 64].forEach(x => del(x, 60, 1)); del(74, 48, 0);
      daire(74, 26, 12, "#1a1626"); daire(74, 26, 11, "#fff"); daire(74, 26, 8, "#d5dbea"); daire(74, 26, 7, "#fff"); daire(74, 30, 3, "#b07a45"); daire(74, 30, 1, "#5e3716"); p(67, 19, 4, 5, "#14172a"); p(77, 19, 4, 5, "#14172a"); p(68, 19, 2, 2, "#fff"); p(78, 19, 2, 2, "#fff"); p(74, 8, 1, 7, "#ff3b5c"); p(72, 6, 2, 2, "#ff3b5c"); p(75, 6, 2, 2, "#ff3b5c");
      const K = ["....kk.....", "...kbbk....", "...kbbbk...", "..kbbabbk..", "..kbbbbbk..", ".kbbbbbbbk.", ".kbwkbwkbk.", "kbbkkbkkbbk", "kbbbbbbbbbk", "kbbbkkkbbbk", ".kkkkkkkkk."]; resim(94, 8, K, { k: "#2a1206", b: "#9a5a2c", a: "#d59a60", w: "#fff" }, 2); resim(98, 48, K, { k: "#5e3a00", b: "#ffc31f", a: "#fff3b0", w: "#fff" });
    },
    ritim({ p, daire, resim }) {
      p(0, 0, W, H, "#d9738d"); for (let i = 0; i < W; i += 12) p(i, 0, 1, H, "#ea93a8"); for (let i = 0; i < H; i += 12) p(0, i, W, 1, "#ea93a8");
      p(28, 14, 68, 58, "#b0506a"); p(24, 14, 68, 58, "#fffaf0"); for (let y = 18; y < H; y += 6) for (let x = 27 + y % 4; x < 90; x += 7) p(x, y, 2, 1, "#efe3d2"); [41, 58, 75].forEach(x => p(x, 14, 1, 58, "#dccbb5")); for (let x = 24; x < 92; x += 5) p(x, 29, 3, 1, "#b9a288");
      const R = [["#1f6fd6", "#124a96"], ["#e0314f", "#98162e"], ["#0e9a86", "#07665a"], ["#8a3fd1", "#5b2592"]], M = [["..x..", "..x..", ".xxx.", "xxxxx", "xxxxx", ".xxx."], [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."], [".xx..", "xxxx.", "xx.xx", ".xxxx", "..xx."], ["..x..", "xxxxx", ".xxx.", ".xxx.", "x...x"]];
      const kare = (l, y) => { const x = 25 + l * 17; p(x, y, 15, 17, "#1a1626"); p(x + 1, y + 1, 13, 15, R[l][1]); p(x + 1, y + 1, 13, 13, R[l][0]); p(x + 2, y + 2, 11, 1, "#ffffff66"); resim(x + 5, y + 5, M[l], { x: "#fffaf0" }); };
      kare(2, 22); kare(3, 35); kare(1, 41); kare(0, 55); p(20, 64, 77, 2, "#3b1030"); [[43, 60], [52, 57], [38, 69], [60, 68]].forEach(([x, y], i) => p(x, y, 2, 2, i % 2 ? "#e0314f" : "#ffd23f"));
      p(0, 8, W, 3, "#8d97a8"); p(18, 1, 82, 18, "#1a1626"); p(19, 2, 80, 16, "#ffffff"); p(19, 13, 80, 3, "#f0dcc4"); p(19, 16, 80, 2, "#d9bfa4"); p(21, 5, 76, 1, "#e6dac8");
      daire(50, 9, 5, "#1a1626"); daire(50, 9, 4, "#fff"); daire(51, 11, 2, "#1a1626"); daire(68, 9, 5, "#1a1626"); daire(68, 9, 4, "#fff"); daire(69, 11, 2, "#1a1626"); p(57, 13, 5, 1, "#1a1626"); p(58, 14, 3, 1, "#1a1626");
      const nota = (x, y, r) => { daire(x, y, 3, "#1a1626"); daire(x, y, 2, r); p(x + 2, y - 11, 2, 11, "#1a1626"); p(x + 4, y - 11, 4, 3, "#1a1626"); }; nota(9, 44, "#ffd23f"); nota(105, 36, "#00f0ff"); nota(108, 62, "#ffd23f");
    },
    blackjack({ p, daire, cizgi, gok, resim }) {
      gok(0, 72, "#0f7a4c", "#0a5a3a", "#063826"); for (let a = 0; a < 60; a++) { const t = Math.PI * (a / 59); p(60 + Math.cos(t) * 56, 12 + Math.sin(t) * 50, 1, 1, "#e8c95a"); }
      const kart = (x, y, r, ust, sek) => { p(x + 2, y + 2, 30, 44, "#00000055"); p(x, y + 1, 30, 42, "#1a1626"); p(x + 1, y, 28, 44, "#1a1626"); p(x + 1, y + 1, 28, 42, "#fff"); p(x + 26, y + 3, 2, 38, "#dfe4f2"); resim(x + 3, y + 3, ust, { x: r }, 2); resim(x + 7, y + 19, sek, { x: r }, 2); };
      kart(24, 9, "#1a1626", ["xxx", "x.x", "xxx", "x.x", "x.x"], ["...x...", "..xxx..", ".xxxxx.", "xxxxxxx", "xxxxxxx", "x..x..x", "..xxx.."]);
      kart(49, 15, "#e0264a", ["x.x", "x.x", "xx.", "x.x", "x.x"], [".xx.xx.", "xxxxxxx", "xxxxxxx", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."]);
      const pul = (x, y, r) => { p(x, y, 20, 5, "#1a1626"); p(x + 1, y + 1, 18, 3, r); [3, 9, 15].forEach(i => p(x + i, y + 1, 2, 3, "#fff")); };
      pul(88, 62, "#e0264a"); pul(90, 57, "#2f6bff"); pul(88, 52, "#ffb000"); resim(87, 26, RULO, RPAL, 2); pul(5, 62, "#a24be0"); pul(3, 57, "#e0264a");
    },
    rulet({ p, daire, cizgi, gok }) {
      gok(0, 72, "#4a0f3f", "#2a0a33", "#12061f"); for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; cizgi(60, 37, 60 + Math.cos(t) * 80, 37 + Math.sin(t) * 80, "#6b1a58"); }
      // yukarıdan bakılan klozet: oturak + içinde çark
      p(34, 0, 53, 9, "#1a1626"); p(35, 0, 51, 8, "#e8ecfa"); p(35, 6, 51, 2, "#b9c2de"); p(56, 2, 9, 3, "#8b96bb");
      daire(60, 39, 32, "#1a1626"); daire(60, 39, 31, "#ffffff"); daire(60, 40, 29, "#d3daee"); daire(60, 39, 26, "#1a1626");
      for (let y = -24; y <= 24; y++) for (let x = -24; x <= 24; x++) { const d = Math.hypot(x, y); if (d > 24.4) continue; const a = (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2), i = Math.floor(a / (Math.PI * 2) * 18); p(60 + x, 39 + y, 1, 1, d > 13 ? (i === 13 ? "#16b364" : i % 2 ? "#e0264a" : "#1d1a2b") : d > 12 ? "#e8c95a" : d > 5 ? (i % 6 < 3 ? "#2b8fe0" : "#5fc0ff") : d > 4 ? "#0f3f80" : "#08142e"); }
      for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2; cizgi(60 + Math.cos(t) * 13, 39 + Math.sin(t) * 13, 60 + Math.cos(t) * 24, 39 + Math.sin(t) * 24, "#e8c95a"); }
      daire(74, 23, 3, "#1a1626"); daire(74, 23, 2, "#fff");
      const pul = (x, y, r) => { daire(x, y, 8, "#1a1626"); daire(x, y, 7, r); [[0, -6], [0, 5], [-6, 0], [5, 0]].forEach(([a, b]) => p(x + a, y + b, 2, 2, "#fff")); daire(x, y, 3, "#fff"); };
      pul(12, 58, "#2f6bff"); pul(22, 63, "#ffb000"); pul(107, 59, "#e0264a"); pul(98, 65, "#16b364");
    }
  };

  // ---------- Salon ----------
  const CSS = `
    .os-izgara { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 14px; }
    .os-rekor[hidden] { display: none !important; }
    .os-kart { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; width: 100%; height: 100%; padding: 8px; text-align: left; background: #c0c0c0; color: #111; cursor: pointer; border: 3px solid; border-color: #fff #404040 #404040 #fff; box-shadow: 0 0 0 1px #000; }
    .os-kart:hover { background: #d4d4d4; } .os-kart:active { border-color: #404040 #fff #fff #404040; }
    .os-kart:focus-visible, #oyunUst button:focus-visible { outline: 3px solid #ff00aa; outline-offset: 2px; }
    .os-ekran { position: relative; display: block; border-radius: 9px; overflow: hidden; background: #000; box-shadow: 0 0 0 2px #000, 0 0 0 5px #23252f; margin: 5px; }
    .os-ekran canvas { display: block; width: 100%; height: auto; aspect-ratio: 120/72; image-rendering: pixelated; transition: transform .18s; }
    .os-kart:hover canvas { transform: scale(1.05); }
    .os-ekran::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,.2), rgba(255,255,255,.06) 20%, transparent 20.4%); box-shadow: inset 0 0 16px rgba(0,0,0,.55), inset 0 1px 1px rgba(255,255,255,.35); border-radius: inherit; }
    .os-ad { display: block; margin: 11px 4px 0; font-size: 17px; line-height: 1.2; font-weight: 700; color: #000080; }
    .os-tur { display: block; margin: 3px 4px 0; font-size: 13px; line-height: 1.35; }
    .os-rekor { display: inline-block; align-self: flex-start; margin: 7px 4px 2px; padding: 2px 7px; font-size: 12px; font-weight: 700; background: #000; color: #aaff00; }
    .os-kart.bakim canvas { filter: grayscale(1) brightness(.5); } .os-kart.bakim:hover canvas { transform: none; }
    .os-bakim { position: absolute; left: -4%; right: -4%; top: 50%; transform: translateY(-50%) rotate(-5deg); padding: 6px 0; text-align: center; font-size: 17px; font-weight: 700; color: #111; background: #ffd21f; border-block: 4px solid #111; }
    .os-baslik { margin: 0 0 10px; font-size: 15px; font-weight: 700; }
    #oyunUst { display: flex; align-items: center; gap: 12px; } #oyunUst.hidden { display: none; }
    #oyunUst button { min-height: 40px; padding: 0 14px; font-size: 13px; font-weight: 700; } #oyunUstAd { font-size: 18px; font-weight: 700; color: #000080; min-width: 0; }
    @media (max-width: 640px) {
      .os-izgara { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; } .os-kart { padding: 4px; }
      .os-ekran { margin: 4px; box-shadow: 0 0 0 2px #000, 0 0 0 4px #23252f; } .os-ad { font-size: 14px; margin-top: 8px; } .os-tur { font-size: 12px; } .os-rekor { font-size: 11px; padding: 2px 5px; }
    }`;
  const kart = (o) => `<button type="button" data-game="${o.id}" class="os-kart"><span class="os-ekran"><canvas width="${W}" height="${H}" data-kapak="${o.id}" aria-hidden="true"></canvas><b class="os-bakim" hidden>BAKIMDA</b></span><span class="os-ad">${o.ad}</span><span class="os-tur">${o.tur}</span><span class="os-rekor" data-rekor="${o.id}" hidden></span></button>`;
  function kur() {
    const el = document.getElementById("gamePicker"); if (el.firstChild) return;
    el.innerHTML = `<style>${CSS}</style><div class="os-izgara">${LISTE().filter(o => !o.sans).map(kart).join("")}</div>
      <div data-sans style="margin-top:22px"><h2 class="os-baslik">Şans oyunları (rulo ile)</h2><div class="os-izgara">${LISTE().filter(o => o.sans).map(kart).join("")}</div></div>`;
    el.querySelectorAll("[data-kapak]").forEach(k => KAPAK[k.dataset.kapak](fircala(k.getContext("2d"))));
  }
  function ciz() {
    kur();
    const u = api?.profile || {};
    document.querySelectorAll("#gamePicker .os-kart").forEach(k => { const b = BAKIM.has(k.dataset.game); k.classList.toggle("bakim", b); k.querySelector(".os-bakim").hidden = !b; });
    LISTE().forEach(o => { const e = document.querySelector(`[data-rekor="${o.id}"]`), y = !BAKIM.has(o.id) && o.rekor?.(u); e.hidden = !y; e.textContent = y || ""; });
  }
  window.OyunSalonu = { AD, BAKIM, init: (a) => { api = a; ciz(); }, ciz, ust: (id) => { document.getElementById("oyunUst").classList.toggle("hidden", !id); if (id) document.getElementById("oyunUstAd").textContent = AD[id]; } };
})();
