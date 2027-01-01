// ANALİTİK: Google Analytics (GA4). İzin verilmeden Google Analytics'e HİÇBİR istek gitmez. Seçim localStorage.cerez = "evet" | "hayir"; menüdeki "Çerez tercihi" yeniden sorar.
// Ada, e-postaya, uid'ye, nota dair hiçbir şey YOLLAMA. Olay adları: sekme_{data-tab}, oyun_{data-game}, sign_up.
(() => {
  "use strict";
  const KIMLIK = "G-MW6EDZCHFN";
  if (!/(^|\.)pisspost\.com$/.test(location.hostname)) { window.Analitik = { olay() {}, sor() {} }; return; } // deneme adresleri sayılmaz
  const oku = () => { try { return localStorage.getItem("cerez"); } catch { return null; } };
  const yaz = (v) => { try { localStorage.setItem("cerez", v); } catch { } };
  // Davet kodu tabloya giriş anahtarıdır, Google'a gitmesin
  const adres = () => { const u = new URL(location.href); u.searchParams.delete("davet"); u.hash = ""; return u.href; };
  let acik = false;
  function gtag() { window.dataLayer.push(arguments); }
  function basla() {
    if (acik) return; acik = true;
    window.dataLayer = window.dataLayer || []; window.gtag = gtag;
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("set", { page_location: adres() });
    gtag("config", KIMLIK, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + KIMLIK; document.head.append(s);
  }
  const olay = (ad) => { if (acik) gtag("event", ad); };
  function cerezSil() {
    for (const c of document.cookie.split(";")) {
      const ad = c.split("=")[0].trim(); if (!/^_ga/.test(ad)) continue;
      for (const d of ["", "; domain=" + location.hostname, "; domain=.pisspost.com"]) document.cookie = ad + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
    }
  }
  function sec(v) {
    yaz(v); document.getElementById("cerezKutu")?.remove();
    if (v === "evet") return basla();
    const calisiyordu = acik; acik = false; if (calisiyordu) window["ga-disable-" + KIMLIK] = true;
    cerezSil(); if (calisiyordu) location.reload();
  }
  function sor() {
    document.getElementById("cerezKutu")?.remove();
    const k = document.createElement("div"); k.id = "cerezKutu"; k.className = "win-window text-black"; k.setAttribute("role", "region"); k.setAttribute("aria-label", "Çerez tercihi");
    k.innerHTML = `<style>#cerezKutu { position: fixed; right: 12px; bottom: 12px; z-index: 41; width: min(360px, calc(100vw - 24px)); } #cerezKutu p { margin: 0 0 10px; font-size: 13px; line-height: 1.5; } #cerezKutu .cz-is { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } #cerezKutu .cz-is button { min-height: 42px; font-size: 13px; font-weight: 700; } @media (max-width: 767px) { #cerezKutu { bottom: calc(76px + env(safe-area-inset-bottom)); } } body.oyunda #cerezKutu { display: none; }</style>
      <div class="win-titlebar px-3 py-1.5"><span class="font-pixel text-[10px]">ÇEREZ</span></div>
      <div class="p-3"><p>Siteye kaç kişinin geldiğini Google Analytics ile sayıyoruz, bunun için çerez gerekiyor. Notların ve adın gönderilmez.</p>
      <div class="cz-is"><button type="button" class="win-btn" data-cz="hayir">İstemiyorum</button><button type="button" class="win-btn" data-cz="evet">Olur</button></div></div>`;
    document.body.append(k);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.("[data-cz], [data-tab], [data-game]"); if (!t) return;
    if (t.dataset.cz) return t.dataset.cz === "sor" ? sor() : sec(t.dataset.cz);
    if (t.dataset.game) olay("oyun_" + t.dataset.game); else if (t.matches(".y2k-tab")) olay("sekme_" + t.dataset.tab);
  }, true);
  window.Analitik = { olay, sor };
  const v = oku(); if (v === "evet") basla(); else if (v !== "hayir") sor();
})();
