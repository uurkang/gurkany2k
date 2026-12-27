// KÂĞIT YILAN — açılan bir tuvalet kâğıdı şeridi. Kurallar yilan-motor.js'te, masa masa-oyun.js'te. window.Yilan. Kayıt: users.yilan {best, boy, oyun}. Yenen her şey 5 rulo (Gürkan, 28 Aralık 2026), oyun bitince toplu yazılır.
(function () {
  "use strict";
  const M = window.YilanMotor, O = window.OyunOrtak, B = 28, W = M.EN * B, H = M.BOY * B, RULO = 5, TAU = Math.PI * 2, tl = window.MasaOyun.tl;
  const PALET = [[.05, .26, .24], [.42, .08, .2], [.09, .42, .36], [.86, .35, .12], [.04, .12, .17]];
  const KAKA = ["....kk.....", "...kbbk....", "...kbbbk...", "..kbbabbk..", "..kbbbbbk..", ".kbbbbbbbk.", ".kbwkbwkbk.", "kbbkkbkkbbk", "kbbbbbbbbbk", "kbbbkkkbbbk", ".kkkkkkkkk."];
  const SAB = ["......oo...", ".....oo.o..", "...........", ".kkkkkkkkk.", "kppppppppqk", "kpwwppppqqk", "kppppppppqk", "kpppppppqqk", "kqqqqqqqqqk", ".kkkkkkkkk.", "..........."], MAK = ["s.........s", "ss.......ss", ".ss.....ss.", "..ss...ss..", "...ss.ss...", "....sks....", "...rr.rr...", ".rrr...rrr.", "r..r...r..r", "r..r...r..r", ".rr.....rr."];
  const PAL = { k: "#2a1206", b: "#9a5a2c", a: "#d59a60", w: "#fff", p: "#ff9ad0", q: "#d95fa6", o: "#d8f6ff", s: "#e8ecf6", r: "#ff3b5c" }, ALTIN = { ...PAL, k: "#5e3a00", b: "#ffc31f", a: "#fff3b0" };
  let g = null, zem = null, zO = 0, res = {}, parmak = null, olum = 0, dil = 0;

  function tuval(w, h, o, f) { const k = document.createElement("canvas"); k.width = Math.ceil(w * o); k.height = Math.ceil(h * o); const x = k.getContext("2d"); x.scale(o, o); f(x); return k; }
  const piksel = (o, s, pal) => tuval(22, 22, o, x => s.forEach((l, j) => [...l].forEach((k, i) => { if (pal[k]) { x.fillStyle = pal[k]; x.fillRect(i * 2, j * 2, 2.05, 2.05); } })));
  function hazirla(o) {
    zO = o; res = { yem: piksel(o, KAKA, PAL), altin: piksel(o, KAKA, ALTIN), sabun: piksel(o, SAB, PAL), makas: piksel(o, MAK, PAL) };
    zem = tuval(W, H, o, x => { // çuha yeşili banyo fayansı
      for (let j = 0; j < M.BOY; j++) for (let i = 0; i < M.EN; i++) { x.fillStyle = (i + j) % 2 ? "rgba(13,92,67,.93)" : "rgba(10,76,56,.93)"; x.fillRect(i * B, j * B, B, B); x.fillStyle = "rgba(255,255,255,.07)"; x.fillRect(i * B + 1, j * B + 1, B - 2, 1.4); x.fillRect(i * B + 1, j * B + 1, 1.4, B - 2); }
      const q = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .72); q.addColorStop(0, "rgba(255,240,180,.1)"); q.addColorStop(1, "rgba(0,0,0,.42)"); x.fillStyle = q; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(232,194,90,.6)"; x.lineWidth = 1.5; x.strokeRect(5, 5, W - 10, H - 10); });
  }
  const orta = (p) => [(p[0] + .5) * B, (p[1] + .5) * B], ara = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

  function esya(c, k, p, t, e, sure) { if (!p) return; const [x, y] = orta([p.x, p.y]), z = e.sakin ? 1 : 1 + Math.sin(t * 5 + p.x) * .06, b = 24 * z; if (sure && p.t < 2.2 && Math.sin(t * 18) > .3) return; c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x, y + 10, 9, 3.4, 0, 0, TAU); c.fill(); c.imageSmoothingEnabled = false; c.drawImage(res[k], x - b / 2, y - b / 2 - 1, b, b); c.imageSmoothingEnabled = true; if (sure) { c.strokeStyle = k === "altin" ? "#ffe07a" : "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 14.5, -Math.PI / 2, -Math.PI / 2 + TAU * p.t / p.T); c.stroke(); } }
  function serit(c, y, dx, dy) { c.beginPath(); y.forEach(([a, b], i) => i ? c.lineTo(a + dx, b + dy) : c.moveTo(a + dx, b + dy)); c.stroke(); }
  function yilanCiz(c, h, son, f, yon, t, e, olu) {
    // yol: başın ara konumu → gövde → kuyruğun ara konumu
    const n = h.length, y = [olu ? orta(h[0]) : ara(orta(h[0]), orta([h[0][0] + M.YON[yon][0], h[0][1] + M.YON[yon][1]]), 0)]; if (!olu) y[0] = ara(orta(h[1]), orta(h[0]), f); for (let i = 1; i < n - 1; i++) y.push(orta(h[i])); y.push(olu ? orta(h[n - 1]) : ara(orta(son), orta(h[n - 1]), f));
    c.lineJoin = "round"; c.lineCap = "butt"; c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 21; serit(c, y, 2, 4); c.strokeStyle = "#b9c2d6"; c.lineWidth = 21; serit(c, y, 0, 0); c.strokeStyle = "#ffffff"; c.lineWidth = 17.5; serit(c, y, 0, 0); c.strokeStyle = "#eef2fa"; c.lineWidth = 7; serit(c, y, 0, 0);
    // yaprak delikleri: her hücre sınırında kesik çizgi
    c.lineWidth = 1.6; c.strokeStyle = "#a4aec6"; c.setLineDash([2.6, 2.4]); for (let i = 1; i < n - 1; i++) { const a = orta(h[i]), b = orta(h[i + 1]), m = ara(a, b, .5), d = [b[0] - a[0], b[1] - a[1]], u = Math.abs(d[0]) > Math.abs(d[1]); if (i === n - 2 && f > .5) continue; c.beginPath(); c.moveTo(m[0] - (u ? 0 : 9), m[1] - (u ? 9 : 0)); c.lineTo(m[0] + (u ? 0 : 9), m[1] + (u ? 9 : 0)); c.stroke(); } c.setLineDash([]);
    // baş: rulonun kendisi
    const [bx, by] = y[0], [dx, dy] = M.YON[yon]; c.save(); c.translate(bx, by); c.rotate(Math.atan2(dy, dx));
    if (dil > 0 && !olu) { c.strokeStyle = "#ff3b5c"; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(21, 0); c.lineTo(25, -4); c.moveTo(21, 0); c.lineTo(25, 4); c.stroke(); }
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.arc(1.5, 3, 15, 0, TAU); c.fill(); c.fillStyle = "#b9c2d6"; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 13.4, 0, TAU); c.fill(); c.strokeStyle = "#cfd6e6"; c.lineWidth = 1.2; for (const r of [10.6, 7.8]) { c.beginPath(); c.arc(-2, 0, r, 0, TAU); c.stroke(); } c.fillStyle = "#b07a45"; c.beginPath(); c.arc(-3, 0, 4.6, 0, TAU); c.fill(); c.fillStyle = "#5e3716"; c.beginPath(); c.arc(-3, 0, 3, 0, TAU); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = "#14172a"; if (olu) { c.strokeStyle = "#14172a"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(4, s * 7 - 3); c.lineTo(10, s * 7 + 3); c.moveTo(10, s * 7 - 3); c.lineTo(4, s * 7 + 3); c.stroke(); } else { c.beginPath(); c.ellipse(7, s * 6.6, 3.6, 3.2, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(8, s * 6.6 - 1.6, 1.8, 1.8); } } c.restore();
  }
  function ciz(c, dt, t, e, o) {
    if (zO !== o) hazirla(o); c.drawImage(zem, 0, 0, W, H); dil = Math.sin(t * 2.3) > .82 ? 1 : 0;
    if (!g) { const h = [[9, 5], [8, 5], [7, 5], [6, 5], [5, 5], [5, 4], [5, 3], [6, 3], [7, 3], [8, 3]]; yilanCiz(c, h, [9, 3], 1, "sag", t, e); esya(c, "yem", { x: 11, y: 5 }, t, e); return; }
    esya(c, "yem", g.yem, t, e); esya(c, "altin", g.altin, t, e, 1); if (g.ek) esya(c, g.ek.tur, g.ek, t, e, 1);
    yilanCiz(c, g.h, g.son, g.f, g.yon, t, e, g.bitti === 1);
    if (g.sabun > 0) { c.fillStyle = "rgba(216,246,255,.85)"; for (let i = 0; i < 7; i++) { const p = orta(g.h[Math.min(g.h.length - 1, i)]); c.beginPath(); c.arc(p[0] + Math.sin(t * 3 + i * 2) * 12, p[1] - (t * 24 + i * 9) % 22, 1.6 + i % 3, 0, TAU); c.fill(); } }
  }
  function olaylar(e) {
    if (!g) return; const l = g.olay; g.olay = [];
    for (const [o, x, y, p, k] of l) { const a = [(x + .5) * B, (y + .5) * B];
      if (o === "yem") { e.konfeti(...a, 9, ["#9a5a2c", "#d59a60", "#fff"], 190); e.yaz("+" + p, a[0], a[1] - 12, 16, "#fff"); O.nota(330 + g.yenen % 6 * 45, .09, .07, "square"); O.nota(520 + g.yenen % 6 * 60, .1, .06, "square", .06); }
      else if (o === "altin") { e.konfeti(...a, 34, ["#ffe07a", "#fff", "#ffc31f"], 340); e.yaz("+" + tl(p), a[0], a[1] - 12, 24, "#ffe07a", 1.1); e.cosku = 1; e.dalga(...a, "#ffe07a"); O.S.kazan(); }
      else if (o === "makas") { k.forEach(q => e.konfeti(...orta(q), 7, ["#fff", "#d6dcea"], 170)); e.yaz("Kısaldın!", a[0], a[1] - 12, 18, "#fff", 1); O.hisir(3600, .08, .4); O.nota(1200, .08, .05, "square"); }
      else if (o === "sabun") { e.konfeti(...a, 14, ["#ff9ad0", "#d8f6ff", "#fff"], 180); e.yaz("Yavaşladın", a[0], a[1] - 12, 18, "#d8f6ff", 1); O.nota(700, .25, .05); O.nota(500, .3, .05, "sine", .1); }
      else if (o === "seviye") { e.yaz(`Seviye ${x}`, W / 2, H / 2 - 40, 28, "#ffe07a", 1.2); e.cosku = Math.min(1, e.cosku + .5); [523, 659, 784].forEach((f, i) => O.nota(f, .12, .05, "triangle", i * .07)); }
      else if (o === "bitti") { e.titre(13); g.h.forEach((q, i) => i % 2 || e.konfeti(...orta(q), 4, ["#fff", "#d6dcea", "#ffe07a"], 230)); O.S.kaybet(); masa.bitti(g.skor, { boy: g.h.length }, "Şerit koptu", g.yedi * RULO); }
      else if (o === "kazandi") { e.cosku = 1.5; O.S.bj(); masa.bitti(g.skor, { boy: g.h.length }, "Bütün banyoyu kapladın!", g.yedi * RULO); }
    }
  }
  const TUS = { ArrowLeft: "sol", KeyA: "sol", ArrowRight: "sag", KeyD: "sag", ArrowUp: "yukari", KeyW: "yukari", ArrowDown: "asagi", KeyS: "asagi" };
  const masa = window.MasaOyun.yap({
    id: "yilan", alan: "yilan", ad: "Kâğıt Yılan", W, H, enCok: 560, duyur: 500, duyuru: (s) => `Kâğıt Yılan'da yeni rekor kırdı: ${s} puan!`, pedYazi: "Buradan da kaydırabilirsin", ustler: [["skor", "Skor"], ["boy", "Boy"], ["rulo", "Rulo"]],
    palet: () => PALET, canli: () => !!g && !g.bitti, ciz, olaylar, guncelle: (dt) => { if (g.hazir > 0) g.hazir -= dt; else M.guncelle(g, dt); },
    ust: (yaz) => { yaz("skor", tl(g?.skor || 0)); yaz("boy", String(g?.h.length || 4)); yaz("rulo", "+" + tl((g?.yedi || 0) * RULO)); },
    basla() { g = M.yeni(); g.hazir = .7; parmak = null; masa.e.yaz("Hazır ol", W / 2, H / 2 - 40, 28, "#ffe07a", .9); }, vazgec() { g.bitti = 1; g.olay = [["bitti"]]; }, birak() { parmak = null; },
    isaret(tur, x, y, ev) { // parmağı kaldırmadan arka arkaya dönülebilir
      if (tur === "bas") parmak = { id: ev.pointerId, x, y }; else if (tur === "birak") parmak = null; else if (parmak?.id === ev.pointerId) { const a = x - parmak.x, b = y - parmak.y; if (Math.max(Math.abs(a), Math.abs(b)) < 24) return; M.don(g, Math.abs(a) > Math.abs(b) ? a < 0 ? "sol" : "sag" : b < 0 ? "yukari" : "asagi"); parmak.x = x; parmak.y = y; }
    },
    tus(k, a) { if (!TUS[k]) return; if (a) M.don(g, TUS[k]); return 1; },
    kapak: (k, s) => `${s ? "" : `<h3>Kâğıt Yılan</h3><p>Ye, uza, duvara ve kendine çarpma. Yediğin her şey ${RULO} rulo.</p>`}<button type="button" class="mo-b" data-mo="basla">${s ? "Tekrar oyna" : "Oyna"}</button>`,
    satirEk: (k) => k.boy ? `<span>boy ${k.boy}</span>` : "",
    nasil: `<ul><li>Yediğin her şey <b>${RULO} rulo</b> kazandırır, oyun bitince hesabına geçer.</li><li><b>Telefon:</b> gitmek istediğin yöne kaydır, parmağını kaldırmadan da dönebilirsin.</li><li><b>Bilgisayar:</b> ok tuşları ya da W A S D. P duraklatır.</li><li>Her 6 kakada seviye ve yem başına puan artar, hız yükselir.</li><li><b>Altın kaka</b> birkaç saniye durur. Ne kadar çabuk yersen o kadar çok puan.</li><li><b>Sabun</b> seni 8 saniye yavaşlatır, <b>makas</b> şeridini kısaltır.</li></ul>`
  });
  window.Yilan = { ...masa.api, _t: { get g() { return g; }, M } };
})();
