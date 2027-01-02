// SİFON NÖBETÇİLERİ: sitenin otomatik karakterleri (Gürkan, 1 Ocak 2027). 15 karakter, 3 tablo. Firestore'a HİÇBİR ŞEY yazmaz:
// hangi gün hangi dakikayı dolduracakları tarihten hesaplanır, herkes aynı tabloyu görür. Hepsini kaldırmak için ACIK = false yap.
// Profillerindeki çark (⚙️, dokununca "otomatik karakter") ve güncelleme notu ne olduklarını söyler, kaldırma.
// usersById ve tablo listesine "sayılmayan" alan olarak eklenirler: kimliğiyle okunur ama Object.keys'te çıkmaz;
// bu yüzden En iyiler, oyuncu sayısı, ölçüm, arama ve rulo konsolunda kendiliğinden yer almazlar.
(() => {
  "use strict";
  const ACIK = true;
  const BAS = Date.UTC(2027, 0, 1, 14, 30), TR = 3 * 3600e3, GUN = 86400000; // ilk kutu 1 Ocak 2027 17:30'dan sonra
  const ARA_30 = Date.UTC(2027, 0, 2, 13, 20), ara = (t) => (t < ARA_30 ? 25 : 30) * 60000; // iki kutu arası en az 30 dakika (oyuncularla aynı); 2 Ocak 2027 16:20'den önceki kutular kaybolmasın diye eski 25'le hesaplanır
  // saat: en çok geldiği saatler · adet: günde en az / en çok kutu · g: avatar.giy = mağaza eşyaları
  const kiz = (o) => ({ govde: "kadin", kilo: "zayif", lashes: "var", facial: "yok", head: "yok", glasses: "yok", makeup: "allik", eyes: "normal", brows: "ince", mouth: "gulumseme", kulaklik: "yok", accBoyun: "yok", accKupe: "yok", accCanta: "yok", accEl: "yok", ...o });
  const erkek = (o) => ({ govde: "erkek", kilo: "zayif", lashes: "yok", facial: "yok", head: "yok", glasses: "yok", makeup: "yok", eyes: "normal", brows: "normal", mouth: "gulumseme", kulaklik: "yok", accBoyun: "yok", accKupe: "yok", accCanta: "yok", accEl: "yok", ...o });
  const TABLOLAR = [
    { ad: "Road98", uye: [
      { id: "ayca", ad: "ayça_24", renk: "#ff6fae", motto: "Sıra bende, telefonu şarja takın.", saat: [8, 9, 13, 22, 23], adet: [7, 11],
        av: kiz({ skin: "#f9d0b9", hair: "dalgali", hairColor: "#a0522d", eyeColor: "#2fa84f", makeup: "ikisi", top: "crop", topColor: "#ffffff", bottom: "kot", bottomColor: "#3b5ba5", shoes: "#ffffff", shoeStyle: "kanvas" }), giy: { body: "kotCeket", bottom: "ispanyolPaca", feet: "platformBot", ear: "halkaKupe", face: "damlaGozluk" } },
      { id: "fenasi", ad: "fenasi", renk: "#ff9500", motto: "Gazetenin bulmacası bitmeden çıkmam.", saat: [6, 7, 8, 12, 18], adet: [7, 10],
        av: erkek({ skin: "#e0a47e", hair: "kisa", hairColor: "#9e9e9e", kilo: "etli", facial: "biyik", brows: "kalin", mouth: "duz", top: "kazak", topColor: "#682639", bottom: "pantolon", bottomColor: "#a2845e", shoes: "#2b2b33" }), giy: { body: "baklavaKazak", head: "fotrSapka", hand: "gazete", feet: "makosen", bottom: "kadifePant" } },
      { id: "avon", ad: "avonkataloğu", renk: "#af52de", motto: "Bu sayfada yüzde kırk indirim var.", saat: [10, 11, 14, 15, 20], adet: [7, 11],
        av: kiz({ skin: "#f2c1b0", hair: "kakul", hairColor: "#e6c35c", kilo: "etli", makeup: "ikisi", top: "bluz", topColor: "#ffb6d9", bottom: "etek", bottomColor: "#682639", shoeStyle: "topuklu", shoes: "#ff3b30" }), giy: { body: "leoparGomlek", neck: "inciKolye", ear: "elmasKupe", kemer: "belCantasi" } },
      { id: "ismail", ad: "ismailVK", renk: "#007aff", motto: "Ben size dönerim.", saat: [9, 12, 17, 21, 0], adet: [8, 12],
        av: erkek({ skin: "#c68642", hair: "yanayatik", hairColor: "#141010", facial: "sakal", brows: "kalin", mouth: "sirit", top: "tisort", topColor: "#2b2b33", bottom: "esofman", bottomColor: "#2b2b33", shoes: "#ffffff" }), giy: { body: "retroEsofman", bottom: "seritliEsofman", neck: "kubaZincir", feet: "yuksekSpor", hand: "telefon" } },
      { id: "ottoman", ad: "ottomancafe", renk: "#a2845e", motto: "Şekerli mi, orta mı?", saat: [7, 10, 15, 16, 19], adet: [7, 11],
        av: kiz({ skin: "#e0a47e", hair: "topuz", hairColor: "#3b2a20", eyeColor: "#4a2e1d", top: "bluz", topColor: "#b6f0d9", bottom: "uzunetek", bottomColor: "#682639", shoeStyle: "bot", shoes: "#2b2b33" }), giy: { body: "asciOnluk", hand: "kahve", ear: "yildizKupe", head: "ressamSapka" } },
      { id: "yay", ad: "yayburcu", renk: "#00c8d7", motto: "Merkür geriliyordu, ondan uzun sürdü.", saat: [1, 2, 13, 22, 23], adet: [7, 11],
        av: kiz({ skin: "#8d5524", hair: "afro", hairColor: "#3b2a20", eyes: "iri", makeup: "ruj", top: "askili", topColor: "#c9b6ff", bottom: "pileli", bottomColor: "#7b5cff", shoeStyle: "bot", shoes: "#2b2b33" }), giy: { body: "batikTisort", bottom: "parasutPant", neck: "civiliTasma", ear: "simsekKupe", feet: "postalBot", pelerin: "melekKanat" } }
    ] },
    { ad: "Kent Ormanı", uye: [
      { id: "pelin", ad: "pelin0", renk: "#34c759", motto: "Sıfırı ben seçmedim, diğerleri alınmıştı.", saat: [8, 12, 16, 21, 22], adet: [8, 12],
        av: kiz({ skin: "#ffe5d2", hair: "ikiorgu", hairColor: "#ff3b30", makeup: "cil", eyeColor: "#2fa84f", top: "kapusonlu", topColor: "#34c759", bottom: "sort", bottomColor: "#3b5ba5", shoes: "#aaff00" }), giy: { head: "kurbagaSapka", bottom: "kotSort", feet: "neonSpor", hand: "kalpBalon" } },
      { id: "metalci", ad: "metallica_enjoyer", renk: "#ff3b30", motto: "Kapıyı riff ile çalın.", saat: [0, 1, 2, 18, 23], adet: [8, 12],
        av: erkek({ skin: "#f9d0b9", hair: "uzun", hairColor: "#141010", facial: "keci", brows: "catik", mouth: "duz", top: "tisort", topColor: "#2b2b33", bottom: "kot", bottomColor: "#2b2b33", shoeStyle: "bot", shoes: "#2b2b33", gitarRenk: "#c1121f" }), giy: { body: "derict", bottom: "siyahYirtik", pelerin: "elektroGitar", feet: "postalBot", kemer: "civiliKemer", eldiven: "parmaksizEldiven" } },
      { id: "detal", ad: "detalmick", renk: "#ffe600", motto: "Tek tek satılır, toptan yok.", saat: [9, 11, 14, 17, 20], adet: [7, 11],
        av: erkek({ skin: "#a8693b", hair: "kazinmis", hairColor: "#141010", facial: "keci", top: "tisort", topColor: "#ffe600", bottom: "pantolon", bottomColor: "#a2845e", shoes: "#ff9500" }), giy: { body: "poloTisort", bottom: "kargoPant", head: "tersSapka", kemer: "belCantasi", hand: "kaykay", feet: "damaliSpor" } },
      { id: "radyo", ad: "radyokafa", renk: "#7b5cff", motto: "Şimdi yayına bağlanıyoruz, cızırtı normal.", saat: [3, 4, 13, 19, 22], adet: [7, 11],
        av: kiz({ skin: "#f2c1b0", hair: "wolfcut", hairColor: "#00f0ff", eyes: "uykulu", mouth: "duz", glasses: "yuvarlak", kulaklik: "var", headColor: "#ff00aa", top: "cizgili", topColor: "#7b5cff", bottom: "kot", bottomColor: "#2b2b33", shoeStyle: "kanvas", shoes: "#ff00aa" }), giy: { body: "yirtikKazak", bottom: "ekosePant", hand: "kasetcalar", ear: "zarKupe" } }
    ] },
    { ad: "Şırfıntı", uye: [
      { id: "dogalgaz", ad: "doğalgazborusu", renk: "#ffcc00", motto: "Kaçak yok, kontrol ettim.", saat: [6, 7, 11, 17, 21], adet: [7, 11],
        av: erkek({ skin: "#c68642", hair: "kisa", hairColor: "#3b2a20", kilo: "etli", facial: "biyik", brows: "kalin", mouth: "sirit", top: "tisort", topColor: "#ffe600", bottom: "pantolon", bottomColor: "#3b5ba5", shoeStyle: "bot", shoes: "#a2845e" }), giy: { body: "oduncuGomlek", bottom: "kargoPant", head: "kisaBere", kemer: "aletKemer", hand: "pompa" } },
      { id: "morina", ad: "morinaksokal", renk: "#00b3ff", motto: "Bugün deniz tuzlu, ben daha tuzlu.", saat: [5, 6, 12, 19, 23], adet: [8, 12],
        av: kiz({ skin: "#f9d0b9", hair: "mullet", hairColor: "#ff00aa", eyes: "mutlu", makeup: "ruj", mouth: "dil", top: "atlet", topColor: "#007aff", bottom: "tayt", bottomColor: "#000080", shoeStyle: "bot", shoes: "#ffe600" }), giy: { body: "yagmurluk", head: "balikciSapka", feet: "cizme", ear: "denizYildizi" } },
      { id: "tupras", ad: "tüpraşhissesi", renk: "#5ad05a", motto: "Yatırım tavsiyesi değildir, tuvalet molasıdır.", saat: [9, 10, 13, 18, 0], adet: [8, 12],
        av: erkek({ skin: "#ffe5d2", hair: "ortadan", hairColor: "#6b4423", glasses: "gozluk", mouth: "acik", top: "takim", topColor: "#2b2b33", bottom: "pantolon", bottomColor: "#2b2b33", shoes: "#2b2b33" }), giy: { neck: "kravat", bottom: "cizgiliPant", feet: "makosen", hand: "telefon" } },
      { id: "piknik", ad: "pikniktüpü", renk: "#ff5c2b", motto: "Çay demlendi, gelirken şeker alın.", saat: [10, 14, 16, 17, 20], adet: [7, 11],
        av: erkek({ skin: "#e0a47e", hair: "kel", kilo: "etli", facial: "sakal", hairColor: "#6b4423", mouth: "gulumseme", top: "atlet", topColor: "#ffffff", bottom: "sort", bottomColor: "#34c759", shoeStyle: "sandalet", shoes: "#a2845e", hawaiiRenk: "#ff7840" }), giy: { body: "hawaii", head: "hasirSapka", bottom: "ekoseBermuda", feet: "corapTerlik" } },
      { id: "priapos", ad: "priaposanot", renk: "#d98cff", motto: "Efsaneler de sıra bekler.", saat: [1, 3, 15, 22, 23], adet: [7, 11],
        av: erkek({ skin: "#f2c1b0", hair: "mohikan", hairColor: "#aaff00", brows: "catik", eyes: "kirp", mouth: "sirit", top: "atlet", topColor: "#2b2b33", bottom: "kot", bottomColor: "#3b5ba5", shoeStyle: "bot", shoes: "#2b2b33" }), giy: { body: "kotYelek", bottom: "yamaliKot", face: "pikselGozluk", neck: "zincir", feet: "kovboyCizme", kemer: "cuzdanZinciri" } }
    ] }
  ];

  const p2 = (n) => String(n).padStart(2, "0"), dk = (m) => p2(Math.floor(m / 60)) + ":" + p2(m % 60);
  const KISI = {}, TABLO = {}; // kimlik -> kayıt
  if (ACIK) for (const t of TABLOLAR) {
    const id = "nb_" + t.uye[0].id; TABLO[id] = { name: t.ad, ownerUid: id, createdAt: BAS, sure: 0, gun: 0, bas: BAS, ilk: 0 };
    for (const u of t.uye) KISI["nb_" + u.id] = { name: u.ad.toLocaleLowerCase("tr"), color: u.renk, motto: u.motto, avatar: u.av, equipped: u.giy, createdAt: BAS, tablolar: [id], nobetci: true, acikGun: { say: 0, en: 0, hs: false }, _plan: u, _tablo: id };
  }
  // Tohumlu rastgele: aynı karakter + aynı gün = herkeste aynı sonuç
  function rasgele(yazi) {
    let h = 2166136261; for (const c of yazi) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h >>>= 0;
    return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gunPlani(uid, gun) { // o günün kutu zamanları (ms)
    const { _plan: p } = KISI[uid], r = rasgele(uid + ":" + gun), n = p.adet[0] + Math.floor(r() * (p.adet[1] - p.adet[0] + 1)), l = [];
    for (let i = 0; i < n; i++) { const saat = r() < .7 ? p.saat[Math.floor(r() * p.saat.length)] : 8 + Math.floor(r() * 16); l.push((saat * 60 + Math.floor(r() * 60)) * 60000 + Math.floor(r() * 50000)); }
    return l.map(x => gun * GUN - TR + x).filter(x => x >= BAS);
  }
  // Açılış kutuları: tablo boş görünmesin diye 12-15 kutu dolu başlar (Gürkan). Tarihleri yok; gün sayısına ve son olaylara girmez.
  function acilis(id, uyeler) {
    const r = rasgele(id + ":acilis"), n = 12 + Math.floor(r() * 4), l = [], dolu = new Set();
    for (let i = 0; l.length < n; i++) { const u = uyeler[i % uyeler.length], s = KISI[u]._plan.saat, k = dk(s[Math.floor(r() * s.length)] * 60 + Math.floor(r() * 60)); if (!dolu.has(k)) { dolu.add(k); l.push({ t: BAS, k, u, acilis: true }); } }
    return l;
  }
  // Tablonun başından şu ana kadarki kutuları, sırayla: [{t, k: "10:05", u}]
  const bellek = {}; let sonDakika = -1;
  function kutular(id) {
    const simdi = Date.now(), dakika = Math.floor(simdi / 60000), b = bellek[id]; if (b && b.dakika === dakika) return b.l;
    const uyeler = Object.keys(KISI).filter(u => KISI[u]._tablo === id), ham = [], l = acilis(id, uyeler), dolu = new Set(l.map(x => x.k)), son = {};
    for (let g = Math.floor((BAS + TR) / GUN); g <= Math.floor((simdi + TR) / GUN); g++) for (const u of uyeler) for (const t of gunPlani(u, g)) if (t <= simdi) ham.push({ t, u });
    ham.sort((a, b) => a.t - b.t || (a.u < b.u ? -1 : 1));
    for (const x of ham) {
      const k = dk(Math.floor((x.t + TR) % GUN / 60000)); if (dolu.has(k) || x.t - (son[x.u] || 0) < ara(x.t)) continue; // dakika doluysa o sefer boş döner
      dolu.add(k); son[x.u] = x.t; l.push({ t: x.t, k, u: x.u });
    }
    bellek[id] = { dakika, l };
    for (const u of uyeler) KISI[u].acikGun = gunler(l.filter(x => x.u === u));
    return l;
  }
  function gunler(l) { const g = {}; let hs = false; for (const x of l) { if (x.acilis) continue; const d = Math.floor((x.t + TR) / GUN); g[d] = (g[d] || 0) + 1; if ([0, 6].includes(new Date(x.t + TR).getUTCDay())) hs = true; } return { say: Object.keys(g).length, en: Math.max(0, ...Object.values(g)), hs }; }
  const harita = (id) => Object.fromEntries(kutular(id).map(x => [x.k, x.u]));

  // Son olaylar: SADECE kutu doldurarak gerçekten kazandıkları rozetler. hesap(uid, harita, gunler) -> [{id, name, rarity, etiket}]
  let olayBellek = { dakika: -1, l: [] };
  function olaylar(hesap) {
    const dakika = Math.floor(Date.now() / 60000); if (olayBellek.dakika === dakika) return olayBellek.l;
    const SIRA = ["yaygin", "nadir", "epik"], sinir = Date.now() - 2 * GUN, hepsi = [];
    for (const id in TABLO) {
      const l = kutular(id), m = {}, benim = {}, var_ = {}; let i = 0;
      for (; i < l.length && (l[i].acilis || l[i].t < sinir); i++) { m[l[i].k] = l[i].u; (benim[l[i].u] ||= []).push(l[i]); }
      for (const u in benim) var_[u] = new Set(hesap(u, m, gunler(benim[u])).map(b => b.id));
      for (; i < l.length; i++) {
        const { t, k, u } = l[i]; m[k] = u; (benim[u] ||= []).push(l[i]); var_[u] ||= new Set();
        const yeni = hesap(u, m, gunler(benim[u])).filter(b => !var_[u].has(b.id)); yeni.forEach(b => var_[u].add(b.id));
        const b = yeni.sort((x, y) => SIRA.indexOf(y.rarity) - SIRA.indexOf(x.rarity))[0]; // bir kutuda birkaç rozet gelirse en nadiri yazılır
        if (b) hepsi.push({ uid: u, name: KISI[u].name, color: KISI[u].color, type: "badge", text: `"${b.name}" rozetini kazandı (${b.etiket})`, createdAt: t });
      }
    }
    olayBellek = { dakika, l: hepsi.sort((a, b) => b.createdAt - a.createdAt).slice(0, 4) }; // en çok 4 satır: gerçek oyuncuların olayları kaybolmasın
    return olayBellek.l;
  }

  const ekle = (hedef, kaynak) => { for (const id in kaynak) Object.defineProperty(hedef, id, { value: kaynak[id], enumerable: false, configurable: true, writable: true }); return hedef; };
  window.Nobetci = {
    kisiler: () => Object.keys(KISI), mi: (u) => !!KISI[u], tabloMu: (id) => !!TABLO[id], tablolar: () => Object.keys(TABLO), adlar: () => [...Object.values(KISI), ...Object.values(TABLO)].map(x => x.name),
    kisiEkle: (m) => ekle(m, KISI), tabloEkle: (m) => ekle(m, TABLO), harita, olaylar,
    haritasi: (u) => harita(KISI[u]._tablo), kutuSay: (u) => kutular(KISI[u]._tablo).filter(x => x.u === u).length,
    // Yeni dakikada true: ekran tazelensin
    yeniDakika() { const d = Math.floor(Date.now() / 60000); if (d === sonDakika) return false; sonDakika = d; return true; }
  };
  // Profildeki çark: dokununca ne olduğu yazar
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-nb-cark]"); if (!b) return;
    const y = b.nextElementSibling, ac = y.hidden; y.hidden = !ac; b.setAttribute("aria-expanded", String(ac));
  });
})();
