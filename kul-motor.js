// KÜL KRALLIĞI — kurallar: karakter hesabı, eşya üretimi, sıra tabanlı savaş, ganimet, ilerleme. DOM'suz (node'da require edilir; değişince araclar/kul/dene.js ile dengeyi ölç). window.KulMotor
// Güç eğrisi: seviye başına ×1.06 (KAT). Kayıt S düz JSON'dur (users.kul.s metni olarak saklanır).
(function (kok) {
  "use strict";
  const V = typeof module !== "undefined" ? require("./kul-veri.js") : kok.KulVeri, { max, min, floor, ceil, round, random: _r } = Math;
  let r = _r; const KAT = (l) => Math.pow(1.06, l), sec = (l) => l[floor(r() * l.length)], sans = (p) => r() < p;
  const YUVALAR = ["silah", "silah2", "zirh", "baslik", "pant", "bot", "yuzuk", "kolye"], DURAK = ["savas", "savas", "sandik", "savas", "olay", "savas", "elit", "kamp", "savas", "savas", "sandik", "savas", "elit", "olay", "savas", "kamp", "savas", "sandik", "elit", "patron"], SON = DURAK.length - 1, CANTA = 150, IKSIR = 2;
  const YETENEK = { kuvvet: { guc: 1.5 }, dayanik: { can: 2, zirh: 1 }, ceviklik: { krit: .35, krith: 1 }, irade: { etki: .5, surekli: 2.5 }, onder: { yoldas: 2.5, kalkan: 1 }, talih: { sans: 1, altin: 2, xp: .5 } };

  // ------------------------------------------------------------ eşya
  let sayac = 0; const kimlik = () => (Date.now() % 1e9).toString(36) + (sayac++ % 1296).toString(36);
  const ozDeger = (k, n) => { const o = V.OZ[k], t = min(1, .12 * n + r() * .55); return max(1, round(o.alt + (o.ust - o.alt) * t)); };
  function ozSec(yuva, var_) { const l = Object.keys(V.OZ).filter(k => !var_.includes(k) && (!V.OZ[k].y || V.OZ[k].y.includes(yuva))); return sec(l); }
  function esyaYap(id, s, n) { const t = V.ESYA[id], e = { u: kimlik(), id, s: max(1, round(s)), n, o: [], p: 0 }; for (let i = 0; i < V.NADIR[n].n; i++) { const k = ozSec(t.yuva, e.o.map(o => o[0])); e.o.push([k, ozDeger(k, n)]); } if (n === 4 || n === 5) e.g = sec(Object.keys(V.GUC)); return e; }
  // Nadirlik oyuncunun seviyesiyle açılır: Nadir 3, Destansı 10, Efsanevi 18, Set 24, Mitik 60. alt = garanti edilen en düşük nadirlik (o derece daha açılmamış olsa bile verilir)
  const ORAN = [(L) => max(28, 64 - L * .45), () => 30, (L) => L < 3 ? 0 : min(15, 2.5 + L * .3), (L) => L < 10 ? 0 : min(4.5, .5 + (L - 10) * .07), (L) => L < 18 ? 0 : min(1.3, .15 + (L - 18) * .01), (L) => L < 60 ? 0 : .03 + min(.22, L / 1400), (L) => L < 24 ? 0 : min(1.1, .15 + (L - 24) * .01)];
  function nadirSec(L, sansi, alt = 0) { // sansi: 0 = normal, 1 = iki kat
    const a = ORAN.map((f, i) => { const v = i < 6 && i < alt ? 0 : i === alt ? max(1, f(L)) : f(L); return i > 1 ? v * (1 + sansi * (i > 2 ? 1 : .6)) : v; }); let t = r() * a.reduce((x, y) => x + y, 0); for (let i = 0; i < 7; i++) { t -= a[i]; if (t < 0) return i; } return alt; }
  function ganimet(L, sansi = 0, sinif = null, alt = 0) {
    const n = nadirSec(L, sansi, alt), ust = min(9, floor((L - 1) / 6)), b = max(0, ust - (sans(.3) ? 1 : 0) - (L > 60 ? floor(r() * 6) : 0));
    if (n === 6) { const l = Object.values(V.ESYA).filter(e => e.set !== undefined && e.set <= ust); return esyaYap(sec(l).id, L + round(r() * 2 - 1), 6); }
    const x = r(), yv = x < .36 ? "silah" : x < .5 ? "zirh" : x < .61 ? "baslik" : x < .72 ? "pant" : x < .82 ? "bot" : x < .91 ? "yuzuk" : "kolye";
    let l = Object.values(V.ESYA).filter(e => e.yuva === yv && e.b === b && e.set === undefined); if (yv === "silah" && sinif && sans(.55)) l = l.filter(e => e.sinif === sinif); return esyaYap(sec(l).id, L + round(r() * 2 - 1), n);
  }
  const TEMEL = { zirh: [55, 12], baslik: [26, 7], pant: [32, 8], bot: [18, 6], kolye: [22, 0] };
  function esyaStat(e, lv = 1e9) { // ana değerler; eşya oyuncu seviyesi + 3 ile sınırlıdır (seviye atladıkça tam gücüne ulaşır)
    const t = V.ESYA[e.id], k = KAT(min(e.s, lv + 3)) * V.NADIR[e.n].c * (1 + .06 * (e.p || 0)), o = {}; if (t.yuva === "silah") o.guc = 11 * k * V.AILE[t.aile].h; else if (t.yuva === "yuzuk") o.guc = 2.4 * k; else { const [c, z] = TEMEL[t.yuva], T = V.ZTUR[t.tur] || {}; o.can = c * k * (T.can || 1); if (z) o.zirh = z * k * (T.z || 1); } return o;
  }
  const degeri = (e, lv) => { const s = esyaStat(e, lv); return round(((s.guc || 0) * 9 + (s.can || 0) + (s.zirh || 0) * 3) * (1 + e.o.length * .05 + (e.g ? .15 : 0))); };

  // ------------------------------------------------------------ kayıt
  function yeniKayit() {
    const S = { v: 1, t: 0, sure: 0, lv: 1, xp: 0, altin: 60, oz: 6, esya: [], giy: {}, us: {}, yol: {}, sec: {}, z: 0, b: 0, d: 0, sz: 0, ruh: {}, sr: 0, av: {}, gor: {}, sandik: [1, 0, 0, 0], yarik: 0, gun: "", parti: [], yet: {}, puan: 0, olu: 0, yener: 0, hik: 0 };
    for (const c of V.SIRA_SINIF) { S.us[c] = [1, 0]; S.sec[c] = V.SINIF[c].yet.slice(0, 2).map(y => y.id); }
    for (const [yv, id] of [["silah", "k00"], ["zirh", "z00"], ["pant", "p00"], ["bot", "c00"]]) { const e = esyaYap(id, 1, 0); S.esya.push(e); S.giy[yv] = e.u; S.gor[id] = 1; }
    for (const id of ["y00", "t02", "h00", "a00"]) { const e = esyaYap(id, 1, 0); S.esya.push(e); S.gor[id] = 1; } S.giy.silah2 = S.esya[4].u; return S;
  }
  const bul = (S, u) => u && S.esya.find(e => e.u === u), giyili = (S, yv) => bul(S, S.giy[yv]);
  const sinifi = (S, yv = "silah") => { const e = giyili(S, yv); return e ? V.ESYA[e.id].sinif : "savasci"; };
  const takili = (S, u) => Object.keys(S.giy).find(k => S.giy[k] === u);
  function giy(S, u, yuva) { const e = bul(S, u); if (!e) return; const y = V.ESYA[e.id].yuva, h = y === "silah" ? yuva || "silah" : y; if (y === "silah") { const o = h === "silah" ? "silah2" : "silah"; if (S.giy[o] === u) S.giy[o] = S.giy[h]; } S.giy[h] = u; if (y === "silah" && !S.giy.silah) { S.giy.silah = S.giy.silah2; delete S.giy.silah2; } }
  function yetAcik(S, c) { const u = S.us[c][0], l = V.SINIF[c].yet.filter(y => y.u <= u); if (S.yol[c] && u >= 20) l.push(V.SINIF[c].yol.find(y => y.id === S.yol[c]).ult); return l; }
  const yetBul = (c, id) => V.SINIF[c].yet.find(y => y.id === id) || V.SINIF[c].yol.map(y => y.ult).find(y => y.id === id);
  // Bütün eşya + yetenek + ustalık → savaşçı değerleri. yv: hangi silah elde
  function hesap(S, yv = "silah") {
    const w = giyili(S, yv) || giyili(S, "silah"), c = V.ESYA[w.id].sinif, C = V.SINIF[c], A = V.AILE[V.ESYA[w.id].aile], us = S.us[c][0], x = {}, guc = new Set(), setler = {}; for (const k in V.OZ) x[k] = 0; let g = 4 * KAT(min(S.lv, w.s + 6)), can = 62 * KAT(min(S.lv, w.s + 6)), z = 0;
    const ek = (o, m = 1) => { for (const k in o) x[k] = (x[k] || 0) + o[k] * m; };
    for (const y of YUVALAR) { if (y === "silah" || y === "silah2") { if (y !== yv) continue; } const e = giyili(S, y); if (!e) continue; const s = esyaStat(e, S.lv), t = V.ESYA[e.id]; g += s.guc || 0; can += s.can || 0; z += s.zirh || 0; for (const [k, v] of e.o) x[k] += v; if (e.g) guc.add(e.g); if (t.set !== undefined) setler[t.set] = (setler[t.set] || 0) + 1; const T = V.ZTUR[t.tur]; if (T && t.yuva === "zirh") { x.kac += (T.kac || 0) * 100; x.krit += (T.kr || 0) * 100; x.guc += (T.gu || 0) * 100; } if (t.yuva === "bot") x.kac += 1; }
    for (const i in setler) { if (setler[i] >= 2) ek(V.SET[i].iki); if (setler[i] >= 4) ek(V.SET[i].dort); } for (const k in S.yet) ek(YETENEK[k], S.yet[k]); x.guc += (us - 1) * 1.2 + floor(Object.keys(S.gor).length / 10);
    const yol = us >= 20 ? S.yol[c] : null, u = { x, guclar: guc, setler, c, yol, el: V.ESYA[w.id].el, silah: w, aile: A, s: min(w.s, S.lv + 3) }; if (yol === "golge") x.kac += 15; if (yol === "nisanci") x.krith += 60; if (yol === "hirsiz") { x.altin += 25; x.sans += 25; } if (yol === "elementalist") { x.surekli += 70; x.etki += 15; } if (yol === "sovalye") x.kalkan += 30; if (yol === "efendi") x.yoldas += 45;
    u.maxCan = round(can * C.can * (1 + x.can / 100)); u.guc = g * C.guc * (1 + x.guc / 100); u.zirh = z * (1 + x.zirh / 100); u.krit = C.krit + A.kr + x.krit / 100; u.krith = .5 + x.krith / 100; u.kac = min(.5, (C.kac || 0) + (A.kac || 0) + x.kac / 100); u.kir = A.kir * (1 + x.kir / 100); u.etki = .16 + (A.et || 0) + x.etki / 100;
    u.puan = round((u.guc * 9 * (1 + min(1, u.krit) * u.krith) + u.maxCan + u.zirh * 3)); return u;
  }

  // ------------------------------------------------------------ zorluk. SERT: seviye eğrisinin üstüne binen can ve hasar çarpanı (oyuncu ganimet ve yetenekle zaten hızlanır)
  const SERT = [(L) => .8 + min(.7, L * .035) + max(0, L - 20) * .0155, (L) => 1.15 + min(1.85, L * .085) + max(0, L - 36) * .016];
  const seviye = (z, b, d) => z < 3 ? z * 60 + b * 6 + floor(d * .3) + 1 : 180 + (z - 3) * 25 + round(b * 2.5) + 1;
  const xpGerek = (lv) => round(9 * Math.pow(1.1, lv) * (1.6 + min(60, lv) * .2)), usGerek = (u) => 6 + u * 4;
  const tarih = (t = Date.now()) => new Date(t + 108e5).toISOString().slice(0, 10); // Türkiye günü

  // ------------------------------------------------------------ savaş
  // ayar: {tur: yol|yarik|gunluk|duello, z, b, d, kat, yoldas: [{ad, uid, c, el, id...}]}
  function savasYap(S, ayar) {
    const o = [], T = { S, ayar, o, tur: 1, dalga: 0, bitti: 0, ben: null, parti: [], dusman: [], ganimet: null, yv: "silah", degisti: false, vurus: 0, ilk: true, iksir: IKSIR, vurgun: 0, oldurulen: [], no: 0, hakTekrar: false };
    const L = T.L = ayar.tur === "yarik" ? 8 + ayar.kat * 2 : ayar.tur === "gunluk" ? max(5, S.lv) : seviye(ayar.z, ayar.b, ayar.d), y = hesap(S);
    const birim = (x) => ({ no: T.no++, dur: {}, kal: 0, cd: {}, guc: 1, ...x });
    T.ben = birim({ taraf: 0, ben: 1, ad: "", st: y, can: y.maxCan, max: y.maxCan, gu: 3, kombo: 0, canli: 1 }); T.parti = [T.ben];
    (ayar.yoldas || []).slice(0, 2).forEach(a => { const C = V.SINIF[a.c], m = round(y.maxCan / V.SINIF[y.c].can * C.can * .75), st = { x: { ...Object.fromEntries(Object.keys(V.OZ).map(k => [k, 0])) }, guclar: new Set(), c: a.c, el: a.el || "fiz", maxCan: m, guc: y.guc * .42 * (1 + y.x.yoldas / 100) * (y.guclar.has("onder") ? 1.45 : 1), zirh: y.zirh * .8, krit: C.krit + .05, krith: .5, kac: C.kac || .03, kir: 1, etki: .16, yol: null }; T.parti.push(birim({ taraf: 0, yoldas: 1, uid: a.uid, ad: a.ad, st, can: m, max: m, gu: 2, kombo: 0, canli: 1 })); });
    const DALGA = ayar.tur === "gunluk" || ayar.tur === "duello" ? 1 : ayar.tur === "yarik" ? (ayar.kat % 5 ? 3 : 1) : DURAK[ayar.d] === "patron" ? 2 : ayar.b < 1 && ayar.d < 4 ? 1 : (ayar.b > 3 || ayar.z) && ayar.d % 2 ? 3 : 2; T.dalgaSay = DALGA;

    function dusmanYap(tn, tip, boy = 1) {
      const t = V.YARATIK[tn], k = KAT(L), M = { normal: [58, 15, 7], elit: [215, 21, 14], patron: [620, 26, 26], kadim: [700, 27, 28] }[tip], sert = SERT[0](L), sertG = SERT[1](L), H = { v: [1, 1.12], z: [1.3, .88], h: [.8, 1.05], b: [.85, 1.1], s: [.65, .8], c: [1.05, .95], i: [1, .92] }[t.huy];
      let tur = null; if (tip === "normal" && sans(.1 + min(.12, L / 600))) tur = sec(sans(.2) ? ["altin", "kadimt"] : ["zehirli", "zirhli", "ofkeli"]);
      const T2 = { zehirli: [1.15, 1.05], zirhli: [1.5, 1], ofkeli: [1, 1.35], altin: [1.4, 1], kadimt: [2, 1.3] }[tur] || [1, 1], m = round(M[0] * k * sert * H[0] * T2[0] * boy);
      const st = { x: Object.fromEntries(Object.keys(V.OZ).map(q => [q, 0])), guclar: new Set(), c: null, el: tur === "zehirli" ? "zehir" : t.el, maxCan: m, guc: M[1] * k * sertG * H[1] * T2[1], zirh: (t.huy === "z" ? 16 : 6) * k, krit: .06, krith: .5, kac: t.huy === "h" ? .09 : .02, kir: 1, etki: .14 };
      return birim({ taraf: 1, tn, t, tip, tur, st, can: m, max: m, kr: M[2] * (t.huy === "z" ? 1.3 : 1), krm: M[2] * (t.huy === "z" ? 1.3 : 1), canli: 1, ad: t.ad });
    }
    function dalgaKur() {
      T.dalga++; const son = T.dalga === DALGA, b = ayar.b || 0, bol = (n) => b * 7 + n; let l = [];
      if (ayar.tur === "gunluk") l = [[70 + floor(Date.now() / 864e5) % 5, "kadim"]]; else if (ayar.tur === "duello") l = [[(b * 7) + 5, "elit"]];
      else if (ayar.tur === "yarik") { if (!(ayar.kat % 5)) l = [[70 + (ayar.kat / 5 - 1) % 5, "kadim"]]; else for (let i = 0; i < (son ? 2 : 3); i++) { const bb = floor(r() * 10); l.push([bb * 7 + (son && !i ? 5 : floor(r() * 5)), son && !i ? "elit" : "normal"]); } }
      else if (son && DURAK[ayar.d] === "patron") l = [[bol(6), "patron"]]; else if (son && DURAK[ayar.d] === "elit") l = [[bol(5), "elit"], ...(b > 1 ? [[bol(floor(r() * 5)), "normal"]] : [])];
      else { const n = b === 0 && ayar.d < 2 ? 1 + (ayar.d > 0) : T.parti.length > 1 || b > 0 ? 2 + sans(.45) : 2; const sinir = b === 0 && !ayar.z ? min(5, 1 + ceil(ayar.d / 2.5)) : 5; for (let i = 0; i < n; i++) l.push([bol(floor(r() * sinir)), "normal"]); }
      T.dusman = l.map(([n, t]) => dusmanYap(n, t)); T.dusman.forEach(niyetSec); olay("dalga", { n: T.dalga, son });
    }
    const olay = (t, x = {}) => { o.push({ t, ...x }); }, canlilar = (l) => l.filter(u => u.canli), karsi = (a) => canlilar(a.taraf ? T.parti : T.dusman), dost = (a) => canlilar(a.taraf ? T.dusman : T.parti);
    const durumu = (u) => ({ can: u.can, kal: u.kal }), G = (u, k) => u.st.guclar.has(k);
    function niyetSec(u) {
      const h = u.t.huy, q = r(), buyuk = u.tip !== "normal"; let n = { t: "vur", k: 1 }; if (u.sarj) { u.sarj = 0; u.niyet = { t: "agir", k: 2.8 }; return; }
      if (buyuk && q < .24) n = { t: "sarj" }; else if (buyuk && q < .44) n = { t: "hepsi", k: .62 }; else if ((h === "c") && q < .62 && T.dusman.filter(d => d.canli).length < 3) n = { t: "cagir" }; else if (h === "b" && q < .55) n = { t: "buyu", k: .8 }; else if (h === "i" && q < .4 && dost(u).some(d => d.can < d.max * .7)) n = { t: "iyi" }; else if (h === "z" && q < .3) n = { t: "kalkan" }; else if (!buyuk && h === "v" && q < .22) n = { t: "sarj" }; else if (h === "h" && q < .4) n = { t: "vur", k: .56, n: 2 }; u.niyet = n;
    }
    // ---- temel işlemler
    function iyi(u, d, kaynak) { if (!u.canli) return; d = round(d * (1 + ((kaynak || u).st.x.iyi || 0) / 100)); const e = u.can; u.can = min(u.max, u.can + d); if (u.can > e) olay("iyi", { b: u.no, d: u.can - e, ...durumu(u) }); }
    function kalkan(u, d, kaynak) { d = round(d * (1 + ((kaynak || u).st.x.kalkan || 0) / 100)); u.kal = min(u.max, u.kal + d); olay("kalkan", { b: u.no, d, ...durumu(u) }); }
    function durumVer(a, b, k, tur) { if (!b.canli) return; if (k === "sersem" && b.taraf) { if (b.bagis > T.tur) return; b.bagis = T.tur + (b.tip === "normal" ? 2 : 4); } const D = b.dur[k] || (b.dur[k] = { t: 0, n: 0 }); D.t = max(D.t, tur); if (k === "zehir" || k === "kanama") D.n = min(5, D.n + 1); else D.n = 1; if ("yanik zehir kanama".includes(k)) D.g = max(D.g || 0, a.st.guc * { yanik: .3, zehir: .13, kanama: .15 }[k] * (1 + a.st.x.surekli / 100) * (k === "kanama" && G(a, "kasap") ? 2 : 1)); D.kim = a.no; olay("durum", { b: b.no, k, n: D.n }); }
    function oldur(b, a) { b.canli = 0; b.can = 0; if (b.ben && G(b, "olmez") && !b.olmez) { b.olmez = 1; b.canli = 1; b.can = round(b.max * .3); olay("iyi", { b: b.no, d: b.can, ...durumu(b), olmez: 1 }); return; } olay("ol", { b: b.no }); if (b.taraf) { T.oldurulen.push({ tn: b.tn, tip: b.tip, tur: b.tur }); if (G(T.ben, "hasat") && T.ben.canli) T.ben.gu = min(10, T.ben.gu + 1); if (b.dur.zehir && G(T.ben, "veba")) karsi(T.ben).forEach(d => { for (let i = 0; i < b.dur.zehir.n; i++) durumVer(T.ben, d, "zehir", 3); }); } }
    function hasarAl(b, d, a, x) { d = max(1, round(d)); let k = min(b.kal, d); b.kal -= k; b.can -= d - k; olay("vur", { a: a ? a.no : null, b: b.no, d, can: max(0, b.can), kal: b.kal, ...x }); if (b.can <= 0) oldur(b, a); else if (b.taraf && !b.ofke && b.tip !== "normal" && b.tip !== "elit" && b.can < b.max * .5) { b.ofke = 1; b.st.guc *= 1.22; olay("ofke", { b: b.no }); } return d; }
    function vur(a, b, k, el, x = {}) { // → verilen hasar
      if (!a.canli || !b.canli) return 0; const s = a.st, h = b.st, D = b.dur;
      if (D.golgede || (!x.kesin && sans(h.kac) && !D.sersem)) { delete D.golgede; olay("kacti", { b: b.no, a: a.no }); if (b.ben && h.yol === "golge" && !x.karsi) vur(b, a, .8, h.el, { karsi: 1 }); return 0; }
      const zayif = b.t && b.t.zayif.includes(el), dir = b.t && b.t.direnc === el; let kr = s.krit; if (a.dur.keskin) { kr = 1; delete a.dur.keskin; } if (x.kesin) kr = 1; const krit = sans(kr);
      let c = 1 + (s.x[el] || 0) / 100; if (zayif) c *= 1.5; if (dir) c *= .6; if (krit) c *= 1 + s.krith; if (a.dur.nara) c *= 1.25; if (a.dur.lanet) c *= .8; if (a.dur.don) c *= .85; if (D.carpilma) c *= 1.2; if (D.isaret) c *= 1.3; if (D.lanet) c *= 1.1; if (b.kirik) c *= 1.4; if (b.savun) c *= .4;
      const etkili = Object.keys(D).some(q => V.DURUM[q].kotu); if (x.etkili && etkili) c *= 1 + x.etkili; if (x.infaz && b.can < b.max * x.infaz) c *= 2; if (x.coklu) c *= 1 + s.x.coklu / 100; if (b.tip === "patron" || b.tip === "kadim") c *= 1 + s.x.patron / 100;
      if (a.ben) { const o = a.can / a.max; if (s.yol === "avci" && etkili) c *= 1.25; if (s.yol === "berserker") c *= 1 + .5 * (1 - o); if (G(a, "yangin") && D.yanik) c *= 1.4; if (G(a, "kiran") && b.kirik) c *= 1.5; if (G(a, "tam") && o >= .999) c *= 1.35; if (G(a, "patlak") && (D.don || D.sersem)) c *= 1.6; if (G(a, "karabas") && D.lanet) c *= 1.45; if (G(a, "deliksiz") && a.kal > 0) c *= 1.35; if (G(a, "avcibasi") && b.tip !== "normal" && b.tip !== "elit") c *= 1.4; if (G(a, "camfanus")) c *= 1.5; if (G(a, "kumarbaz")) c *= .7 + r(); if (G(a, "acilis") && T.ilk) c *= 3; T.ilk = false; const av = S.av[b.tn] || 0; c *= av >= 200 ? 1.2 : av >= 50 ? 1.1 : av >= 10 ? 1.05 : 1; }
      if (b.ben) { if (h.yol === "sovalye") c *= .85; if (G(b, "camfanus")) c *= 1.2; if (G(b, "tasyurek")) c *= .75; }
      const z = x.del ? 0 : h.zirh, d = s.guc * k * c * (.93 + r() * .14) * (1 - z / (z + 62 * KAT(a.taraf ? L : max(1, s.s || L)))), ver = hasarAl(b, d, a, { kr: krit, el, zayif, dir });
      if (b.krm && b.canli && !b.kirik) { b.kr -= (zayif ? 2 : dir ? .3 : .75) * (x.kir || 1) * s.kir * (x.pay || 1); olay("kirm", { b: b.no, o: max(0, b.kr / b.krm) }); if (b.kr <= 0) { b.kirik = 2; olay("kirildi", { b: b.no }); durumVer(a, b, V.EL[el].durum, 3); } }
      let cal = (x.cal || 0) + s.x.cal / 100; if (a.ben && G(a, "caresiz") && a.can < a.max * .4) cal += .25; if (cal) iyi(a, ver * cal); if (D.isik) iyi(a, ver * .08);
      if (b.canli) { if (sans((x.etki ?? 0) + s.etki * (x.pay || 1)) || x.etki === 1) durumVer(a, b, V.EL[el].durum, 3); if (a.dur.zehirli) durumVer(a, b, "zehir", 3); if (krit && a.ben && G(a, "korluk")) durumVer(a, b, "yanik", 3); for (const [q, p, t] of x.dur || []) if (sans(p)) durumVer(a, b, q, t); }
      if (!x.karsi && a.canli) { const di = h.x.diken / 100; if (di) hasarAl(a, ver * di, b, { yan: 1 }); if (b.ben && G(b, "ayna") && a.canli) hasarAl(a, ver * .5, b, { yan: 1 }); if (b.canli && D.karsilik && a.canli) vur(b, a, .9, h.el, { karsi: 1 }); }
      return ver;
    }
    const hedefSec = (a) => { const l = karsi(a), k = l.find(u => u.dur.kiskirt); if (k) return k; if (a.taraf) return sans(.35) ? T.ben.canli ? T.ben : l[0] : sec(l); return l.reduce((x, u) => (u.can / u.max + (u.kirik ? -.4 : 0) + (u.t?.zayif.includes(a.st.el) ? -.3 : 0) + u.can / 1e9 < x.can / x.max + (x.kirik ? -.4 : 0) + (x.t?.zayif.includes(a.st.el) ? -.3 : 0) ? u : x), l[0]); };
    // ---- çağrılan ruhlar
    const ruhlar = () => canlilar(T.parti).filter(u => u.ruh);
    function ruhCagir(a, dev) {
      const en = a.st.yol === "suru" ? 3 : 1 + (a.st.c === "cagirici" && S.us.cagirici[0] >= 12 ? 1 : 0), tn = S.ruh[S.sr] ? S.sr : +Object.keys(S.ruh)[0] || 0, t = V.YARATIK[tn], l = ruhlar(); if (l.length >= en) { const z = l.sort((x, y) => x.can - y.can)[0]; T.parti = T.parti.filter(u => u !== z); olay("git", { b: z.no }); }
      const K = { normal: 1, elit: 1.25, patron: 1.5, kadim: 1.7 }[t.tip] * (dev ? 2 : 1) * (1 + a.st.x.yoldas / 100) * (G(a, "onder") ? 1.45 : 1), m = round(a.max * .42 * min(2, K)), st = { ...a.st, x: { ...a.st.x, cal: 0, diken: 0 }, guclar: new Set(), yol: null, el: t.el, maxCan: m, guc: a.st.guc * .5 * K, krit: .1, kac: .04, etki: .22 }; const u = birim({ taraf: 0, ruh: 1, dev, tn, rt: t, tip: "normal", st, can: m, max: m, canli: 1, ad: t.ad, gu: 0 }); T.parti.push(u); olay("cagir", { b: u.no }); return u;
    }
    // ---- yetenek
    function uygula(a, y, hedef) {
      const s = a.st; olay("yet", { a: a.no, id: y.id, ad: y.ad, el: s.el, h: y.h }); if (y.cd) a.cd[y.id] = y.cd + 1; if (y.gucver) { a.gu = min(10, a.gu + y.gucver); olay("guc", { b: a.no }); } if (y.kombover) a.kombo = min(5, a.kombo + y.kombover); if (y.vurgun) T.vurgun++;
      const kendi = y.h === "kendi" ? [a] : y.h === "parti" ? dost(a) : []; for (const u of kendi) { if (y.arin) for (const q in u.dur) if (V.DURUM[q].kotu) delete u.dur[q]; if (y.kalkan) kalkan(u, u.max * y.kalkan, a); if (y.iyi) iyi(u, u.max * y.iyi, a); for (const [q, t] of y.ver || []) durumVer(a, u, q, t); }
      if (y.kurban) { const q = ruhlar()[0]; if (!q) { y = { ...y, k: 1 }; } else { q.canli = 0; olay("ol", { b: q.no }); } } if (y.cagir) for (let i = 0; i < y.cagir; i++) ruhCagir(a, y.dev); if (y.emir) ruhlar().forEach(u => { const h = karsi(u)[0] && hedefSec(u); if (h) { olay("yet", { a: u.no, el: u.st.el, h: "tek" }); vur(u, h, 1, u.st.el); } });
      if (y.k) {
        let k = y.k, n = y.n || 1; if (y.kombo) { k += y.kombo * a.kombo; a.kombo = 0; } const ELS = ["ates", "buz", "simsek", "kutsal", "golge", "zehir"], x = { ...y, pay: n > 2 ? .5 : n > 1 ? .7 : 1, coklu: y.h === "hepsi" || y.h === "rast", kir: y.kir };
        const tekrar = a.ben && G(a, "ucuncu") && ++T.vurus % 3 === 0 ? 2 : 1; for (let t = 0; t < tekrar; t++) for (let i = 0; i < n; i++) { const l = y.h === "hepsi" ? karsi(a) : y.h === "rast" ? karsi(a).length ? [sec(karsi(a))] : [] : hedef && hedef.canli ? [hedef] : karsi(a).slice(0, 1); for (const b of l) { const el = y.karisik ? sec(ELS) : y.uyum && b.t ? b.t.zayif[0] : s.el, d = vur(a, b, k, el, x); if (s.c === "suikastci" && d && !y.kombo && y.h === "tek") a.kombo = min(5, a.kombo + 1); if (a.ben && G(a, "zincir") && y.h === "tek" && d) { const o2 = karsi(a).filter(u => u !== b); if (o2.length) hasarAl(sec(o2), d * .35, a, { el, yan: 1 }); } } } if (y.ruhiyi) ruhlar().forEach(u => iyi(u, u.max * y.ruhiyi, a));
      }
    }
    // ---- sıra
    function surekli(u) { for (const k of ["yanik", "zehir", "kanama"]) { const D = u.dur[k]; if (D && u.canli) hasarAl(u, D.g * D.n, null, { el: { yanik: "ates", zehir: "zehir", kanama: "fiz" }[k], sur: k }); } }
    const eksilt = (u) => { for (const k in u.dur) if (--u.dur[k].t <= 0) delete u.dur[k]; for (const k in u.cd) if (--u.cd[k] <= 0) delete u.cd[k]; };
    const kacirir = (u) => { if (u.dur.sersem) return "sersem"; if (u.dur.don && sans(u.tip && u.tip !== "normal" ? .18 : .35)) return "don"; return null; };
    function yoldasOyna(u) {
      if (!karsi(u).length) return; const kc = kacirir(u); if (kc) { olay("kacirdi", { b: u.no, k: kc }); return; } if (u.ruh) { const h = hedefSec(u); olay("yet", { a: u.no, el: u.st.el, h: "tek" }); vur(u, h, 1, u.st.el); return; }
      u.gu++; const C = V.SINIF[u.st.c], l = C.yet.slice(0, 5).filter(y => y.bedel <= u.gu && !u.cd[y.id] && !y.cagir && !y.emir && y.id !== "kesik"), yar = dost(u).filter(d => d.can < d.max * .55).length, n = karsi(u).length; let y = null; if (yar) y = l.find(q => q.h === "parti" && (q.kalkan || q.iyi)); y = y || (n > 1 && l.find(q => q.h === "hepsi")) || l.filter(q => q.k).sort((a, b) => b.k * (b.n || 1) - a.k * (a.n || 1))[0]; if (y && sans(.75)) { u.gu -= y.bedel; uygula(u, y, hedefSec(u)); } else { olay("yet", { a: u.no, el: u.st.el, h: "tek" }); vur(u, hedefSec(u), 1, u.st.el); }
    }
    function dusmanOyna(u) {
      if (!karsi(u).length) return; if (u.kirik) { u.kirik--; olay("kacirdi", { b: u.no, k: "kirik" }); if (!u.kirik) { u.kr = u.krm; olay("kirm", { b: u.no, o: 1 }); } u.sarj = 0; niyetSec(u); return; } const kc = kacirir(u); if (kc) { olay("kacirdi", { b: u.no, k: kc }); return; }
      const n = u.niyet, el = u.st.el; olay("dusman", { a: u.no, n: n.t, el }); if (n.t === "sarj") u.sarj = 1; else if (n.t === "kalkan") kalkan(u, u.max * .16); else if (n.t === "iyi") dost(u).forEach(d => iyi(d, d.max * (d.tip === "patron" ? .05 : .14), u)); else if (n.t === "cagir") { if (canlilar(T.dusman).length < 3) { const d = dusmanYap((u.t.b % 10) * 7 + floor(r() * 5), "normal", .7); T.dusman.push(d); niyetSec(d); olay("cagir", { b: d.no }); } else vur(u, hedefSec(u), 1, el); }
      else if (n.t === "hepsi") karsi(u).forEach(b => vur(u, b, n.k, el)); else if (n.t === "buyu") vur(u, hedefSec(u), n.k, el, { etki: .6 }); else for (let i = 0; i < (n.n || 1); i++) { if (karsi(u).length) vur(u, hedefSec(u), n.k, el, n.t === "agir" ? { etki: .3 } : {}); } if (u.canli) niyetSec(u);
    }
    function denetle() { if (T.bitti) return true; if (!T.ben.canli) { T.bitti = -1; olay("son", { k: 0 }); return true; } if (!canlilar(T.dusman).length) { if (T.dalga < DALGA) { T.parti = canlilar(T.parti); T.parti.forEach(u => { iyi(u, u.max * .15); }); dalgaKur(); T.yeniDalga = 1; return true; } T.bitti = 1; olay("son", { k: 1 }); return true; } return false; }
    function turSonu() { // benim hamlemden sonra: yoldaşlar → düşmanlar → yeni tur
      T.yeniDalga = 0; for (const u of T.parti.filter(p => !p.ben)) { if (!u.canli) continue; yoldasOyna(u); if (denetle()) break; }
      if (!T.bitti && !T.yeniDalga) { for (const u of canlilar(T.dusman)) surekli(u); if (!denetle()) for (const u of canlilar(T.dusman)) { if (!u.canli) continue; dusmanOyna(u); if (denetle()) break; } }
      if (T.bitti) return; T.dusman.forEach(eksilt); turBasi();
    }
    function turBasi() {
      const b = T.ben; T.tur++; T.degisti = false; T.parti.forEach(u => { u.savun = 0; surekli(u); eksilt(u); }); if (denetle()) return; b.gu = min(10, b.gu + 1); if (G(b, "nehir")) iyi(b, b.max * .05); if (b.st.yol === "sifaci") dost(b).forEach(u => iyi(u, u.max * .04, b)); if (G(b, "yildirim")) { const h = sec(karsi(b)); olay("yildirim", { b: h.no }); hasarAl(h, b.st.guc * .8, b, { el: "simsek" }); if (denetle()) { if (T.bitti) return; } }
      const kc = kacirir(b); olay("sira", { gu: b.gu }); if (kc) { olay("kacirdi", { b: b.no, k: kc }); turSonu(); }
    }
    T.bak = { canlilar, karsi, dost };
    T.yapabilir = (y) => !T.bitti && y.bedel <= T.ben.gu && !T.ben.cd[y.id] && !(y.kombo && !T.ben.kombo) && !(y.emir && !y.cagir && !ruhlar().length) && !(y.kurban && !ruhlar().length);
    // m: {t: saldir|savun|yet|iksir|degis, id, hedef: no} → olay listesi
    T.oyna = (m) => {
      o.length = 0; if (T.bitti) return o; const b = T.ben, h = T.dusman.find(d => d.no === m.hedef && d.canli) || canlilar(T.dusman)[0];
      if (m.t === "degis") { if (T.degisti || !S.giy.silah2) return o; T.degisti = true; T.yv = T.yv === "silah" ? "silah2" : "silah"; const p = b.can / b.max; b.st = hesap(S, T.yv); b.max = b.st.maxCan; b.can = max(1, round(b.max * p)); b.kombo = 0; olay("degis", { b: b.no, ...durumu(b), max: b.max }); return o; }
      if (m.t === "iksir") { if (!T.iksir) return o; T.iksir--; iyi(b, b.max * .4); if (G(b, "iksirli")) b.gu = min(10, b.gu + 2); olay("iksir", { b: b.no }); return o; }
      if (m.t === "saldir") { b.gu = min(10, b.gu + 1); uygula(b, { id: "saldir", ad: "", h: "tek", k: 1, n: b.st.aile && b.st.c === "suikastci" ? 2 : 1, ...(b.st.c === "suikastci" ? { k: .54 } : {}) }, h); }
      else if (m.t === "savun") { b.savun = 1; b.gu = min(10, b.gu + 2); kalkan(b, b.max * .1); olay("savun", { b: b.no }); }
      else { const y = yetBul(b.st.c, m.id); if (!y || !T.yapabilir(y)) return o; if (!(G(b, "bedava") && sans(.2))) b.gu -= y.bedel; uygula(b, y, h); }
      if (denetle()) { if (T.yeniDalga && !T.bitti) turBasi(); return o; } if (G(b, "tekrar") && sans(.12)) { olay("tekrar", { b: b.no }); return o; } turSonu(); return o;
    };
    T.basla = () => { o.length = 0; if (G(T.ben, "siper")) kalkan(T.ben, T.ben.max * .25); if (G(T.ben, "ofke")) T.ben.gu += 3; dalgaKur(); olay("sira", { gu: T.ben.gu }); return o; };
    return T;
  }

  // ------------------------------------------------------------ savaş sonu
  function odul(S, T) { // S'yi günceller → özet
    const L = T.L, k = Math.pow(1.045, L), y = hesap(S, T.yv), c = y.c, sn = y.x.sans / 100, a = T.ayar, R = { altin: 0, xp: 0, esya: [], sandik: [], ruh: [], oz: 0, seviye: 0, ustalik: 0, acilan: [] }; let ganSay = 0;
    for (const d of T.oldurulen) { S.av[d.tn] = (S.av[d.tn] || 0) + 1; S.yener++; const m = { normal: 1, elit: 4, patron: 9, kadim: 11 }[d.tip] * (d.tur === "altin" ? 3 : d.tur ? 1.6 : 1); R.altin += (5 + r() * 4) * k * m; R.xp += 1.7 * Math.pow(1.1, min(L, S.lv + 4)) * m; if (d.tur === "altin" || d.tur === "kadimt") ganSay++; if (!S.ruh[d.tn] && sans(({ normal: .14, elit: .3, patron: .4, kadim: .3 }[d.tip]) * (c === "cagirici" ? 1.6 : 1))) { S.ruh[d.tn] = 1; R.ruh.push(d.tn); } }
    const tip = a.tur === "yol" ? DURAK[a.d] : a.tur === "yarik" ? (a.kat % 5 ? "elit" : "patron") : "elit"; ganSay += { savas: +sans(.6), elit: 1 + sans(.4), patron: 2 }[tip] + T.vurgun; const alt = tip === "patron" ? 1 : 0; for (let i = 0; i < ganSay; i++) R.esya.push(ganimet(L, sn + (tip === "savas" ? 0 : .7), c, alt));
    if (tip === "patron") R.sandik.push(a.tur === "yarik" ? 3 : a.b > 5 || a.z ? 2 + sans(.25) : 2); else if (tip === "elit") R.sandik.push(1 + sans(.2)); else if (sans(.12)) R.sandik.push(sans(.8) ? 0 : 1); if (a.tur === "gunluk") { R.sandik = [3]; S.gun = tarih(); }
    R.altin = round(R.altin * (1 + y.x.altin / 100)); R.xp = round(R.xp * (1 + y.x.xp / 100)); R.oz = tip === "patron" ? 8 : tip === "elit" ? 3 : 1; S.altin += R.altin; S.oz += R.oz; R.sandik.forEach(i => S.sandik[i]++); R.esya.forEach(e => al(S, e, R)); Object.assign(R, xpVer(S, R.xp)); R.sinif = c; R.ustalik = ustalikVer(S, c, T.oldurulen.length + (tip === "patron" ? 8 : tip === "elit" ? 3 : 1), R);
    if (a.tur === "yarik") { if (a.kat > S.yarik) { S.yarik = a.kat; R.rekor = 1; } } else if (a.tur === "yol") R.ilerleme = ilerle(S, a); return R;
  }
  function xpVer(S, x) { S.xp += x; let s = 0; while (S.xp >= xpGerek(S.lv)) { S.xp -= xpGerek(S.lv); S.lv++; S.puan++; s++; } return { seviye: s }; }
  function ustalikVer(S, c, x, R) { const u = S.us[c]; let n = 0; u[1] += x; while (u[1] >= usGerek(u[0])) { u[1] -= usGerek(u[0]); u[0]++; n++; const y = V.SINIF[c].yet.find(q => q.u === u[0]); if (y) { R?.acilan.push(y.ad); if (S.sec[c].length < 4) S.sec[c].push(y.id); } } return n; }
  function al(S, e, R) { S.gor[e.id] = 1; if (S.esya.length >= CANTA) { const k = parcaDeger(e); S.oz += k; if (R) R.tasti = (R.tasti || 0) + k; } else S.esya.push(e); }
  function ilerle(S, a) { // son açık durak geçildiyse ilerle
    if (a.z !== S.z || a.b !== S.b || a.d !== S.d) return null; if (S.d < SON) { S.d++; return "durak"; } S.d = 0; if (S.b < 9) { S.b++; return "bolge"; } S.b = 0; S.z++; S.sz = S.z; return "zorluk"; }
  const parcaDeger = (e) => V.NADIR[e.n].oz + floor((e.p || 0) * 1.5);
  function parcala(S, us) { let t = 0; for (const u of us) { const e = bul(S, u); if (!e || takili(S, u) || e.k) continue; t += parcaDeger(e); S.esya.splice(S.esya.indexOf(e), 1); } S.oz += t; return t; }
  const satis = (e) => round(6 * Math.pow(1.045, e.s) * (1 + e.n * 1.2)), gucBedel = (e) => ({ altin: round(26 * Math.pow(1.045, e.s) * Math.pow(1.28, e.p || 0)), oz: 1 + floor((e.p || 0) * (1 + e.n * .25)) }), ozBedel = (e) => ({ altin: round(40 * Math.pow(1.045, e.s) * Math.pow(1.22, e.d || 0)), oz: 3 + e.n * 2 + (e.d || 0) });
  const oder = (S, b) => { if (S.altin < b.altin || S.oz < b.oz) return false; S.altin -= b.altin; S.oz -= b.oz; return true; };
  function guclendir(S, u) { const e = bul(S, u); if (!e || (e.p || 0) >= 15 || !oder(S, gucBedel(e))) return false; e.p = (e.p || 0) + 1; return true; }
  function ozDegis(S, u, i) { const e = bul(S, u); if (!e || !e.o[i] || !oder(S, ozBedel(e))) return null; e.d = (e.d || 0) + 1; const k = ozSec(V.ESYA[e.id].yuva, e.o.map(o => o[0])); e.o[i] = [k, ozDeger(k, e.n)]; return e.o[i]; }
  const yukBedel = (S, e) => ({ altin: round(900 * Math.pow(1.045, max(e.s, S.lv))), oz: 60 }); // efsanevi/mitik eşyayı kendi seviyene çeker
  function yukselt(S, u) { const e = bul(S, u); if (!e || e.n < 4 || e.s >= S.lv || !oder(S, yukBedel(S, e))) return false; e.s = S.lv; return true; }
  function sandikAc(S, i) { if (!S.sandik[i]) return null; S.sandik[i]--; const L = max(1, min(S.lv + 2, seviye(S.z, S.b, S.d))), K = V.SANDIK[i], y = hesap(S), l = []; for (let j = 0; j < K.n; j++) l.push(ganimet(L, K.sans + y.x.sans / 100, y.c, j === 0 ? K.alt : max(0, K.alt - 1))); const R = { esya: l, altin: round((20 + 25 * i) * Math.pow(1.045, L)), oz: 2 + i * 3 }; S.altin += R.altin; S.oz += R.oz; l.forEach(e => al(S, e, R)); return R; }
  function durakAl(S, a) { const t = DURAK[a.d], R = { esya: [], oz: 0, altin: 0 }, L = seviye(a.z, a.b, a.d), ilk = a.z === S.z && a.b === S.b && a.d === S.d; if (!ilk) return null; if (t === "sandik") { R.sandik = a.d > 9 ? 1 : 0; S.sandik[R.sandik]++; } else if (t === "kamp") { R.oz = 4; S.oz += 4; Object.assign(R, xpVer(S, round(xpGerek(S.lv) * .2))); } R.ilerleme = ilerle(S, a); R.L = L; return R; }
  function olaySec(S, a, k) { // yoldaki olayın sonucu
    const L = seviye(a.z, a.b, a.d), R = { esya: [], altin: 0, oz: 0, tur: k }, g = round(45 * Math.pow(1.045, L)); if (k === "duello") return { ...R, duello: 1 }; if (k === "sifa") { const x = xpVer(S, round(xpGerek(S.lv) * .3)); R.seviye = x.seviye; R.m = "xp"; } else if (k === "hirsiz") { R.altin = g; } else if (k === "kan") { R.esya = [ganimet(L, 2, sinifi(S), 2)]; } else if (k === "mum") R.oz = 8; else if (k === "disli") { if (sans(.6)) R.esya = [ganimet(L, 1, sinifi(S), 1), ganimet(L, .5, sinifi(S))]; else R.altin = round(g / 3); } else if (k === "tuccar") { const b = round(g * .8); if (S.altin >= b) { R.altin = -b; R.esya = [ganimet(L, 1.6, sinifi(S), 1)]; } else R.m = "yok"; } else if (k === "oz") R.oz = 7; else if (k === "xp") { const x = xpVer(S, round(xpGerek(S.lv) * .15)); R.seviye = x.seviye; R.m = "xp"; }
    S.altin += R.altin; S.oz += R.oz; R.esya.forEach(e => al(S, e, R)); R.ilerleme = ilerle(S, a); return R; }
  const M = { V, KAT, YUVALAR, DURAK, CANTA, YETENEK, esyaYap, ganimet, esyaStat, degeri, yeniKayit, bul, giyili, sinifi, takili, giy, yetAcik, yetBul, hesap, seviye, xpGerek, usGerek, tarih, savasYap, odul, xpVer, ustalikVer, parcaDeger, parcala, satis, gucBedel, ozBedel, yukBedel, guclendir, ozDegis, yukselt, sandikAc, durakAl, olaySec, ilerle, rastgele: (f) => { r = f || _r; } };
  if (typeof module !== "undefined") module.exports = M; else kok.KulMotor = M;
})(typeof window !== "undefined" ? window : globalThis);
