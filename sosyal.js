// Bildirim kutusu, arkadaşlar, site içi tablo daveti, engelleme ve not şikâyeti. index.html window.Sosyal.init(api) ile bağlar (tablolar.js ile aynı api).
//
// Veri (hepsinin kuralı firestore.rules'ta; kurallar yayınlanmamışsa var_ = false kalır ve bölüm gizlenir):
//   bildirim/{alan}/k/{tur~gonderen} {tur, kim, at, okundu?}   tur: arkadas (istek) | kabul | davet (kim = tablonun kurucusu) | katildi (kim = katılan üye) | seri (başlattı) | sira (kutusunu doldurdu, seni bekliyor; seri.js)
//   arkadas/{uid}/k/{diger} {at}   iki tarafa da yazılır   ·   engel/{uid}/k/{diger} {at}
//   sikayet/{eden~tablo~sezon~dakika} {kim, tablo, sezon, dakika, sahip, not, sebep, at}   sadece yönetici okur
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SEBEP = { nefret: "Nefret söylemi", hakaret: "Hakaret", cocuk: "Çocuk istismarı", cinsel: "Cinsel içerik", ozel: "Birinin özel bilgisi", tehdit: "Tehdit", diger: "Başka bir şey" };
  let api = null, uid = null, birak = [], var_ = null;
  let bild = {}, ark = new Set(), engel = new Set(), sikayet = {}, gonderilen = new Set(), arkHazir = false;
  let ilk = true, kuyruk = [], ekrandaki = null, zaman = 0, pencere = null, sekme = "bildirim", ara = "", secili = new Set();

  const D = (...y) => api.fs.doc(api.db, ...y), C = (...y) => api.fs.collection(api.db, ...y), esc = (s) => api.escapeHtml(s);
  const ad = (u) => api.users[u]?.name || "?";
  const ms = (t) => t?.toMillis?.() || Date.now();
  const once = (t) => { const d = Math.floor((Date.now() - t) / 60000); return d < 1 ? "az önce" : d < 60 ? `${d} dk önce` : d < 1440 ? `${Math.floor(d / 60)} saat önce` : `${Math.floor(d / 1440)} gün önce`; };
  const yuz = (u) => api.users[u] ? `<img src="${api.avatarHeadUrl(u)}" alt="" />` : `<i class="so-bos" aria-hidden="true">🧻</i>`;
  const d = (attr, yazi, ek = "") => `<button type="button" ${attr} class="sn-dugme ${ek}">${yazi}</button>`;
  // SİTE DUYURULARI: herkesin posta kutusuna düşer, veritabanına yazılmaz. Yeni duyuru = listeye satır (benzersiz id, bitince kendiliğinden kalkar).
  // git: düğmenin açtığı sekme, resim: kartta görünen mağaza eşyaları [yuva, kimlik]. Kişinin okuduğu/sildiği localStorage duyuru:{uid}'de
  const DUYURU = [
    { id: "gardirop", at: Date.UTC(2027, 0, 1, 13), son: Date.UTC(2027, 0, 14, 21), baslik: "Yeni parçalar geldi!", git: "shop", dugme: "Mağazaya git",
      resim: [["body", "batikTisort"], ["dis", "kotCeket"], ["bottom", "yirtikKot"], ["feet", "yuksekSpor"], ["head", "kurbagaSapka"]] }
  ];
  let duyuruIz = {}, duyuruResim = {};
  const duyuruOku = () => { try { duyuruIz = JSON.parse(localStorage.getItem("duyuru:" + uid) || "{}"); } catch (e) { duyuruIz = {}; } };
  const duyuruYaz = (id, ne) => { duyuruIz[id] = ne; try { localStorage.setItem("duyuru:" + uid, JSON.stringify(duyuruIz)); } catch (e) {} }; // ne: 1 ekrana düştü, 2 okundu, 3 silindi
  const duyurular = () => !uid ? [] : DUYURU.filter(x => Date.now() > x.at && Date.now() < x.son && duyuruIz[x.id] !== 3).map(x => ["duyuru~" + x.id, { tur: "duyuru", d: x, at: { toMillis: () => x.at }, okundu: duyuruIz[x.id] === 2 }]);
  const bul = (id) => bild[id] || duyurular().find(([i]) => i === id)?.[1];
  const duyuruDussun = () => { const x = duyurular().find(([, b]) => !duyuruIz[b.d.id]); if (x && !kuyruk.includes(x[0])) { kuyruk.push(x[0]); duyuruYaz(x[1].d.id, 1); } }; // ekrana bir kere düşer, kutuda durur
  function duyuruResmi(x) {
    if (!(x.id in duyuruResim)) {
      const l = (x.resim || []).map(([y, k]) => window.AvatarYeni?.esya(y, k)).filter(Boolean); if (!l.length) return "";
      const cv = document.createElement("canvas"), g = cv.getContext("2d"), k = 92; cv.width = l.length * k; cv.height = k; g.imageSmoothingEnabled = false;
      l.forEach((e, i) => { const w = e.x1 - e.x0 + 1, h = e.y1 - e.y0 + 1, b = Math.max(1, Math.min(3, Math.floor(Math.min(84 / w, 84 / h)))); g.drawImage(e.cv, e.x0, e.y0, w, h, i * k + Math.round((k - w * b) / 2), Math.round((k - h * b) / 2), w * b, h * b); });
      duyuruResim[x.id] = cv.toDataURL();
    }
    return `<img src="${duyuruResim[x.id]}" alt="" style="display:block;width:100%;max-width:${(x.resim || []).length * 92}px;margin:0 auto 8px;border-radius:6px;background:#12305c;image-rendering:pixelated" />`;
  }
  const liste = () => [...duyurular(), ...Object.entries(bild).filter(([, b]) => api.users[b.kim] && !engel.has(b.kim))].sort((a, b) => ms(b[1].at) - ms(a[1].at));
  const sikayetler = () => Object.entries(sikayet).sort((a, b) => ms(b[1].at) - ms(a[1].at));
  const yeni = () => liste().filter(([, b]) => !b.okundu).length + Object.keys(sikayet).length + (window.Denetim?.sikayetSayi() || 0);

  // ---------- Dinleme ----------
  function onUser(u) {
    birak.forEach(f => f()); birak = []; uid = u?.uid || null; bild = {}; ark = new Set(); engel = new Set(); sikayet = {}; secili.clear(); ilk = true; duyuruOku(); arkHazir = false; kuyruk = []; toastKapat(); kapat(); var_ = null;
    try { gonderilen = new Set(JSON.parse(localStorage.getItem("arkIstek:" + uid) || "[]")); } catch (e) { gonderilen = new Set(); }
    rozet(); if (!uid) return;
    const ben = uid, hata = () => { if (uid === ben && var_ === null) { var_ = false; rozet(); } };
    birak = [
      api.fs.onSnapshot(api.fs.query(C("bildirim", uid, "k"), api.fs.limit(100)), (s) => {
        if (uid !== ben) return; var_ = true;
        const eski = bild; bild = {}; s.forEach(x => { bild[x.id] = x.data(); });
        const l = liste().filter(([id, b]) => !b.okundu && !eski[id] && b.tur !== "duyuru");
        if (ilk) { ilk = false; const x = l.find(([, b]) => b.tur === "davet" || b.tur === "arkadas"); if (x) kuyruk.push(x[0]); duyuruDussun(); } // girişte sadece en yeni bekleyen
        else l.forEach(([id]) => kuyruk.push(id));
        rozet(); ciz(); sonraki();
      }, hata),
      api.fs.onSnapshot(C("arkadas", uid, "k"), (s) => { if (uid !== ben) return; ark = new Set(); s.forEach(x => ark.add(x.id)); arkHazir = true; ark.forEach(x => gonderilen.delete(x)); ciz(); yenile(); window.Seri?.ciz(); }, () => {}),
      api.fs.onSnapshot(C("engel", uid, "k"), (s) => { if (uid !== ben) return; engel = new Set(); s.forEach(x => engel.add(x.id)); rozet(); ciz(); api.refresh(); }, () => {})
    ];
    if (api.isAdmin()) birak.push(api.fs.onSnapshot(api.fs.query(C("sikayet"), api.fs.limit(100)), (s) => { if (uid !== ben) return; sikayet = {}; s.forEach(x => { sikayet[x.id] = x.data(); }); rozet(); ciz(); }, () => {}));
  }
  function rozet() {
    const n = yeni(), ac = !!uid && var_ === true, z = $("bildirimBtn"); if (!z) return;
    z.classList.toggle("hidden", !ac); $("menuBildirim").classList.toggle("hidden", !ac); $("menuArkadas").classList.toggle("hidden", !ac);
    for (const i of ["bildirimSayi", "menuBildirimSayi"]) { $(i).textContent = n > 9 ? "9+" : n; $(i).classList.toggle("hidden", !n); }
    z.setAttribute("aria-label", n ? `Bildirimlerim, ${n} yeni` : "Bildirimlerim");
  }

  // ---------- Gönderme ----------
  const bildir = (kime, tur) => api.fs.setDoc(D("bildirim", kime, "k", `${tur}~${uid}`), { tur, kim: uid, at: api.fs.serverTimestamp() });
  const izinYok = (e) => e?.code === "permission-denied";
  async function istek(u) {
    if (!uid) return api.openLogin("Arkadaş eklemek için ücretsiz hesap aç ya da giriş yap.");
    if (bild["arkadas~" + u]) return kabul(u); // o zaten istemiş
    try { await bildir(u, "arkadas"); } catch (e) { if (!izinYok(e)) throw new Error("Gönderilemedi, tekrar dene."); } // izin yoksa istek zaten bekliyordur (ya da engellenmiştir, söylenmez)
    gonderilen.add(u); try { localStorage.setItem("arkIstek:" + uid, JSON.stringify([...gonderilen])); } catch (e) {}
    api.playSfx("lock"); ciz(); yenile();
  }
  async function kabul(u) {
    const b = api.fs.writeBatch(api.db), at = api.fs.serverTimestamp();
    b.set(D("arkadas", uid, "k", u), { at }); b.set(D("arkadas", u, "k", uid), { at }); b.delete(D("bildirim", uid, "k", "arkadas~" + u));
    await b.commit(); api.playSfx("lock"); bildir(u, "kabul").catch(() => {});
  }
  async function cikar(u, sormadan) {
    if (!sormadan && !await api.dialog({ title: "ARKADAŞLIKTAN ÇIKAR", confirm: true, message: `${ad(u)} arkadaş listenden çıksın mı? Ona haber gitmez.` })) return;
    const b = api.fs.writeBatch(api.db); b.delete(D("arkadas", uid, "k", u)); b.delete(D("arkadas", u, "k", uid)); await b.commit(); window.Seri?.ayir(u);
  }
  async function engelle(u) {
    if (!uid) return api.openLogin("Engellemek için giriş yap.");
    if (!await api.dialog({ title: "ENGELLE", confirm: true, message: `${ad(u)} sana istek ve davet gönderemez, notları sana gizli görünür. Ona haber gitmez. Engelleyeyim mi?` })) return;
    await api.fs.setDoc(D("engel", uid, "k", u), { at: Date.now() });
    if (ark.has(u)) await cikar(u, true);
    for (const id in bild) if (bild[id].kim === u) api.fs.deleteDoc(D("bildirim", uid, "k", id)).catch(() => {});
    api.playSfx("lock"); yenile();
  }
  const engelKaldir = async (u) => { await api.fs.deleteDoc(D("engel", uid, "k", u)); yenile(); };
  const katildi = (tablo) => { if (var_) bildir(tablo, "katildi").catch(() => {}); };
  async function davetEt(u) {
    try { await bildir(u, "davet"); } catch (e) { if (!izinYok(e)) throw e; } // zaten bekleyen davet
  }
  async function davetKabul(id) {
    const tablo = bild[id]?.kim; if (!tablo) return;
    if (!Tablolar.liste[tablo]) { await sil(id); return api.dialog({ title: "TABLO KAPANMIŞ", message: "Bu tablo artık yok." }); }
    await Tablolar.uyeOl(tablo); // davet belgesi katılana kadar durmalı, kural ona bakar
    await sil(id).catch(() => {}); kapat(); api.playSfx("lock"); Tablolar.sec(tablo); api.goCapsule();
  }
  const sil = (id) => api.fs.deleteDoc(D("bildirim", uid, "k", id));

  // ---------- Bildirim yazıları ----------
  function yazi(b) {
    if (b.tur === "duyuru") return `<b>${esc(b.d.baslik)}</b>${b.d.yazi ? ` <span>${esc(b.d.yazi)}</span>` : ""}`;
    const k = `<b data-ham>${esc(ad(b.kim))}</b>`, t = (x) => `<b data-ham>${esc(Tablolar.adi(x) || "?")}</b>`;
    return b.tur === "arkadas" ? `${k} <span>seninle arkadaş olmak istiyor.</span>` : b.tur === "kabul" ? `${k} <span>arkadaşlık isteğini kabul etti.</span>`
      : b.tur === "seri" ? `${k} <span>seninle ikili seri başlattı. Her gün birer kutu doldurun.</span>` : b.tur === "sira" ? `${k} <span>bugünkü kutusunu doldurdu, seri için sıra sende.</span>`
      : b.tur === "davet" ? `${k} <span>seni tablosuna çağırıyor:</span> ${t(b.kim)}` : `${k} <span>tablona katıldı.</span>`;
  }
  const dugmeler = (id, b) => b.tur === "duyuru" ? d(`data-so="duyuruGit" data-id="${esc(id)}"`, esc(b.d.dugme), "sn-yesil") + d(`data-so="duyuruSil" data-id="${esc(id)}"`, "Sil")
    : b.tur === "arkadas" ? d(`data-so="kabul" data-id="${esc(id)}"`, "Kabul et", "sn-yesil") + d(`data-so="sil" data-id="${esc(id)}"`, "Reddet")
    : b.tur === "davet" ? (Tablolar.uyeMi(b.kim) ? d(`data-so="sil" data-id="${esc(id)}"`, "Zaten üyesin, sil") : d(`data-so="katil" data-id="${esc(id)}"`, "Katıl", "sn-yesil") + d(`data-so="sil" data-id="${esc(id)}"`, "Reddet"))
    : b.tur === "seri" || b.tur === "sira" ? d(`data-so="seriler" data-id="${esc(id)}"`, "Seriye bak", "sn-yesil") + d(`data-so="sil" data-id="${esc(id)}"`, "Sil") : "";

  // ---------- Ekrana düşen bildirim ----------
  function toastKapat() { clearTimeout(zaman); ekrandaki?.remove(); ekrandaki = null; }
  function sonraki() {
    if (ekrandaki || pencere) { if (pencere) kuyruk = []; return; }
    if (kuyruk.length && window.Tablolar?.mesgul) { clearTimeout(zaman); zaman = setTimeout(sonraki, 1500); return; } // kutu kaparken araya girmez
    const id = kuyruk.shift(), b = id && bul(id); if (!id) return; if (!b) return sonraki();
    const w = ekrandaki = document.createElement("div"); w.className = "so-dusen sn"; w.setAttribute("role", "status");
    w.innerHTML = `${b.d ? duyuruResmi(b.d) : ""}<div class="so-satir">${b.d ? "" : yuz(b.kim)}<p>${yazi(b)}</p><button type="button" data-so="gec" class="so-x" aria-label="Kapat">×</button></div>${dugmeler(id, b) ? `<div class="sn-is">${dugmeler(id, b)}</div>` : ""}`;
    document.body.append(w); api.playSfx("click");
    zaman = setTimeout(() => { toastKapat(); sonraki(); }, dugmeler(id, b) ? 20000 : 6000);
  }

  // ---------- Pencere: Bildirimlerim + Arkadaşlarım ----------
  function kapat() { pencere?.remove(); pencere = null; }
  function ac(s) {
    if (!uid) return api.openLogin(); kapat(); toastKapat(); kuyruk = []; sekme = s; ara = "";
    const w = pencere = document.createElement("div"); w.className = "so-pencere"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Bildirimler ve arkadaşlar");
    w.innerHTML = `<div class="win-window text-black so-kutu"><div class="win-titlebar px-3 py-1.5 flex items-center justify-between"><span class="font-pixel text-[10px]">POSTA KUTUSU</span><button type="button" data-so="kapat" aria-label="Kapat" class="win-btn w-8 h-8 text-sm font-bold">×</button></div>
      <div class="sn sn-panel p-3"><div class="sn-sekme" role="tablist" style="margin-top:0"><button type="button" role="tab" data-so-sekme="bildirim">Bildirimlerim</button><button type="button" role="tab" data-so-sekme="arkadas">Arkadaşlarım</button><button type="button" role="tab" data-so-sekme="seri">Serilerim</button></div>
      <section data-so-sayfa="bildirim"></section>
      <section data-so-sayfa="arkadas"><label for="soAra" class="font-bold">Arkadaş ekle</label><input id="soAra" type="search" autocomplete="off" placeholder="Oyuncu adı yaz" style="margin-top:6px" /><div data-so-bul class="so-liste"></div>
        <h3 class="sn-ara-baslik" style="margin-top:18px">Arkadaşların</h3><div data-so-ark class="so-liste"></div><div data-so-engel></div></section><section data-so-sayfa="seri"></section></div></div>`;
    document.body.append(w);
    w.addEventListener("click", (e) => { if (e.target === w) kapatOku(); const b = e.target.closest("[data-so-sekme]"); if (b) { api.playSfx("click"); sekme = b.dataset.soSekme; ciz(); } });
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") kapatOku(); });
    $("soAra").addEventListener("input", (e) => { ara = e.target.value; bulCiz(); });
    ciz(); w.querySelector(`[data-so-sekme="${s}"]`).focus({ preventScroll: true });
  }
  // Pencere kapanınca görülenler okundu sayılır
  function kapatOku() {
    const l = liste().filter(([, b]) => !b.okundu); kapat(); if (!l.length) return;
    l.forEach(([, x]) => { if (x.d) duyuruYaz(x.d.id, 2); }); rozet();
    const k = l.filter(([, x]) => !x.d); if (!k.length) return;
    const b = api.fs.writeBatch(api.db); k.forEach(([id]) => b.update(D("bildirim", uid, "k", id), { okundu: true })); b.commit().catch(() => {});
  }
  const satir = (u, alt, sag) => `<div class="so-satir so-kart">${yuz(u)}<p><button type="button" data-so="profil" data-u="${esc(u)}" class="so-ad" data-ham>${esc(ad(u))}</button>${alt ? `<small>${alt}</small>` : ""}</p>${sag}</div>`;
  const engelBtn = (u) => d(`data-so="engelle" data-u="${esc(u)}"`, "Engelle", "so-kucuk");
  function istekDugme(u) {
    return ark.has(u) ? "" : bild["arkadas~" + u] ? d(`data-so="kabul" data-id="arkadas~${esc(u)}"`, "Kabul et", "sn-yesil so-kucuk") : gonderilen.has(u) ? `<span class="so-durum">İstek gitti</span>` : d(`data-so="istek" data-u="${esc(u)}"`, "Ekle", "sn-koyu so-kucuk");
  }
  function bulCiz() {
    const k = pencere?.querySelector("[data-so-bul]"); if (!k) return;
    const q = ara.trim().toLocaleLowerCase("tr"); if (q.length < 2) { k.innerHTML = ""; return; }
    const l = Object.keys(api.users).filter(u => u !== uid && !ark.has(u) && !engel.has(u) && (api.users[u].name || "").toLocaleLowerCase("tr").includes(q)).slice(0, 6);
    k.innerHTML = l.map(u => satir(u, "", istekDugme(u))).join("") || `<p>Bu adla kimse yok.</p>`;
  }
  function ciz() {
    if (!pencere) return;
    pencere.querySelectorAll("[data-so-sekme]").forEach(b => b.setAttribute("aria-selected", b.dataset.soSekme === sekme));
    pencere.querySelectorAll("[data-so-sayfa]").forEach(s => s.classList.toggle("hidden", s.dataset.soSayfa !== sekme));
    const l = liste(), q = (s) => pencere.querySelector(s);
    q('[data-so-sayfa="bildirim"]').innerHTML = `<div class="so-liste">${window.Denetim?.sikayetHtml() || ""}${sikayetler().map(([id, s]) => `<div class="so-kart so-sikayet"><p><b>Not şikâyeti:</b> <span>${SEBEP[s.sebep] || SEBEP.diger}</span><small><span data-ham>${esc(Tablolar.adi(s.tablo) || "?")}</span> · ${esc(s.dakika)} · ${once(ms(s.at))}</small></p>
        <blockquote data-ham>${esc(s.not)}</blockquote><p><small>Yazan: <b data-ham>${esc(ad(s.sahip))}</b> · Şikâyet eden: <b data-ham>${esc(ad(s.kim))}</b></small></p>
        <div class="sn-is">${d(`data-so="kutuSil" data-id="${esc(id)}"`, "Kutuyu sil", "so-kirmizi")}${d(`data-so="sikayetSil" data-id="${esc(id)}"`, "Sorun yok, kapat")}</div></div>`).join("")}
      ${l.map(([id, b]) => `<div class="so-kart ${b.okundu ? "" : "so-yeni"}">${b.d ? duyuruResmi(b.d) : ""}<div class="so-satir">${b.d ? "" : yuz(b.kim)}<p>${yazi(b)}<small>${once(ms(b.at))}</small></p>${dugmeler(id, b) ? "" : `<button type="button" data-so="sil" data-id="${esc(id)}" class="so-x" aria-label="Bildirimi sil">×</button>`}</div>${dugmeler(id, b) ? `<div class="sn-is">${dugmeler(id, b)}</div>` : ""}</div>`).join("")}
      ${l.length || Object.keys(sikayet).length || window.Denetim?.sikayetSayi() ? "" : `<p class="so-yok">Bildirim yok. Arkadaşlık istekleri ve tablo davetleri buraya düşer.</p>`}</div>`;
    const benim = !!Tablolar.liste[uid], a = [...ark].filter(u => api.users[u]).sort((x, y) => ad(x).localeCompare(ad(y), "tr"));
    q("[data-so-ark]").innerHTML = a.map(u => satir(u, "", (benim ? davetDugme(u) : "") + d(`data-so="cikar" data-u="${esc(u)}"`, "Çıkar", "so-kucuk"))).join("") || `<p>Henüz arkadaşın yok. Yukarıdan adını yazarak ekle ya da birinin profilinde "Arkadaş ekle"ye dokun.</p>`;
    const e = [...engel].filter(u => api.users[u]);
    q("[data-so-engel]").innerHTML = e.length ? `<h3 class="sn-ara-baslik" style="margin-top:18px">Engellediklerin</h3><div class="so-liste">${e.map(u => satir(u, "", d(`data-so="engelAc" data-u="${esc(u)}"`, "Engeli kaldır", "so-kucuk"))).join("")}</div>` : "";
    bulCiz(); seriYenile();
  }
  const seriYenile = () => { pencere?.querySelector('[data-so-sekme="seri"]')?.classList.toggle("hidden", !window.Seri?.acik()); if (pencere && sekme === "seri") window.Seri?.pencereCiz(pencere.querySelector('[data-so-sayfa="seri"]')); };

  // ---------- Tablo daveti: kurma formundaki seçim + yönetim penceresi ----------
  const davetli = new Set(); // bu oturumda çağrılanlar
  const davetDugme = (u) => Tablolar.uyeleri(uid).includes(u) ? `<span class="so-durum">Üye</span>` : davetli.has(u) ? `<span class="so-durum">Davet gitti</span>` : d(`data-so="davet" data-u="${esc(u)}"`, "Davet et", "sn-yesil so-kucuk");
  function secimCiz(k) {
    secili.clear(); if (!k) return; const a = [...ark].filter(u => api.users[u]);
    k.innerHTML = !var_ ? "" : a.length ? `<p class="sn-soru">Arkadaşlarını da çağır</p><div class="sn-sure">${a.map(u => `<button type="button" data-so="sec" data-u="${esc(u)}" aria-pressed="false" class="so-cip">${yuz(u)}<span data-ham>${esc(ad(u))}</span></button>`).join("")}</div>`
      : `<p>Arkadaş eklersen tablona buradan tek dokunuşla çağırabilirsin.</p>`;
  }
  let davetKok = null;
  function davetCiz(k, cagir = []) {
    davetKok = k || davetKok; if (!davetKok?.isConnected) { davetKok = null; return; }
    if (cagir.length) (async () => { for (const u of cagir) { try { await davetEt(u); davetli.add(u); } catch (e) {} } davetCiz(); })();
    if (!var_) { davetKok.innerHTML = ""; return; }
    const a = [...ark].filter(u => api.users[u]);
    davetKok.innerHTML = `<h3 class="sn-ara-baslik" style="margin-top:0">Arkadaşlarını çağır</h3><div class="so-liste">${a.map(u => satir(u, "", davetDugme(u))).join("") || `<p>Henüz arkadaşın yok.</p>`}</div>${d('data-so="arkadaslar"', "+ Arkadaş ekle", "so-tam")}<h3 class="sn-ara-baslik">Davet kodu</h3>`;
  }
  const yenile = () => { davetCiz(); if (!$("profileModal").classList.contains("hidden")) profilCiz(sonProfil); };

  // ---------- Başkasının profili ----------
  let sonProfil = null;
  function profilCiz(u) {
    sonProfil = u; const k = $("profileSosyal"); if (!k) return;
    if (!u || u === uid || var_ === false || window.Nobetci?.mi(u)) { k.innerHTML = ""; return; }
    k.innerHTML = engel.has(u) ? `<button type="button" class="win-btn" data-so="engelAc" data-u="${esc(u)}">Engeli kaldır</button>`
      : `${ark.has(u) ? `<span class="dj-lcd pr-cip">Arkadaşsınız</span>${window.Seri?.profil(u) || ""}` : gonderilen.has(u) && !bild["arkadas~" + u] ? `<span class="dj-lcd pr-cip">Arkadaşlık isteği gitti</span>` : `<button type="button" class="win-btn-primary cursor-pointer" data-so="istek" data-u="${esc(u)}">${bild["arkadas~" + u] ? "Arkadaşlık isteğini kabul et" : "Arkadaş ekle"}</button>`}
        ${uid ? `<button type="button" class="win-btn" data-so="engelle" data-u="${esc(u)}">Engelle</button>` : ""}`;
  }

  // ---------- Not penceresi: şikâyet ----------
  let not = null;
  function notCiz(key, e) { // kutu penceresi açılınca
    const k = $("viewSosyal"); if (!k) return; const u = e?.ownerUid;
    not = null; k.innerHTML = ""; if (!uid || !var_ || !u || u === uid || !api.users[u] || !e.note) return;
    not = { key, u, metin: e.note, tablo: Tablolar.aktif || "ana", sezon: Tablolar.aktif ? Tablolar.sezon : 0 };
    k.innerHTML = `<button type="button" class="win-btn" data-so="sikayet">Notu şikâyet et</button>`;
  }
  async function sikayetEt() {
    const n = not; if (!n) return; const k = $("viewSosyal");
    k.innerHTML = `<p><b>Sorun ne?</b> <span>Not ve yazanın adı site yöneticisine gider.</span></p><div class="so-sebep">${Object.entries(SEBEP).map(([v, y]) => `<button type="button" class="win-btn" data-so="sebep" data-v="${v}">${y}</button>`).join("")}</div>`;
  }
  async function sikayetYolla(v) {
    const n = not, k = $("viewSosyal"); if (!n) return;
    try { await api.fs.setDoc(D("sikayet", [uid, n.tablo, n.sezon, n.key].join("~")), { kim: uid, tablo: n.tablo, sezon: n.sezon, dakika: n.key, sahip: n.u, not: n.metin, sebep: v, at: api.fs.serverTimestamp() }); }
    catch (e) { if (!izinYok(e)) { k.innerHTML = `<p>Gönderilemedi, tekrar dene.</p>`; return; } }
    api.playSfx("lock"); k.innerHTML = `<p><b>Şikâyetin yöneticiye gitti.</b></p>${engel.has(n.u) ? "" : `<button type="button" class="win-btn" data-so="engelle" data-u="${esc(n.u)}">Yazanı da engelle</button>`}`;
  }
  async function kutuSil(id) {
    const s = sikayet[id]; if (!s || !await api.dialog({ title: "KUTUYU SİL", confirm: true, message: `${s.dakika} kutusu ve notu kalıcı olarak silinsin mi?` })) return;
    await api.fs.deleteDoc(s.tablo === "ana" ? D("minutes", s.dakika) : s.sezon ? D("boards", s.tablo, "sezon", String(s.sezon), "minutes", s.dakika) : D("boards", s.tablo, "minutes", s.dakika));
    await api.fs.deleteDoc(D("sikayet", id)); api.playSfx("lock");
  }

  // ---------- Olaylar ----------
  async function islem(b) {
    const i = b.dataset.so, u = b.dataset.u, id = b.dataset.id;
    if (i === "kapat") return kapatOku();
    if (i === "gec") { toastKapat(); return sonraki(); }
    if (i === "sec") { secili.has(u) ? secili.delete(u) : secili.add(u); return b.setAttribute("aria-pressed", secili.has(u)); }
    if (i === "profil") { kapatOku(); return api.profilAc(u); }
    if (i === "arkadaslar") { document.querySelector("#tbPanel [data-kapat]")?.click(); return ac("arkadas"); }
    if (i === "ac") return ac(b.dataset.s);
    if (i === "seriler") { api.fs.updateDoc(D("bildirim", uid, "k", id), { okundu: true }).catch(() => {}); return ac("seri"); }
    if (i === "duyuruGit" || i === "duyuruSil") {
      const x = bul(id)?.d; toastKapat(); if (!x) return; duyuruYaz(x.id, i === "duyuruSil" ? 3 : 2); rozet(); ciz();
      if (i === "duyuruGit") { kapatOku(); document.querySelector(`.y2k-tab[data-tab="${x.git}"]`)?.click(); scrollTo({ top: 0 }); } else sonraki();
      return;
    }
    if (i === "sikayet") return sikayetEt();
    b.disabled = true;
    try {
      if (i === "kabul") await kabul(id.split("~")[1]); else if (i === "sil") await sil(id); else if (i === "katil") await davetKabul(id);
      else if (i === "istek") await istek(u); else if (i === "cikar") await cikar(u); else if (i === "engelle") await engelle(u); else if (i === "engelAc") await engelKaldir(u);
      else if (i === "davet") { await davetEt(u); davetli.add(u); api.playSfx("lock"); ciz(); davetCiz(); }
      else if (i === "sebep") await sikayetYolla(b.dataset.v); else if (i === "sikayetSil") await api.fs.deleteDoc(D("sikayet", id)); else if (i === "kutuSil") await kutuSil(id);
      if (b.closest(".so-dusen")) { toastKapat(); sonraki(); }
    } catch (e) { if (e?.code) console.warn(e); api.playSfx("error"); api.dialog({ title: "OLMADI", message: e?.code || !e?.message ? "Bağlantı sorunu oldu, tekrar dene." : e.message }); }
    finally { b.disabled = false; }
  }
  function init(a) {
    api = a; rozet();
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-so]"); if (b) { if (b.dataset.so !== "sikayet") api.playSfx("click"); islem(b); } });
  }
  window.Sosyal = { init, onUser, ac, kapat: kapatOku, bildir, seriYenile, arkadaslar: () => [...ark].filter(u => api.users[u] && !engel.has(u)).sort((x, y) => ad(x).localeCompare(ad(y), "tr")), katildi, davetCiz, secimCiz, secilenler: () => [...secili], profilCiz, notCiz, engelli: (u) => !!u && engel.has(u), ciz: () => { rozet(); ciz(); sonraki(); } };
})();
