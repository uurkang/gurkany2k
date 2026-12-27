// YÖNETİCİ → RULO YOLLA (adminPanel içinde). Yönetici başkasının users belgesine yazamaz; bu yüzden hediyeyi settings/hediyeler
// belgesine bırakır (kural: herkes okur, sadece yönetici yazar), alıcının kendi sayfası hesabına ekler (hediye.js).
// Belge: g.{id} = { kime: [uid], n: rulo, m: mesaj, at }. Alındı bilgisi alıcıda: users.hediyeler.{id}
(() => {
  "use strict";
  const EN_COK = 100000, HAZIR = [100, 250, 500, 1000, 5000];
  const tl = n => Number(n).toLocaleString("tr-TR");
  let api = null, kok = null, secili = new Set(), mesgul = false;
  const $ = s => kok.querySelector(s);
  const kisiler = () => Object.entries(api.users).filter(([, u]) => u?.name).sort((a, b) => a[1].name.localeCompare(b[1].name, "tr"));
  const miktar = () => { const n = Number($("#rkMiktar").value); return Number.isInteger(n) && n > 0 && n <= EN_COK ? n : 0; };
  const adlar = (l) => l.map(id => api.users[id]?.name || "silinmiş hesap").join(", ");

  const CSS = `
    #ruloKonsol { font-size: 13px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 2px solid #6b7280; } #ruloKonsol h3 { font-size: 16px; font-weight: 700; color: #000080; margin-bottom: 8px; }
    .rk-ust { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 12px 0 6px; font-weight: 700; } .rk-ust button { min-height: 38px; padding: 0 12px; font-size: 12px; font-weight: 700; }
    .rk-kisiler { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap: 7px; }
    .rk-kisi { display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 48px; padding: 4px 8px 4px 4px; text-align: left; cursor: pointer; background: #f5f5f5; border: 2px solid #808080; }
    .rk-kisi img { flex: none; width: 38px; height: 38px; object-fit: contain; image-rendering: pixelated; background: #12305c; } .rk-kisi span { min-width: 0; } .rk-kisi b { display: block; overflow-wrap: anywhere; line-height: 1.2; } .rk-kisi small { font-size: 12px; color: #4b5563; }
    .rk-kisi[aria-pressed=true] { background: #000080; border-color: #ff00aa; color: #fff; } .rk-kisi[aria-pressed=true] small { color: #cfe3ff; }
    .rk-miktar { display: flex; flex-wrap: wrap; gap: 6px; } .rk-miktar button { min-height: 44px; padding: 0 13px; font-size: 13px; font-weight: 700; } .rk-miktar input { flex: 1 1 120px; min-width: 0; }
    #ruloKonsol input { min-height: 44px; padding: 0 10px; font-size: 16px; } #rkMesaj { width: 100%; } #rkYolla { width: 100%; min-height: 48px; margin-top: 12px; padding: 6px 12px; font-size: 14px; cursor: pointer; } #rkYolla:disabled { opacity: .5; cursor: not-allowed; }
    .rk-kayit { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #f5f5f5; border: 1px solid #808080; margin-top: 5px; } .rk-kayit > div { flex: 1; min-width: 0; overflow-wrap: anywhere; line-height: 1.4; } .rk-kayit button { flex: none; min-height: 38px; padding: 0 12px; font-size: 12px; font-weight: 700; } .rk-kayit i { font-style: normal; font-size: 12px; color: #4b5563; }`;

  function kur() {
    kok = document.getElementById("ruloKonsol"); if (!kok || kok.firstChild) return;
    kok.innerHTML = `<style>${CSS}</style><h3>🧻 Rulo yolla</h3>
      <div class="rk-ust" style="margin-top:0"><span>Kime?</span><button type="button" class="win-btn" data-rk="hepsi"></button></div><div class="rk-kisiler"></div>
      <div class="rk-ust"><label for="rkMiktar">Kişi başı kaç rulo?</label></div>
      <div class="rk-miktar">${HAZIR.map(n => `<button type="button" class="win-btn" data-rk-n="${n}">${tl(n)}</button>`).join("")}<input id="rkMiktar" type="number" inputmode="numeric" min="1" max="${EN_COK}" step="1" placeholder="Başka miktar" class="win-inset" /></div>
      <div class="rk-ust"><label for="rkMesaj">Mesaj (istersen)</label></div><input id="rkMesaj" type="text" maxlength="100" placeholder="Hediyeyle birlikte görür" class="win-inset" autocomplete="off" />
      <button type="button" id="rkYolla" class="win-btn-primary"></button>
      <div class="rk-ust"><span>Son yollananlar</span></div><div class="rk-liste"></div>`;
    kok.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || mesgul) return;
      if (b.dataset.rkUid) { const u = b.dataset.rkUid; secili.has(u) ? secili.delete(u) : secili.add(u); }
      else if (b.dataset.rk === "hepsi") { const l = kisiler().map(k => k[0]); secili = new Set(l.every(u => secili.has(u)) ? [] : l); }
      else if (b.dataset.rkN) $("#rkMiktar").value = b.dataset.rkN;
      else if (b.dataset.rkIptal) return iptal(b.dataset.rkIptal);
      else if (b.id === "rkYolla") return yolla();
      else return;
      api.playSfx?.("tick"); ciz();
    });
    $("#rkMiktar").addEventListener("input", dugme);
  }
  function dugme() {
    const k = secili.size, n = miktar(), b = $("#rkYolla");
    b.disabled = mesgul || !k || !n;
    b.textContent = mesgul ? "Yollanıyor..." : !k ? "Önce kişi seç" : !n ? ($("#rkMiktar").value ? `1 ile ${tl(EN_COK)} arası bir sayı yaz` : "Miktarı seç") : k === 1 ? `${adlar([...secili])} için ${tl(n)} rulo yolla` : `${k} kişiye yolla: kişi başı ${tl(n)}, toplam ${tl(k * n)} rulo`;
  }
  function ciz() { // panel kapalıyken çizme: users her değiştiğinde çağrılır
    if (!api || !api.isAdmin() || document.getElementById("adminPanel").classList.contains("hidden")) return;
    kur(); if (!kok) return;
    const l = kisiler(); secili.forEach(u => { if (!api.users[u]) secili.delete(u); });
    $(".rk-kisiler").innerHTML = l.map(([uid, u]) => `<button type="button" class="rk-kisi" data-rk-uid="${uid}" aria-pressed="${secili.has(uid)}"><img src="${api.avatarHeadUrl(uid)}" alt="" /><span><b>${api.escapeHtml(u.name)}</b><small>${tl(Math.floor(u.rulo || 0))} rulo</small></span></button>`).join("");
    $('[data-rk="hepsi"]').textContent = l.length && l.every(k => secili.has(k[0])) ? "Seçimi temizle" : "Herkesi seç";
    const g = Object.entries(window.Hediye?.gelen() || {}).sort((a, b) => b[1].at - a[1].at).slice(0, 15);
    $(".rk-liste").innerHTML = g.map(([id, h]) => {
      const bekler = h.kime.filter(u => api.users[u] && !api.users[u].hediyeler?.[id]), kim = h.kime.length > 4 ? `${h.kime.length} kişi` : adlar(h.kime);
      return `<div class="rk-kayit"><div><b>${api.escapeHtml(kim)}</b>: ${tl(h.n)} rulo${h.m ? `, “${api.escapeHtml(h.m)}”` : ""}<br><i>${new Date(h.at).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · ${bekler.length ? `Bekleyen: ${api.escapeHtml(bekler.length > 4 ? bekler.length + " kişi" : adlar(bekler))}` : "Alındı ✓"}</i></div>${bekler.length ? `<button type="button" class="win-btn" data-rk-iptal="${id}">İptal et</button>` : ""}</div>`;
    }).join("") || "<div>Henüz rulo yollamadın.</div>";
    dugme();
  }
  const belge = () => api.fs.doc(api.db, "settings", "hediyeler");
  const hata = (e) => { console.warn("Rulo konsolu:", e); api.playSfx?.("error"); return api.showSystemDialog({ title: "OLMADI", message: "İşlem yapılamadı. Bağlantını kontrol edip tekrar dene." }); };
  async function yolla() {
    const kime = [...secili], n = miktar(), m = $("#rkMesaj").value.trim().slice(0, 100); if (!kime.length || !n) return;
    const kim = kime.length > 6 ? `${kime.length} kişi` : adlar(kime);
    if (!await api.showSystemDialog({ title: "RULO YOLLA", message: kime.length === 1 ? `${kim} için ${tl(n)} rulo yollansın mı?` : `${kim}: kişi başı ${tl(n)}, toplam ${tl(n * kime.length)} rulo yollansın mı?`, confirm: true })) return;
    mesgul = true; dugme();
    try {
      const id = "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), g = { [id]: { kime, n, m, at: Date.now() } };
      // herkesin aldığı 60 günden eski kayıtları temizle, belge şişmesin
      Object.entries(window.Hediye?.gelen() || {}).forEach(([k, h]) => { if (Date.now() - h.at > 60 * 864e5 && h.kime.every(u => !api.users[u] || api.users[u].hediyeler?.[k])) g[k] = api.fs.deleteField(); });
      await api.fs.setDoc(belge(), { g }, { merge: true });
      secili.clear(); $("#rkMiktar").value = ""; $("#rkMesaj").value = ""; mesgul = false; ciz(); api.playSfx?.("win");
      api.showSystemDialog({ title: "YOLLANDI", message: "Sitede olanların hesabına hemen, olmayanlara ilk girişlerinde eklenir." });
    } catch (e) { mesgul = false; dugme(); hata(e); }
  }
  async function iptal(id) {
    if (!await api.showSystemDialog({ title: "İPTAL", message: "Henüz almayanlar bu ruloyu alamaz. Alanlarda kalır. İptal edilsin mi?", confirm: true })) return;
    try { await api.fs.setDoc(belge(), { g: { [id]: api.fs.deleteField() } }, { merge: true }); api.playSfx?.("click"); } catch (e) { hata(e); }
  }
  window.RuloKonsol = { init: (a) => { api = a; }, ciz };
})();
