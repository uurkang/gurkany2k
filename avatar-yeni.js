/* Yeni piksel avatar (yan duran, 100 piksel). Parçaların çizimi avatar-parca.js'te (araclar/avatar/cikar.py üretir),
   burada sadece üst üste dizilir, renklendirilir ve gölgeleri düşürülür. Sitede drawAvatar / itemThumb (index.html) bunu kullanır; dosya yüklenmezse eski çizim devreye girer. */
(() => {
  "use strict";
  // Tuval ölçüsü: x -5..58, y -19..104
  const X0 = 5, Y0 = 19, W = 64, H = 124;
  const kutu = (x, y) => (y + Y0) * W + x + X0;

  // ---------- renk ----------
  const oku = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const kar = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const isik = c => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
  const palet = (k, r, ten, cizgi) => {
    const p = { r: [...r, k], L: isik(r[3]), ten };
    p.r.push(cizgi || k, kar(k, r[1], .2), kar(k, r[1], .35), kar(r[1], r[3], .32), kar(r[1], r[3], .62));
    return p; // 0-5 tonlar, 6 kontur, 7 ten çizgisi, 8-11 ara tonlar
  };
  const kur = (kontur, golge, ana, acik, ten, cizgi) => {
    const L = isik(ana);
    const k = ten ? kontur : kar(kontur, golge, Math.max(0, Math.min(1, (L - .38) / .4)) * .5);
    return palet(k, [kar(golge, kontur, .38), golge, kar(golge, ana, .5), ana, kar(ana, acik, .5), acik], ten, cizgi);
  };
  const bellek = new Map();
  const anahtarla = (k, f) => { if (!bellek.has(k)) bellek.set(k, f()); return bellek.get(k); };
  // Herhangi bir kumaş/saç renginden gölge, ışık ve kontur üretir (açık renkte kontur soluk kalır)
  const kumas = (hex, parlak = .42) => anahtarla("k" + hex + parlak, () => {
    const c = oku(hex), L = isik(c), gece = [34, 26, 72];
    const doy = (Math.max(...c) - Math.min(...c)) / 255;
    if (L > .82 && doy < .12) return kur([110, 114, 138], kar(kar(c, gece, .22), [190, 196, 222], .25), c, [255, 255, 255]);
    if (L < .22) return kur([5, 5, 11], kar(c, [4, 4, 12], .55), kar(c, [90, 92, 120], .1), kar(c, [168, 172, 208], parlak));
    // renk açıldıkça kontur ve gölge siyaha/mora değil, kendi renginin koyusuna gider
    const a = Math.max(0, Math.min(1, (L - .35) / .35)), koyu = k => c.map(v => v * k);
    return kur(kar(kar(c, [12, 6, 22], .8), kar(koyu(.6), gece, .06), a), kar(kar(c, gece, .36), kar(koyu(.82), gece, .05), a), c, kar(c, [255, 255, 255], .3 + a * .12));
  });
  const TEN = { "#ffe5d2": "a0605c e0a090 fbe0d0 fff0e6 b8605c", "#f9d0b9": "9c4a46 e0846f fdceb0 ffe2cc c0504c", "#f2c1b0": "98484a d47e72 f4c0ac ffdccc b4524e", "#e0a47e": "7e3c28 bc764e e0a67e f0c29e 984a34", "#c68642": "6c3414 a4622a cc8a4a e4a868 84421c", "#a8693b": "562810 88502a b07042 c88a5a 6c341a", "#8d5524": "44200c 6e3e1a 925a2c ac743e 542a10", "#5c3317": "2a130c 4c2614 70401f 8a5630 3a1a0e" };
  const ten = hex => anahtarla("t" + hex, () => {
    const s = TEN[(hex || "").toLowerCase()];
    if (s) { const v = s.split(" ").map(oku); return kur(v[0], v[1], v[2], v[3], true, v[4]); }
    const c = oku(hex || "#f9d0b9"); return kur(kar(c, [60, 10, 20], .6), kar(c, [170, 60, 50], .4), c, kar(c, [255, 255, 255], .3), true, kar(c, [110, 30, 30], .6));
  });

  // ---------- parça verisi ----------
  let V = null, sabit = [];
  const hazirla = () => {
    if (V || !window.AVATAR_PARCA) return !!V;
    V = window.AVATAR_PARCA;
    sabit = V.renk.map(s => { const a = s.split(" "), t = a[7] === "t"; const v = a.slice(0, 7).map(oku); return palet(v[0], v.slice(1), t); });
    V.sira = {}; [...V.harf].forEach((c, i) => { V.sira[c] = i; });
    return true;
  };
  const varMi = ad => !!(V && V.parca[ad]);

  // Çizim sırası: [katman adı, hangi yuvalar]
  const SIRA = ["sirt", "arka", "sacarka", "tenuzak", "uzak", "bacak", "ayak", "alt", "ayakust", "tenboyun", "govde", "yaka", "boyunluk", "canta", "elarka", "tenyakin", "yakin", "el", "tenkafa", "yuz", "sac", "yuzust", "sacust", "sapka", "kupe"];
  const YUVA = ["ten:beden", "shoeStyle", "bottom", "feet", "top", "body", "acc", "neck", "hand", "makeup", "eyes", "brows", "mouth", "facial", "glasses", "hair", "face", "burun", "head", "ear", "eldiven", "kemer"];
  // DIŞ GİYİM (equipped.dis, 1 Ocak 2027): içteki üstün ÜSTÜNE giyilir. Kapalı olanlar içini örter, yelek ve önlükte içteki kollar görünür
  const DIS_KAPALI = new Set(["sismeMont", "yagmurluk", "bornoz"]), DIS_KOLSUZ = new Set(["kotYelek", "asciOnluk"]);
  const OZEL = new Set(["sapka", "bere", "bandana", "toka", "cicek", "tac", "kedi", "tavsan"]); // mağazada satılmayan temel başlıklar
  const PANTLI = new Set(["pijama", "tesisatciTulum", "hayaletTulum", "noelKostum", "cinKostum", "zirh"]); // kendi pantolonu olan kostüm
  const AGIZ = new Set(["noelSakal", "yuzBandana", "sakizBalon"]); // yüzün alt yarısı: gözlükle birlikte takılır, sakalın yerine geçer
  const UZUN = new Set(["kardanAdam"]);           // bacakları kapatan kostüm
  const PACA = { cinAyakkabi: 82, sandalet: 89, bot: 75, postalBot: 77, platformBot: 77, yuksekSpor: 81, kovboyCizme: 75, kurkluBot: 80, tekerPaten: 79, noelBot: 75, topuklu: 83, kanvas: 83, cizme: 75 }; // pantolon bu satırda biter

  const ETEK = new Set(["bottom:sort", "bottom:etek", "bottom:pileli", "bottom:uzunetek", "manken:alt", ...["kotSort", "kargoSort", "basketSort", "cicekliSort", "ekoseBermuda", "bisikletSort", "boksSort", "kosuSort", "ekoseEtek", "kotEtek"].map(a => "bottom:" + a)]); // paçası kesilmez
  const ORTER = { kaban: 78, bornoz: 72, yagmurluk: 66, kahramanTunik: 66 }; // uzun üst: etek bu satıra kadar gizlenir, yandan taşmaz
  const KES = { noelSapka: 9, cinSapka: 9, sapka: 8, bere: 9, sarik: 9, bone: 9, kovboy: 8, silindir: 8, asciSapka: 9, tesisatciSapka: 8, kahramanSapka: 8, soganKask: 21, kareKafa: 21, uzayKask: 24, hasirSapka: 8, buyucuSapka: 8, dedektif: 9, balikciSapka: 9, korsanSapka: 8, samurayKask: 8, agacSapka: 8, horozMaske: 24, motorKask: 24, tersSapka: 8, kovaSapka: 8, ressamSapka: 7, fotrSapka: 8, kisaBere: 7, kulakliSapka: 8, kurbagaSapka: 8 };       // şapkanın altında kalan saç bu satırın üstünde çizilmez

  // Balık etli beden: aynı çizimlere satır satır sütun eklenir (kontur 1 piksel kalır), her kıyafete kendiliğinden oturur.
  // Sert eşyalar (kılıç, kahve...) esnemez, elle birlikte 3 piksel sağa kayar; baş, saç, şapka ve kolyeler hiç değişmez.
  const SERT = { sirt: 0, elarka: 3, canta: 2, sac: 0, sacarka: 0, sacust: 0, yuz: 0, yuzust: 0, sapka: 0, kupe: 0, tenkafa: 0, boyunluk: 0 };
  const ETLI = [0, 1].map(e => {
    const G = { 33: [0, 1], 34: [0, 1], 35: [0, 1], 36: [1, 1], 37: [1, 1], 38: [1, 2], 39: [1, 2], 40: [1, 2], 41: [1, 3], 42: [2, 3], 43: [2, 3] }, tablo = [];
    for (let y = -Y0; y < H - Y0; y++) {
      const l = [], g = [], iki = (a, b) => { l.push(...a); g.push(...b); };
      if (y >= 28 && y <= 54) g.push(y < 51 ? 32 + e : 31 + e);
      if (y >= 39 && y <= 50) l.push((y < 42 ? 12 : 11) - e);
      if (G[y]) iki((y > 39 ? [16, 17] : [14]).slice(0, G[y][0]), [25, 26, 24].slice(0, G[y][1]));
      else if (y >= 44 && y <= 49) iki([14, 14], [23, 24, 22]);
      else if (y >= 50 && y <= 56) iki([14, 15], [21, 22, 22]);
      else if (y >= 57 && y <= 63) iki([14, 16], y < 61 ? [24, 26, 25] : [25, 26]);
      else if (y >= 64 && y <= 67) iki([18, 18], [26, 28]);
      else if (y === 68) iki([14, 16], [26, 28]);
      else if (y >= 69 && y <= 73) iki(y < 71 ? [14, 16] : [14], y < 73 ? [32, 32] : [28, 30]);
      else if (y >= 74 && y <= 80) iki([14], [28]);
      else if (y >= 81 && y <= 85) iki([14], [29]);
      const say = (d, x) => d.filter(v => v === x).length, sat = {}; let k = 0;
      for (let x = 20; x < W; x++) { const n = say(g, x); sat[x] = [x + k, x + k + n]; k += n; }
      k = 0; for (let x = 19; x >= -X0; x--) { const n = say(l, x); sat[x] = [x - k - n, x - k]; k += n; }
      tablo[y + Y0] = sat;
    }
    return tablo;
  });

  // Avatar kaydı -> çizilecek parça adları + henüz çizilmemiş olanlar
  function parcalar(av) {
    const s = av.shop || {}, l = ["ten:beden"], eksik = [], ek = (yuva, ad) => {
      if (!ad || ad === "yok" || (yuva === "hair" && ad === "kel")) return;
      const k = yuva + ":" + ad; varMi(k) ? l.push(k) : eksik.push(k);
    };
    if (s.feet) ek("feet", s.feet); else ek("shoeStyle", av.shoeStyle);
    const ustVar = !s.body && !DIS_KAPALI.has(s.dis), elbise = ustVar && (av.top === "elbise" || av.top === "askili"); // elbisenin altına pantolon çizilmez
    if (!UZUN.has(s.body) && !PANTLI.has(s.body) && !elbise) ek("bottom", s.bottom || av.bottom);
    if (ustVar) ek("top", av.top);
    ek("body", s.body); if (s.dis) ek("body", s.dis); else ek("dis", av.dis);
    ek("body", s.pelerin); // pelerin her kıyafetin üstüne gelir
    ek("kemer", s.kemer); ek("eldiven", s.eldiven);
    ek("acc", av.accCanta); if (!s.neck) ek("acc", av.accBoyun); if (!s.hand) ek("acc", av.accEl); if (!s.ear) ek("acc", av.accKupe);
    if (av.kulaklik === "var" && !s.head && (!av.head || av.head === "yok")) ek("acc", "kulaklik"); // başlıkla birlikte takılmaz (Gürkan, 27 Aralık 2026)
    ek("neck", s.neck); ek("hand", s.hand);
    ek("makeup", av.makeup); ek("eyes", av.eyes); ek("lashes", av.lashes); ek("brows", av.brows); if (!AGIZ.has(s.face)) ek("facial", av.facial); ek("mouth", av.mouth);
    if (!s.face || AGIZ.has(s.face)) ek("glasses", av.glasses);
    ek("hair", av.hair); ek("face", s.face); ek("burun", s.burun); // burun gözlüğün üstünde
    s.head ? ek("head", s.head) : ek("head", av.head);
    ek("ear", s.ear);
    // çizilmemiş kıyafetin yerine boş manken
    const yok = (...y) => eksik.some(k => y.includes(k.split(":")[0]));
    if (yok("top") || (yok("body") && !l.some(k => k.startsWith("top:")))) l.push("manken:ust");
    if (yok("bottom")) l.push("manken:alt");
    if (yok("shoeStyle", "feet")) l.push("manken:ayak");
    return { l, eksik };
  }

  // tek: sadece bu parçayı çiz ("yuva:ad"), mağaza resmi için
  const DIS = new Set(["asciOnluk", "kaban", "kolejCeket", "kotYelek", "bomberCeket", "kotCeket", "derict", "sismeMont", "yagmurluk", "bornoz"]);
  const disAyir = (av) => DIS.has(av.shop?.body) ? { ...av, shop: { ...av.shop, body: undefined, dis: av.shop.dis || av.shop.body } } : av; // eski kayıt: ceket "body" yuvasındaysa
  function ciz(av, govde = av.govde, etli = av.kilo === "etli", tek = null) {
    if (!hazirla()) return null;
    av = disAyir(av);
    const e = govde === "kadin" ? 0 : 1, { l, eksik } = tek ? { l: varMi(tek) ? [tek] : [], eksik: [] } : parcalar(av), n = W * H;
    const renk = new Array(n), pal = new Array(n), z = new Int32Array(n), kn = new Uint8Array(n), det = new Uint8Array(n);
    const P = {
      ten: ten(av.skin), ust: kumas(av.topColor || "#682639"), dis: kumas(av.disRenk || "#2b2b33"), alt: kumas(av.bottomColor || "#2b2b33"), ayak: kumas(av.shoes || "#2b2b33"),
      sac: kumas(av.hairColor || "#3b2a20", .46), baslik: kumas(av.headColor || "#ff3b30"), goz: kumas(av.eyeColor || "#2a7fff"), kas: null, kaban: kumas(av.kabanRenk || "#2b2b33"), kolej: kumas(av.kolejRenk || "#c1121f"), kask: kumas(av.kaskRenk || "#ffffff"), hawaii: kumas(av.hawaiiRenk || "#ff7840"), gitar: kumas(av.gitarRenk || "#7a1826"), bas: kumas(av.basRenk || "#2b2b33")
    };
    Object.entries(V.esyaRenk || {}).forEach(([a, c]) => { P["r:" + a] = kumas(av["r_" + a] || c); }); // rengi seçilebilen gardırop parçaları
    P.kas = P.sac; P.dudak = kumas(av.makeup === "ruj" || av.makeup === "ikisi" ? "#d8203f" : "#7c2c30");
    const s = av.shop || {}, paca = PACA[s.feet || av.shoeStyle] || 89;
    const kes = KES[s.head || av.head] ?? -99, kesik = x => kes + Math.round(Math.max(12 - x, x - 31, 0) * .9); // şapkadan taşan saç yuvarlak iner
    // eldiven takılıysa eşyayı saran parmaklar ten değil eldiven rengindedir
    const elRenk = s.eldiven === "deriEldiven" ? kumas("#5e5e78") : s.eldiven === "elSargi" ? kumas("#f0e8d8") : s.eldiven === "orguEldiven" ? P["r:orguEldiven"] || P.ten : P.ten;
    let kat = 0;
    // uzun etek çizmenin üstüne iner
    const sira = l.includes("bottom:uzunetek") ? SIRA.flatMap(k => k === "alt" ? ["ayakust", "alt"] : k === "ayakust" ? [] : [k]) : SIRA;
    sira.forEach(k => l.forEach(ad => {
      const v = V.parca[ad][k]; if (!v || (tek && (k === "bacak" || k === "el" && ad.startsWith("hand") || k === "canta" && V.parca[ad].sirt))) return;
      const kay = etli ? (k in SERT ? SERT[k] : null) : 0;
      const d = v[e] || v[0]; if (!d) return;
      const disi = s.dis || (av.dis && av.dis !== "yok" ? av.dis : ""), icte = !!disi && (ad.startsWith("top:") || ad === "body:" + s.body); // dış giyimin altında kalan üst
      if (icte && ((k === "uzak" || k === "yakin") && !DIS_KOLSUZ.has(disi) || DIS_KAPALI.has(disi) && !UZUN.has(s.body) && ["govde", "yaka", "boyunluk"].includes(k))) return; // içteki kol, kapalı dışta da gövde taşmaz
      const kabanAlti = disi === "kaban" && icte, orter = Math.max(ORTER[s.body] || 0, ORTER[s.dis] || 0);
      const [x0, y0, tablo, sat] = d, R_ = k === "el" && ad.startsWith("hand:") ? { ...P, ten: elRenk } : P; kat++;
      sat.split("|").forEach((str, j) => {
        const y = y0 + j; if (kabanAlti && k === "govde" && y > 44) return; if (k === "alt" && s.dis === "kaban" && y < 75) return; if (k === "alt" && (ETEK.has(ad) ? y <= (orter ? orter + (ad !== "bottom:uzunetek" ? 5 : 0) : -99) : y > paca)) return;
        const sac = k === "sac" || k === "sacarka";
        for (let i = 0; i < str.length; i++) {
          const no = V.sira[str[i]]; if (no === undefined) continue;
          const xx = x0 + i; if (sac && y < kesik(xx)) continue;
          const t = tablo[no], ar = kay === null ? ETLI[e][y + Y0]?.[xx] : null, son = ar ? ar[1] : xx + (kay || 0);
          for (let hx = ar ? ar[0] : son; hx <= son; hx++) {
          const q = kutu(hx, y);
          if (hx < -X0 || hx >= W - X0 || q < 0 || q >= n) continue;
          if (t[1] !== -1) { pal[q] = typeof t[1] === "string" ? R_[t[1]] : sabit[t[1]]; z[q] = kat * 64 + t[2]; }
          const r = t[0];
          renk[q] = typeof r === "string" ? oku(r) : (typeof r[0] === "string" ? R_[r[0]] : sabit[r[0]]).r[r[1]];
          kn[q] = t[3]; det[q] = t[4];
          if (sac && !t[3] && kes > -99 && (y === kesik(xx) || y < kesik(xx - 1) || y < kesik(xx + 1))) { renk[q] = pal[q].r[6]; kn[q] = 1; }
          if (k === "alt" && y === paca && !ETEK.has(ad) && !t[3]) { renk[q] = pal[q].r[6]; kn[q] = 1; det[q] = 0; }
          }
        }
      });
    }));
    // son rötuş: iç dikişler yumuşar, açık kumaşta kontur solar, üstteki parça alttakine gölge düşürür
    const c = renk.slice();
    for (let q = 0; q < n; q++) {
      const p = pal[q]; if (!renk[q] || !p) continue;
      const kom = [q - 1, q + 1, q - W, q + W];
      if (kn[q]) {
        const dis = kom.map(r => !renk[r]), disVar = dis.some(Boolean), yab = kom.some(r => renk[r] && pal[r] && pal[r] !== p);
        if (!disVar && !yab) c[q] = p.L > .3 ? p.r[1] : p.r[0];
        else if (!disVar && !p.ten) c[q] = kar(p.r[6], p.r[1], p.L > .35 ? .3 : 0);
        else if (disVar && p.L > .55 && (dis[0] || dis[2])) c[q] = kar(p.r[6], p.r[1], .28);
      } else if (!det[q]) {
        const a = q - W, b = q - 2 * W, sol = q - 1;
        const g = r => r >= 0 && pal[r] && z[r] > z[q] && pal[r] !== p;
        if (g(a)) c[q] = kar(renk[q], p.r[1], .85); else if (g(b)) c[q] = kar(renk[q], p.r[1], .45); else if (g(sol)) c[q] = kar(renk[q], p.r[1], .45);
      }
    }
    return { c, eksik };
  }

  const boya = (c) => {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), im = g.createImageData(W, H);
    c.forEach((v, q) => { if (v) { im.data[q * 4] = v[0]; im.data[q * 4 + 1] = v[1]; im.data[q * 4 + 2] = v[2]; im.data[q * 4 + 3] = 255; } });
    g.putImageData(im, 0, 0);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    c.forEach((v, q) => { if (v) { const x = q % W, y = (q - x) / W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
    return { cv, x0, y0, x1, y1 };
  };
  const resimler = new Map();
  const sakla = (k, f) => { if (resimler.has(k)) return resimler.get(k); const v = f(); resimler.set(k, v); if (resimler.size > 300) resimler.delete(resimler.keys().next().value); return v; };
  // 1:1 çizilmiş avatar: { cv, x0..y1 } (dolu kısmın sınırları)
  const resim = (av) => sakla(JSON.stringify(av), () => { const r = ciz(av); return r && boya(r.c); });
  const esya = (yuva, ad) => sakla("#" + yuva + ad, () => { const r = ciz({}, "erkek", false, (yuva === "pelerin" || yuva === "dis" ? "body" : yuva) + ":" + ad); return r && r.c.some(Boolean) ? boya(r.c) : null; });

  // Avatarı (x, y) köşeli, 64k x 124k'lık kutuya basar. Gövde ortalanır; asa, olta gibi yana taşan eşya kutuya sığacak kadar kaydırılır.
  function bas(ctx, av, x, y, k, { golge = false, ayna = false, sabit = false } = {}) {
    const r = resim(av); if (!r) return false;
    const kay = sabit ? 5 : Math.max(-r.x0, Math.min(5, W - 1 - r.x1));
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, y); ctx.scale(k, k);
    if (ayna) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.translate(kay, 0);
    if (golge) { ctx.fillStyle = "rgba(0,0,0,.32)"; [[18, 28, 97], [18, 28, 98], [1, 42, 99], [3, 40, 100], [10, 32, 101]].forEach(([a, b, s]) => ctx.fillRect(a + X0, s + Y0, b - a, 1)); }
    ctx.drawImage(r.cv, 0, 0); ctx.restore(); return true;
  }

  window.AvatarYeni = { disKapali: id => DIS_KAPALI.has(id), altiKapatir: id => PANTLI.has(id) || UZUN.has(id), hazir: hazirla, ciz, resim, esya, bas, W, H, X0, Y0 };
})();
