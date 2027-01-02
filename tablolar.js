// Piss Post tabloları: Ana Tablo (herkes renkleri görür, notlar üyelere), kullanıcıların kendi tabloları ("sunucular"), davet kodu, süre kuralı, kurucu paneli.
// index.html window.Tablolar.init(api) ile Firebase + yardımcıları verir. Gizliliği asıl sağlayan Firestore kurallarıdır: firestore.rules
//
// Veri: boards/{kurucuUid} {name, ownerUid, createdAt, sure, gun, bas, ilk}  (herkese açık: sadece isim/kurucu/süre/sezon)
//       boards/{id}/minutes/{SS:DD} = 1. sezonun kutuları, boards/{id}/sezon/{n}/minutes/{SS:DD} = sonraki sezonlar (n 1'den başlar)
//       boards/{id}/members/{uid}, /joins/{uid}, /bans/{uid}, /ozel/kod, /ozel/mesaj
//       haritalar/{tabloId | tabloId~n (sezon) | "ana"} {k: {"10:05": uid}, son, at}  (herkese açık vitrin: kim hangi dakikayı doldurmuş; NOT YAZILMAZ)
//       colors/{tabloId~hex} {uid} (özel tablodaki renk kaydı, aynı renk iki kişide olmasın) · colors/{hex} {uid} (Ana Tablo) · users.renkler {tabloId: "#hex"}, users.color = Ana Tablo rengi
//       boardCodes/{KOD} {board}  ·  uyelik/{uid} {tabloId: true} (sadece sahibi okur)  ·  mainMembers/{uid} {minute | kod} (Ana Tablo üyeliği: kutusu olan ya da davet koduyla gelen), mainMembers/_kod {kod}
// Sifon düğmesi: kutu kapılan HER pencerede aynısı (index.html #claimModal ve aşağıdaki emojiSec). bos > hazir > akiyor > bitti
window.Sifon = {
  bekle: (ms) => new Promise(r => setTimeout(r, ms)),
  html: () => `<div class="nt-sifon"><div class="sf-halka"><button type="submit" class="sf-dugme" aria-label="Kilitle ve kaydet"><i class="sf-su" aria-hidden="true"></i><i class="sf-girdap" aria-hidden="true"></i><b>Kilitle</b></button><span class="sf-damla" aria-hidden="true"></span></div><p role="status" class="nt-soluk"></p><button type="button" data-kapat class="sf-vazgec">Vazgeç</button></div>`,
  durum(k, d, { su, renk, bos }) {
    const yazi = k.querySelector(".sf-dugme b");
    k.style.setProperty("--su", su + "%");
    if (!k.classList.contains(d)) { k.classList.remove("bos", "hazir", "akiyor", "bitti"); k.classList.add(d); }
    yazi.textContent = d === "bitti" ? "✓" : "Kilitle"; yazi.style.visibility = d === "akiyor" ? "hidden" : "";
    k.querySelector("[role=status]").textContent = { bos, hazir: "Hazır, sifonu çek!", akiyor: "Sifon çekiliyor...", bitti: "Kilitlendi!" }[d];
    k.querySelector(".sf-damla").innerHTML = d === "bitti" ? Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;background:${i % 2 ? "#37bdf5" : renk}"></i>`).join("") : "";
  },
  get suruyor() { return [...document.querySelectorAll(".nt-sifon.akiyor, .nt-sifon.bitti")].some(k => k.offsetParent); }, // ekranda dönen sifon var mı
};
(() => {
  const SURELER = [
    { v: 0, ad: "Süre yok", acik: "Herkes istediği dakikayı istediği zaman kilitler." },
    { v: 5, ad: "5 dakika", acik: "10:05 kutusu sadece 10:05-10:10 arası kilitlenir." },
    { v: 15, ad: "15 dakika", acik: "10:05 kutusu sadece 10:05-10:20 arası kilitlenir." },
    { v: 30, ad: "30 dakika", acik: "10:05 kutusu sadece 10:05-10:35 arası kilitlenir." },
    { v: 60, ad: "1 saat", acik: "10:05 kutusu sadece 10:05-11:05 arası kilitlenir." }
  ];
  // Sezon: tablo kurulurken seçilen süre dolunca tablo kendiliğinden boş bir sezona geçer, eskisi arşivde kalır (Gürkan, 27 Aralık 2026)
  const SEZONLAR = [{ v: 7, ad: "1 hafta" }, { v: 15, ad: "15 gün" }, { v: 30, ad: "1 ay" }, { v: 90, ad: "3 ay" }, { v: 0, ad: "Süresiz" }], GUN_MS = 86400000;
  const GUNLUK_ODUL = 5; // özel tablolarda günde ilk 5 kutu rulo verir (rulo kasmayı önler)
  const HARF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => api.escapeHtml(s);
  const p2 = (n) => String(n).padStart(2, "0");

  let api = null, uid = null, sira = 0;
  let anaDurum = "yukleniyor"; // yukleniyor | giris | kapali | acik | hata
  let anaBirak = null, listeBirak = null, uyelikBirak = null, tabloBirak = [];
  let liste = {}, listeDurum = "yukleniyor", uyelik = {}, uyelikHazir = false;
  let aktif = null, veri = {}, veriHazir = false, mesaj = "", ilkSecim = false, sonDk = -1;

  let izle = false, harita = null, haritaId = null, haritaBirak = null, haritaT = 0; // üye olmadan bakılan tablo

  // ---------- Sezon hesabı: firestore.rules sezonNo() ile aynı ----------
  let acikSezon = 0, arsiv = false; // açık tablonun gösterilen sezonu (0'dan); arsiv = bitmiş bir sezona bakılıyor
  const sezonNo = (id) => { const t = liste[id]; if (!t) return 0; return t.gun ? (t.ilk || 0) + Math.max(0, Math.floor((Date.now() - t.bas) / (t.gun * GUN_MS))) : t.ilk || 0; };
  const sezonBitis = (id) => { const t = liste[id]; return t?.gun ? t.bas + (sezonNo(id) - (t.ilk || 0) + 1) * t.gun * GUN_MS : 0; };
  const kutular = (id, n) => n ? ["boards", id, "sezon", String(n), "minutes"] : ["boards", id, "minutes"];
  const haritaAdi = (id, n) => n ? `${id}~${n}` : id;
  function kalanYaz(ms) {
    const s = Math.max(0, ms - Date.now()) / 3600e3;
    return s < 1 ? "1 saatten az kaldı" : s < 48 ? `${Math.floor(s)} saat kaldı` : `${Math.floor(s / 24)} gün kaldı`;
  }

  const D = (...yol) => api.fs.doc(api.db, ...yol);
  const C = (...yol) => api.fs.collection(api.db, ...yol);
  const izinYok = (e) => e && e.code === "permission-denied";
  const giris = () => !!(api.user && api.profile);
  const adOf = (u) => api.users[u]?.name || "?";
  const anaAd = () => api.anaAd || "Ana Tablo"; // yönetici değiştirebilir (settings/general.anaAd)
  const kodUret = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => HARF[b % HARF.length]).join("");
  const kodYaz = (k) => k.slice(0, 4) + "-" + k.slice(4);

  // ---------- Arşiv (Gürkan, 2 Ocak 2027) ----------
  // Ana Tablo arşivlenince kilitlenir, tablo listelerinden kalkar; en az enAz kutusu olan üyelerin (ve yöneticinin) arşivinde kaset olarak durur.
  // settings/general.anaArsiv: {at, enAz} = arşivde, false = arşivden çıkarıldı, hiç yoksa ANA_ARSIV geçerli. Özel tabloda arşivlemek = sezonu bitirmek.
  const ANA_ARSIV = { at: Date.UTC(2027, 0, 1, 23, 30), enAz: 15 };
  let anaKaset = false; // Kapsül'de arşivdeki Ana Tablo'ya bakılıyor
  const anaArsivi = () => !api.anaVeri ? null : api.anaArsiv === undefined ? ANA_ARSIV : api.anaArsiv || null;
  const anaBitti = () => !!anaArsivi();
  const anaKasetim = () => !!uid && anaBitti() && anaDurum === "acik" && (api.isAdmin() || api.anaSayi(uid).n >= (anaArsivi().enAz || 0));
  // Ana Tablo arşivdeyken onun yerine açılan tablo
  const anaYerine = (haric) => benimkiler().find(id => id !== haric) || (acikVar ? ACIK : null);

  // ---------- Renkler tabloya özel ----------
  // Ana Tablo rengi users.color'da durur. Özel tabloda renk seçmemiş eski üyeler Ana Tablo renkleriyle görünmeye devam eder.
  const renkOf = (u, id) => { const k = api.users[u]; return (id && k?.renkler?.[id]) || k?.color || null; };
  const renkim = () => (aktif && api.profile?.renkler?.[aktif]) || api.profile?.color || null;
  function doluRenkler(id) {
    if (!id) return Object.entries(api.colorOwners).filter(([, u]) => u !== uid).map(([hex, u]) => ({ hex, ad: adOf(u) }));
    const kisi = new Set();
    for (const u in api.users) { const k = api.users[u]; if (u === id || k.renkler?.[id] || (Array.isArray(k.tablolar) && k.tablolar.includes(id))) kisi.add(u); }
    if (id === aktif) for (const k in veri) if (api.users[veri[k].ownerUid]) kisi.add(veri[k].ownerUid);
    kisi.delete(uid);
    return [...kisi].map(u => ({ hex: String(renkOf(u, id) || "").toLowerCase(), ad: adOf(u) })).filter(d => /^#[0-9a-f]{6}$/.test(d.hex));
  }
  const renkBelge = (id, hex) => D("colors", id + "~" + hex.slice(1));
  async function renkAl(id, hex) {
    if (!id) return api.anaRenkYaz(hex);
    await api.fs.runTransaction(api.db, async (tx) => {
      const ben = D("users", uid), eski = (await tx.get(ben)).data()?.renkler?.[id], s = await tx.get(renkBelge(id, hex));
      if (s.exists() && s.data().uid !== uid) throw new Error("RENK_DOLU");
      const e = eski && eski !== hex ? await tx.get(renkBelge(id, eski)) : null;
      if (!s.exists()) tx.set(renkBelge(id, hex), { uid });
      if (e?.exists() && e.data().uid === uid) tx.delete(renkBelge(id, eski));
      tx.update(ben, { ["renkler." + id]: hex });
    });
  }
  // Pencereyi açar, seçilen rengi kaydeder. Vazgeçerse null döner.
  async function renkIste(id, ad) {
    for (;;) {
      const hex = await window.RenkSec.ac({ baslik: "RENGİNİ SEÇ", aciklama: `"${ad}" tablosunda kutuların bu renkte olacak. Çizili renkler dolu.`, renkler: api.hazirRenkler, dolu: doluRenkler(id),
        secili: (id && api.profile?.renkler?.[id]) || api.profile?.color });
      if (!hex) return null;
      try { await renkAl(id, hex); return hex; }
      catch (e) { api.playSfx("error"); if (e?.message !== "RENK_DOLU") throw new Error("Renk kaydedilemedi, tekrar dene."); await api.dialog({ title: "RENK DOLDU", message: "Bu rengi az önce başkası aldı, başka bir renk seç." }); }
    }
  }
  // Kutu doldurmadan önce: rengi olmayan (yeni hesap) kişiye sorar
  async function renkHazirla() { return renkim() || renkIste(aktif, aktif ? liste[aktif]?.name || "" : anaAd()); }
  const RENK_YOK = "Devam etmek için bir renk seçmelisin.";

  // ---------- Süre kuralı (Türkiye saati, sunucu kuralıyla aynı hesap) ----------
  // Herkese açık tabloda herkes kendi yerel saatini kullanır (yurt dışı da oynasın); sunucu kuralı dakikayı saat dilimine bakmadan denetler
  const simdiDk = () => { if (herkese()) { const y = new Date(); return y.getHours() * 60 + y.getMinutes(); } const d = new Date(Date.now() + 3 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
  const keyDk = (k) => +k.slice(0, 2) * 60 + +k.slice(3, 5);
  const dkYaz = (m) => { m = (m + 1440) % 1440; return p2(Math.floor(m / 60)) + ":" + p2(m % 60); };
  const sure = () => herkese() ? ACIK_SURE : (aktif && liste[aktif]?.sure) || 0;
  const acikMi = (key) => { const s = sure(); return !s || (simdiDk() - keyDk(key) + 1440) % 1440 <= s; };
  const araligi = (key) => `${key}-${dkYaz(keyDk(key) + sure())}`;

  // ---------- Herkese açık tablo ----------
  // Belge: acik/{hafta} → k.{dakika} = {u: uid, e: emoji, c: renk}, son. Not YOK, sadece hazır emoji. Her pazartesi 00:00'da (Türkiye) yeni belge = boş tablo.
  // Haftalık kutu sınırı yok (Gürkan, 31 Aralık 2026); acik/{hafta}/kisi/{uid} = {n: kutu sayısı, t: son kutu, 30 dakika bekleme için}. Kurallar yayınlanmadan acikVar false kalır, site eskisi gibi çalışır.
  const ACIK = "acik", ACIK_AD = "Herkese açık tablo", ACIK_SURE = 2, ACIK_BEKLE = 30, HAFTA_MS = 604800000;
  const EMOJILER = ["💩", "🧻", "🚽", "💦", "🔥", "😌", "😱", "😂", "🥴", "👑", "💀", "🎉"]; // değişirse firestore.rules da değişmeli
  const haftaNo = () => "h" + Math.floor((Date.now() + 270000000) / HAFTA_MS);
  let acikVar = null, acikHafta = "", acikBirak = null, acikVeri = {};
  const herkese = () => aktif === ACIK;
  function acikDinle() {
    const h = haftaNo(); if (acikBirak && h === acikHafta) return;
    acikBirak?.(); acikHafta = h; acikVeri = {};
    acikBirak = api.fs.onSnapshot(D("acik", h), (s) => {
      if (h !== acikHafta) return;
      acikVeri = (s.exists() && s.data().k) || {};
      const ilk = acikVar === null; acikVar = true;
      if (ilk) varsayilan();
      if (herkese()) api.refresh();
      ciz(); surum++; if (ilk || !disZaman) disTopla(); else api.sayiDegisti?.();
    }, () => { acikBirak = null; if (acikVar === null) { acikVar = false; disTopla(); } });
  }
  // ---- Ana Tablo dışındaki kutular: özel tabloların bütün sezonları + herkese açık tablonun BÜTÜN haftaları (sıfırlansa da profilde sayı düşmez) ----
  // Biten haftalar değişmez: bir kez okunur, bu cihazda saklanır. acikHaftalar() rozetler için hafta hafta {dakika: uid} verir.
  const ILK_HAFTA = 2973; let gecmis = {}, dis = {}, disZaman = 0, disHazir = false, surum = 0;
  async function disTopla() {
    if (Date.now() - disZaman < 300000) return; disZaman = Date.now();
    const say = {}, oz = {}, is = [], bu = +haftaNo().slice(1);
    for (const id in liste) for (let n = 0; n <= sezonNo(id); n++) is.push(api.fs.getDoc(D("haritalar", n ? `${id}~${n}` : id)).then(s => { if (!s.exists()) return; const k = s.data().k || {}; (oz[id] = oz[id] || {})[n] = k; Object.values(k).forEach(u => { say[u] = (say[u] || 0) + 1; }); }));
    if (acikVar) for (let h = ILK_HAFTA; h < bu; h++) {
      if (gecmis[h]) continue; const a = "acikGecmis:" + h; try { gecmis[h] = JSON.parse(localStorage.getItem(a)); } catch (e) {} if (gecmis[h]) continue;
      is.push(api.fs.getDoc(D("acik", "h" + h)).then(s => { const m = {}; if (s.exists()) for (const [k, v] of Object.entries(s.data().k || {})) m[k] = v.u; gecmis[h] = m; if (!s.metadata?.fromCache) try { localStorage.setItem(a, JSON.stringify(m)); } catch (e) {} }));
    }
    try { await Promise.all(is); dis = say; ozel = oz; disHazir = true; ozelOku(); surum++; api.sayiDegisti?.(); } catch (e) { console.warn("Sayım:", e?.code || e); disZaman = Date.now() - 270000; }
  }
  // ---- Özel tablolardan rozet (Gürkan, 2 Ocak 2027): tabloda en az 3 kişi olmalı (üyeler + kutusu olanlar) ----
  // ozelHaritalar(): herkesin gördüğü {dakika: uid} haritaları, sezon sezon. ozelVeri(): üyenin kendi tablolarının notlu kutuları (şimdiki sezon, oturumda bir kez okunur).
  const OZEL_KISI = 3; let ozel = {}, ozelBelge = {}, ozelIz = "", ozelOlan = [];
  function ozelTablolar() {
    const iz = surum + "|" + Object.keys(api.users).length; if (iz === ozelIz) return ozelOlan; ozelIz = iz;
    const kisi = {}; for (const id in ozel) { kisi[id] = new Set([id]); for (const n in ozel[id]) for (const u of Object.values(ozel[id][n])) if (api.users[u]) kisi[id].add(u); }
    for (const u in api.users) for (const id of Array.isArray(api.users[u].tablolar) ? api.users[u].tablolar : []) kisi[id]?.add(u);
    return ozelOlan = Object.keys(kisi).filter(id => kisi[id].size >= OZEL_KISI);
  }
  function ozelHaritalar() {
    const l = [];
    for (const id of ozelTablolar()) for (const n in ozel[id]) {
      const b = ozelBelge[id + "~" + n]; // kendi tablomda canlı hali
      l.push(b ? Object.fromEntries(Object.entries(b).map(([k, e]) => [k, e.ownerUid])) : ozel[id][n]);
    }
    return l;
  }
  const ozelVeri = () => ozelTablolar().map(id => ozelBelge[id + "~" + sezonNo(id)]).filter(Boolean);
  function ozelOku() {
    if (!uid || !disHazir) return; const u = uid;
    for (const id of ozelTablolar()) {
      const n = sezonNo(id), a = id + "~" + n; if (!uyelik[id] || a in ozelBelge) continue; ozelBelge[a] = null;
      api.fs.getDocs(C(...kutular(id, n))).then(s => { if (uid !== u || ozelBelge[a]) return; const m = {}; s.forEach(d => { m[d.id] = d.data(); }); ozelBelge[a] = m; api.sayiDegisti?.(); }).catch(() => {});
    }
  }
  const buHafta = () => Object.fromEntries(Object.entries(acikVeri).map(([k, v]) => [k, v.u]));
  const acikHaftalar = () => [...Object.keys(gecmis).map(h => gecmis[h] || {}), buHafta()];
  const disKutu = (u) => (dis[u] || 0) + acikHaftalar().reduce((t, m) => t + Object.values(m).filter(x => x === u).length, 0);
  // Üye olduğu tablosu olmayan herkes (ve giriş yapmayanlar) herkese açık tabloyu görür
  const yeniMi = () => !benimkiler().length && (anaDurum !== "acik" || anaBitti()) && anaDurum !== "yukleniyor" && (!uid || uyelikHazir);
  function varsayilan() { if (acikVar && !aktif && !anaKaset && yeniMi()) sec(ACIK, true); }
  function acikGorunen() {
    const m = {};
    for (const k in acikVeri) { const v = acikVeri[k], u = api.users[v.u]; m[k] = { minute: k, ownerUid: u ? v.u : null, color: v.c, author: u?.name || "?", note: v.e }; }
    return m;
  }
  function acikRengim() { // bu hafta kutusu varsa aynı renk; yoksa alınmamış bir renk önerilir
    for (const k in acikVeri) if (acikVeri[k].u === uid) return { hex: acikVeri[k].c, sabit: true };
    const dolu = new Set(Object.values(acikVeri).map(v => v.c)), ana = String(api.profile?.color || "").toLowerCase();
    const aday = [ana, ...api.hazirRenkler.map(h => h.toLowerCase())].find(h => /^#[0-9a-f]{6}$/.test(h) && !dolu.has(h));
    if (aday) return { hex: aday, dolu };
    for (;;) { const h = "#" + Array.from(crypto.getRandomValues(new Uint8Array(3)), b => (64 + b % 192).toString(16)).join(""); if (!dolu.has(h)) return { hex: h, dolu }; }
  }
  // Kutuya dokunuldu. Kutu kapıldıysa true döner.
  async function acikKutu(key) {
    const v = acikVeri[key], kacti = kacan; kacan = "";
    if (v) {
      const mesaj_ = `${adOf(v.u)} bu dakikayı kaptı: ${v.e}`;
      if (!api.isAdmin()) { api.dialog({ title: `KUTU ${key}`, message: mesaj_ }); return false; }
      if (await api.dialog({ title: `KUTU ${key}`, confirm: true, message: `${mesaj_} (Yönetici: Tamam dersen kutu silinir.)` })) {
        try { await api.fs.updateDoc(D("acik", acikHafta), { ["k." + key]: api.fs.deleteField() }); api.playSfx("lock"); } catch (e) { api.playSfx("error"); }
      }
      return false;
    }
    const kapali = async () => { // açık ve boş kutu varsa düğmesi doğrudan onu kapar
      const y = bosKutu(), tamam = await api.dialog({ title: "KUTU ŞU AN KAPALI", message: `Burada her kutu sadece kendi saatinde kapılır: ${key} kutusu ${araligi(key)} arası. Şu an ${y || dkYaz(simdiDk())} kutusu açık.`, ...(y ? { confirm: true, tamam: `${y} KUTUSUNU KAP` } : {}) });
      return !!(y && tamam) && acikKutu(bosKutu() || y);
    };
    if (!acikMi(key)) return kapali();
    if (!giris()) { niyet = { t: "kap", key }; api.openLogin("Bu dakikayı kapmak için ücretsiz hesap aç ya da giriş yap.", "register"); return false; }
    // İki kutu arası bekleme: son kutunun zamanı kisi belgesinde (t), kural da aynısını denetler
    let son = 0; try { const k = await api.fs.getDoc(D("acik", haftaNo(), "kisi", uid)); son = k.exists() ? k.data().t?.toMillis?.() || 0 : 0; } catch (e) {}
    const kalan = Math.ceil((son + ACIK_BEKLE * 60000 - Date.now()) / 60000);
    if (kalan > 0) { api.dialog({ title: "BİRAZ BEKLE", message: `Bu tabloda iki kutu arasında ${ACIK_BEKLE} dakika beklenir. ${Math.min(kalan, ACIK_BEKLE)} dakika sonra yeni kutu kapabilirsin.` }); return false; }
    const kaydet = async (s) => { // sifon dönerken çalışır; hata olursa pencere kapanır, uyarı çıkar
      if (!acikMi(key)) throw new Error("KAPALI");
      const h = haftaNo(), u = uid;
      await api.fs.runTransaction(api.db, async (tx) => {
        const ref = D("acik", h), kr = D("acik", h, "kisi", u), d = await tx.get(ref), k = await tx.get(kr);
        if (d.exists() && d.data().k?.[key]) throw new Error("ALREADY_CLAIMED");
        const deger = { u, e: s.emoji, c: s.renk };
        if (d.exists()) tx.update(ref, { ["k." + key]: deger, son: key }); else tx.set(ref, { k: { [key]: deger }, son: key });
        tx.set(kr, { n: (k.exists() ? k.data().n : 0) + 1, t: api.fs.serverTimestamp() });
      });
      // Gün rozetleri için (acik belgesinde tarih yok): bugün kaçıncı kutu, kaç farklı gün, hafta sonu mu
      const g = api.profile?.acikGun || {}, d = new Date(), gun = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, n = g.son === gun ? (g.n || 0) + 1 : 1;
      api.fs.updateDoc(D("users", u), { acikGun: { son: gun, n, en: Math.max(g.en || 0, n), say: (g.say || 0) + (g.son === gun ? 0 : 1), hs: !!g.hs || d.getDay() % 6 === 0 } }).catch(() => {});
    };
    try { return await emojiSec(key, kaydet, kacti); }
    catch (e) {
      api.playSfx("error");
      if (e?.message === "KAPALI") return kapali();
      else if (e?.message === "ALREADY_CLAIMED") api.dialog({ title: "KUTU DOLU", message: "Bu dakika az önce başka biri tarafından sahiplenildi!" });
      else { console.warn(e); api.dialog({ title: "OLMADI", message: "Kutu kaydedilemedi, tekrar dene." }); }
      return false;
    }
  }
  // Emoji ve renk seçilir, sifon düğmesi kutuyu kaydeder. true = kapıldı, false = vazgeçildi, hata = kaydedilemedi
  function emojiSec(key, kaydet, kacti) { // kacti: üye olurken kapanan kutu
    return new Promise((bitir, hata) => {
      const onceki = document.activeElement, w = document.createElement("div"), r = acikRengim(); let emoji = "";
      w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Dakikayı kap"); w.dataset.kapma = "";
      w.style.cssText = "position:fixed;inset:0;z-index:45;background:rgba(0,0,0,.75);display:flex;padding:12px;overflow-y:auto;";
      w.innerHTML = `<form class="win-window nt" style="margin:auto;width:100%;max-width:430px;">
        <div class="nt-ust"><b class="nt-saat">${key}</b><span class="nt-baslik">Bu dakikayı kap</span><button type="button" data-kapat aria-label="Kapat" class="win-btn nt-kapat">×</button></div>
        <div class="nt-govde sn">${kacti ? `<p style="margin-bottom:8px;font-weight:700">${kacti} kapandı, şimdi ${key} açık.</p>` : ""}<p class="nt-soluk">Nasıl geçti? Bir emoji seç. Bu kutu ${araligi(key)} arası kapılabilir.</p>
          <div class="sn-emoji" style="margin-top:12px">${EMOJILER.map(e => `<button type="button" data-emoji="${e}" aria-pressed="false">${e}</button>`).join("")}</div>
          ${r.sabit ? "" : `<div class="rs-izgara sn-hazir" role="group" aria-label="Hazır renkler">${api.hazirRenkler.map(h => `<button type="button" data-hex="${h}" aria-label="${h}" aria-pressed="${h === r.hex}" ${r.dolu.has(h.toLowerCase()) ? 'class="dolu" disabled' : ""} style="background-color:${h}"></button>`).join("")}</div>`}
          <label class="sn-renk"><input type="color" value="${r.hex}" ${r.sabit ? "disabled" : ""} /><span>${r.sabit ? "Bu haftaki rengin" : "Ya da başka bir renk seç"}</span></label>
          ${Sifon.html()}
          <p class="nt-soluk" style="text-align:center">İki kutu arasında ${ACIK_BEKLE} dakika beklenir.</p></div></form>`;
      document.body.append(w);
      const q = (x) => w.querySelector(x), sf = q(".nt-sifon"), renk = () => q("[type=color]").value.toLowerCase(); let akiyor = false;
      const kapat = () => { w.remove(); document.removeEventListener("keydown", tus); onceki?.focus?.({ preventScroll: true }); if (!akiyor) bitir(false); }; // kayıt sürerken kapatılırsa sonuç yine beklenir
      const tus = (e) => { if (e.key === "Escape") kapat(); };
      const durum = (d) => Sifon.durum(sf, d || (emoji ? "hazir" : "bos"), { su: emoji ? 100 : 14, renk: renk(), bos: "Önce emojini seç" });
      document.addEventListener("keydown", tus); durum();
      w.addEventListener("click", (e) => {
        if (e.target === w || e.target.closest("[data-kapat]")) return kapat();
        if (akiyor) return;
        const h = e.target.closest("[data-hex]"); if (h) { q("[type=color]").value = h.dataset.hex; return isaretle(); }
        const b = e.target.closest("[data-emoji]"); if (!b) return;
        api.playSfx("click"); emoji = b.dataset.emoji; w.querySelectorAll("[data-emoji]").forEach(x => x.setAttribute("aria-pressed", x === b)); durum();
      });
      const isaretle = () => w.querySelectorAll("[data-hex]").forEach(x => x.setAttribute("aria-pressed", x.dataset.hex === renk()));
      q("[type=color]").addEventListener("input", isaretle);
      q("form").addEventListener("submit", async (e) => {
        e.preventDefault(); if (akiyor) return;
        if (!emoji) { api.playSfx("error"); return; }
        akiyor = true; api.playSfx("sifon"); navigator.vibrate?.(35); durum("akiyor");
        const donus = Sifon.bekle(1250);
        try { await kaydet({ emoji, renk: renk() }); await donus; durum("bitti"); api.playSfx("lock"); await Sifon.bekle(650); kapat(); bitir(true); }
        catch (err) { kapat(); hata(err); }
      });
      q("[data-emoji]").focus({ preventScroll: true });
    });
  }
  // TV'nin üstündeki tanıtım: henüz tablosu olmayana kısa açıklama + "Tablo kur"
  // Üye olmadan başlanan iş (kutu kap, tablo kur, davetle katıl) hesap açılınca kaldığı yerden sürer. Pencere kapatılırsa unutulur.
  let niyet = null, kacan = "", davetli = false, sureT = 0;
  // Yeni üye ilk kutusunu kaparken, renk seçerken ya da tablosunu kurarken hediye ve duyuru pencereleri bekler
  const mesgul = () => !!niyet || Date.now() < sureT || api.hesapAcik?.() || !$("promptModal").classList.contains("hidden") || !!document.querySelector("[data-kapma], .rs[role=dialog]") || (acikForm === "kur" && giris() && !$("tab-servers").classList.contains("hidden"));
  function bosKutu() { for (let i = 0; i <= ACIK_SURE; i++) { const k = dkYaz(simdiDk() - i); if (!acikVeri[k]) return k; } return ""; }
  function devam() {
    if (!niyet || !giris() || api.hesapAcik?.() || !ilkSecim || !uyelikHazir || listeDurum !== "hazir" || anaDurum === "yukleniyor") return;
    const n = niyet; niyet = null; sureT = Date.now() + 4000;
    setTimeout(() => {
      if (n.t === "kur") return kurmayaGit();
      if (n.t === "katil") {
        document.querySelector('.y2k-tab[data-tab="servers"]').click();
        const kod = $("tbKod").value.trim(); formAc("katil", !!kod);
        if (kod) $("tbKatilForm").dispatchEvent(new Event("submit", { cancelable: true }));
        return;
      }
      if ($("tab-capsule").classList.contains("hidden")) api.goCapsule();
      if (!herkese()) sec(ACIK);
      const k = acikMi(n.key) && !acikVeri[n.key] ? n.key : bosKutu() || dkYaz(simdiDk());
      kacan = k === n.key ? "" : n.key; api.kutuAc?.(k);
    }, 0);
  }
  function kapBasla() { const y = new Date(); niyet = { t: "kap", key: p2(y.getHours()) + ":" + p2(y.getMinutes()) }; devam(); }
  function karsilaCiz() {
    const k = $("tvKarsila"); if (!k) return;
    const goster = yeniMi(); k.hidden = !goster; const iz = String(!!acikVar); if (!goster || k.dataset.iz === iz) return;
    k.dataset.iz = iz;
    k.innerHTML = `<p><b>Günün 1440 dakikası var. Tuvalete git, bir dakika kap.</b>${acikVar
      ? "<span>Hemen buradan başla: bu tablo herkese açık. Tuvalete gidince o dakikayı 2 dakika içinde kap, emojini bırak, adın tabloda görünsün.</span><span>Arkadaşlarınla not da bırakmak istersen kendi tablonuzu kurun. Hepsi ücretsiz.</span>"
      : "<span>Arkadaşlarınla kendi tablonuzu kurun, birbirinize not bırakın. Ücretsiz.</span>"}</p>
      <div>${acikVar ? '<button type="button" data-tb-kap>Bu dakikayı kap</button>' : ""}<button type="button" data-tb-kur class="${acikVar ? "ikinci" : ""}">+ Tablo kur</button></div>`;
  }
  function kurmayaGit() {
    if (!giris()) { niyet = { t: "kur" }; return api.openLogin("Tablo kurmak için ücretsiz hesap aç ya da giriş yap.", "register"); }
    document.querySelector('.y2k-tab[data-tab="servers"]').click(); if (!liste[uid]) formAc("kur");
  }

  // ---------- Vitrin: üye olmayanlar sadece renkleri, kişileri ve dakikaları görür ----------
  const anaVitrin = () => !aktif && !anaBitti() && (anaDurum === "kapali" || anaDurum === "giris");
  const vitrin = () => !!harita && (aktif ? izle : anaVitrin());
  function haritaAyarla() {
    const ist = aktif ? (izle ? haritaAdi(aktif, acikSezon) : null) : (anaVitrin() ? "ana" : null);
    if (ist && window.Nobetci?.tabloMu(ist)) { // otomatik karakterlerin tablosu: veritabanından değil, saatten hesaplanır
      if (ist !== haritaId) { haritaBirak?.(); haritaBirak = null; haritaId = ist; harita = Nobetci.harita(ist); api.refresh(); }
      return;
    }
    if (ist === haritaId) return;
    haritaBirak?.(); haritaBirak = null; harita = null; haritaId = ist;
    if (!ist) return;
    let yedekBirak = null, asil = false;
    const koy = (h) => { if (haritaId !== ist) return; harita = h; api.refresh(); ciz(); };
    // Ana Tablo haritası henüz yoksa (kurallar/yönetici girişi bekleniyorsa) kutulardan üretilir; not hafızaya bile alınmaz
    const yedek = () => {
      if (ist !== "ana") return koy({});
      if (yedekBirak) return;
      yedekBirak = api.fs.onSnapshot(C("minutes"), (s) => {
        if (asil) return;
        const k = {}; s.forEach(d => { const e = d.data(); k[d.id] = api.ownerOf(e) || String(e.color || "#9e9e9e").toLowerCase(); }); koy(k);
      }, () => { if (!asil) koy(null); });
    };
    const birak = api.fs.onSnapshot(D("haritalar", ist), (s) => {
      if (s.exists()) { asil = true; yedekBirak?.(); yedekBirak = null; koy(s.data().k || {}); } else yedek();
    }, yedek);
    haritaBirak = () => { birak(); yedekBirak?.(); };
  }
  function vitrinVeri() {
    const m = {};
    for (const k in harita || {}) {
      const v = harita[k], u = api.users[v];
      m[k] = { minute: k, ownerUid: u ? v : null, color: (u && renkOf(v, aktif)) || (v[0] === "#" ? v : "#9e9e9e"), author: u?.name || "Eski kayıt", note: "" };
    }
    return m;
  }
  // Kutu dolduran kişi haritaya kendi dakikasını işler (olmazsa kurucu/yönetici girince tamamlanır)
  // setDoc + merge: yeni sezonun haritası henüz yoksa ilk kutuyu dolduran oluşturur
  function haritayaIsle(id, key) { api.fs.setDoc(D("haritalar", id), { k: { [key]: uid }, son: key, at: api.fs.serverTimestamp() }, { merge: true }).catch(() => {}); }
  // Kurucu (Ana Tablo'da yönetici) haritayı kutularla eşitler: eksik, silinmiş, eski kutular
  function haritaEsitle(id, kutular) {
    clearTimeout(haritaT);
    haritaT = setTimeout(async () => {
      try {
        const olan = {}; for (const k in kutular) olan[k] = api.ownerOf(kutular[k]) || String(kutular[k].color || "#9e9e9e").toLowerCase();
        const s = await api.fs.getDoc(D("haritalar", id));
        if (!s.exists()) return await api.fs.setDoc(D("haritalar", id), { k: olan, son: "" });
        const var_ = s.data().k || {}, up = {};
        for (const k in olan) if (var_[k] !== olan[k]) up["k." + k] = olan[k];
        for (const k in var_) if (!(k in olan)) up["k." + k] = api.fs.deleteField();
        if (Object.keys(up).length) await api.fs.updateDoc(D("haritalar", id), up);
      } catch (e) {}
    }, 1500);
  }

  // ---------- Ana Tablo kapısı: sadece kutu doldurmuş hesaplar ----------
  function anaKapat(d) { anaDurum = d; if (anaBirak) { anaBirak(); anaBirak = null; } api.setMain(null); ciz(); }

  async function anaGiris(n) {
    const u = uid;
    try {
      let uye = api.isAdmin();
      if (!uye) { try { uye = (await api.fs.getDoc(D("mainMembers", u))).exists(); } catch (e) {} }
      if (!uye) {
        const q = await api.fs.getDocs(api.fs.query(C("minutes"), api.fs.where("ownerUid", "==", u), api.fs.limit(1)));
        if (n !== sira) return;
        if (!q.empty) { uye = true; try { await api.fs.setDoc(D("mainMembers", u), { minute: q.docs[0].id }); } catch (e) {} }
        else if (q.metadata?.fromCache) throw new Error("CEVRIMDISI");
      }
      if (n !== sira) return;
      if (!uye) return anaKapat("kapali");
      anaBirak = api.fs.onSnapshot(C("minutes"), (s) => {
        const m = {}; s.forEach(d => { m[d.id] = d.data(); });
        const yeni = anaDurum !== "acik"; anaDurum = "acik";
        api.setMain(m); if (yeni) ciz();
        if (api.isAdmin()) haritaEsitle("ana", m);
      }, () => anaKapat("hata"));
    } catch (e) { if (n === sira) { anaKapat("hata"); setTimeout(() => { if (n === sira && anaDurum === "hata") anaGiris(n); }, 15000); } }
  }

  function onUser(user) {
    const yeni = user?.uid || null, n = ++sira;
    uid = yeni; ozelBelge = {};
    tabloKapat(); uyelikBirak?.(); uyelikBirak = null; uyelik = {}; uyelikHazir = false; ilkSecim = false;
    panelKapat(); anaKod = null;
    anaKapat(uid ? "yukleniyor" : "giris");
    listeBaslat();
    acikDinle(); varsayilan();
    if (!uid) return;
    anaGiris(n);
    uyelikBirak = api.fs.onSnapshot(D("uyelik", uid), (s) => { uyelik = s.exists() ? s.data() : {}; uyelikHazir = true; ozelOku(); if (aktif && !herkese() && !izle && !uyelik[aktif]) sec(null); ciz(); }, () => {});
  }

  function listeBaslat() {
    if (listeBirak) return;
    listeBirak = api.fs.onSnapshot(api.fs.query(C("boards"), api.fs.limit(300)), (s) => {
      liste = {}; s.forEach(d => { liste[d.id] = d.data(); }); window.Nobetci?.tabloEkle(liste); window.Dil?.adEkle(Object.values(liste).map(t => t.name)); listeDurum = "hazir";
      if (aktif && !herkese() && !liste[aktif] && !s.metadata?.fromCache) { sec(null); api.dialog({ title: "TABLO KAPANDI", message: "Bu tablo kurucusu tarafından silindi." }); }
      ciz(); sureBoya();
    }, (e) => { listeBirak = null; listeDurum = izinYok(e) ? "kurulum" : "hata"; ciz(); });
  }

  // ---------- Tablo açma / kapama ----------
  function tabloKapat() { tabloBirak.forEach(f => f()); tabloBirak = []; aktif = null; anaKaset = false; izle = false; arsiv = false; acikSezon = 0; veri = {}; veriHazir = false; mesaj = ""; }

  function sec(id, sessiz, eskiSezon) {
    const kaset = id === "ana"; if (kaset) id = null; // "ana" = arşivdeki Ana Tablo'ya bak, null = Ana Tablo (arşivdeyse yerine başka tablo)
    if (!id && !kaset && anaBitti()) id = anaYerine(aktif);
    if (!sessiz) { api.closeModals(); panelKapat(); ilkSecim = true; } tabloKapat(); anaKaset = kaset;
    if (id === ACIK) { aktif = ACIK; acikDinle(); api.refresh(); ciz(); return; }
    aktif = id; izle = !!id && !(uid && uyelik[id]);
    acikSezon = id ? sezonNo(id) : 0;
    if (id && !izle && eskiSezon >= 0 && eskiSezon < acikSezon) { acikSezon = eskiSezon; arsiv = true; }
    if (izle) { api.refresh(); ciz(); return; }
    try { if (uid && !kaset) localStorage.setItem("sonTablo:" + uid, id || ""); } catch (e) {}
    if (id) {
      const no = acikSezon, eski = arsiv, benim = () => aktif === id && acikSezon === no && arsiv === eski;
      if (!eski) sezonDuyur(id, no);
      tabloBirak = [
        api.fs.onSnapshot(C(...kutular(id, no)), (s) => {
          if (!benim()) return;
          veri = {}; s.forEach(d => { veri[d.id] = d.data(); }); veriHazir = true; if (!eski) ozelBelge[id + "~" + no] = veri; api.refresh(); ciz();
          if (id === uid && !eski) haritaEsitle(haritaAdi(id, no), veri);
        }, (e) => { if (benim() && izinYok(e)) cikarildin(id); }),
        api.fs.onSnapshot(D("boards", id, "members", uid), (s) => {
          if (benim() && !s.exists() && !s.metadata?.fromCache) cikarildin(id);
        }, () => {}),
        api.fs.onSnapshot(D("boards", id, "ozel", "mesaj"), (s) => { if (benim()) { mesaj = s.exists() ? s.data().text || "" : ""; ciz(); } }, () => {})
      ];
    }
    api.refresh(); ciz();
  }

  // Yeni sezona ilk girişte: kim kazandı, eskisi nerede
  async function sezonDuyur(id, no) {
    const k = `sezonGordu:${uid}:${id}`; let son = null;
    try { son = localStorage.getItem(k); localStorage.setItem(k, no); } catch (e) { return; }
    if (son === null || +son >= no) return;
    let kazanan = "";
    try {
      const h = await api.fs.getDoc(D("haritalar", haritaAdi(id, no - 1))), say = {};
      for (const x of Object.values((h.exists() && h.data().k) || {})) say[x] = (say[x] || 0) + 1;
      const [u, n] = Object.entries(say).sort((a, b) => b[1] - a[1])[0] || [];
      if (u && api.users[u]) kazanan = ` Geçen sezonun birincisi ${n} kutuyla ${adOf(u)}.`;
    } catch (e) {}
    if (aktif === id) api.dialog({ title: "YENİ SEZON BAŞLADI", message: `"${liste[id]?.name || ""}" tablosunda ${no + 1}. sezon başladı, bütün kutular yeniden boş.${kazanan}` });
  }

  function cikarildin(id) {
    sec(null);
    api.fs.setDoc(D("uyelik", uid), { [id]: api.fs.deleteField() }, { merge: true }).catch(() => {});
    api.dialog({ title: "TABLODAN ÇIKTIN", message: "Bu tabloya artık erişimin yok." });
  }

  // Kutu rengi/ismi hesabın güncel haliyle gösterilir (renk değişince eski kutular da değişir)
  function gorunen() {
    if (herkese()) return acikGorunen();
    const m = {};
    for (const k in veri) { const e = veri[k], u = api.users[e.ownerUid]; m[k] = u ? { ...e, color: renkOf(e.ownerUid, aktif) || e.color, author: u.name || e.author } : e; }
    return m;
  }

  async function claim(key, payload) {
    const id = aktif;
    if (veri[key]) throw new Error("ALREADY_CLAIMED");
    if (!acikMi(key)) throw new Error("SURE");
    const no = sezonNo(id); if (arsiv || no !== acikSezon) throw new Error("NETWORK"); // sezon tam bu sırada döndü
    const ref = D(...kutular(id, no), key);
    try {
      await api.fs.runTransaction(api.db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error("ALREADY_CLAIMED");
        tx.set(ref, payload);
      });
    } catch (e) { if (e?.message === "ALREADY_CLAIMED") throw e; throw new Error(izinYok(e) && sure() ? "SURE" : "NETWORK"); }
    haritayaIsle(haritaAdi(id, no), key);
  }

  // Özel tablo kutusu için rulo: günde ilk GUNLUK_ODUL kutu
  async function odul(miktar) {
    const gun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
    let n = 0;
    await api.fs.runTransaction(api.db, async (tx) => {
      const ref = D("users", uid), d = (await tx.get(ref)).data() || {};
      const once = d.tabloOdul?.gun === gun ? d.tabloOdul.n : 0;
      n = 0; if (once >= GUNLUK_ODUL) return;
      n = once + 1;
      tx.update(ref, { rulo: Math.max(0, Math.floor(d.rulo || 0)) + miktar, tabloOdul: { gun, n } });
    });
    return n;
  }

  // ---------- Kurma / katılma / ayrılma ----------
  async function kur(ad, s, gun) {
    window.Dil?.adEkle([ad]);
    if (!await renkIste(uid, ad)) throw new Error(RENK_YOK);
    const b = api.fs.writeBatch(api.db), kod = kodUret();
    const belge = { name: ad, ownerUid: uid, createdAt: Date.now(), sure: s, gun, bas: Date.now(), ilk: 0 };
    b.set(D("boards", uid), belge);
    b.set(D("boards", uid, "members", uid), { at: Date.now() });
    b.set(D("boards", uid, "ozel", "kod"), { kod });
    b.set(D("boardCodes", kod), { board: uid });
    b.set(D("haritalar", uid), { k: {}, son: "" });
    b.set(D("uyelik", uid), { [uid]: true }, { merge: true });
    await b.commit();
    uyelik[uid] = true; liste[uid] = liste[uid] || belge;
    return kod;
  }

  async function katil(ham) {
    const kod = ham.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (kod.length !== 8) throw new Error("Kod 8 karakter olmalı.");
    const s = await api.fs.getDoc(D("boardCodes", kod));
    if (!s.exists()) throw new Error("Bu kod geçersiz ya da kurucu kodu yenilemiş.");
    const id = s.data().board;
    if (id === "ana") {
      if (anaBitti() && anaDurum !== "acik") throw new Error("Bu tablo arşivlendi, artık yeni üye almıyor.");
      if (anaDurum !== "acik") {
        if (!await renkIste(null, anaAd())) throw new Error(RENK_YOK);
        try { await api.fs.setDoc(D("mainMembers", uid), { kod }); } catch (e) { throw new Error(`${anaAd()} tablosuna katılamadın, tekrar dene.`); }
        await anaGiris(sira);
      }
      return null;
    }
    return uyeOl(id, kod);
  }
  // kod yoksa kurucunun site içi davetiyle girilir (bildirim/{uid}/k/davet~{id}; kural onu kanıt sayar)
  async function uyeOl(id, kod) {
    if (!uyelik[id]) {
      const uye = (await api.fs.getDoc(D("boards", id, "members", uid))).exists();
      if (!(uye && api.profile.renkler?.[id]) && !await renkIste(id, liste[id]?.name || "Bu")) throw new Error(RENK_YOK);
      try {
        const b = api.fs.writeBatch(api.db);
        if (!uye) { if (kod) b.set(D("boards", id, "joins", uid), { kod }); b.set(D("boards", id, "members", uid), { at: Date.now() }); }
        b.set(D("uyelik", uid), { [id]: true }, { merge: true });
        await b.commit();
      } catch (e) { throw new Error(izinYok(e) ? "Bu tabloya giremiyorsun. Kurucu seni engellemiş olabilir." : "Bağlantı sorunu, tekrar dene."); }
      uyelik[id] = true;
      if (!uye) window.Sosyal?.katildi(id);
    }
    return id;
  }

  async function ayril() {
    const id = aktif;
    if (!id || id === uid) return;
    if (!await api.dialog({ title: "TABLODAN AYRIL", confirm: true, message: `"${liste[id]?.name || ""}" tablosundan ayrılıyorsun. Kutuların orada kalır, geri dönmek için yeniden kod gerekir. Emin misin?` })) return;
    try {
      const b = api.fs.writeBatch(api.db);
      b.delete(D("boards", id, "members", uid));
      b.set(D("uyelik", uid), { [id]: api.fs.deleteField() }, { merge: true });
      sec(null); // önce dinlemeyi bırak ki "çıkarıldın" uyarısı gelmesin
      await b.commit();
    } catch (e) { api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Ayrılamadın, tekrar dene." }); }
  }

  async function sil() {
    const id = uid, ad = liste[id]?.name || "";
    const yazi = await api.dialog({ title: "TABLOYU SİL", message: `Bütün sezonlar, kutular ve notlar kalıcı olarak silinir, geri alınamaz. Onaylamak için tablonun adını yaz: ${ad}`, isPrompt: true, placeholder: ad });
    if (yazi === null) return;
    if ((yazi || "").trim() !== ad) { api.dialog({ title: "SİLİNMEDİ", message: "Yazdığın isim uyuşmadı, tabloya dokunulmadı." }); return; }
    try {
      const refs = [];
      for (const alt of ["minutes", "joins", "bans", "members"]) (await api.fs.getDocs(C("boards", id, alt))).forEach(d => { if (!(alt === "members" && d.id === id)) refs.push(D("boards", id, alt, d.id)); });
      for (let n = 1; n <= sezonNo(id); n++) { (await api.fs.getDocs(C(...kutular(id, n)))).forEach(d => refs.push(D(...kutular(id, n), d.id))); refs.push(D("haritalar", haritaAdi(id, n))); }
      const kod = await api.fs.getDoc(D("boards", id, "ozel", "kod"));
      if (kod.exists() && kod.data().kod) refs.push(D("boardCodes", kod.data().kod));
      sec(null); clearTimeout(haritaT);
      refs.push(D("haritalar", id), D("boards", id, "ozel", "kod"), D("boards", id, "ozel", "mesaj"));
      for (let i = 0; i < refs.length; i += 400) { const b = api.fs.writeBatch(api.db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit(); }
      const son = api.fs.writeBatch(api.db);
      son.delete(D("boards", id, "members", id)); son.delete(D("boards", id));
      son.set(D("uyelik", id), { [id]: api.fs.deleteField() }, { merge: true });
      await son.commit();
      api.playSfx("lock"); api.dialog({ title: "SİLİNDİ", message: "Tablon silindi. İstersen yenisini kurabilirsin." });
    } catch (e) { console.warn(e); api.playSfx("error"); api.dialog({ title: "SİLİNEMEDİ", message: "Bağlantı sorunu oldu. Tekrar denersen kaldığı yerden siler." }); }
  }

  // ---------- Profilde üyelikler: herkes kendi listesini kendi hesabına yazar (users.tablolar: ["ana", tabloId...]) ----------
  let profilT = 0;
  function profilYaz() {
    clearTimeout(profilT);
    profilT = setTimeout(async () => {
      const u = uid, n = sira;
      if (!u || !uyelikHazir || listeDurum !== "hazir" || !api.profile || (anaDurum !== "acik" && anaDurum !== "kapali")) return;
      try {
        // Kurucunun çıkardığı kişi tabloya hâlâ üye görünmesin
        const adaylar = Object.keys(uyelik).filter(id => uyelik[id] && liste[id]);
        const uye = await Promise.all(adaylar.map(async id => id === u || (await api.fs.getDoc(D("boards", id, "members", u))).exists()));
        if (n !== sira) return;
        const yeni = [...(anaDurum === "acik" ? ["ana"] : []), ...adaylar.filter((_, i) => uye[i]).sort()];
        const eski = api.users[u]?.tablolar;
        if (Array.isArray(eski) && eski.join() === yeni.join()) return;
        await api.fs.updateDoc(D("users", u), { tablolar: yeni });
      } catch (e) {}
    }, 1500);
  }
  // Henüz listesini yazmamış (yeni sürümle girmemiş) kişide bilinenler: kurduğu tablo ve Ana Tablo'da kutusu varsa Ana Tablo
  function tablolari(u, anaKutusuVar) {
    const l = api.users[u]?.tablolar, ids = new Set(Array.isArray(l) ? l : []);
    if (u === api.adminUid || anaKutusuVar) ids.add("ana");
    if (liste[u]) ids.add(u); else ids.delete(u);
    return [...ids].filter(id => id === "ana" || liste[id])
      .map(id => ({ ad: id === "ana" ? anaAd() : liste[id].name, kurucu: id === "ana" ? u === api.adminUid : id === u, ana: id === "ana" }))
      .sort((a, b) => b.ana - a.ana || b.kurucu - a.kurucu || a.ad.localeCompare(b.ad, "tr"));
  }

  // ---------- Çizim: Kapsül sekmesindeki tablo çubuğu ----------
  const btn = (attr, yazi, ek = "", stil = "") => `<button type="button" ${attr} class="win-btn px-2.5 py-1.5 text-xs font-bold ${ek}" style="${stil}">${yazi}</button>`;
  const secili = "background:#000080;color:#fff;";
  const benimkiler = () => Object.keys(uyelik).filter(id => uyelik[id] && liste[id]).sort((a, b) => (b === uid) - (a === uid) || liste[a].name.localeCompare(liste[b].name, "tr"));

  // Kapsül'deki tablo düğmeleri: benimkiler + en yeni diğer tablolar (bakılan hep görünür)
  function secenekler() {
    const b = benimkiler(), d = Object.keys(liste).filter(id => !b.includes(id)).sort((x, y) => (liste[y].createdAt || 0) - (liste[x].createdAt || 0)).slice(0, 8);
    d.push(...(window.Nobetci?.tablolar() || []).filter(id => liste[id]));
    if (aktif && liste[aktif] && !b.includes(aktif) && !d.includes(aktif)) d.push(aktif);
    return [...b, ...d];
  }

  // Ana Tablo davet kodu (sadece yönetici)
  let anaKod = null;
  async function anaKodAc(yenile) {
    if (!api.isAdmin()) return;
    try {
      const s = await api.fs.getDoc(D("mainMembers", "_kod")), eski = s.exists() ? s.data().kod : "";
      if (eski && !yenile) { anaKod = eski; return ciz(); }
      const kod = kodUret(), b = api.fs.writeBatch(api.db);
      if (eski) b.delete(D("boardCodes", eski));
      b.set(D("boardCodes", kod), { board: "ana" }); b.set(D("mainMembers", "_kod"), { kod });
      await b.commit(); anaKod = kod; ciz();
    } catch (e) { api.playSfx("error"); api.dialog({ title: "HENÜZ DEĞİL", message: izinYok(e) ? "Davet kodu, veritabanı izinleri yayınlanınca çalışacak." : "Bağlantı sorunu, tekrar dene." }); }
  }

  let profilIz = "", barAcik = "", barYeni = ""; // barAcik: tablo başlığında açık bölüm ("sec" | "yonet" | "")
  function ciz() {
    if (!api) return;
    // Üyelik değişince profildeki listeyi güncelle
    const iz = [uid, uyelikHazir, listeDurum, anaDurum, !!api.profile, Object.keys(uyelik).filter(id => uyelik[id] && liste[id]).sort()].join("|");
    if (iz !== profilIz) { profilIz = iz; profilYaz(); }
    // Ana Tablo'ya giremeyen üye, son baktığı kendi tablosunda açılır
    if (!ilkSecim && uyelikHazir && listeDurum === "hazir" && anaDurum !== "yukleniyor") {
      ilkSecim = true;
      let son = ""; try { son = localStorage.getItem("sonTablo:" + uid) || ""; } catch (e) {}
      const b = benimkiler();
      const hedef = b.includes(son) ? son : anaBitti() ? b[0] : null; // yoksa ana ekranda Ana Tablo durur
      if (hedef) return sec(hedef);
      if (herkese() && !yeniMi()) return sec(null); // giriş yapınca Ana Tablo üyesi olduğu anlaşıldı
      varsayilan();
    }
    if (!aktif && !anaKaset && anaBitti() && (!uid || (ilkSecim && uyelikHazir && listeDurum === "hazir"))) { const y = anaYerine(); if (y) return sec(y, true); }
    karsilaCiz(); anaDuyur();
    devam();
    haritaAyarla();
    const gizli = (x) => $(x).classList.contains("hidden");
    if (gizli("tab-capsule") && gizli("tab-servers")) return; // başka sekmede boşuna çizme, sekme açılınca çizilir
    const v = vitrin(), t = herkese() ? { name: ACIK_AD } : aktif && liste[aktif], bar = $("tabloBar");
    // Başlık = açık olan tablo. Dokununca liste açılır; yönetim işleri "Yönet" arkasında durur.
    const diger = Object.keys(liste).length, yonet = herkese() ? false : aktif ? !izle : anaDurum === "acik" && (!anaBitti() || api.isAdmin()), kurucu = aktif ? aktif === uid : api.isAdmin(), renk = renkim();
    if (barAcik === "yonet" && !yonet) barAcik = "";
    const durum = (id) => id === uid && uid ? "Senin tablon" : (id ? uyelik[id] : anaDurum === "acik") ? "Üyesin" : "Sadece renkler";
    const satir = (id, ad) => { const s = (aktif || "") === id; return `<button type="button" data-tb-sec="${esc(id)}" class="tb-satir ${s ? "secili" : ""}" aria-pressed="${s}"><b>${ad}</b><span>${s ? "Şu an açık" : durum(id)}</span></button>`; };
    const bitis = t && !herkese() && !arsiv ? sezonBitis(aktif) : 0;
    const altYazi = herkese() ? "Her pazartesi sıfırlanır" : anaKaset ? "Arşivdeki kaset" : arsiv ? `${acikSezon + 1}. sezon · bitti, arşiv` : t ? (bitis ? `${kalanYaz(bitis)} · ${acikSezon + 1}. sezon` : acikSezon ? `${acikSezon + 1}. sezon` : "Kurucu: " + esc(adOf(aktif))) : diger ? `${diger} tablo daha var` : "Tablo kur ya da katıl";
    bar.innerHTML = `
      <div class="tb-bas">
        <button type="button" data-tb-ac="sec" class="tb-ad" aria-expanded="${barAcik === "sec"}" aria-controls="tbSecim">
          <span class="tb-isim"><b>${t ? esc(t.name) : esc(anaAd())}</b><i aria-hidden="true">${barAcik === "sec" ? "▴" : "▾"}</i></span><small>${altYazi}</small>
        </button>
        ${yonet ? `<button type="button" data-tb-ac="yonet" class="tb-yonet" aria-expanded="${barAcik === "yonet"}">${kurucu ? "Yönet" : "Seçenekler"}</button>` : ""}
      </div>
      ${barAcik === "sec" ? `<div id="tbSecim" class="tb-acilan ${barYeni}">
        <div class="tb-liste">${acikVar ? `<button type="button" data-tb-sec="${ACIK}" class="tb-satir ${herkese() ? "secili" : ""}" aria-pressed="${herkese()}"><b>${ACIK_AD}</b><span>${herkese() ? "Şu an açık" : "Herkes katılabilir"}</span></button>` : ""}${anaBitti() ? "" : satir("", esc(anaAd()))}${secenekler().map(id => satir(id, esc(liste[id].name))).join("")}</div>
        <div class="tb-alt"><button type="button" data-tb-sunucu class="tb-kur">+ Tablo kur ya da katıl</button>${Object.keys(liste).length > secenekler().length ? `<button type="button" data-tb-sunucu class="tb-duz">Tüm tablolar</button>` : ""}${kasetler().length ? `<button type="button" data-tb-arsiv class="tb-duz">Arşiv</button>` : ""}</div>
      </div>` : ""}
      ${barAcik === "yonet" ? `<div class="tb-acilan tb-isler ${barYeni}">
        ${aktif && sezonNo(aktif) ? Array.from({ length: sezonNo(aktif) + 1 }, (_, i) => sezonNo(aktif) - i).slice(0, 12).map(n => `<button type="button" data-tb-sezon="${n}" class="tb-satir ${n === acikSezon ? "secili" : ""}" aria-pressed="${n === acikSezon}"><b>${n + 1}. sezon</b><span>${n === acikSezon ? "Şu an açık" : n === sezonNo(aktif) ? "Devam ediyor" : "Arşiv"}</span></button>`).join("") : ""}
        ${anaKaset ? `<button type="button" data-tb-anageri class="tb-satir"><b>Arşivden çıkar</b><span>Tablo yeniden açılır</span></button>` : `<button type="button" data-tb-renk class="tb-satir"><b>Rengimi değiştir</b>${renk ? `<i class="tb-renk" style="background:${esc(renk)}"></i>` : "<span>Seçilmedi</span>"}</button>
        ${kurucu && !arsiv ? `<button type="button" data-tb-arsivle class="tb-satir"><b>Tabloyu arşivle</b><span>Kasete alınır</span></button>` : ""}
        ${aktif ? (kurucu ? `<button type="button" data-tb-panel class="tb-satir"><b>Tablo ayarları</b><span>Ad, davet, sezon</span></button>` : `<button type="button" data-tb-ayril class="tb-satir"><b>Tablodan ayrıl</b></button>`)
          : !kurucu ? "" : `${anaKod ? `<div class="tb-kod"><span>Davet kodu</span><b>${kodYaz(anaKod)}</b>${btn("data-tb-anakopya", "Kopyala")}${btn("data-tb-anayeni", "Yenile")}</div>` : `<button type="button" data-tb-anakod class="tb-satir"><b>Davet kodunu göster</b></button>`}
             <button type="button" data-tb-anaad class="tb-satir"><b>Tablo adını değiştir</b></button>`}`}
      </div>` : ""}
      ${anaKaset ? `<div class="tp-ek flex items-center justify-between gap-2"><span>Bu tablo arşivde. Notlar okunur, yeni kutu doldurulmaz.</span>${btn("data-tb-arsiv", "Arşive dön", "shrink-0")}</div>` : ""}
      ${arsiv ? `<div class="tp-ek flex items-center justify-between gap-2"><span>Bitmiş bir sezona bakıyorsun. Notlar okunur, yeni kutu doldurulmaz.</span>${btn(`data-tb-sezon="${sezonNo(aktif)}"`, "Yeni sezona dön", "shrink-0")}</div>` : ""}
      ${t && !arsiv && (mesaj || (sure() && !izle)) ? `<div class="tp-ek">
        ${mesaj ? `<div class="whitespace-pre-wrap break-words">${esc(mesaj)}</div>` : ""}
        ${sure() && !izle ? `<div class="flex items-center justify-between gap-2 ${mesaj ? "mt-2" : ""}"><span>⏱ Kutular kendi saatinden sonraki <b>${sure() === 60 ? "1 saat" : sure() + " dakika"}</b> içinde kilitlenir. Açık olanlar yeşil çerçeveli.</span>${btn("data-tb-git", "Açık kutu", "shrink-0")}</div>` : ""}
      </div>` : ""}
      ${v && !window.Nobetci?.tabloMu(aktif) ? `<div class="tp-ek flex items-center justify-between gap-2">
        <div class="flex-1 min-w-0"><b>🔒 Notlar üyelere özel.</b> Okumak için üye ol.</div>
        ${!uid ? btn("data-tb-giris", "Giriş yap", "shrink-0") : btn("data-tb-sunucu", "Kodla katıl", "shrink-0")}</div>` : ""}`;
    const kapali = !aktif && (anaDurum !== "acik" || (anaBitti() && !anaKaset)) && !v;
    $("tabloNotlar").style.display = v || izle || herkese() ? "none" : "";
    $("tabloIcerik").style.display = kapali ? "none" : "";
    $("tabloAraclar").style.display = kapali ? "none" : "";
    $("tabloStats").style.display = kapali ? "none" : "";
    const k = $("tabloKilit"); k.style.display = kapali ? "" : "none";
    if (kapali) {
      const [b, m] = {
        yukleniyor: ["Tablo açılıyor...", ""],
        hata: ["Tabloya ulaşılamadı", "Bağlantını kontrol et, birazdan kendiliğinden tekrar denenecek."],
        giris: ["Tablo hazırlanıyor", "Renkler birazdan burada görünecek. Üyeysen giriş yap."],
        kapali: ["Tablo hazırlanıyor", "Renkler birazdan burada görünecek."]
      }[anaDurum === "acik" ? "yukleniyor" : anaDurum];
      k.innerHTML = `<div class="win-inset-dark p-6 text-white text-center">
        <div style="font-size:40px;line-height:1.2;">🧻</div>
        <h2 class="font-pixel text-sm text-[#00f0ff] my-2">${b}</h2><p class="text-xs text-gray-300 mx-auto" style="max-width:460px;">${m}</p>
        ${anaDurum === "giris" ? `<div class="mt-3">${btn("data-tb-giris", "GİRİŞ YAP / KAYIT OL")}</div>` : anaDurum === "kapali" ? `<div class="mt-3">${btn("data-tb-sunucu", "TABLO KUR YA DA KATIL")}</div>` : ""}</div>`;
    }
    sunucuCiz();
  }

  // Süre kuralı olan tabloda açık/kapalı boş kutuların görünümü
  function sureBoya() {
    if (!api || $("tab-capsule").classList.contains("hidden")) return;
    const s = izle || arsiv ? 0 : sure();
    for (const k in api.cells) {
      const c = api.cells[k], dolu = herkese() ? acikVeri[k] : aktif ? veri[k] : true;
      c.classList.toggle("tb-acik", !!(s && !dolu && acikMi(k)));
      c.classList.toggle("tb-kapali", !!(s && !herkese() && !dolu && !acikMi(k))); // herkese açık tabloda çizik yok, sadece açık kutu parlar
    }
  }

  // ---------- Çizim: Sunucular sekmesi ----------
  // Üstte iki büyük düğme (kur / kodla katıl; formu dokununca açılır), altında üye olunan tablolar, en altta diğerleri.
  let arama = "", yeniSure = 0, yeniGun = 30, acikForm = "", kodum = null, kodumIcin = null;
  const DAVET = (kod) => `https://www.pisspost.com/?davet=${kodYaz(kod)}`;
  async function kopyala(b, yazi) {
    const eski = b.textContent;
    try { await navigator.clipboard.writeText(yazi); b.textContent = "Kopyalandı"; } catch { b.textContent = "Kopyalanamadı, elle seç"; }
    setTimeout(() => { b.textContent = eski; }, 1800);
  }
  async function davetPaylas(b, kod, ad) {
    const en = window.Dil?.dil === "en", metin = en ? `Join my board "${ad}" on Piss Post! Code: ${kodYaz(kod)}` : `Piss Post'ta "${ad}" tabloma katıl! Kod: ${kodYaz(kod)}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text: metin, url: DAVET(kod) }); return; } catch (e) { if (e.name === "AbortError") return; } }
    await kopyala(b, metin + "\n" + DAVET(kod));
  }
  function iskelet() {
    $("tab-servers").innerHTML = `<div class="sn">
      <h2 class="sn-baslik">Tablolar</h2>
      <p class="sn-alt">Bir tablo kur, arkadaşlarını çağır, 1440 dakikayı birlikte doldurun.</p>
      <div id="tbNot"></div>
      <div id="tbFormlar">
        <div class="sn-secim">
          <button type="button" data-form="kur" aria-expanded="false" class="sn-buyuk sn-kur"><b>+ Tablo kur</b><span>Ücretsiz, sadece bir ad ver</span></button>
          <button type="button" data-form="katil" aria-expanded="false" class="sn-buyuk"><b>Kodla katıl</b><span>Arkadaşının gönderdiği kodu yaz</span></button>
        </div>
        <form id="tbKurForm" class="sn-form hidden">
          <label for="tbAd">Tablonun adı ne olsun?</label>
          <div class="sn-satir"><input id="tbAd" maxlength="24" autocomplete="off" placeholder="Örn: Ofis Tuvaleti" /><button type="submit" class="sn-ana">Kur</button></div>
          <p class="sn-soru">Sezon ne kadar sürsün?</p><div id="tbGun" class="sn-sure"></div><p id="tbGunAcik"></p>
          <div id="tbArkadas"></div>
          <details><summary>Kutu kilitleme süresi ekle (isteğe bağlı)</summary>
            <p>Kutular ne zaman kilitlenebilsin?</p><div id="tbSure" class="sn-sure"></div><p id="tbSureAcik"></p></details>
          <p id="tbKurHata" role="alert" class="sn-hata"></p>
        </form>
        <form id="tbKatilForm" class="sn-form hidden">
          <p id="tbDavet" class="hidden" style="margin:0 0 12px;font-weight:700"></p>
          <label for="tbKod">Davet kodu</label>
          <div class="sn-satir"><input id="tbKod" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" style="text-transform:uppercase;letter-spacing:.1em;font-weight:700;" /><button type="submit" class="sn-ana">Katıl</button></div>
          <p id="tbKatilHata" role="alert" class="sn-hata"></p>
        </form>
      </div>
      <h3 class="sn-ara-baslik">Tablolarım</h3>
      <div id="tbBenim"></div>
      <div id="tbDigerAlan">
        <div class="sn-ust"><h3 class="sn-ara-baslik">Diğer tablolar</h3><input id="tbAra" type="search" aria-label="Tablo ya da kurucu ara" placeholder="Ara" /></div>
        <p class="sn-alt">Renklere herkes bakabilir, notları sadece üyeler okur.</p>
        <div id="tbListe" class="sn-liste sn-iki"></div>
      </div></div>`;
    window.ArsivTv?.kur($("tbBenim"), { api, sunucular, kasetler, oku, notlar, girisli: giris, buyukAc: (k) => { if (k.ana) sec("ana"); else sec(k.id, false, k.n); api.goCapsule(); } });
    $("tbAra").addEventListener("input", (e) => { arama = e.target.value; listeCiz(); });
    $("tbSure").addEventListener("click", (e) => { const b = e.target.closest("[data-sure]"); if (b) { api.playSfx("click"); yeniSure = +b.dataset.sure; sureCiz(); } });
    $("tbGun").addEventListener("click", (e) => { const b = e.target.closest("[data-gun]"); if (b) { api.playSfx("click"); yeniGun = +b.dataset.gun; sureCiz(); } });
    $("tab-servers").addEventListener("click", (e) => {
      const f = e.target.closest("[data-form]"), k = e.target.closest("[data-sn-davet]");
      if (f) {
        api.playSfx("click");
        if (!giris()) { if (f.dataset.form === "kur") return kurmayaGit(); return katilGiris(); }
        if (f.dataset.form === "kur" && liste[uid]) return panelAc("davet");
        formAc(acikForm === f.dataset.form ? "" : f.dataset.form);
      } else if (k && kodum) { api.playSfx("click"); davetPaylas(k, kodum, liste[uid].name); }
    });
    sureCiz();
    const katilGiris = () => { niyet = { t: "katil" }; api.openLogin("Tabloya katılmak için ücretsiz hesap aç ya da giriş yap.", "register"); };
    const kilitle = async (form, hataId, is) => {
      const b = form.querySelector("[type=submit]"), h = $(hataId); h.textContent = "";
      if (!giris()) return form.id === "tbKurForm" ? kurmayaGit() : katilGiris();
      b.disabled = true;
      try { await is(); } catch (e) { api.playSfx("error"); h.textContent = e.code || !e.message ? "Olmadı, tekrar dene." : e.message; if (e.code) console.warn(e); }
      finally { b.disabled = false; }
    };
    $("tbKatilForm").addEventListener("submit", (e) => { e.preventDefault(); kilitle(e.target, "tbKatilHata", async () => {
      const id = await katil($("tbKod").value); $("tbKod").value = ""; davetli = false; formAc(""); api.playSfx("lock"); sec(id); api.goCapsule();
    }); });
    $("tbKurForm").addEventListener("submit", (e) => { e.preventDefault(); kilitle(e.target, "tbKurHata", async () => {
      const ad = $("tbAd").value.trim().replace(/\s+/g, " ");
      if (ad.length < 2) throw new Error("Tablona en az 2 harflik bir ad ver.");
      const yasak = Suzgec.ad(ad, { isim: false }); if (yasak) throw new Error(yasak);
      if (liste[uid]) throw new Error("Zaten bir tablon var.");
      const cagir = window.Sosyal?.secilenler() || [];
      await kur(ad, yeniSure, yeniGun); $("tbAd").value = ""; formAc(""); api.playSfx("lock"); sec(uid); api.goCapsule(); panelAc("davet", cagir);
    }); });
    // Davet bağlantısı: ?davet=ABCD-EFGH kodu yazılmış halde açar
    const d = new URLSearchParams(location.search).get("davet");
    if (d) {
      const u = new URL(location.href); u.searchParams.delete("davet"); history.replaceState(null, "", u);
      $("tbKod").value = d.slice(0, 12).toUpperCase(); davetli = true; formAc("katil", true); setTimeout(() => document.querySelector('[data-tab="servers"]')?.click(), 0);
    }
  }
  function formAc(ad, odaksiz) {
    acikForm = ad;
    for (const [k, id] of [["kur", "tbKurForm"], ["katil", "tbKatilForm"]]) { $(id).classList.toggle("hidden", k !== ad); document.querySelector(`[data-form="${k}"]`).setAttribute("aria-expanded", k === ad); }
    if (ad === "kur") window.Sosyal?.secimCiz($("tbArkadas"));
    if (ad && !odaksiz) $(ad === "kur" ? "tbAd" : "tbKod").focus();
  }
  const gunAcik = (g) => g ? "Süre dolunca tablo boşalır ve yeni sezon kendiliğinden başlar. Eski sezon arşivde kalır." : "Tablo hiç sıfırlanmaz. İstediğin zaman ayarlardan yeni sezon başlatabilirsin.";
  function sureCiz() {
    $("tbGun").innerHTML = SEZONLAR.map(s => `<button type="button" data-gun="${s.v}" aria-pressed="${s.v === yeniGun}">${s.ad}</button>`).join("");
    $("tbGunAcik").textContent = gunAcik(yeniGun);
    $("tbSure").innerHTML = SURELER.map(s => `<button type="button" data-sure="${s.v}" aria-pressed="${s.v === yeniSure}">${s.ad}</button>`).join("");
    $("tbSureAcik").textContent = SURELER.find(s => s.v === yeniSure).acik;
  }
  function kodumuAl() { // kendi tablomun davet kodu kartta görünsün
    if (!uid || !liste[uid] || kodumIcin === uid) return;
    const u = kodumIcin = uid; kodum = null;
    api.fs.getDoc(D("boards", u, "ozel", "kod")).then(k => { if (uid === u) { kodum = k.exists() ? k.data().kod || "" : ""; sunucuCiz(); } }).catch(() => { kodumIcin = null; });
  }
  function sunucuCiz() {
    if (!$("tbListe")) return;
    const dv = $("tbDavet"), dvHal = !davetli ? "" : giris() ? "uye" : "yeni";
    if ((dv.dataset.hal || "") !== dvHal) { dv.dataset.hal = dvHal; dv.classList.toggle("hidden", !dvHal); dv.textContent = dvHal === "uye" ? "Davet edildin. Katıl'a dokun, sonra rengini seç." : dvHal ? "Davet edildin. Katılmak için ücretsiz hesap aç." : ""; }
    const kapali = listeDurum === "kurulum";
    $("tbFormlar").style.display = kapali ? "none" : "";
    $("tbNot").innerHTML = kapali || listeDurum === "hata" ? `<div class="sn-kart mb-4 font-bold">${kapali ? "Tablo kurma çok yakında açılıyor, son ayarlar yapılıyor." : "Tablolara ulaşılamadı, sayfayı yenileyip tekrar dene."}</div>` : "";
    const benim = !!(uid && liste[uid]); if (kodumIcin && kodumIcin !== uid) { kodumIcin = null; kodum = null; }
    kodumuAl();
    const kb = document.querySelector('[data-form="kur"]'), yaz = benim ? ["Arkadaş çağır", "Tablonun davet kodunu paylaş"] : ["+ Tablo kur", "Ücretsiz, sadece bir ad ver"];
    if (kb.dataset.hal !== yaz[0]) { kb.dataset.hal = yaz[0]; kb.innerHTML = `<b>${yaz[0]}</b><span>${yaz[1]}</span>`; }
    if (benim && acikForm === "kur") formAc("");
    listeCiz();
  }
  function kart(id, ad, kurucu) { // üye olunmayan tablo
    const ana = !id, u = api.users[kurucu];
    return `<div class="sn-kart">
      <div class="sn-kisi">${u ? `<img src="${api.avatarHeadUrl(kurucu)}" alt="" style="background:${esc(u.color || "#ccc")};" />` : `<span class="sn-bos" aria-hidden="true">🧻</span>`}
        <div class="min-w-0 flex-1"><b>${esc(ad)}</b><span>${"Kurucu: " + esc(adOf(kurucu))}</span>${!ana && sezonBitis(id) ? `<span>${kalanYaz(sezonBitis(id))} · ${sezonNo(id) + 1}. sezon</span>` : ""}</div>
        ${api.isAdmin() && !ana && id !== uid ? btn(`data-tb-ad="${esc(id)}" title="Uygunsuz adı değiştir"`, "✎") : ""}</div>
      <div class="sn-is"><button type="button" data-tb-gir="${esc(id)}" class="sn-dugme">Renklere bak</button></div>
    </div>`;
  }
  // ---- Tablolar sayfasındaki TV'nin verisi (görünümü arsiv-tv.js) ----
  function sunucular() { // kanal 1: üye olduklarım
    const s = (id) => {
      const t = liste[id], benim = id === uid, b = id && sezonBitis(id), uye = id ? uyeSayisi(id) : 0;
      return { k: "s:" + (id || "ana"), id, n: id ? sezonNo(id) : 0, ana: !id, canli: true, gir: id, benim, ad: id ? t.name : anaAd(), acik: (aktif || "") === id && !arsiv, kod: benim && kodum ? kodYaz(kodum) : "",
        kurucuYazi: benim ? "👑 Senin tablon" : `Kurucu: ${esc(adOf(id || api.adminUid))}`, alt: id ? `<span>${uye} üye</span><span>${b ? `${kalanYaz(b)} · ${sezonNo(id) + 1}. sezon` : sezonNo(id) ? `${sezonNo(id) + 1}. sezon` : ""}</span>` : "" };
    };
    if (!uid) return [];
    return [...benimkiler().filter(id => id === uid), ...(anaDurum === "acik" && !anaBitti() ? [""] : []), ...benimkiler().filter(id => id !== uid)].map(s);
  }
  const uyeSayisi = (id) => Object.keys(api.users).filter(u => u === id || (Array.isArray(api.users[u].tablolar) && api.users[u].tablolar.includes(id))).length;
  const bosSezon = new Set(); // hiç kutu doldurulmamış sezonun kaseti olmaz
  function kasetler() { // kanal 2: arşiv
    const l = []; if (!uid) return l;
    if (anaKasetim()) { const n = Object.keys(api.anaVeri).length, e = `${n.toLocaleString("tr-TR")} kutu`; l.push({ k: "ana", ana: true, n: 0, ad: anaAd(), alt: e, etiket: e }); }
    for (const id of benimkiler()) for (let n = sezonNo(id) - 1; n >= 0; n--) if (!bosSezon.has(id + "~" + n)) { const e = `${n + 1}. sezon`; l.push({ k: id + "~" + n, id, n, ad: liste[id].name, alt: e, etiket: e }); }
    return l;
  }
  async function oku(k) { // {n, kutu: {dakika: {c: renk}}}
    const m = {};
    if (k.ana) for (const x in api.anaVeri) m[x] = { c: api.anaVeri[x].color || "#00f0ff" };
    else {
      const s = await api.fs.getDoc(D("haritalar", haritaAdi(k.id, k.n))), h = (s.exists() && s.data().k) || {};
      for (const x in h) m[x] = { c: renkOf(h[x], k.id) || "#9e9e9e" };
      if (!k.canli && !Object.keys(m).length && !s.metadata?.fromCache) bosSezon.add(k.k);
    }
    return { n: Object.keys(m).length, kutu: m };
  }
  async function notlar(k) { // kaset takılınca: kutular sahipleri ve notlarıyla (üyeye açık)
    let v = api.anaVeri; const m = {};
    if (!k.ana) { v = {}; (await api.fs.getDocs(C(...kutular(k.id, k.n)))).forEach(d => { v[d.id] = d.data(); }); }
    for (const x in v) { const e = v[x], u = api.ownerOf(e), gizli = !!window.Sosyal?.engelli(u); m[x] = { c: (!k.ana && api.users[u] && renkOf(u, k.id)) || e.color || "#00f0ff", ad: api.users[u]?.name || e.author || "Eski kayıt", not: gizli ? "" : e.note || "", gizli }; }
    return m;
  }

  // ---- Arşivleme ----
  async function arsivle(id) { // id yoksa Ana Tablo (sadece yönetici)
    if (id ? id !== uid || !liste[uid] : !api.isAdmin()) return;
    const no = id ? sezonNo(id) : 0, ad = id ? liste[id].name : anaAd(), olmadi = () => { api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Tablo arşivlenemedi, tekrar dene." }); };
    let n; try { n = (await oku({ k: "", ana: !id, id, n: no, canli: true })).n; } catch (e) { return olmadi(); }
    if (!n) return api.dialog({ title: "TABLO BOŞ", message: "Arşivlemek için tabloda en az bir dolu kutu olmalı." });
    if (!await api.dialog({ title: "TABLOYU ARŞİVLE", confirm: true, message: id ? `"${ad}" bugünkü haliyle kasete alınır ve üyelerin arşivine girer. Tablo boşalır, yeni sezon başlar. Bu geri alınamaz. Arşivleyeyim mi?`
      : `"${ad}" kasete alınır: yeni kutu doldurulmaz, en az ${ANA_ARSIV.enAz} kutusu olanların arşivinde görünür. İstersen sonra arşivden çıkarabilirsin. Arşivleyeyim mi?` })) return;
    const kaset = id ? { k: id + "~" + no, id, n: no, ad, alt: `${no + 1}. sezon`, etiket: `${no + 1}. sezon` } : { k: "ana", ana: true, n: 0, ad, alt: "", etiket: `${n.toLocaleString("tr-TR")} kutu` };
    try {
      if (id) {
        try { localStorage.setItem(`sezonGordu:${uid}:${id}`, no + 1); } catch (e) {} // kaset animasyonu varken "yeni sezon" penceresi çıkmasın
        const x = { gun: liste[id].gun || 0, bas: Date.now(), ilk: no + 1 }; await api.fs.updateDoc(D("boards", id), x); liste[id] = { ...liste[id], ...x };
      } else { const at = Date.now(); duyurdum(at); await api.anaArsivYaz({ at, enAz: ANA_ARSIV.enAz }); }
    } catch (e) { console.warn(e); return olmadi(); }
    window.ArsivTv?.unut("s:" + (id || "ana")); panelKapat(); barAcik = ""; api.goCapsule(); sec(id || null);
    window.ArsivTv?.cikar(kaset, { baslik: `${ad} arşivlendi`, yazi: "Kaseti Tablolar sayfasındaki arşivde bulabilirsin." });
  }
  async function anaGeri() {
    if (!api.isAdmin() || !await api.dialog({ title: "ARŞİVDEN ÇIKAR", confirm: true, message: `"${anaAd()}" yeniden açılsın mı? Üyeler kutu doldurmaya devam edebilir.` })) return;
    try { await api.anaArsivYaz(false); api.playSfx("lock"); sec(null); } catch (e) { api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Arşivden çıkarılamadı, tekrar dene." }); }
  }
  // Ana Tablo arşivlendikten sonra üyenin ilk girişi: kaset bir kere yuvadan çıkar (azı olanlara kısa açıklama)
  const duyurdum = (at) => { try { localStorage.setItem("kasetGordu:" + uid, at); } catch (e) {} };
  let duyuruyor = false;
  function anaDuyur() {
    if (duyuruyor || !uid || !anaBitti() || anaDurum !== "acik" || !ilkSecim || !giris() || !aktif || $("tab-capsule").classList.contains("hidden")) return;
    const at = anaArsivi().at, u = uid; try { if (+localStorage.getItem("kasetGordu:" + u) >= at) return; } catch (e) { return; }
    duyuruyor = true;
    setTimeout(() => {
      duyuruyor = false; if (uid !== u || !anaBitti() || $("tab-capsule").classList.contains("hidden")) return;
      const k = kasetler().find(x => x.ana); duyurdum(at);
      if (k) window.ArsivTv?.cikar(k, { baslik: `${k.ad} arşivlendi`, yazi: "Notlar ve kutular kasette duruyor. Kaset, Tablolar sayfasındaki arşivinde." });
      else api.dialog({ title: "TABLO ARŞİVLENDİ", message: `"${anaAd()}" arşive kalktı. Kaseti, tabloda en az ${anaArsivi().enAz} kutusu olanların arşivinde duruyor.` });
    }, 1500);
  }
  function listeCiz() {
    const q = arama.trim().toLocaleLowerCase("tr"), yonetici = api.adminUid, anaUye = anaDurum === "acik";
    const hepsi = Object.entries(liste).sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
    const diger = [...hepsi.filter(([id]) => id !== uid && !uyelik[id]), ...(window.Nobetci?.tablolar() || []).filter(id => liste[id]).map(id => [id, liste[id]])];
    const uyar = (ad, k) => !q || ad.toLocaleLowerCase("tr").includes(q) || adOf(k).toLocaleLowerCase("tr").includes(q);
    window.ArsivTv?.ciz();
    const anaGoster = !anaUye && !anaBitti(), d = (anaGoster && uyar(anaAd(), yonetici) ? kart("", anaAd(), yonetici) : "") + diger.filter(([id, t]) => uyar(t.name, id)).map(([id, t]) => kart(id, t.name, id)).join("");
    const adet = diger.length + (anaGoster ? 1 : 0);
    const acikKart = acikVar && !q ? `<div class="sn-kart"><div class="sn-kisi"><span class="sn-bos" aria-hidden="true">🌍</span><div class="min-w-0 flex-1"><b>${ACIK_AD}</b><span>Her pazartesi sıfırlanır</span></div></div><div class="sn-is"><button type="button" data-tb-gir="${ACIK}" class="sn-dugme sn-koyu">${herkese() ? "Şu an açık" : "Aç"}</button></div></div>` : "";
    $("tbDigerAlan").classList.toggle("hidden", !adet && !acikKart); $("tbAra").classList.toggle("hidden", adet < 7 && !q);
    $("tbListe").innerHTML = acikKart + d || `<p class="sn-yok">Aramana uyan tablo yok.</p>`;
  }

  // ---------- Kurucu paneli ----------
  let panel = null;
  function panelKapat() { panel?.remove(); panel = null; }
  async function panelAc(sekme = "davet", cagir = []) {
    if (!uid || !liste[uid]) return;
    panelKapat();
    const t = liste[uid], w = panel = document.createElement("div");
    w.id = "tbPanel"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Tablo yönetimi");
    w.style.cssText = "position:fixed;inset:0;z-index:45;background:rgba(0,0,0,.75);display:flex;padding:12px;overflow-y:auto;";
    w.innerHTML = `<div class="win-window text-black" style="margin:auto;width:100%;max-width:460px;">
      <div class="win-titlebar px-3 py-1.5 flex items-center justify-between"><span class="font-pixel text-[10px]">TABLO YÖNETİMİ</span><button type="button" data-kapat aria-label="Kapat" class="win-btn w-7 h-6 text-xs font-bold">×</button></div>
      <div class="sn sn-panel p-3">
        <h2 class="sn-baslik" data-ham data-baslik></h2>
        <div class="sn-sekme" role="tablist">${[["davet", "Davet"], ["uyeler", "Üyeler"], ["ayar", "Ayarlar"]].map(([k, y]) => `<button type="button" role="tab" data-sekme="${k}">${y}</button>`).join("")}</div>
        <section data-sayfa="davet">
          <div data-arkadas></div>
          <p>Sitede arkadaşın değilse kodu yolla. Kodu alan herkes tablona girebilir.</p>
          <div data-kod data-ham class="sn-buyukkod">...</div><div data-kodbtn class="sn-kolon"></div>
        </section>
        <section data-sayfa="uyeler"><div data-uyeler class="sn-uyeler">Yükleniyor...</div></section>
        <section data-sayfa="ayar">
          <form data-ayar class="sn-form">
            <label for="tbpAd">Tablo adı</label><input id="tbpAd" maxlength="24" />
            <label for="tbpSure">Kutu kilitleme süresi</label><select id="tbpSure">${SURELER.map(s => `<option value="${s.v}">${s.ad}</option>`).join("")}</select><p data-sureacik></p>
            <label for="tbpGun">Sezon uzunluğu</label><select id="tbpGun">${SEZONLAR.map(s => `<option value="${s.v}">${s.ad}</option>`).join("")}</select><p data-gunacik></p>
            <label for="tbpMesaj">Üyelere duyuru (boş olabilir)</label><textarea id="tbpMesaj" rows="2" maxlength="200"></textarea>
            <button type="submit" class="sn-ana">Kaydet</button><p data-ayarnot role="status" class="font-bold"></p>
          </form>
          <p>Uygunsuz bir notu silmek için tabloda o kutuya dokun, "Kutuyu sil" düğmesi sadece sende çıkar.</p>
          <button type="button" data-yenisezon class="sn-dugme" style="width:100%">Tabloyu arşivle</button>
          <button type="button" data-sil class="sn-sil">Tabloyu tamamen sil</button>
        </section>
      </div></div>`;
    document.body.append(w);
    const q = (s) => w.querySelector(s);
    const sekmeAc = (k) => { w.querySelectorAll("[data-sekme]").forEach(b => b.setAttribute("aria-selected", b.dataset.sekme === k)); w.querySelectorAll("[data-sayfa]").forEach(x => x.classList.toggle("hidden", x.dataset.sayfa !== k)); };
    sekmeAc(sekme); q("[data-baslik]").textContent = t.name;
    q("#tbpAd").value = t.name; q("#tbpSure").value = String(t.sure || 0); 
    const acikla = () => { q("[data-sureacik]").textContent = SURELER.find(s => s.v === +q("#tbpSure").value).acik; };
    acikla(); q("#tbpSure").addEventListener("change", acikla);
    q("#tbpGun").value = String(t.gun || 0);
    const gunYaz = () => { const g = +q("#tbpGun").value, b = sezonBitis(uid); q("[data-gunacik]").textContent = g === (liste[uid]?.gun || 0) ? (b ? `Bu sezon için ${kalanYaz(b)}.` : gunAcik(g)) : g ? "Kaydedince bu sezonun süresi bugünden başlar, kutular durur." : gunAcik(g); };
    gunYaz(); q("#tbpGun").addEventListener("change", gunYaz);
    window.Sosyal?.davetCiz(q("[data-arkadas]"), cagir);
    let kod = "";
    const kodCiz = () => {
      const d = (a, y, c = "") => `<button type="button" ${a} class="sn-dugme ${c}">${y}</button>`;
      q("[data-kod]").textContent = kod ? kodYaz(kod) : window.ceviri("Davetler kapalı"); kodum = kod; kodumIcin = uid; sunucuCiz();
      q("[data-kodbtn]").innerHTML = kod ? d("data-paylas", "Daveti paylaş", "sn-yesil") + d("data-kopya", "Kodu kopyala") + `<div class="sn-is">${d("data-yeni", "Kodu yenile")}${d("data-kapa", "Davetleri kapat")}</div>` : d("data-yeni", "Davetleri aç", "sn-yesil");
    };
    const kodAyar = async (yeni) => {
      const b = api.fs.writeBatch(api.db);
      if (kod) b.delete(D("boardCodes", kod));
      if (yeni) b.set(D("boardCodes", yeni), { board: uid });
      b.set(D("boards", uid, "ozel", "kod"), { kod: yeni });
      await b.commit(); kod = yeni; kodCiz();
    };
    const uyeler = async () => {
      const [u, y] = await Promise.all([api.fs.getDocs(C("boards", uid, "members")), api.fs.getDocs(C("boards", uid, "bans"))]);
      if (panel !== w) return;
      const satir = (id, sag) => `<div class="flex items-center justify-between gap-2"><span class="truncate font-bold">${esc(adOf(id))}</span>${sag}</div>`;
      const a = [], b = []; u.forEach(d => a.push(d.id)); y.forEach(d => b.push(d.id));
      q("[data-uyeler]").innerHTML = a.sort((m, n) => (n === uid) - (m === uid)).map(id => satir(id, id === uid ? "<span>👑 Kurucu</span>" : btn(`data-cikar="${esc(id)}"`, "Çıkar"))).join("")
        + (b.length ? `<div class="font-bold pt-2 border-t border-gray-400">Engellenenler</div>` + b.map(id => satir(id, btn(`data-affet="${esc(id)}"`, "Affet"))).join("") : "");
    };
    const hata = (e) => { console.warn(e); api.playSfx("error"); q("[data-ayarnot]").textContent = "Olmadı, tekrar dene."; };
    w.addEventListener("click", async (e) => {
      const b = e.target.closest("button"); if (!b || b.type === "submit") return;
      api.playSfx("click");
      if ("kapat" in b.dataset) return panelKapat();
      if ("sil" in b.dataset) { panelKapat(); return sil(); }
      if ("yenisezon" in b.dataset) return arsivle(uid);
      if (b.dataset.sekme) return sekmeAc(b.dataset.sekme);
      if ("kopya" in b.dataset) return kopyala(b, kodYaz(kod));
      if ("paylas" in b.dataset) return davetPaylas(b, kod, t.name);
      b.disabled = true;
      try {
        if ("yeni" in b.dataset) await kodAyar(kodUret());
        else if ("kapa" in b.dataset) await kodAyar("");
        else if (b.dataset.cikar) {
          const id = b.dataset.cikar, x = api.fs.writeBatch(api.db);
          x.set(D("boards", uid, "bans", id), { at: Date.now() }); x.delete(D("boards", uid, "members", id)); x.delete(D("boards", uid, "joins", id));
          await x.commit(); await uyeler();
        } else if (b.dataset.affet) { await api.fs.deleteDoc(D("boards", uid, "bans", b.dataset.affet)); await uyeler(); }
      } catch (err) { hata(err); } finally { b.disabled = false; }
    });
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") panelKapat(); });
    q("[data-ayar]").addEventListener("submit", async (e) => {
      e.preventDefault();
      const ad = q("#tbpAd").value.trim().replace(/\s+/g, " "), n = q("[data-ayarnot]"), s = +q("#tbpSure").value;
      if (ad.length < 2) { n.textContent = "Ad en az 2 harf olmalı."; return; }
      const yasak = (ad !== liste[uid]?.name && Suzgec.ad(ad, { isim: false })) || Suzgec.metin(q("#tbpMesaj").value); if (yasak) { n.textContent = yasak; api.playSfx("error"); return; }
      try {
        const b = api.fs.writeBatch(api.db);
        const g = +q("#tbpGun").value;
        b.update(D("boards", uid), { name: ad, sure: s, ...(g !== (liste[uid]?.gun || 0) ? { gun: g, bas: Date.now(), ilk: sezonNo(uid) } : {}) });
        b.set(D("boards", uid, "ozel", "mesaj"), { text: q("#tbpMesaj").value.trim() });
        await b.commit(); api.playSfx("lock"); n.textContent = "Kaydedildi."; q("[data-baslik]").textContent = ad; setTimeout(gunYaz, 300);
      } catch (err) { hata(err); }
    });
    try {
      const [k, m] = await Promise.all([api.fs.getDoc(D("boards", uid, "ozel", "kod")), api.fs.getDoc(D("boards", uid, "ozel", "mesaj"))]);
      if (panel !== w) return;
      kod = k.exists() ? k.data().kod || "" : ""; kodCiz();
      q("#tbpMesaj").value = m.exists() ? m.data().text || "" : "";
      await uyeler();
    } catch (e) { if (panel === w) hata(e); }
  }

  // Vitrinde kutuya dokununca: kim, hangi dakika (not yok)
  function vitrinKutu(key) {
    const e = vitrinVeri()[key];
    if (window.Nobetci?.tabloMu(aktif)) { // bu tablolara üye olunmaz; dolu kutudan karakterin profiline gidilir
      if (!e) return api.dialog({ title: `KUTU ${key}`, message: "Bu kutu boş." });
      return Promise.resolve(api.dialog({ title: `KUTU ${key}`, confirm: true, message: `${key} kutusunu ${e.author} doldurmuş. Profiline bakmak ister misin?` })).then(t => { if (t) api.profilAc(e.ownerUid); });
    }
    api.dialog(e ? { title: `KUTU ${key}`, message: `${key} kutusunu ${e.author} doldurmuş. Notu sadece tablonun üyeleri okuyabilir.` }
      : { title: `KUTU ${key}`, message: "Bu kutu boş. Doldurmak için tablonun davet koduyla üye olman gerekir." });
  }

  // Kutu penceresine kurucu için "Kutuyu sil"
  function kutuPenceresi(key) {
    $("tbKutuSil")?.remove();
    if (!aktif || aktif !== uid) return;
    const b = document.createElement("button");
    b.id = "tbKutuSil"; b.type = "button"; b.className = "win-btn px-3 py-1.5 text-xs font-bold"; b.style.cssText = "background:#b00020;color:#fff;margin-right:auto;"; b.textContent = "Kutuyu sil";
    b.addEventListener("click", async () => {
      if (!await api.dialog({ title: "KUTUYU SİL", confirm: true, message: `${key} kutusu ve notu kalıcı olarak silinsin mi?` })) return;
      try { await api.fs.deleteDoc(D(...kutular(uid, acikSezon), key)); api.playSfx("lock"); api.closeModals(); } catch (e) { api.playSfx("error"); }
    });
    $("okViewBtn").before(b);
  }

  function init(a) {
    api = a; iskelet(); ciz();
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-tb-ac],[data-tb-renk],[data-tb-sec],[data-tb-gir],[data-tb-sunucu],[data-tb-giris],[data-tb-panel],[data-tb-ayril],[data-tb-ad],[data-tb-git],[data-tb-anakod],[data-tb-anayeni],[data-tb-anakopya],[data-tb-anaad],[data-tb-kur],[data-tb-kap],[data-tb-sezon],[data-tb-arsiv],[data-tb-arsivle],[data-tb-anageri]"); if (!b) return;
      const d = b.dataset; api.playSfx("click");
      if ("tbAc" in d) { barAcik = barAcik === d.tbAc ? "" : d.tbAc; barYeni = "yeni"; ciz(); barYeni = ""; $("tabloBar").querySelector(`[data-tb-ac="${d.tbAc}"]`)?.focus({ preventScroll: true }); return; }
      if (["tbSec", "tbSezon", "tbSunucu", "tbPanel", "tbAyril", "tbAnaad", "tbArsiv", "tbArsivle", "tbAnageri"].some(x => x in d)) barAcik = "";
      if ("tbSec" in d) { const h = d.tbSec || null; if (h === (aktif || null)) ciz(); else sec(h); }
      else if ("tbArsiv" in d) { ciz(); window.ArsivTv?.git(); }
      else if ("tbArsivle" in d) { ciz(); arsivle(aktif); }
      else if ("tbAnageri" in d) { ciz(); anaGeri(); }
      else if ("tbSezon" in d) sec(aktif, false, +d.tbSezon);
      else if ("tbGir" in d) { sec(d.tbGir || null); api.goCapsule(); }
      else if ("tbSunucu" in d) document.querySelector('.y2k-tab[data-tab="servers"]').click();
      else if ("tbKur" in d) kurmayaGit();
      else if ("tbKap" in d) { if (!herkese()) sec(ACIK); $("simdiBtn").click(); }
      else if ("tbGiris" in d) api.openLogin();
      else if ("tbPanel" in d) { ciz(); panelAc(); }
      else if ("tbAyril" in d) { ciz(); ayril(); }
      else if ("tbRenk" in d) {
        try { if (await renkIste(aktif, aktif ? liste[aktif].name : anaAd())) { api.playSfx("lock"); barAcik = ""; api.refresh(); ciz(); } }
        catch (err) { api.dialog({ title: "OLMADI", message: err.message }); }
      }
      else if ("tbAnakod" in d) anaKodAc(false);
      else if ("tbAnayeni" in d) anaKodAc(true);
      else if ("tbAnakopya" in d) { try { await navigator.clipboard.writeText(kodYaz(anaKod)); b.textContent = "Kopyalandı"; } catch { b.textContent = "Elle seç"; } }
      else if ("tbGit" in d) api.cells[dkYaz(simdiDk())].scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      else if ("tbAnaad" in d && api.isAdmin()) {
        ciz();
        const ad = await api.dialog({ title: "TABLO ADI", message: `"${anaAd()}" tablosunun yeni adı (en fazla 24 harf):`, isPrompt: true, value: anaAd() });
        if (ad === null) return;
        const y = (ad || "").trim().replace(/\s+/g, " ").slice(0, 24);
        if (y.length < 2) { api.dialog({ title: "DEĞİŞMEDİ", message: "Ad en az 2 harf olmalı." }); return; }
        try { await api.anaAdYaz(y); api.playSfx("lock"); } catch (err) { api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Ad kaydedilemedi, tekrar dene." }); }
      }
      else if ("tbAd" in d && api.isAdmin()) {
        const ad = await api.dialog({ title: "ADI DEĞİŞTİR", message: `"${liste[d.tbAd]?.name}" tablosunun yeni adı:`, isPrompt: true, placeholder: "Yeni ad" });
        const y = (ad || "").trim().slice(0, 24); if (y.length < 2) return;
        try { await api.fs.updateDoc(D("boards", d.tbAd), { name: y }); } catch (err) { api.playSfx("error"); }
      }
    });
    setInterval(() => {
      if (aktif && !herkese() && !arsiv && liste[aktif] && sezonNo(aktif) !== acikSezon) sec(aktif, true); // sezon döndü
      if (window.Nobetci?.yeniDakika()) { if (window.Nobetci.tabloMu(haritaId)) { harita = Nobetci.harita(haritaId); api.refresh(); } api.olaylarCiz?.(); }
      const m = simdiDk(); if (m !== sonDk) { sonDk = m; if (sure()) sureBoya(); if (acikVar && haftaNo() !== acikHafta) { acikDinle(); if (herkese()) api.refresh(); } }
    }, 2000);
  }

  // TV'nin kanal düğmesi: sıradaki tabloya geçer
  function sonraki() {
    const k = [...(acikVar ? [ACIK] : []), ...(anaBitti() ? [] : [null]), ...secenekler()], i = (k.indexOf(aktif || null) + 1) % k.length;
    if (k.length > 1) { barAcik = ""; sec(k[i]); }
    return { no: i + 1, ad: k[i] === ACIK ? ACIK_AD : k[i] ? liste[k[i]].name : anaAd(), tek: k.length < 2 };
  }

  window.Tablolar = {
    devam, kapBasla, get mesgul() { return mesgul(); }, niyetSil: () => { niyet = null; }, get niyetVar() { return !!niyet; }, get acikVar() { return !!acikVar; },
    niyetBasla: () => { niyet = davetli && $("tbKod").value.trim() ? { t: "katil" } : null; }, // üstteki "Giriş yap": davetle gelen yine tablosuna katılır
    init, sonraki, renkim, renkHazirla, onUser, ciz, tablolari, claim, odul, acikMi, araligi, sureBoya, kutuPenceresi, gorunen, gunlukOdul: GUNLUK_ODUL,
    vitrinVeri, vitrinKutu, haritayaIsle, get vitrin() { return vitrin(); },
    acikKutu, get herkese() { return herkese(); }, get aktif() { return aktif; }, get anaDurum() { return anaDurum; },
    kutuYolu: (key) => aktif ? [...kutular(aktif, acikSezon), key] : ["minutes", key],
    disKutu, disTopla, acikHaftalar, ozelHaritalar, ozelVeri, get disHazir() { return disHazir; }, get surum() { return surum; },
    get arsiv() { return arsiv || (!aktif && anaBitti()); }, get sezon() { return acikSezon; }, sezonNo, sec, uyeOl, get liste() { return liste; }, uyeMi: (id) => !!uyelik[id],
    adi: (id) => !id || id === "ana" ? anaAd() : id === ACIK ? ACIK_AD : liste[id]?.name || "",
    uyeleri: (id) => Object.keys(api.users).filter(u => u === id || (Array.isArray(api.users[u].tablolar) && api.users[u].tablolar.includes(id))),
    tepki(key, r) { if (veri[key]) veri[key] = { ...veri[key], reactions: r }; }
  };
})();
