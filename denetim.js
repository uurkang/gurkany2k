// DENETİM: kurallar sayfası, isim/motto şikâyeti, yöneticinin isim gizlemesi ve hesap kapatması. index.html window.Denetim.init(api) ile bağlar (tablolar.js ile aynı api).
//   settings/denetim {ad: {uid: "gizlenen isim"}, motto: {uid: "gizlenen motto"}}   yönetici yazar. Kişi başka isim yazınca gizleme kendiliğinden biter.
//   yasakli/{uid} {at}   kapalı hesap; yazma kuralları buna bakar (firestore.rules aktif())
//   profilSikayet/{eden~sahip} {kim, sahip, ad, motto, sebep, at}   sadece yönetici okur
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SEBEP = { nefret: "Nefret söylemi", hakaret: "Hakaret", cocuk: "Çocuk istismarı", taklit: "Başkasını taklit ediyor", ozel: "Birinin özel bilgisi", diger: "Başka bir şey" };
  const KURALLAR = [
    ["Rahat ol.", "Küfür de argo da serbest. Burası tuvalet."],
    ["Nefret yok.", "Kimseyi ırkı, dini, cinsiyeti ya da yönelimi yüzünden aşağılama. Irkçı ve nefret yayan ideolojileri övme."],
    ["Çocuklar konusunda sıfır tolerans.", "Çocuk istismarıyla ilgili hiçbir şey olmaz. Hesap doğrudan kapanır."],
    ["Değerlere saygı.", "Milli ve dini değerlere hakaret yok."],
    ["Kimseyi hedef alma.", "Tehdit etme, özel hayatını ya da numarasını izinsiz yazma, başkasıymış gibi davranma."],
    ["Bağlantı ve uyuşturucu yok.", "Hiçbir yere bağlantı koyma. Uyuşturucu ya da silah satma, tanıtma."],
    ["Bir not, 30 dakika.", "Her tabloda 30 dakikada bir kutu doldurabilirsin. Notunu ilk 20 dakikada silersen süre sıfırlanır."],
    ["Kötü bir şey görürsen şikâyet et.", "Notun ya da profilin altındaki düğmeyle. Kurala uymayan not silinir, isim gizlenir, hesap kapanabilir."]
  ];
  let api = null, gizli = { ad: {}, motto: {} }, yasakli = new Set(), sikayet = {}, birak = [], sonU = null;
  const D = (...y) => api.fs.doc(api.db, ...y), C = (...y) => api.fs.collection(api.db, ...y), esc = (s) => api.escapeHtml(s), ben = () => api.user?.uid || null;
  const takma = (u) => "Oyuncu " + (parseInt([...u].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString().slice(-4), 10) + 1000);

  // İsimler ekranda hep küçük harf (Gürkan, 31 Aralık 2026); kayıttaki hali değişmez. İngilizce kayıt olanda (users.dil "en") I → i
  const kucuk = (s, k) => String(s || "").toLocaleLowerCase(k?.dil === "en" ? "en" : "tr");
  // Kullanıcı listesi her geldiğinde: gizlenen isim ve mottolar ekrana hiç çıkmaz. Asılları _ad / _motto'da (şikâyet ve yönetici için)
  function uygula(m) {
    for (const u in m) { const k = m[u], a = k._ad ?? k.name, b = k._motto ?? k.motto; k._ad = a; k._motto = b;
      k.name = gizli.ad[u] && gizli.ad[u] === a ? takma(u).toLocaleLowerCase("tr") : kucuk(a, k); k.motto = gizli.motto[u] && gizli.motto[u] === b ? "" : b; }
    return m;
  }
  function init(a) {
    api = a;
    api.fs.onSnapshot(D("settings", "denetim"), (s) => { const v = (s.exists() && s.data()) || {}; gizli = { ad: v.ad || {}, motto: v.motto || {} }; uygula(api.users); api.isimlerDegisti(); uyar(); profilCiz(sonU); }, () => {});
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-dn]"); if (b) { api.playSfx("click"); islem(b); } });
  }
  function onUser(user) {
    birak.forEach(f => f()); birak = []; sikayet = {}; yasakli = new Set(); if (!user) return;
    birak.push(api.fs.onSnapshot(D("yasakli", user.uid), (s) => { if (s.exists()) api.cikisYap("Hesabın kurallara uymadığı için kapatıldı. Yanlışlık olduğunu düşünüyorsan pisspostofficial@gmail.com adresine yaz."); }, () => {}));
    if (!api.isAdmin()) return;
    birak.push(api.fs.onSnapshot(C("yasakli"), (s) => { yasakli = new Set(); s.forEach(x => yasakli.add(x.id)); profilCiz(sonU); }, () => {}));
    birak.push(api.fs.onSnapshot(api.fs.query(C("profilSikayet"), api.fs.limit(100)), (s) => { sikayet = {}; s.forEach(x => { sikayet[x.id] = x.data(); }); window.Sosyal?.ciz(); }, () => {}));
  }
  const adGizli = (u) => !!gizli.ad[u] && gizli.ad[u] === api.users[u]?._ad;
  let uyarildi = false;
  function uyar() { const u = ben(); if (!u || uyarildi || !api.profile || !adGizli(u)) return; uyarildi = true; api.dialog({ title: "İSMİN GİZLENDİ", message: "İsmin kurallara uymadığı için başkalarına görünmüyor. Hesap ayarlarından yeni bir isim seçersen düzelir." }); }

  // ---------- Profil penceresi ----------
  function profilCiz(u) {
    sonU = u; const k = $("profileDenetim"); if (!k || !u) return; const v = api.users[u], b = ben(); if (!v || !b || u === b || window.Nobetci?.mi(u)) { k.innerHTML = ""; return; }
    const d = (i, y) => `<button type="button" class="win-btn" data-dn="${i}" data-u="${esc(u)}">${y}</button>`;
    k.innerHTML = !api.isAdmin() ? d("sikayet", "Profili şikâyet et")
      : `${adGizli(u) ? `<span class="text-xs text-white">Gizli isim: <b data-ham>${esc(v._ad)}</b></span>` : ""}${d("ad", adGizli(u) ? "İsmi geri aç" : "İsmi gizle")}${v._motto ? d("motto", gizli.motto[u] === v._motto ? "Mottoyu geri aç" : "Mottoyu gizle") : ""}${d("yasak", yasakli.has(u) ? "Hesabı geri aç" : "Hesabı kapat")}`;
  }
  async function gizle(tur, u, ac) {
    const v = api.users[u]; await api.fs.setDoc(D("settings", "denetim"), { [tur]: { [u]: ac ? api.fs.deleteField() : (tur === "ad" ? v._ad : v._motto) } }, { merge: true });
  }
  async function yasakla(u) {
    const kapali = yasakli.has(u);
    if (!await api.dialog({ title: kapali ? "HESABI GERİ AÇ" : "HESABI KAPAT", confirm: true, message: kapali ? `${api.users[u]._ad} yeniden girebilsin mi?` : `${api.users[u]._ad} siteden çıkarılır ve bu hesapla hiçbir şey yazamaz. Notları durur. Sonra geri açabilirsin. Kapatayım mı?` })) return;
    if (kapali) await api.fs.deleteDoc(D("yasakli", u)); else await api.fs.setDoc(D("yasakli", u), { at: api.fs.serverTimestamp() });
  }
  async function islem(b) {
    const i = b.dataset.dn, u = b.dataset.u, id = b.dataset.id, k = $("profileDenetim");
    if (i === "kurallar") return kurallar(); if (i === "kapat") return document.querySelector(".dn-pencere")?.remove();
    if (i === "sikayet") { k.innerHTML = `<p class="text-xs text-white w-full"><b>Sorun ne?</b> <span>İsim ve motto site yöneticisine gider.</span></p>${Object.entries(SEBEP).map(([v, y]) => `<button type="button" class="win-btn" data-dn="sebep" data-u="${esc(u)}" data-v="${v}">${y}</button>`).join("")}`; return; }
    b.disabled = true;
    try {
      if (i === "sebep") { const v = api.users[u]; try { await api.fs.setDoc(D("profilSikayet", ben() + "~" + u), { kim: ben(), sahip: u, ad: v._ad || "", motto: v._motto || "", sebep: b.dataset.v, at: api.fs.serverTimestamp() }); } catch (e) { if (e?.code !== "permission-denied") throw e; } // zaten şikâyet etmiş
        k.innerHTML = `<p class="text-xs text-white"><b>Şikâyetin yöneticiye gitti.</b></p>`; }
      else if (i === "ad") await gizle("ad", u, adGizli(u)); else if (i === "motto") await gizle("motto", u, gizli.motto[u] === api.users[u]._motto); else if (i === "yasak") await yasakla(u);
      else if (i === "bitti") await api.fs.deleteDoc(D("profilSikayet", id)); else if (i === "bak") { window.Sosyal?.kapat(); api.profilAc(u); }
      api.playSfx("lock");
    } catch (e) { console.warn(e); api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Bağlantı sorunu oldu, tekrar dene." }); } finally { b.disabled = false; }
  }
  // Yöneticinin posta kutusundaki profil şikâyetleri (sosyal.js çizer)
  const sikayetHtml = () => Object.entries(sikayet).map(([id, s]) => `<div class="so-kart so-sikayet"><p><b>Profil şikâyeti:</b> <span>${SEBEP[s.sebep] || SEBEP.diger}</span></p><blockquote data-ham>${esc(s.ad)}${s.motto ? ` · ${esc(s.motto)}` : ""}</blockquote><p><small>Şikâyet eden: <b data-ham>${esc(api.users[s.kim]?.name || "?")}</b></small></p>
    <div class="sn-is"><button type="button" class="sn-dugme so-kirmizi" data-dn="bak" data-u="${esc(s.sahip)}">Profile git</button><button type="button" class="sn-dugme" data-dn="bitti" data-id="${esc(id)}">Bitti, kapat</button></div></div>`).join("");

  function kurallar() {
    document.querySelector(".dn-pencere")?.remove(); const w = document.createElement("div"); w.className = "so-pencere dn-pencere"; w.style.zIndex = 60; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Kurallar");
    w.innerHTML = `<div class="win-window text-black so-kutu"><div class="win-titlebar px-3 py-1.5 flex items-center justify-between"><span class="font-pixel text-[10px]">KURALLAR</span><button type="button" data-dn="kapat" aria-label="Kapat" class="win-btn w-8 h-8 text-sm font-bold">×</button></div>
      <div class="sn sn-panel p-3"><ol style="display:grid;gap:12px;margin:4px 0 14px;padding:0;list-style:none">${KURALLAR.map(([a, b], i) => `<li style="display:flex;gap:10px"><b style="flex:none;width:28px;height:28px;border-radius:50%;background:#0b1000;color:#aaff00;display:grid;place-items:center">${i + 1}</b><p style="margin:0"><b style="display:block">${a}</b><span>${b}</span></p></li>`).join("")}</ol><button type="button" data-dn="kapat" class="sn-ana" style="width:100%">Anladım</button></div></div>`;
    document.body.append(w); w.addEventListener("click", (e) => { if (e.target === w) w.remove(); }); w.addEventListener("keydown", (e) => { if (e.key === "Escape") w.remove(); }); w.querySelector(".sn-ana").focus({ preventScroll: true });
  }
  window.Denetim = { kucuk, init, onUser, uygula, profilCiz, sikayetHtml, sikayetSayi: () => Object.keys(sikayet).length, kurallar };
})();
