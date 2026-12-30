// Paylaşım resimleri. "tablo": açık tablonun tamamı, 24 saat, gerçek renkler (1080x1920, hikâye/TikTok boyu; herkes alabilir).
// Haftalık kart: açık tablodaki son 7 günün özeti (1080x1350). Üç tasarım: ekran, fis, afis.
// Kartta NOT YAZMAZ ve başkasının adı geçmez, sadece kişinin kendi sayıları. Kapsüldeki #kartBtn açar.
(() => {
  "use strict";
  const EN = 1080, BOY = 1350, HAFTA = 604800000;
  const TASARIM = [["tablo", "Bütün tablo"], ["ekran", "Ekran"], ["fis", "Fiş"], ["afis", "Afiş"]];
  const M = "'Space Mono', monospace", V = "'VT323', monospace";
  let api = null, w = null, tur = "tablo";
  const p2 = (n) => String(n).padStart(2, "0");
  const gunKay = (k) => ((+k.slice(0, 2) * 60 + +k.slice(3)) - 300 + 1440) % 1440; // gün 05:00'te başlar: 02:10 "en geç" sayılır, "en erken" değil

  function ozet() {
    const uid = api.user?.uid, sinir = Date.now() - HAFTA, veri = api.ortam().veri, acik = Tablolar.herkese;
    const son = Object.entries(veri).filter(([, e]) => acik || (e.createdAt || 0) >= sinir);
    const benim = son.filter(([, e]) => e.ownerUid === uid).map(([k]) => k).sort((a, b) => gunKay(a) - gunKay(b));
    const say = {}; son.forEach(([, e]) => { if (e.ownerUid) say[e.ownerUid] = (say[e.ownerUid] || 0) + 1; });
    const saat = {}; benim.forEach(k => { const h = k.slice(0, 2); saat[h] = (saat[h] || 0) + 1; });
    const enCok = Object.entries(saat).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
    const g = (t) => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
    const bas = acik ? Date.now() - ((Date.now() + 270000000) % HAFTA) : sinir;
    return { butun: Object.entries(veri), ad: window.Denetim ? Denetim.kucuk(api.profile?.name, api.profile) : api.profile?.name || "", uid, tablo: Tablolar.adi(Tablolar.aktif), n: benim.length, benim: new Set(benim), hepsi: son, erken: benim[0], gec: benim.at(-1), saat: enCok ? `${enCok}:00` : "-",
      sira: 1 + Object.values(say).filter(x => x > benim.length).length, kisi: Object.keys(say).length, renk: veri[benim[0]]?.color || "#00f0ff", aralik: `${g(bas)} - ${g(Date.now())}` };
  }

  // ---------- Çizim yardımcıları ----------
  function yaz(c, t, x, y, font, renk, hiza = "left", enCok = 0) {
    c.font = font; c.fillStyle = renk; c.textAlign = hiza; c.textBaseline = "alphabetic";
    if (enCok) { let b = parseFloat(font.match(/(\d+)px/)[1]); while (c.measureText(t).width > enCok && b > 20) { b -= 2; c.font = font.replace(/\d+px/, b + "px"); } }
    c.fillText(t, x, y);
  }
  function kutular(c, o, x, y, a, bosluk, bos, diger, benim) { // 48 sütun x 30 satır = 1440 dakika
    const dolu = new Map(o.hepsi.map(([k, e]) => [k, e]));
    for (let m = 0; m < 1440; m++) {
      const k = `${p2(Math.floor(m / 60))}:${p2(m % 60)}`; c.fillStyle = o.benim.has(k) ? benim : dolu.has(k) ? diger : bos;
      c.fillRect(x + (m % 48) * (a + bosluk), y + Math.floor(m / 48) * (a + bosluk), a, a);
    }
  }
  function avatar(c, o, x, y, px) { c.imageSmoothingEnabled = false; api.avatarCiz(c, api.avatarOf(o.uid), x, y, px, false); c.imageSmoothingEnabled = true; }
  const luma = (h) => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return v[0] * .299 + v[1] * .587 + v[2] * .114; };

  // 1) Ekran: sitenin tüplü TV'si, kutular ışıldar
  function ekran(c, o) {
    let g = c.createLinearGradient(0, 0, 0, BOY); g.addColorStop(0, "#3b3f47"); g.addColorStop(.5, "#23262c"); g.addColorStop(1, "#121418"); c.fillStyle = g; c.fillRect(0, 0, EN, BOY);
    c.save(); c.beginPath(); c.moveTo(70, 70); c.quadraticCurveTo(540, 44, 1010, 70); c.quadraticCurveTo(1040, 590, 1010, 1110); c.quadraticCurveTo(540, 1138, 70, 1110); c.quadraticCurveTo(40, 590, 70, 70); c.closePath();
    c.fillStyle = "#05070f"; c.fill(); c.lineWidth = 16; c.strokeStyle = "#0a0b0e"; c.stroke(); c.clip();
    g = c.createRadialGradient(540, 420, 60, 540, 560, 760); g.addColorStop(0, "#15254a"); g.addColorStop(1, "#04050b"); c.fillStyle = g; c.fillRect(0, 0, EN, 1200);
    yaz(c, o.tablo, 120, 150, `400 64px ${V}`, "#7fe9f5", "left", 840); yaz(c, o.aralik, 120, 196, `400 40px ${V}`, "#9fb3d8");
    c.shadowColor = o.renk; c.shadowBlur = 40; yaz(c, String(o.n), 116, 440, `700 210px 'DSEG7', ${M}`, luma(o.renk) < 70 ? "#ffffff" : o.renk); c.shadowBlur = 0;
    yaz(c, "dakika kaptım", 120, 526, `700 52px ${M}`, "#ffffff"); yaz(c, "bu hafta", 120, 580, `400 40px ${M}`, "#9fb3d8");
    avatar(c, o, 680, 170, 8);
    const s = [["En erken", o.erken], ["En geç", o.gec], ["En yoğun saat", o.saat]];
    s.forEach(([a, b], i) => { const x = 120 + i * 270; yaz(c, a, x, 716, `400 40px ${V}`, "#9fb3d8"); yaz(c, b, x, 776, `700 56px ${M}`, "#ffffff"); });
    c.shadowColor = o.renk; c.shadowBlur = 0; kutular(c, o, 120, 810, 8, 9.6, "#152038", "#3a4d78", luma(o.renk) < 70 ? "#ffffff" : o.renk);
    c.globalAlpha = .13; c.fillStyle = "#000"; for (let y = 40; y < 1140; y += 6) c.fillRect(0, y, EN, 3); c.globalAlpha = 1;
    g = c.createLinearGradient(0, 40, 520, 700); g.addColorStop(0, "rgba(255,255,255,.13)"); g.addColorStop(.42, "rgba(255,255,255,.02)"); g.addColorStop(.43, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, EN, 1200); c.restore();
    yaz(c, o.ad, 80, 1230, `700 50px ${M}`, "#ffffff", "left", 560); yaz(c, siraYaz(o), 80, 1288, `400 36px ${M}`, "#c3c9d6", "left", 560);
    yaz(c, "pisspost.com", 1000, 1262, `400 62px ${V}`, "#aaff00", "right");
  }
  const siraYaz = (o) => o.kisi > 1 ? `${o.kisi} kişi arasında ${o.sira}.` : "Tabloda tek başıma";

  // 2) Fiş: tuvalet kâğıdına basılmış market fişi
  function fis(c, o) {
    c.fillStyle = "#e2542f"; c.fillRect(0, 0, EN, BOY); c.fillStyle = "#cf4522"; for (let y = 0; y < BOY; y += 60) for (let x = (y / 60 % 2) * 60; x < EN; x += 120) c.fillRect(x, y, 60, 60);
    const X = 170, E = 740; c.fillStyle = "rgba(60,10,0,.35)"; c.fillRect(X + 18, 130, E, 1130);
    // rulo
    let g = c.createLinearGradient(0, 40, 0, 200); g.addColorStop(0, "#cfcac0"); g.addColorStop(.35, "#ffffff"); g.addColorStop(1, "#b9b2a4"); c.fillStyle = g; c.beginPath(); c.roundRect(X - 34, 44, E + 68, 150, 75); c.fill();
    c.fillStyle = "#b08a5e"; c.beginPath(); c.ellipse(X - 6, 119, 22, 44, 0, 0, 7); c.fill(); c.fillStyle = "#5b4128"; c.beginPath(); c.ellipse(X - 6, 119, 13, 30, 0, 0, 7); c.fill();
    // kâğıt
    c.fillStyle = "#fbf8f1"; c.beginPath(); c.moveTo(X, 130); c.lineTo(X + E, 130); c.lineTo(X + E, 1240); for (let i = 0; i <= 37; i++) c.lineTo(X + E - i * 20, i % 2 ? 1262 : 1240); c.lineTo(X, 1240); c.closePath(); c.fill();
    g = c.createLinearGradient(0, 150, 0, 230); g.addColorStop(0, "rgba(90,70,40,.35)"); g.addColorStop(1, "rgba(90,70,40,0)"); c.fillStyle = g; c.fillRect(X, 150, E, 80);
    const L = X + 56, R = X + E - 56, O = X + E / 2, k = "#23201a", cizgi = (y) => { c.setLineDash([12, 10]); c.strokeStyle = k; c.lineWidth = 3; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke(); c.setLineDash([]); };
    yaz(c, "PISS POST", O, 292, `700 68px ${M}`, k, "center"); yaz(c, o.tablo, O, 342, `400 34px ${M}`, k, "center", E - 120); yaz(c, o.aralik, O, 388, `400 30px ${M}`, "#5c564a", "center"); cizgi(420);
    yaz(c, o.ad, L, 478, `700 40px ${M}`, k, "left", E - 120);
    const sat = [["En erken", o.erken], ["En geç", o.gec], ["En yoğun saat", o.saat], ["Sıralama", o.kisi > 1 ? `${o.sira} / ${o.kisi}` : "1"]];
    sat.forEach(([a, b], i) => { yaz(c, a, L, 546 + i * 56, `400 36px ${M}`, k); yaz(c, b, R, 546 + i * 56, `700 36px ${M}`, k, "right"); });
    cizgi(750); yaz(c, "TOPLAM", L, 850, `700 48px ${M}`, k); yaz(c, String(o.n), R, 868, `700 120px ${M}`, k, "right"); yaz(c, "dakika bu hafta", L, 896, `400 32px ${M}`, "#5c564a"); cizgi(926);
    // barkod: 24 saat, çubuk boyu değil kalınlığı o saatteki kutu
    const saat = Array(24).fill(0); o.benim.forEach(m => saat[+m.slice(0, 2)]++); const en = Math.max(1, ...saat); let x = L; const birim = (R - L) / 24;
    saat.forEach(s => { c.fillStyle = k; const e = s ? 6 + (birim - 10) * s / en : 3; c.fillRect(x, 960, e, 150); x += birim; });
    yaz(c, "00", L, 1146, `400 26px ${M}`, "#5c564a"); yaz(c, "12", O, 1146, `400 26px ${M}`, "#5c564a", "center"); yaz(c, "23", R, 1146, `400 26px ${M}`, "#5c564a", "right");
    yaz(c, "pisspost.com", O, 1206, `700 38px ${M}`, k, "center");
  }

  // 3) Afiş: tek renk zemin, dev sayı, kenarda avatar
  function afis(c, o) {
    const z = /^#[0-9a-f]{6}$/i.test(o.renk) ? o.renk : "#aaff00", koyu = luma(z) > 120 ? "#0b0b0b" : "#ffffff", ters = koyu === "#ffffff" ? "#0b0b0b" : "#ffffff";
    c.fillStyle = z; c.fillRect(0, 0, EN, BOY);
    kutular(c, o, 0, 0, 22.5, 0, "rgba(0,0,0,0)", koyu === "#ffffff" ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.08)", koyu === "#ffffff" ? "rgba(255,255,255,.32)" : "rgba(0,0,0,.2)");
    yaz(c, "Bu hafta", 70, 170, `700 92px ${M}`, koyu);
    const t = String(o.n); let b = 760; c.font = `700 ${b}px ${M}`; while (c.measureText(t).width > 720) { b -= 10; c.font = `700 ${b}px ${M}`; }
    c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = koyu; c.fillText(t, 50, 230 + b * .72);
    yaz(c, "dakika", 70, 890, `700 92px ${M}`, koyu); avatar(c, o, 700, 330, 10);
    c.fillStyle = koyu; c.fillRect(0, 960, EN, 390);
    [["En erken", o.erken], ["En geç", o.gec], ["En yoğun saat", o.saat]].forEach(([a, d], i) => { const x = 70 + i * 320; yaz(c, a, x, 1040, `400 32px ${M}`, ters); yaz(c, d, x, 1106, `700 64px ${M}`, ters); });
    yaz(c, o.ad, 70, 1230, `700 46px ${M}`, ters, "left", 520); yaz(c, o.tablo, 70, 1284, `400 34px ${M}`, ters, "left", 520); yaz(c, "pisspost.com", 1010, 1284, `700 44px ${M}`, ters, "right");
  }

  // 0) Tablo: bütün gün tek resimde. 48 satır x 30 sütun, her satır yarım saat; soldaki sayılar saat.
  const HIKAYE = 1920;
  function tablo(c, o) {
    const veri = new Map(o.butun), A = 27, X = 150, Y = 440, W = 30 * A, H = 48 * A, R = "#aaff00", dolu = o.butun.length;
    let g = c.createLinearGradient(0, 0, 0, HIKAYE); g.addColorStop(0, "#23305e"); g.addColorStop(.45, "#0f1530"); g.addColorStop(1, "#070914"); c.fillStyle = g; c.fillRect(0, 0, EN, HIKAYE);
    c.globalAlpha = .05; c.fillStyle = "#fff"; for (let y = 0; y < HIKAYE; y += 6) c.fillRect(0, y, EN, 2); c.globalAlpha = 1;
    // kasa ve cam
    c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 50; c.shadowOffsetY = 18; g = c.createLinearGradient(0, Y - 40, 0, Y + H + 40); g.addColorStop(0, "#5b616d"); g.addColorStop(.5, "#2d3139"); g.addColorStop(1, "#181b20"); c.fillStyle = g; c.beginPath(); c.roundRect(X - 88, Y - 36, W + 124, H + 72, 40); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(X - 68, Y - 16, W + 84, H + 32, 24); c.fillStyle = "#04060d"; c.fill(); c.clip();
    const renk = (m) => { const e = veri.get(`${p2(Math.floor(m / 60))}:${p2(m % 60)}`); return e && (/^#[0-9a-f]{6}$/i.test(e.color || "") ? e.color : "#8fa3c8"); };
    // ışıma: kutular küçük tuvale çizilip büyütülür
    const k = document.createElement("canvas"); k.width = 32; k.height = 50; const kc = k.getContext("2d");
    for (let m = 0; m < 1440; m++) { const z = renk(m); if (z) { kc.fillStyle = z; kc.fillRect(1 + m % 30, 1 + Math.floor(m / 30), 1, 1); } }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.globalAlpha = .5; c.drawImage(k, X - A, Y - A, W + 2 * A, H + 2 * A); c.globalAlpha = 1;
    for (let m = 0; m < 1440; m++) { const x = X + (m % 30) * A, y = Y + Math.floor(m / 30) * A, z = renk(m); c.fillStyle = z || "#131b33"; c.fillRect(x + 1.5, y + 1.5, A - 3, A - 3); if (z) { c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(x + 1.5, y + 1.5, A - 3, 4); } }
    for (let h = 0; h < 24; h += 2) yaz(c, p2(h), X - 14, Y + h * 2 * A + 26, `400 36px ${V}`, "#9fb3d8", "right");
    g = c.createLinearGradient(X, Y, X + W * .7, Y + H * .6); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(.4, "rgba(255,255,255,.02)"); g.addColorStop(.41, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(X - 68, Y - 16, W + 84, H + 32); c.restore();
    // üst: ad ve sayı; avatar kasanın üstünde durur
    const kisi = !!(o.uid && o.ad), en = kisi ? 640 : 860;
    yaz(c, o.tablo, 82, 190, `700 58px ${M}`, "#ffffff", "left", en);
    yaz(c, dolu.toLocaleString("tr-TR"), 82, 318, `700 116px ${M}`, R); const gn = c.measureText(dolu.toLocaleString("tr-TR")).width;
    yaz(c, "/ 1440", 82 + gn + 22, 318, `400 60px ${V}`, "#9fb3d8"); yaz(c, "dakika doldu", 82, 372, `700 36px ${M}`, "#ffffff", "left", en);
    if (kisi) avatar(c, o, 806, 158, 4);
    // alt
    const n = o.butun.filter(([, e]) => o.uid && e.ownerUid === o.uid).length;
    yaz(c, "pisspost.com", 540, 1880, `700 64px ${M}`, R, "center"); if (n) yaz(c, `${n} dakikası benim`, 540, 1814, `400 34px ${M}`, "#ffffff", "center");
  }

  // ---------- Pencere ----------
  const kapat = () => { w?.remove(); w = null; };
  function ciz() { const c = w.querySelector("canvas"), x = c.getContext("2d"), boy = tur === "tablo" ? HIKAYE : BOY; if (c.height !== boy) c.height = boy; x.clearRect(0, 0, EN, boy); x.save(); ({ tablo, ekran, fis, afis })[tur](x, w.ozet); x.restore(); w.querySelectorAll("[data-kart]").forEach(b => b.setAttribute("aria-pressed", b.dataset.kart === tur)); }
  async function ac() {
    const o = ozet(), kart = !!api.user && !!api.profile && !Tablolar.vitrin && o.n > 0; // haftalık kart sadece kendi kutusu olana
    if (!o.butun.length) return api.dialog({ title: "TABLO BOŞ", message: "Bu tabloda henüz dolu dakika yok. İlkini sen kap, sonra resmini paylaş." });
    if (!kart) tur = "tablo";
    kapat(); w = document.createElement("div"); w.ozet = o; w.className = "so-pencere"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Resmini paylaş");
    w.innerHTML = `<div class="win-window text-black so-kutu"><div class="win-titlebar px-3 py-1.5 flex items-center justify-between"><span class="font-pixel text-[10px]">RESMİNİ PAYLAŞ</span><button type="button" data-kapat aria-label="Kapat" class="win-btn w-8 h-8 text-sm font-bold">×</button></div>
      <div class="sn sn-panel p-3"><canvas width="${EN}" height="${HIKAYE}" class="kart-tuval" role="img" aria-label="Paylaşım resmi"></canvas>
      ${kart ? `<div class="sn-sure kart-sec">${TASARIM.map(([k, y]) => `<button type="button" data-kart="${k}">${y}</button>`).join("")}</div>` : ""}
      <button type="button" data-paylas class="sn-ana" style="width:100%;margin-top:12px">${mobil() ? "Paylaş" : "Resmi indir"}</button><p class="sn-alt" style="margin:8px 0 0">Resimde notlar ve başkalarının adı yazmaz.</p></div></div>`;
    document.body.append(w); const ben = w;
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") kapat(); });
    w.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (e.target === w || (b && "kapat" in b.dataset)) return kapat(); if (!b) return; api.playSfx("click");
      if (b.dataset.kart) { tur = b.dataset.kart; ciz(); } else if ("paylas" in b.dataset) paylas();
    });
    ciz(); w.querySelector("[data-paylas]").focus({ preventScroll: true });
    try { await Promise.all([`700 50px ${M}`, `400 50px ${M}`, `400 50px ${V}`, "700 50px 'DSEG7'"].map(f => document.fonts.load(f, "0123 aşğ"))); } catch (e) {}
    if (w === ben) ciz();
  }
  const mobil = () => !!navigator.canShare && matchMedia("(pointer: coarse)").matches;
  async function paylas() {
    const blob = await new Promise(r => w.querySelector("canvas").toBlob(r, "image/png")), dosya = new File([blob], tur === "tablo" ? "pisspost-tablo.png" : "pisspost-hafta.png", { type: "image/png" });
    if (mobil() && navigator.canShare({ files: [dosya] })) { try { await navigator.share({ files: [dosya] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = dosya.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  window.Kart = { init(a) { api = a; document.getElementById("kartBtn")?.addEventListener("click", () => { api.playSfx("click"); ac(); }); }, ac };
})();
