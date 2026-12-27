// FAYANS KIRAN — 20 bölümlük tuğla kırma. Kurallar tugla-motor.js'te, masa masa-oyun.js'te. window.Tugla. Kayıt: users.tugla {best, bolum (açılan son bölüm), oyun, bitirdi}. Skor tablosu YOK (Gürkan). Rulo: bölümü ilk geçişte ODUL_ILK, tekrarında ODUL_TEKRAR; 20 bölümü bitirene "Fayans Ustası" rozeti (index.html BADGES).
(function () {
  "use strict";
  const M = window.TuglaMotor, O = window.OyunOrtak, { W, H, R, RY, RH, BW, BH } = M, TAU = Math.PI * 2, tl = window.MasaOyun.tl;
  const PALET = [ // bölüm grubu başına zemin (4 bölümde bir değişir): sakin A, coşkulu A, sakin B, coşkulu B, koyu
    [[.05, .26, .24], [.42, .08, .2], [.09, .42, .36], [.86, .35, .12], [.04, .12, .17]], [[.24, .05, .2], [.55, .3, .04], [.45, .08, .2], [.95, .62, .15], [.09, .03, .13]],
    [[.05, .14, .36], [.05, .4, .5], [.1, .28, .62], [.2, .8, .9], [.03, .05, .16]], [[.2, .08, .38], [.6, .1, .4], [.38, .14, .62], [1, .4, .7], [.07, .03, .16]], [[.24, .14, .03], [.7, .3, .05], [.5, .34, .08], [1, .8, .3], [.08, .05, .03]]
  ];
  const ODUL_ILK = (n) => 40 + n * 10, ODUL_TEKRAR = (n) => 5 + n; // toplam ilk geçiş 2900 rulo
  const PULR = ["#2fb35a", "#e0263f", "#3a8dff", "#b04bff", "#c98a12"];
  const RENK = { a: ["#ff6b7f", "#e0263f", "#8d1026"], b: ["#7db8ff", "#2f7be8", "#174a9e"], c: ["#7fe0a0", "#22a556", "#0e6432"], d: ["#ffc069", "#f08a1c", "#9c5206"], e: ["#d59bff", "#9a45ea", "#5b1c9c"], f: ["#ffffff", "#e9e4d6", "#a9a290"], "2": ["#565a70", "#2a2c3c", "#101119"], "3": ["#8a2f52", "#521530", "#220611"], "#": ["#d3dae6", "#8f9bb0", "#4d5668"], "*": ["#ffd84a", "#2b2b38", "#0e0e16"], $: ["#fff3b0", "#f0bb2a", "#9a6a00"] };
  const GR = { genis: "#2fb35a", coklu: "#3a8dff", ates: "#ff7a1c", lazer: "#e0263f", miknatis: "#b04bff", yavas: "#17a2b8", kalkan: "#4a62e0", ikikat: "#d99a00", can: "#ff4d9d", dar: "#3a1016", hizli: "#3a1016" };
  const IKON = { // 9x9 piksel
    genis: [".........", "..x...x..", ".xx...xx.", "xxxxxxxxx", "xxxxxxxxx", ".xx...xx.", "..x...x..", ".........", "........."], dar: [".........", ".x.....x.", ".xx...xx.", "xxxx.xxxx", "xxxx.xxxx", ".xx...xx.", ".x.....x.", ".........", "........."],
    coklu: ["...xxx...", "...xxx...", "...xxx...", ".........", ".........", "xxx...xxx", "xxx...xxx", "xxx...xxx", "........."], ates: ["....x....", "...xx....", "...xxx.x.", ".x.xxxxx.", ".xxxxxxx.", "xxxx.xxxx", "xxx...xxx", ".xx...xx.", "..xx.xx.."],
    lazer: [".x.....x.", ".x.....x.", ".x.....x.", "xxx...xxx", ".x.....x.", ".........", "xxxxxxxxx", "xxxxxxxxx", "........."], miknatis: ["xxx...xxx", "xxx...xxx", ".........", "xxx...xxx", "xxx...xxx", "xxx...xxx", "xxxxxxxxx", ".xxxxxxx.", "..xxxxx.."],
    yavas: ["xxxxxxxxx", ".x.....x.", ".xxxxxxx.", "..xxxxx..", "...xxx...", "..x.x.x..", ".x..x..x.", ".xxxxxxx.", "xxxxxxxxx"], kalkan: ["xxxxxxxxx", "xxxx.xxxx", "xxx...xxx", "xxxx.xxxx", "xxxx.xxxx", ".xxxxxxx.", ".xxxxxxx.", "..xxxxx..", "....x...."],
    ikikat: [".xxx.....", "x...x....", "....x.x.x", "...x..x.x", "..x....x.", ".x....x.x", "xxxxx.x.x", ".........", "........."], can: [".xx...xx.", "xxxx.xxxx", "xxxxxxxxx", "xxxxxxxxx", "xxxxxxxxx", ".xxxxxxx.", "..xxxxx..", "...xxx...", "....x...."],
    hizli: [".........", "x...x....", "xx..xx...", ".xx..xx..", "..xx..xx.", ".xx..xx..", "xx..xx...", "x...x....", "........."]
  };
  let g = null, spr = {}, sprO = 0, tusSol = 0, tusSag = 0, parmak = null, iz = [];

  // ---------- Resimler (bir kez çizilir) ----------
  function tuval(w, h, f) { const k = document.createElement("canvas"); k.width = Math.ceil(w * sprO); k.height = Math.ceil(h * sprO); const x = k.getContext("2d"); x.scale(sprO, sprO); f(x); return { k, w, h }; }
  const yuvarla = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
  function fayans(tur, durum) {
    return tuval(BW, BH, (x) => {
      const [acik, orta, koyu] = RENK[tur]; yuvarla(x, 0, 0, BW, BH, 3.5); x.fillStyle = koyu; x.fill(); const q = x.createLinearGradient(0, 0, 0, BH); q.addColorStop(0, acik); q.addColorStop(.32, orta); q.addColorStop(1, orta); yuvarla(x, 0, 0, BW, BH - 2.6, 3.5); x.fillStyle = q; x.fill(); // sırlı yüz
      if ("23*$".includes(tur)) { x.strokeStyle = tur === "$" ? "#7a5200" : "#e8c25a"; x.lineWidth = 1.2; yuvarla(x, 2.4, 2.2, BW - 4.8, BH - 7, 2); x.stroke(); }
      if (tur === "#") { x.fillStyle = "#4d5668"; for (const [a, b] of [[4, 4], [BW - 4, 4], [4, BH - 6.5], [BW - 4, BH - 6.5]]) { x.beginPath(); x.arc(a, b, 1.4, 0, TAU); x.fill(); } x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 1; for (let i = 9; i < BW - 8; i += 5) { x.beginPath(); x.moveTo(i + 3, 3.5); x.lineTo(i, BH - 6); x.stroke(); } }
      if (tur === "2" || tur === "3") { x.fillStyle = "#ffe07a"; const n = +tur; for (let i = 0; i < n; i++) { const a = BW / 2 + (i - (n - 1) / 2) * 7, b = BH / 2 - 1.3; x.beginPath(); x.moveTo(a, b - 3.6); x.lineTo(a + 2.7, b); x.lineTo(a, b + 3.6); x.lineTo(a - 2.7, b); x.fill(); } }
      if (tur === "*") { x.fillStyle = "#ff5a3c"; x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 2.6 : 6, a = i / 16 * TAU; x.lineTo(BW / 2 + Math.cos(a) * r * 1.3, BH / 2 - 1.3 + Math.sin(a) * r); } x.fill(); x.fillStyle = "#ffe07a"; x.beginPath(); x.arc(BW / 2, BH / 2 - 1.3, 2.2, 0, TAU); x.fill(); }
      if (tur === "$") { x.fillStyle = "#7a5200"; x.font = "700 11px 'Space Mono',monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", BW / 2, BH / 2 - .6); }
      x.fillStyle = "rgba(255,255,255,.55)"; yuvarla(x, 3, 1.6, BW - 13, 2, 1); x.fill(); x.fillRect(BW - 7, 1.6, 3, 2);
      if (durum) { x.strokeStyle = "#fff"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(6, 0); x.lineTo(10, 6); x.lineTo(7, 10); x.lineTo(13, BH); x.moveTo(10, 6); x.lineTo(16, 8); if (durum > 1) { x.moveTo(27, 0); x.lineTo(23, 6); x.lineTo(27, 10); x.lineTo(22, BH); x.moveTo(23, 6); x.lineTo(17, 5); } x.stroke(); }
    });
  }
  function pulCiz(x, tur, r) { // kumarhane pulu + simge
    const kotu = M.GUC[tur].k; x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); x.arc(0, 2, r, 0, TAU); x.fill(); x.fillStyle = GR[tur]; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = kotu ? "#ff5a6e" : "#fff"; x.lineWidth = r * .2; x.setLineDash([r * .42, r * .365]); x.beginPath(); x.arc(0, 0, r * .89, 0, TAU); x.stroke(); x.setLineDash([]);
    x.strokeStyle = kotu ? "#ff5a6e" : "rgba(255,255,255,.75)"; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, r * .74, 0, TAU); x.stroke(); const s = r * .118; x.fillStyle = kotu ? "#ff8f9c" : "#fff"; IKON[tur].forEach((l, j) => [...l].forEach((k, i) => { if (k === "x") x.fillRect((i - 4.5) * s, (j - 4.5) * s, s * 1.06, s * 1.06); }));
  }
  function resimler(o) {
    sprO = o; spr = {}; for (const k in RENK) spr[k] = fayans(k, 0); spr["2k"] = fayans("2", 1); spr["3k"] = fayans("3", 1); spr["3kk"] = fayans("3", 2);
    for (const k in M.GUC) spr["p" + k] = tuval(32, 34, x => { x.translate(16, 16); pulCiz(x, k, 14.5); });
    spr.top = tuval(R * 2, R * 2, x => { const q = x.createRadialGradient(R - 2, R - 2.4, .5, R, R, R); q.addColorStop(0, "#fff"); q.addColorStop(.6, "#eef1fb"); q.addColorStop(1, "#a9b3cf"); x.fillStyle = q; x.beginPath(); x.arc(R, R, R, 0, TAU); x.fill(); });
    spr.zemin = tuval(W, H, x => { // çuha: iri fayans dokusu, altın çizgi
      x.fillStyle = "rgba(6,12,20,.58)"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 1; for (let i = 40; i < W; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let i = 20; i < H; i += 40) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
      const q = x.createLinearGradient(0, 0, 0, 60); q.addColorStop(0, "rgba(0,0,0,.45)"); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(0, 0, W, 60); });
  }
  const bas = (c, s, x, y, w, h) => c.drawImage(s.k, x, y, w || s.w, h || s.h);

  function raket(c) { // rulet masasının kenarı gibi: ahşap, altın uçlar
    const { x, w } = g.r, a = x - w / 2, y = RY, L = g.etki.lazer > 0, K = g.etki.miknatis > 0; c.fillStyle = "rgba(0,0,0,.45)"; yuvarla(c, a + 2, y + 4, w, RH, 6.5); c.fill();
    const q = c.createLinearGradient(0, y, 0, y + RH); q.addColorStop(0, "#f0b070"); q.addColorStop(.3, "#b36a30"); q.addColorStop(1, "#5a2b10"); c.fillStyle = q; yuvarla(c, a, y, w, RH, 6.5); c.fill();
    for (const s of [a, a + w - 13]) { const m = c.createLinearGradient(0, y, 0, y + RH); m.addColorStop(0, "#fff3b0"); m.addColorStop(.4, "#f0bb2a"); m.addColorStop(1, "#8a5a00"); c.fillStyle = m; yuvarla(c, s, y, 13, RH, 6.5); c.fill(); }
    c.fillStyle = K ? "#d59bff" : "#e8c25a"; c.fillRect(a + 17, y + RH / 2 - 1, w - 34, 2); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(a + 6, y + 1.6, w - 12, 1.6);
    if (L) for (const s of [a + 3, a + w - 9]) { c.fillStyle = "#e0263f"; c.fillRect(s, y - 6, 6, 8); c.fillStyle = "#ffd0d6"; c.fillRect(s + 2, y - 6, 2, 6); }
  }
  function ciz(c, dt, t, e, olcek) {
    if (sprO !== olcek) resimler(olcek); bas(c, spr.zemin, 0, 0); if (!g) { vitrin(c, t); return; }
    // fayanslar
    for (let r = 0; r < g.t.length; r++) for (let k = 0; k < M.KOL; k++) { const b = g.t[r][k]; if (!b) continue; const [x, y0] = M.yer(g, r, k), gir = g.giris > 0 ? Math.min(1, Math.max(0, (1.1 - g.giris) * 2.6 - r * .11 - k * .03)) : 1; if (!gir) continue; const y = y0 - (1 - gir) * (1 - gir) * 90; c.globalAlpha = gir; c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(x + 2, y + 3, BW, BH); bas(c, spr[b.k === "2" ? b.c < 2 ? "2k" : "2" : b.k === "3" ? ["3kk", "3k", "3"][b.c - 1] : b.k], x, y); if (b.p > 0) { c.globalAlpha = Math.min(1, b.p) * .75; c.fillStyle = "#fff"; c.fillRect(x, y, BW, BH - 2); } if (b.k === "$" && !e.sakin) { c.globalAlpha = .5 + .5 * Math.sin(t * 4 + k); c.fillStyle = "#fff"; const s = x + 5 + (t * 22 + k * 9) % (BW - 10); c.fillRect(s, y + 3, 1.5, 9); } c.globalAlpha = 1; }
    if (g.kalkan) { c.fillStyle = `rgba(110,170,255,${.55 + .25 * Math.sin(t * 5)})`; c.fillRect(0, H - 6, W, 3); if (g.kalkan > 1) c.fillRect(0, H - 11, W, 2); }
    for (const m of g.mermi) { c.fillStyle = "#ff5a6e"; c.fillRect(m.x - 2, m.y, 4, 13); c.fillStyle = "#fff"; c.fillRect(m.x - .8, m.y + 1, 1.6, 10); }
    for (const p of g.cip) { const s = e.sakin ? 1 : Math.cos(t * 3.2 + p.x) * .16 + .92; bas(c, spr["p" + p.tur], p.x - 16 * s, p.y - 16, 32 * s, 34); }
    raket(c);
    // toplar
    const ates = g.etki.ates > 0; if (!e.sakin) for (const b of g.top) if (b.tut === null) { b.iz = b.iz || []; b.iz.push([b.x, b.y]); if (b.iz.length > 9) b.iz.shift(); b.iz.forEach(([x, y], i) => { c.globalAlpha = i / 9 * (ates ? .6 : .22); c.fillStyle = ates ? (i % 2 ? "#ff7a1c" : "#ffd23c") : "#fff"; c.beginPath(); c.arc(x, y, R * (ates ? 1.25 : .9) * i / 9, 0, TAU); c.fill(); }); } c.globalAlpha = 1;
    for (const b of g.top) { c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.arc(b.x + 2, b.y + 4, R, 0, TAU); c.fill(); bas(c, spr.top, b.x - R, b.y - R); if (ates) { c.globalAlpha = .55; c.fillStyle = "#ff7a1c"; c.beginPath(); c.arc(b.x, b.y, R, 0, TAU); c.fill(); c.globalAlpha = 1; } }
    // süren güçler: üstte küçük pul + kalan süre halkası
    let i = 0; for (const k in g.etki) if (g.etki[k] > 0) { const x = 20 + i++ * 34; c.save(); c.translate(x, 21); c.scale(.76, .76); bas(c, spr["p" + k], -16, -16); c.restore(); c.strokeStyle = M.GUC[k].k ? "#ff5a6e" : "#ffe07a"; c.lineWidth = 2.6; c.beginPath(); c.arc(x, 21, 14.4, -Math.PI / 2, -Math.PI / 2 + TAU * g.etki[k] / M.GUC[k].s); c.stroke(); }
    if (g.kombo >= 6) { const k = 1 + Math.min(4, Math.floor(g.kombo / 6)); c.font = "700 19px 'Space Mono',monospace"; c.textAlign = "right"; c.lineWidth = 5; c.lineJoin = "round"; c.strokeStyle = "#0a0f26"; c.strokeText("x" + k, W - 10, 28); c.fillStyle = "#ffe07a"; c.fillText("x" + k, W - 10, 28); }
    if (!g.bitti && !g.gecis && g.top.length && g.top.every(b => b.tut === 0) && !(g.giris > .2)) { c.font = "700 14px 'Space Mono',monospace"; c.textAlign = "center"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "#0a0f26"; const y = "Dokun, topu fırlat"; c.strokeText(y, W / 2, 440); c.fillStyle = "#fff"; c.fillText(y, W / 2, 440); }
  }
  function vitrin(c, t) { ["fbfbfbfbfbf", "a2a2a$a2a2a", "cdcdcdcdcdc"].forEach((s, r) => [...s].forEach((k, i) => bas(c, spr[k], M.X0 + i * M.PX, 44 + r * M.PY))); }

  const patlaRenk = (k) => [...RENK[k], "#fff"];
  function olaylar(e) {
    if (!g) return; const l = g.olay; g.olay = [];
    for (const [o, x, y, a, b] of l) {
      if (o === "kir") { e.konfeti(x, y, a === "$" ? 16 : 8, patlaRenk(a), a === "$" ? 300 : 210); O.nota(420 + Math.min(18, g.kombo) * 38, .07, .05, "triangle"); O.hisir(2600, .05, .16); e.titre(1.5); }
      else if (o === "catlak") { e.konfeti(x, y, 3, patlaRenk(a), 130); O.hisir(1700, .05, .16); O.nota(230, .05, .04, "square"); }
      else if (o === "demir") O.nota(1500, .06, .025, "square");
      else if (o === "puan") { if (a >= 20) e.yaz("+" + a, x, y, 12 + Math.min(8, a / 25), b > 2 ? "#ffe07a" : "#fff", .6); }
      else if (o === "patla") { e.konfeti(x, y, 26, ["#ffd23c", "#ff7a1c", "#fff", "#e0263f"], 380); e.dalga(x, y, "#ffd23c"); e.titre(9); e.cosku = Math.min(1.2, e.cosku + .5); O.hisir(420, .3, .5); O.nota(70, .25, .12, "sawtooth"); }
      else if (o === "raket") { O.nota(210, .05, .06, "square"); } else if (o === "duvar") O.nota(300, .03, .025, "square"); else if (o === "firlat") O.nota(330, .1, .06, "triangle"); else if (o === "lazer") O.nota(1100, .06, .018, "sawtooth");
      else if (o === "kalkan") { e.dalga(x, y, "#6eaaff"); O.nota(500, .2, .07, "triangle"); }
      else if (o === "guc") { const G = M.GUC[x]; e.yaz(G.ad, g.r.x, RY - 26, 18, y ? "#ff8f9c" : "#ffe07a", 1.2); e.konfeti(g.r.x, RY, 14, [GR[x], "#fff"], 220); if (y) { O.nota(190, .25, .07, "sawtooth"); O.nota(130, .3, .07, "sawtooth", .1); } else { e.cosku = Math.min(1, e.cosku + .35); O.S.pul(); [523, 659, 784].forEach((f, i) => O.nota(f, .12, .05, "triangle", i * .06)); } }
      else if (o === "can") { e.titre(10); O.S.kaybet(); e.yaz(`${g.can} can kaldı`, W / 2, 400, 20, "#fff", 1.4); }
      else if (o === "temiz") { e.cosku = 1.4; e.parla = 1; for (let i = 0; i < 4; i++) e.konfeti(60 + i * 95, 230, 26, ["#ffe07a", "#fff", "#e0263f", "#3a8dff", "#2fb35a"], 420); O.S.kazan(); e.yaz("Bölüm temiz!", W / 2, 230, 34, "#ffe07a", 2); e.yaz(`+${tl(x)} bonus`, W / 2, 268, 20, "#fff", 2); const k = masa.kayit(), ilk = g.bolum < 20 ? g.bolum >= (k.bolum || 1) : !k.bitirdi, r = ilk ? ODUL_ILK(g.bolum) : ODUL_TEKRAR(g.bolum);
        if (masa.girisli()) { g.rulo = (g.rulo || 0) + r; e.yaz(`+${r} 🧻 rulo`, W / 2, 302, 20, "#7dffb5", 2); } masa.ara(g.bolum < 20 ? { bolum: g.bolum + 1 } : { bitirdi: 1 }, r); }
      else if (o === "bolum") bolumGir(e);
      else if (o === "bitti") { e.titre(14); O.S.kaybet(); masa.bitti(g.skor, { bolum: g.bolum }, `${g.bolum}. bölümde kaldın`); }
      else if (o === "kazandi") { e.cosku = 1.5; O.S.bj(); masa.bitti(g.skor, { bolum: 20 }, "20 bölümün hepsini bitirdin!"); }
    }
  }
  function bolumGir(e) { g.giris = 1.1; e.yaz(`Bölüm ${g.bolum}`, W / 2, 330, 32, "#ffe07a", 1.7); e.yaz(M.BOLUM[g.bolum - 1].ad, W / 2, 364, 17, "#fff", 1.7); }
  const acik = (k) => Math.max(1, Math.min(20, k.bolum || 1));
  const masa = window.MasaOyun.yap({
    id: "tugla", alan: "tugla", ad: "Fayans Kıran", W, H, enCok: 520, tablosuz: true, pedYazi: "Raketi buradan da kaydırabilirsin", ustler: [["skor", "Skor"], ["bolum", "Bölüm"], ["can", "Can"]],
    palet: () => PALET[Math.floor(((g?.bolum || 1) - 1) / 4)], canli: () => !!g && !g.bitti, ciz, olaylar,
    ust: (yaz) => { yaz("skor", tl(g?.skor || 0)); yaz("bolum", `${g?.bolum || acik(masa.kayit())}/20`); yaz("can", String(Math.max(0, g?.can ?? 3))); },
    guncelle(dt) { if (g.giris > 0) g.giris -= dt; if (tusSol || tusSag) g.r.hedef = Math.max(0, Math.min(W, g.r.hedef + (tusSag - tusSol) * 470 * dt)); M.guncelle(g, dt); },
    basla(x) { g = M.yeni(Math.max(1, Math.min(acik(masa.kayit()), +x || 1))); g.hizK = matchMedia("(hover: hover) and (pointer: fine)").matches ? 1.15 : 1; /* bilgisayarda top %15 hızlı (Gürkan) */ parmak = null; tusSol = tusSag = 0; bolumGir(masa.e); },
    vazgec() { g.bitti = 1; g.olay = [["bitti"]]; }, birak() { tusSol = tusSag = 0; parmak = null; },
    isaret(tur, x, y, ev) { // fare: raket imleci izler; parmak: kaydırdığın kadar gider, dokunup bırakmak topu fırlatır
      if (ev.pointerType === "mouse") { g.r.hedef = x; if (tur === "bas") M.birak(g); return; }
      if (tur === "bas") parmak = { id: ev.pointerId, x, h: g.r.hedef, yol: 0 }; else if (parmak?.id === ev.pointerId) { if (tur === "gez") { const w = g.r.w / 2; let h = parmak.h + (x - parmak.x) * 1.25; if (h < w || h > W - w) { h = Math.max(w, Math.min(W - w, h)); parmak.h = h; parmak.x = x; } parmak.yol = Math.max(parmak.yol, Math.abs(x - parmak.x)); g.r.hedef = h; } else { if (parmak.yol < 12) M.birak(g); parmak = null; } }
    },
    tus(k, a, tekrar) { if (k === "ArrowLeft" || k === "KeyA") { tusSol = a; return 1; } if (k === "ArrowRight" || k === "KeyD") { tusSag = a; return 1; } if (k === "Space" || k === "ArrowUp" || k === "KeyW") { if (a && !tekrar) M.birak(g); return 1; } },
    kapak(k, s) { const n = acik(k); return `${s ? "" : `<h3>Bölüm seç</h3>`}<div class="mo-pullar">${M.BOLUM.map((b, i) => `<button type="button" class="mo-pul" data-mo="basla" data-x="${i + 1}" style="--r:${PULR[Math.floor(i / 4)]}" aria-label="${i + 1}. bölüm" ${i < n ? "" : "disabled"}>${i + 1}</button>`).join("")}</div><button type="button" class="mo-b" data-mo="basla" data-x="${s && g ? g.bolum : n}">${s && g.bitti === 1 ? `${g.bolum}. bölümü tekrar oyna` : n > 1 ? `${n}. bölümü oyna` : "Oyna"}</button>`; },
    nasil: `<ul><li><b>Telefon:</b> parmağını kaydır, topu fırlatmak için dokun.</li><li><b>Bilgisayar:</b> fare ya da ← →. Fırlatmak için tıkla ya da boşluğa bas.</li><li>Raketin ucuna gelen top yana, ortasına gelen dik gider.</li><li>Top rakete değmeden art arda kırdıkça puan 5 katına kadar çıkar.</li><li>Elmas işaretli fayanslar 2 ya da 3 vuruş ister. Demirler kırılmaz, yanındaki bomba söker.</li><li>Açtığın her bölümden başlayabilirsin.</li><li>Bir bölümü ilk geçişinde ${ODUL_ILK(1)} ile ${ODUL_ILK(20)} arası <b>rulo</b> alırsın, bölüm ilerledikçe artar. Tekrar geçince küçük bir ödül var.</li><li>20 bölümü de bitirene epik <b>Fayans Ustası</b> rozeti.</li></ul>`,
    yanEk: `<div class="win-window p-3"><div class="font-bold text-sm mb-1">Düşen pullar</div><div class="mo-guc">${Object.keys(M.GUC).map(k => `<div><canvas width="60" height="60" data-guc="${k}" aria-hidden="true"></canvas><span${M.GUC[k].k ? ' style="color:#b00020"' : ""}>${M.GUC[k].ad}</span></div>`).join("")}</div><p style="margin-top:8px">Kırmızı kenarlı pullardan kaç.</p></div>`,
    kuruldu(root) { root.querySelectorAll("[data-guc]").forEach(k => { const x = k.getContext("2d"); x.scale(2, 2); x.translate(15, 14.5); pulCiz(x, k.dataset.guc, 13); }); }
  });
  window.Tugla = { ...masa.api, _t: { get g() { return g; }, M } };
})();
