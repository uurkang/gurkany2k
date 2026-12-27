/* Yeni piksel avatar (yan duran, 100 piksel). Parçaların çizimi avatar-parca.js'te (araclar/avatar/cikar.py üretir),
   burada sadece üst üste dizilir, renklendirilir ve gölgeleri düşürülür. Şimdilik SADECE yönetici önizlemesinde. */
(() => {
  "use strict";
  // Tuval ölçüsü: x -5..54, y -19..104
  const X0 = 5, Y0 = 19, W = 60, H = 124;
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
  const SIRA = ["arka", "sacarka", "tenuzak", "uzak", "bacak", "ayak", "alt", "ayakust", "tenboyun", "govde", "yaka", "boyunluk", "canta", "elarka", "tenyakin", "yakin", "el", "tenkafa", "yuz", "sac", "yuzust", "sacust", "sapka", "kupe"];
  const YUVA = ["ten:beden", "shoeStyle", "bottom", "feet", "top", "body", "acc", "neck", "hand", "makeup", "eyes", "brows", "mouth", "facial", "glasses", "hair", "face", "head", "ear"];
  const USTU_ACIK = new Set(["gecePelerin", "elfPelerin", "kralPelerin", "ruloPelerin"]); // altındaki üst görünür
  const OZEL = new Set(["sapka", "bere", "bandana", "toka", "cicek", "tac", "kedi", "tavsan"]); // mağazada satılmayan temel başlıklar
  const PANTLI = new Set(["pijama", "tesisatciTulum", "hayaletTulum", "noelKostum", "cinKostum"]); // kendi pantolonu olan kostüm
  const UZUN = new Set(["kardanAdam"]);           // bacakları kapatan kostüm
  const PACA = { cinAyakkabi: 82, sandalet: 89, bot: 75, noelBot: 75, topuklu: 83, kanvas: 83, cizme: 75, tuyluAyak: 87 }; // pantolon bu satırda biter

  const ETEK = new Set(["bottom:sort", "bottom:etek", "bottom:pileli", "bottom:uzunetek", "manken:alt"]); // paçası kesilmez
  const ORTER = { bornoz: 72, asciOnluk: 71, yagmurluk: 66, kahramanTunik: 66, zirh: 63 }; // uzun üst: etek bu satıra kadar gizlenir, yandan taşmaz
  const KES = { noelSapka: 8, cinSapka: 7, sapka: 8, bere: 8, sarik: 8, bone: 7, kovboy: 6, silindir: 6, asciSapka: 8, ruloSapka: 5, tesisatciSapka: 7, kahramanSapka: 7, soganKask: 21, kareKafa: 21, uzayKask: 22, hasirSapka: 6, buyucuSapka: 6, dedektif: 7, balikciSapka: 8, korsanSapka: 6, samurayKask: 7, agacSapka: 7 };       // şapkanın altında kalan saç bu satırın üstünde çizilmez

  // Avatar kaydı -> çizilecek parça adları + henüz çizilmemiş olanlar
  function parcalar(av) {
    const s = av.shop || {}, l = ["ten:beden"], eksik = [], ek = (yuva, ad) => {
      if (!ad || ad === "yok" || (yuva === "hair" && ad === "kel")) return;
      const k = yuva + ":" + ad; varMi(k) ? l.push(k) : eksik.push(k);
    };
    if (s.feet) ek("feet", s.feet); else ek("shoeStyle", av.shoeStyle);
    const ustVar = !s.body || USTU_ACIK.has(s.body), elbise = ustVar && (av.top === "elbise" || av.top === "askili"); // elbisenin altına pantolon çizilmez
    if (!UZUN.has(s.body) && !PANTLI.has(s.body) && !elbise) ek("bottom", av.bottom);
    if (ustVar) ek("top", av.top);
    ek("body", s.body);
    if (!((av.acc === "kolye" || av.acc === "atki") && s.neck) && !(av.acc === "kupe" && s.ear) && !(av.acc === "kagit" && s.hand)) ek("acc", av.acc);
    ek("neck", s.neck); ek("hand", s.hand);
    ek("makeup", av.makeup); ek("eyes", av.eyes); ek("lashes", av.lashes); ek("brows", av.brows); ek("facial", av.facial); ek("mouth", av.mouth);
    if (!s.face) ek("glasses", av.glasses);
    ek("hair", av.hair); ek("face", s.face);
    s.head ? ek("head", s.head) : ek("head", av.head);
    ek("ear", s.ear);
    // çizilmemiş kıyafetin yerine boş manken
    const yok = (...y) => eksik.some(k => y.includes(k.split(":")[0]));
    if (yok("top") || (yok("body") && !l.some(k => k.startsWith("top:")))) l.push("manken:ust");
    if (yok("bottom")) l.push("manken:alt");
    if (yok("shoeStyle", "feet")) l.push("manken:ayak");
    return { l, eksik };
  }

  function ciz(av, govde) {
    if (!hazirla()) return null;
    const e = govde === "kadin" ? 0 : 1, { l, eksik } = parcalar(av), n = W * H;
    const renk = new Array(n), pal = new Array(n), z = new Int32Array(n), kn = new Uint8Array(n), det = new Uint8Array(n);
    const P = {
      ten: ten(av.skin), ust: kumas(av.topColor || "#682639"), alt: kumas(av.bottomColor || "#2b2b33"), ayak: kumas(av.shoes || "#2b2b33"),
      sac: kumas(av.hairColor || "#3b2a20", .46), baslik: kumas(av.headColor || "#ff3b30"), goz: kumas(av.eyeColor || "#2a7fff"), kas: null
    };
    P.kas = P.sac; P.dudak = kumas(av.makeup === "ruj" || av.makeup === "ikisi" ? "#d8203f" : "#7c2c30");
    const s = av.shop || {}, paca = PACA[s.feet || av.shoeStyle] || 89;
    const kes = KES[s.head || av.head] ?? -99, kesik = x => kes + Math.round(Math.max(10 - x, x - 32, 0) * .9); // şapkadan taşan saç yuvarlak iner
    let kat = 0;
    // uzun etek çizmenin üstüne iner
    const sira = l.includes("bottom:uzunetek") ? SIRA.flatMap(k => k === "alt" ? ["ayakust", "alt"] : k === "ayakust" ? [] : [k]) : SIRA;
    sira.forEach(k => l.forEach(ad => {
      const v = V.parca[ad][k]; if (!v) return;
      const d = v[e] || v[0]; if (!d) return;
      const [x0, y0, tablo, sat] = d; kat++;
      sat.split("|").forEach((str, j) => {
        const y = y0 + j; if (k === "alt" && (ETEK.has(ad) ? y <= (ORTER[s.body] ? ORTER[s.body] + (ad !== "bottom:uzunetek" && s.body !== "zirh" ? 5 : 0) : -99) : y > paca)) return;
        const sac = k === "sac" || k === "sacarka";
        for (let i = 0; i < str.length; i++) {
          const no = V.sira[str[i]]; if (no === undefined) continue;
          const xx = x0 + i; if (sac && y < kesik(xx)) continue;
          const t = tablo[no], q = kutu(x0 + i, y);
          if (x0 + i < -X0 || x0 + i >= W - X0 || q < 0 || q >= n) continue;
          if (t[1] !== -1) { pal[q] = typeof t[1] === "string" ? P[t[1]] : sabit[t[1]]; z[q] = kat * 64 + t[2]; }
          const r = t[0];
          renk[q] = typeof r === "string" ? oku(r) : (typeof r[0] === "string" ? P[r[0]] : sabit[r[0]]).r[r[1]];
          kn[q] = t[3]; det[q] = t[4];
          if (sac && !t[3] && kes > -99 && (y === kesik(xx) || y < kesik(xx - 1) || y < kesik(xx + 1))) { renk[q] = pal[q].r[6]; kn[q] = 1; }
          if (k === "alt" && y === paca && !ETEK.has(ad) && !t[3]) { renk[q] = pal[q].r[6]; kn[q] = 1; det[q] = 0; }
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

  // Tuvale 1:1 basar; büyütmeyi CSS (image-rendering: pixelated) ya da drawImage yapar
  function tuval(av, govde, golge = true) {
    const r = ciz(av, govde); if (!r) return null;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), im = g.createImageData(W, H);
    const nokta = (q, a, o) => { im.data[q * 4] = a[0]; im.data[q * 4 + 1] = a[1]; im.data[q * 4 + 2] = a[2]; im.data[q * 4 + 3] = o; };
    if (golge) [[18, 28, 97], [18, 28, 98], [1, 42, 99], [3, 40, 100], [10, 32, 101]].forEach(([a, b, y]) => { for (let x = a; x < b; x++) nokta(kutu(x, y), [0, 0, 0], 80); });
    r.c.forEach((v, q) => { if (v) nokta(q, v, 255); });
    g.putImageData(im, 0, 0);
    cv.eksik = r.eksik; return cv;
  }

  // ---------- örnekler ----------
  const T = { eyes: "uykulu", brows: "normal", mouth: "duz", makeup: "yok", facial: "yok", glasses: "yok", acc: "yok", head: "yok", bottom: "esofman", bottomColor: "#2b2b33", top: "takim", topColor: "#682639", shoeStyle: "bot", shoes: "#2b2b33", hair: "wolfcut", hairColor: "#f4f4f4", eyeColor: "#4a2e1d" };
  const ORNEK = [
    ["Yeis", "erkek", { ...T, skin: "#ffe5d2", shop: { head: "cinSapka", face: "geyikBurnu", body: "yilbasiKazak", neck: "yilbasiAtki", hand: "hediyeCuvali", feet: "cinAyakkabi" } }],
    ["uur", "erkek", { ...T, skin: "#5c3317", hairColor: "#9e9e9e", eyes: "kirp", eyeColor: "#2a7fff", mouth: "gulumseme", makeup: "allik", topColor: "#af52de", shop: { head: "geyikBoynuz", body: "kardanAdam", neck: "karAtki", hand: "kristalKilic" } }],
    ["BAYRULF", "erkek", { ...T, skin: "#ffe5d2", hair: "dalgali", eyeColor: "#8a4fff", mouth: "sirit", top: "bluz", bottom: "pantolon", bottomColor: "#682639", acc: "kolye", shop: { head: "noelSapka", body: "gecePelerin", hand: "buyucuAsa" } }],
    ["nemo", "erkek", { ...T, skin: "#e0a47e", hair: "kel", hairColor: "#141010", shop: { head: "noelSapka", face: "neonGozluk", body: "yilbasiKazak", neck: "karAtki", hand: "altinYuzuk", feet: "noelBot" } }],
    ["schwarskopf", "kadin", { ...T, skin: "#ffe5d2", hair: "uzun", eyeColor: "#a8773a", brows: "catik", mouth: "dil", makeup: "cil", bottom: "pantolon", shop: { head: "cinSapka", ear: "halkaKupe", body: "yilbasiKazak", neck: "yilbasiAtki", feet: "cinAyakkabi" } }],
    ["Carrym", "erkek", { ...T, skin: "#e0a47e", hair: "yanayatik", hairColor: "#ff9500", bottom: "pantolon", shoeStyle: "sandalet", shoes: "#af52de", acc: "canta", shop: { head: "noelSapka", face: "dalgicMaske", ear: "denizYildizi", hand: "altinOlta" } }]
  ];
  const KADIN = new Set(["schwarskopf", "evlul", "tembelizor"]); // düzenleme ekranına beden seçimi gelene kadar

  // ---------- yönetici önizlemesi ----------
  function onizle(oyuncular, etiket) {
    if (!hazirla()) return;
    document.getElementById("avOnizle")?.remove();
    const d = document.createElement("div"); d.id = "avOnizle"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Yeni avatar önizlemesi");
    d.innerHTML = `<style>
      #avOnizle{position:fixed;inset:0;z-index:9999;background:#0b1024;color:#dfe8ff;overflow-y:auto;padding:16px 12px 40px;font-size:14px}
      #avOnizle header{display:flex;gap:12px;align-items:center;justify-content:space-between;max-width:1100px;margin:0 auto 8px}
      #avOnizle h2{font-size:18px;font-weight:700}#avOnizle h3{max-width:1100px;margin:24px auto 8px;font-weight:700;color:#7fe9ff}
      #avOnizle p{max-width:1100px;margin:0 auto;color:#a9b6dc}
      #avOnizle .iz{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
      #avOnizle .kart{background:#7db8e1;border:2px solid #000;display:flex;flex-direction:column;align-items:center}
      #avOnizle canvas{width:120px;height:248px;image-rendering:pixelated;margin:8px 0}
      @media(min-width:640px){#avOnizle .iz{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}#avOnizle canvas{width:180px;height:372px}}
      #avOnizle .ad{align-self:stretch;background:#10183a;padding:6px 8px;text-align:center;flex:1}
      #avOnizle .ad b{display:block}#avOnizle .ad small{display:block;font-size:12px;color:#ffcf6b;overflow-wrap:anywhere}#avOnizle .ad small.tam{color:#8dff9a}
      </style><header><h2>Yeni avatar önizlemesi</h2><button type="button" class="win-btn px-3 py-2 text-xs font-bold text-black">Kapat</button></header>
      <p>Bunu sadece sen görüyorsun. Site hâlâ eski avatarları kullanıyor.</p>`;
    const bolum = (baslik, liste) => {
      const h = document.createElement("h3"); h.textContent = baslik; const iz = document.createElement("div"); iz.className = "iz";
      liste.forEach(([ad, govde, av]) => {
        const cv = tuval(av, govde), k = document.createElement("div"); k.className = "kart";
        const a = document.createElement("div"), b = document.createElement("b"), m = document.createElement("small"); a.className = "ad";
        b.textContent = ad; const ek = cv.eksik.map(etiket); m.textContent = ek.length ? "Çizilecek: " + ek.join(", ") : "Hepsi hazır"; m.className = ek.length ? "" : "tam";
        a.append(b, m); k.append(cv, a); iz.append(k);
      });
      d.append(h, iz);
    };
    bolum("Onayladığın altı karakter", ORNEK);
    // mağaza eşyaları: her biri sade bir karakterde
    const sade = { ...T, eyes: "normal", mouth: "gulumseme", top: "tisort", bottom: "kot", bottomColor: "#3b5ba5", shoeStyle: "kanvas", shoes: "#2b2b33" };
    const magaza = Object.keys(V.parca).filter(k => /^(body|head|hand|face|ear|neck|feet):/.test(k) && !OZEL.has(k.split(":")[1]));
    [["Kostümler", ["body"]], ["Mağaza şapkaları", ["head"]], ["El eşyaları, takılar, ayakkabılar", ["hand", "neck", "ear", "face", "feet"]]].forEach(([b, yer]) =>
      bolum(b, magaza.filter(k => yer.includes(k.split(":")[0])).map((k, i) => {
        const [y, id] = k.split(":"), kd = i % 2;
        return [etiket(k), kd ? "kadin" : "erkek", { ...sade, skin: ["#f9d0b9", "#a8693b", "#ffe5d2", "#e0a47e"][i % 4], hair: kd ? "kakul" : "yanayatik", lashes: kd ? "var" : "yok", hairColor: ["#a0522d", "#141010", "#c9a86a"][i % 3], topColor: ["#ffffff", "#8a93a8", "#3b5ba5"][i % 3], shop: { [y]: id } }];
      })));
    if (oyuncular.length) bolum("Oyuncuların şu anki kıyafetleri", oyuncular.map(o => [o.ad, KADIN.has(o.ad) ? "kadin" : "erkek", o.av]));
    const odak = document.activeElement, kapat = () => { d.remove(); document.removeEventListener("keydown", tus); odak?.focus?.(); };
    const tus = e => { if (e.key === "Escape") kapat(); };
    document.addEventListener("keydown", tus); d.querySelector("button").onclick = kapat;
    document.body.append(d); d.querySelector("button").focus();
  }

  window.AvatarYeni = { ciz, tuval, parcalar: av => hazirla() && parcalar(av), ORNEK, KADIN, onizle, W, H, X0, Y0 };
})();
