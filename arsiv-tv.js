// Tablolar sayfasındaki TV, kaset çalar ve kaset rafı (Gürkan, 2 Ocak 2027). tablolar.js kurar: ArsivTv.kur(yer, T)
// Kanal 1 "Tablolarım" (sunucu listesi), kanal 2 "Arşiv" (kasetler). Kasete dokununca TV'nin altındaki kaset çalara takılır, ekranda o tablo oynar.
// Kaset = arşivlenmiş Ana Tablo ("ana") ya da özel tablonun bitmiş sezonu ("tabloId~n"). Veri okuma tablolar.js'te, burada sadece görünüm var.
// Kapsül'de arşivlenince kaset TV'nin üstündeki oynatıcının yuvasından çıkar: ArsivTv.cikar(kaset)
(() => {
  "use strict";
  const STIL = `
  .at { position: relative; }
  .at-kasa { margin-top: 4px; scroll-margin-top: 58px; }
  .at-ekran { position: relative; height: clamp(310px, 50vw, 430px); border-radius: 24px; overflow: hidden; background: radial-gradient(120% 120% at 50% 45%, #0a1830 0, #050b19 62%, #02040a 100%); color: #d8f6ff; font: 400 20px/1.15 'VT323', monospace; box-shadow: 0 1px 0 #6a6d76, 0 -1px 0 #0b0c0e, 0 0 0 3px #1a1b1f, 0 0 0 4px #43464e; display: flex; flex-direction: column; }
  .at-ekran::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 3; background: radial-gradient(70% 34% at 28% 0, rgba(190,225,255,.13), transparent 70%), repeating-linear-gradient(0deg, rgba(0,0,0,.17) 0 1px, transparent 1px 3px); box-shadow: inset 0 0 46px rgba(0,0,0,.75), inset 0 0 0 1px rgba(190,225,255,.12), inset 0 2px 5px rgba(190,225,255,.22); }
  .at-ust { flex: none; display: flex; gap: 6px; padding: 13px 18px 0; }
  .at-ust button { min-height: 44px; padding: 0 12px; font: inherit; font-size: 23px; color: #7fa9ba; cursor: pointer; border-bottom: 3px solid transparent; white-space: nowrap; } .at-ust button:hover { color: #d8f6ff; }
  .at-ust [aria-selected=true] { color: #aaff00; border-color: #aaff00; }
  .at-liste { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 10px 16px 22px; scrollbar-width: thin; scrollbar-color: #2c7d8a transparent; }
  .at-satir { border-radius: 8px; background: rgba(125,243,255,.06); } .at-satir + .at-satir { margin-top: 8px; } .at-satir.acik { background: rgba(170,255,0,.12); }
  .at-gir { display: grid; grid-template-columns: 110px minmax(0, 1fr) auto; align-items: center; gap: 2px 14px; width: 100%; min-height: 66px; padding: 9px 12px; text-align: left; font: inherit; color: inherit; cursor: pointer; border-radius: 8px; } .at-gir:hover { background: rgba(125,243,255,.13); }
  .at-gir canvas { width: 110px; height: 48px; border-radius: 4px; background: #02040a; image-rendering: pixelated; }
  .at-ad b { display: block; font-weight: 400; font-size: 25px; line-height: 1; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .at-ad span { display: block; margin-top: 3px; font-size: 18px; line-height: 1.1; color: #9cc6d4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .at-dolu { text-align: right; font-size: 20px; color: #aaff00; white-space: nowrap; } .at-dolu i { display: block; width: 92px; height: 7px; margin: 5px 0 0 auto; border-radius: 2px; background: linear-gradient(90deg, #aaff00 var(--y), rgba(255,255,255,.16) 0); }
  .at-is { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 0 12px 11px; } .at-is span { margin-right: auto; font-size: 19px; color: #9cc6d4; } .at-is span b { font-weight: 400; font-size: 23px; letter-spacing: .05em; color: #fff; }
  .at-is button { min-height: 44px; padding: 0 14px; border-radius: 5px; font: 700 13px/1 'Space Mono', monospace; color: #0b1000; background: #aaff00; cursor: pointer; } .at-is button + button { color: #eceef3; background: #2c3a4a; }
  .at-bos { padding: 34px 12px; text-align: center; font-size: 22px; color: #9cc6d4; }
  .at-oynat { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 8px 18px 15px; } .at-tuval { flex: 1; min-height: 0; position: relative; } .at-tuval canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: pointer; }
  .at-bilgi { flex: none; height: 62px; overflow-y: auto; margin-top: 7px; padding: 6px 12px; border-radius: 6px; background: rgba(0,0,0,.55); font-size: 19px; line-height: 1.2; color: #cfe9f2; overflow-wrap: anywhere; white-space: pre-wrap; } .at-bilgi b { font-weight: 400; color: #aaff00; }
  .at-kar { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; image-rendering: pixelated; pointer-events: none; }
  .at :is(button, canvas):focus-visible, .ks:focus-visible { outline: 3px solid #ff00aa; outline-offset: 2px; }
  /* Kaset çalar */
  .vc { position: relative; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) auto; align-items: center; gap: 10px 18px; margin: 9px 10px 0; padding: 14px 18px 15px; border-radius: 7px 7px 9px 9px; color: #d5d8e0;
    background: repeating-linear-gradient(0deg, rgba(255,255,255,.022) 0 1px, transparent 1px 3px), linear-gradient(#50535b 0, #363840 5px, #26282d 40%, #1a1b1f); box-shadow: inset 0 1px 0 #8b8e98, inset 0 -3px 4px #0a0b0c, 0 0 0 2px #000; }
  .vc::before, .vc::after { content: ""; position: absolute; top: 100%; width: 54px; height: 8px; background: #0b0c0e; border-radius: 0 0 4px 4px; } .vc::before { left: 7%; } .vc::after { right: 7%; }
  .vc-yuva { position: relative; height: 44px; border-radius: 4px; background: linear-gradient(#000, #0b0c0f); box-shadow: inset 0 4px 8px #000, inset 0 0 0 2px #0a0b0d, 0 1px 0 #6a6d76; perspective: 420px; }
  .vc-kapak { position: absolute; inset: 3px; border-radius: 3px; display: flex; align-items: center; justify-content: center; font: 700 11px/1 'Space Mono', monospace; color: #9da1ad; background: linear-gradient(#43464e, #2a2c32 55%, #202226); box-shadow: inset 0 1px 0 #767a85; transform-origin: 50% 0; transition: transform .22s ease-in; } .vc.acik .vc-kapak { transform: rotateX(86deg); }
  .vc-lcd { min-width: 0; height: 44px; display: flex; align-items: center; gap: 9px; padding: 0 12px; border-radius: 5px; color: #7df3ff; font: 400 23px/1 'VT323', monospace; background: radial-gradient(rgba(125,243,255,.05) 1px, transparent 1.4px) 0 0 / 4px 4px, linear-gradient(#020d12, #05171e); box-shadow: inset 0 2px 7px #000, inset 0 0 0 1px #000, 0 1px 0 #6a6d76; text-shadow: 0 0 9px rgba(125,243,255,.5); } .vc-lcd b { min-width: 0; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vc-tus { display: flex; gap: 8px; } .vc-tus button { min-height: 44px; padding: 0 14px; border-radius: 5px; font-size: 13px; font-weight: 700; color: #eceef3; background: linear-gradient(#5b5e67, #33353c 55%, #2a2c31); box-shadow: inset 0 1px 0 #8b8e98, 0 0 0 1px #08090a, 0 2px 2px #000; cursor: pointer; } .vc-tus button:hover:enabled { background: linear-gradient(#70737d, #44474f 55%, #383a41); } .vc-tus button:disabled { color: #7c808b; cursor: default; }
  /* Raf ve kasetler */
  .ks-raf { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 16px 16px; padding: 18px 16px 20px; border-radius: 8px; background: linear-gradient(#2b2d33, #1b1c20); box-shadow: inset 0 6px 12px #000, inset 0 0 0 2px #0b0c0e, inset 0 -9px 0 #43464e, 0 1px 0 #fff; } .ks-raf > p { grid-column: 1 / -1; padding: 10px 4px 16px; color: #d5d8e0; }
  .ks-yer { position: relative; aspect-ratio: 187 / 108; border-radius: 6px; } .ks-yer.bos { box-shadow: inset 0 0 0 2px rgba(255,255,255,.16); background: rgba(0,0,0,.35); } .ks-yer.bos .ks { visibility: hidden; } .ks-yer.bos::after { content: attr(data-bos); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #b9bdc9; }
  .ks-yer.yeni .ks { animation: ksYeni .5s ease-in-out 3; } @keyframes ksYeni { 50% { box-shadow: inset 0 1px 0 #6a6e79, 0 0 0 3px #aaff00, 0 0 22px #aaff00; } }
  .ks { position: relative; display: block; width: 100%; aspect-ratio: 187 / 108; container-type: inline-size; padding: 0; border-radius: 3.5% / 6%; text-align: left; cursor: pointer; color: #15161a; background: repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 4px), linear-gradient(#34363d, #1d1e23 30%, #131417); box-shadow: inset 0 1px 0 #6a6e79, inset 0 -2px 3px #000, 0 0 0 1px #000, 0 5px 8px rgba(0,0,0,.55); }
  button.ks:hover { transform: translateY(-4px); } button.ks { transition: transform .15s; }
  .ks-etiket { position: absolute; left: 6%; right: 6%; top: 7%; height: 47%; overflow: hidden; padding: 1% 4% 0; border-radius: 2px; background: repeating-linear-gradient(0deg, transparent 0 8cqw, rgba(40,70,140,.22) 8cqw 8.5cqw), #f4edd8; }
  .ks-etiket b { display: block; font: 400 13cqw/1 'VT323', monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .ks-etiket small { display: block; font: 400 max(12px, 8cqw)/1 'VT323', monospace; color: #3f414a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ks-serit { position: absolute; left: 0; right: 0; bottom: 0; height: 15%; }
  .ks-pencere { position: absolute; left: 17%; right: 17%; top: 60%; height: 31%; border-radius: 3px; display: flex; align-items: center; justify-content: space-between; padding: 0 5%; background: linear-gradient(90deg, #2c1a12 0 34%, #08090b 34% 76%, #2c1a12 76%); box-shadow: inset 0 2px 4px #000, 0 1px 0 #4d5059; }
  .ks-pencere i { width: 15cqw; height: 15cqw; border-radius: 50%; background: radial-gradient(circle, #0c0d10 0 33%, transparent 34%), repeating-conic-gradient(#fbfbf7 0 34deg, #9a9ca4 34deg 60deg); box-shadow: 0 0 0 1px #000; }
  .ks-ucan { position: absolute; z-index: 20; pointer-events: none; transform-origin: 50% 50%; will-change: transform; }
  /* Kapsül'de kaset çıkışı */
  .ks-perde { position: fixed; inset: 0; z-index: 46; background: rgba(0,0,0,.72); overflow: hidden; } .ks-perde .ks-ucan { position: fixed; width: min(330px, 78vw); }
  .ks-soz { position: absolute; left: 50%; top: calc(50% + min(104px, 24vw)); transform: translateX(-50%); width: min(400px, calc(100vw - 32px)); text-align: center; color: #fff; } .ks-soz b { display: block; font-size: 20px; line-height: 1.25; } .ks-soz p { margin: 6px 0 14px; font-size: 14px; line-height: 1.45; color: #e3e6ee; }
  .ks-soz div { display: flex; gap: 8px; justify-content: center; } .ks-soz button { min-height: 46px; padding: 0 18px; border-radius: 6px; font-size: 14px; font-weight: 700; background: #aaff00; color: #0b1000; cursor: pointer; } .ks-soz button + button { background: #2c2f36; color: #fff; } .ks-soz button:focus-visible { outline: 3px solid #ff00aa; outline-offset: 2px; }
  @media (max-width: 767px) {
    .at-kasa { scroll-margin-top: 6px; } .at-kasa .tv-marka { display: block; margin: 0; } .at-ekran { border-radius: 20px; height: 356px; } .at-ust { padding: 9px 12px 0; } .at-liste { padding: 8px 9px 18px; } .at-oynat { padding: 6px 10px 12px; }
    .at-gir { grid-template-columns: 62px minmax(0, 1fr) auto; gap: 2px 9px; padding: 8px 9px; } .at-gir canvas { width: 62px; height: 40px; } .at-ad b { font-size: 22px; } .at-ad span { white-space: normal; } .at-bilgi { height: 80px; } .at-dolu i { width: 52px; } .at-is { padding: 0 9px 10px; } .at-is span { flex: 1 0 100%; }
    .vc { grid-template-columns: minmax(0, 1fr) auto; margin: 8px 5px 0; padding: 12px; } .vc-yuva { grid-column: 1 / -1; } .vc-tus button { padding: 0 11px; }
    .ks-raf { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 13px 11px 18px; }
  }
  @media (max-width: 420px) { .vc-lcd { grid-column: 1 / -1; } .vc-tus { grid-column: 1 / -1; } .vc-tus button { flex: 1; } }
  @media (prefers-reduced-motion: reduce) { .ks-yer.yeni .ks { animation: none; box-shadow: 0 0 0 3px #aaff00; } .vc-kapak, button.ks { transition: none; } }`;

  const $ = (id) => document.getElementById(id), sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = (ms) => new Promise(r => setTimeout(r, sakin ? 0 : ms)), esc = (s) => T.api.escapeHtml(s);
  const tl = (n) => n.toLocaleString("tr-TR");
  let T = null, kanal = 1, takili = null, oynayan = null, kutu = {}, mesgul = false, aci = -40, izListe = "", izRaf = "", vurgula = "", secim = "";

  function kur(yer, t) {
    T = t;
    if (!$("atStil")) { const s = document.createElement("style"); s.id = "atStil"; s.textContent = STIL; document.head.append(s); }
    yer.innerHTML = `<div class="at" id="at">
      <div class="cam-kasa at-kasa" id="atKasa">
        <div class="at-ekran" id="atEkran"></div>
        <div class="tv-panel"><div class="tv-izgara" aria-hidden="true"></div><div class="tv-marka" aria-hidden="true">PISSPOST</div>
          <button type="button" id="atKanal" class="tv-dugme tv-yuvar" title="Tablolarım / Arşiv"><i></i>Kanal</button></div>
      </div>
      <div class="vc" id="atVc" role="group" aria-label="Kaset çalar">
        <div class="vc-yuva" id="atYuva"><div class="vc-kapak" aria-hidden="true">VHS</div></div>
        <div class="vc-lcd" id="atLcd" role="status"></div>
        <div class="vc-tus"><button type="button" id="atCikar">Kaseti çıkar</button><button type="button" id="atBuyuk">Kapsülde aç</button></div>
      </div>
      <h3 class="sn-ara-baslik">Kaset arşivi</h3>
      <div class="ks-raf" id="atRaf"></div></div>`;
    $("atKanal").addEventListener("click", () => { if (mesgul) return; T.api.playSfx("tick"); kanalAc(kanal === 1 ? 2 : 1); });
    $("atCikar").addEventListener("click", async () => { if (mesgul || !takili) return; mesgul = true; T.api.playSfx("click"); try { await geriAl(); } finally { mesgul = false; } ciz(); });
    $("atBuyuk").addEventListener("click", () => { const k = bul(takili); if (!k || mesgul) return; T.api.playSfx("click"); T.buyukAc(k); });
    $("atRaf").addEventListener("click", (e) => { const b = e.target.closest("[data-ks]"); if (b) tak(b.dataset.ks); });
    $("atEkran").addEventListener("click", (e) => {
      const k = e.target.closest("[data-at-kanal]"), b = e.target.closest("[data-at-kaset]");
      if (k) { if (!mesgul && +k.dataset.atKanal !== kanal) { T.api.playSfx("tick"); kanalAc(+k.dataset.atKanal); } }
      else if (b) tak(b.dataset.atKaset);
      else if (e.target.id === "atTuval") kutuSec(e);
    });
    new ResizeObserver(() => { if (oynayan) tabloCiz(); }).observe($("atEkran"));
    document.fonts?.load("16px VT323").then(() => { if (oynayan) tabloCiz(); }).catch(() => {});
  }
  const bul = (k) => T.kasetler().find(x => x.k === k);

  // ---------- Ekran ----------
  function kanalAc(n) { kanal = n; aci += 45; $("atKanal").style.setProperty("--r", aci + "deg"); izListe = ""; ciz(); karinca(320); }
  function karinca(ms) { // kanal değişince parazit
    const e = $("atEkran"); if (sakin || !e.offsetParent) return;
    e.querySelector(".at-kar")?.remove();
    const c = document.createElement("canvas"), g = c.getContext("2d"), t0 = performance.now(); c.className = "at-kar"; c.width = 120; c.height = 64; e.append(c);
    const d = g.createImageData(120, 64);
    const ad = (t) => { const x = (t - t0) / ms; if (x >= 1 || !c.isConnected) return c.remove(); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 235; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); c.style.opacity = 1 - x * x; requestAnimationFrame(ad); };
    requestAnimationFrame(ad);
  }
  const ust = () => `<div class="at-ust" role="tablist">${[[1, "1 Tablolarım"], [2, "2 Arşiv"]].map(([n, y]) => `<button type="button" role="tab" data-at-kanal="${n}" aria-selected="${kanal === n}">${y}</button>`).join("")}</div>`;
  const dolu = (r) => r ? `${tl(r.n)}<i style="--y:${(r.n / 14.4).toFixed(1)}%"></i>` : "";
  const resimler = {}; // k -> {n, kutu}

  function ciz() {
    if (!T || !$("at") || $("tab-servers").classList.contains("hidden")) return;
    const pl = document.querySelector("#tab-capsule .cam-kasa")?.style.getPropertyValue("--pl"); if (pl) $("atKasa").style.setProperty("--pl", pl);
    const kl = T.kasetler(), sl = T.sunucular();
    if (takili && !mesgul && !kl.some(x => x.k === takili)) { takili = oynayan = null; izListe = ""; } // hesap değişti ya da tablo silindi
    for (const x of [...kl, ...sl]) if (!resimler[x.k] || (x.canli && Date.now() - resimler[x.k].t > 60000)) {
      const r = resimler[x.k] = { ...(resimler[x.k] || { n: null }), t: Date.now() };
      T.oku(x).then(y => { Object.assign(r, y); ciz(); }).catch(() => { r.t = 0; r.hata = true; });
    }
    const r = (x) => resimler[x.k]?.n == null ? null : resimler[x.k];
    // Ekran
    let h;
    if (kanal === 1) h = ust() + `<div class="at-liste">${sl.map(x => `<div class="at-satir ${x.acik ? "acik" : ""}"><button type="button" class="at-gir" data-tb-gir="${esc(x.gir)}"><canvas width="60" height="24" data-at-r="${esc(x.k)}" aria-hidden="true"></canvas>
        <span class="at-ad"><b data-ham>${esc(x.ad)}</b><span>${x.kurucuYazi}</span><span>${x.alt}</span></span><span class="at-dolu">${dolu(r(x))}</span></button>
        ${x.benim ? `<div class="at-is">${x.kod ? `<span>Davet kodu <b data-ham>${esc(x.kod)}</b></span><button type="button" data-sn-davet>Daveti paylaş</button>` : ""}<button type="button" data-tb-panel>Yönet</button></div>` : ""}</div>`).join("")
      || `<p class="at-bos">${T.girisli() ? "Henüz bir tablon yok. Yukarıdan kur ya da bir kodla katıl." : "Tablolarını görmek için giriş yap."}</p>`}</div>`;
    else if (oynayan) h = ust() + `<div class="at-oynat"><div class="at-tuval"><canvas id="atTuval" role="img" aria-label="Arşivdeki tablo"></canvas></div><div class="at-bilgi" id="atBilgi" role="status">${secim || "Kimin olduğunu görmek için bir kutuya dokun."}</div></div>`;
    else h = ust() + `<div class="at-liste">${kl.map(x => `<div class="at-satir"><button type="button" class="at-gir" data-at-kaset="${esc(x.k)}"><canvas width="60" height="24" data-at-r="${esc(x.k)}" aria-hidden="true"></canvas>
        <span class="at-ad"><b data-ham>${esc(x.ad)}</b><span>${x.alt}</span></span><span class="at-dolu">${dolu(r(x))}</span></button></div>`).join("")
      || `<p class="at-bos">${T.girisli() ? "Arşivinde henüz kaset yok." : "Arşivini görmek için giriş yap."}</p>`}</div>`;
    if (h !== izListe) {
      const y = $("atEkran").querySelector(".at-liste")?.scrollTop || 0, kar = $("atEkran").querySelector(".at-kar");
      izListe = h; $("atEkran").innerHTML = h; if (kar) $("atEkran").append(kar);
      const l = $("atEkran").querySelector(".at-liste"); if (l) l.scrollTop = y;
    }
    if (oynayan && kanal === 2) tabloCiz();
    $("atEkran").querySelectorAll("[data-at-r]").forEach(c => kucukCiz(c, resimler[c.dataset.atR]));
    // Kaset çalar
    const k = takili && kl.find(x => x.k === takili), lcd = k ? `<span aria-hidden="true">▶</span><b data-ham>${esc(k.ad)}</b>` : "<b>Kaset yok</b>";
    if ($("atLcd").dataset.iz !== lcd) { $("atLcd").dataset.iz = lcd; $("atLcd").innerHTML = lcd; }
    $("atCikar").disabled = $("atBuyuk").disabled = !k;
    // Raf
    const raf = kl.map(x => `<div class="ks-yer ${x.k === takili ? "bos" : ""}" data-bos="${esc(window.ceviri?.("Takılı") || "Takılı")}"><button type="button" class="ks" data-ks="${esc(x.k)}" aria-label="${esc(x.ad)}">${kasetIc(x)}</button></div>`).join("")
      || `<p>${T.girisli() ? "Arşivlenen tablolar burada kaset olarak birikir." : "Arşivini görmek için giriş yap."}</p>`;
    if (raf !== izRaf && !mesgul) { izRaf = raf; $("atRaf").innerHTML = raf; }
    if (vurgula && !mesgul) { const y = yerBul(vurgula); if (y) { vurgula = ""; y.classList.add("yeni"); y.scrollIntoView({ block: "center", behavior: sakin ? "auto" : "smooth" }); setTimeout(() => y.classList.remove("yeni"), 1700); } }
  }
  const yerBul = (k) => [...document.querySelectorAll("#atRaf [data-ks]")].find(b => b.dataset.ks === k)?.parentElement;

  // Kasetin yüzü: etikette ad, kutu sayısı ve en çok dolduranların renkleri
  function kasetIc(x) {
    const r = resimler[x.k], say = {}; let serit = "#9da1ad";
    if (r?.kutu) {
      for (const k in r.kutu) say[r.kutu[k].c] = (say[r.kutu[k].c] || 0) + 1;
      const l = Object.entries(say).sort((a, b) => b[1] - a[1]).slice(0, 8), t = l.reduce((s, [, n]) => s + n, 0); let y = 0;
      if (t) serit = `linear-gradient(90deg, ${l.map(([c, n]) => { const a = y; y += n / t * 100; return `${renk(c)} ${a.toFixed(1)}% ${y.toFixed(1)}%`; }).join(", ")})`;
    }
    return `<span class="ks-etiket"><b data-ham>${esc(x.ad)}</b><small>${x.etiket}</small><i class="ks-serit" style="background:${serit}"></i></span><span class="ks-pencere" aria-hidden="true"><i></i><i></i></span>`;
  }
  const renk = (c) => /^#[0-9a-f]{3,8}$/i.test(c) ? c : "#9e9e9e";
  function kucukCiz(c, r) {
    if (!r?.kutu || c.dataset.n === String(r.t)) return; c.dataset.n = r.t;
    const g = c.getContext("2d"); g.clearRect(0, 0, 60, 24);
    for (const k in r.kutu) { g.fillStyle = renk(r.kutu[k].c); g.fillRect(+k.slice(3), +k.slice(0, 2), 1, 1); }
  }

  // ---------- Kasetteki tablo ----------
  let olcu = null, secili = null;
  function tabloCiz() {
    const c = $("atTuval"); if (!c) return; const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
    c.width = Math.round(w * d); c.height = Math.round(h * d);
    const g = c.getContext("2d"), dar = w < 560, sol = dar ? 21 : 44, tepe = dar ? 13 : 15, ax = (w - sol - 2) / 60, ay = (h - tepe - 2) / 24, bos = ax > 8 ? 2 : 1;
    olcu = { sol, tepe, ax, ay }; g.scale(d, d); g.font = `${dar ? 13 : 15}px VT323, monospace`; g.textBaseline = "middle"; g.fillStyle = "#00f0ff"; g.textAlign = "right";
    const adim = ay < 12 ? 2 : 1; for (let i = 0; i < 24; i += adim) g.fillText(String(i).padStart(2, "0") + (dar ? "" : ":00"), sol - 5, tepe + i * ay + ay / 2);
    g.textAlign = "center"; for (let i = 0; i < 60; i += dar ? 10 : 5) g.fillText(String(i).padStart(2, "0"), sol + i * ax + ax / 2, tepe / 2);
    for (let i = 0; i < 24; i++) for (let j = 0; j < 60; j++) {
      const k = String(i).padStart(2, "0") + ":" + String(j).padStart(2, "0"), e = kutu[k], x = sol + j * ax, y = tepe + i * ay;
      g.fillStyle = e ? renk(e.c) : "rgba(255,255,255,.07)"; g.fillRect(x, y, ax - bos, ay - bos);
      if (e && ax > 6) { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x, y, ax - bos, 1); }
      if (k === secili) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, ax - bos + 2, ay - bos + 2); }
    }
  }
  function kutuSec(e) { // parmak için: en yakın dolu kutu
    if (!olcu) return; const r = e.target.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let en = null, m = 15;
    for (const k in kutu) { const dx = Math.max(0, Math.abs(px - (olcu.sol + (+k.slice(3) + .5) * olcu.ax)) - olcu.ax / 2), dy = Math.max(0, Math.abs(py - (olcu.tepe + (+k.slice(0, 2) + .5) * olcu.ay)) - olcu.ay / 2), u = Math.hypot(dx, dy); if (u < m) { m = u; en = k; } }
    if (!en) return; T.api.playSfx("tick"); secili = en; const x = kutu[en];
    secim = `<b>${en}</b> <b data-ham>${esc(x.ad)}</b>${x.not ? `\n<span data-ham>${esc(x.not)}</span>` : x.gizli ? "\nBu kişiyi engelledin, notu gizli." : ""}`;
    $("atBilgi").innerHTML = secim; $("atBilgi").scrollTop = 0; izListe = ""; tabloCiz();
  }

  // ---------- Takma ve çıkarma animasyonu ----------
  function ucur(k) { // raftaki kasetin uçan kopyası; konumlar .at'e göre, sayfa kayarken de doğru kalır
    const yer = yerBul(k), at = $("at").getBoundingClientRect(), a = yer.getBoundingClientRect(), b = $("atYuva").getBoundingClientRect();
    const u = document.createElement("div"); u.className = "ks ks-ucan"; u.innerHTML = yer.querySelector(".ks").innerHTML; u.style.cssText = `left:${a.left - at.left}px;top:${a.top - at.top}px;width:${a.width}px;`;
    $("at").append(u);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, s = Math.min(1.5, b.width * .9 / a.width, 260 / a.width);
    const f = (x, y, o, r) => `perspective(900px) translate(${x}px, ${y}px) scale(${o}) rotateX(${r}deg)`;
    return { yer, u, kare: [{ transform: f(0, 0, 1, 0), easing: "ease-in-out" }, { transform: f(dx, dy + 86 * s, s, 0), offset: .5, easing: "ease-in" }, { transform: f(dx, dy + 12, s, 74), offset: .78, easing: "linear" }, { transform: f(dx, dy, s * .97, 82), offset: .86, opacity: 1 }, { transform: f(dx, dy - 5, s * .84, 86), opacity: 0 }] };
  }
  async function tak(k) {
    if (mesgul || !bul(k)) return; if (takili === k) { if (kanal !== 2) kanalAc(2); return; }
    mesgul = true; T.api.playSfx("click");
    try {
      if (takili) await geriAl();
      const x = bul(k), okuma = T.notlar(x).catch(() => null); oynayan = null; secim = ""; secili = null;
      if (kanal !== 2) { kanal = 2; aci += 45; $("atKanal").style.setProperty("--r", aci + "deg"); }
      izListe = ""; ciz();
      $("atKasa").scrollIntoView({ behavior: sakin ? "auto" : "smooth", block: "start" });
      if (!sakin) {
        const { yer, u, kare } = ucur(k); yer.classList.add("bos"); setTimeout(() => $("atVc").classList.add("acik"), 380);
        await u.animate(kare, { duration: 1050, fill: "forwards" }).finished; u.remove();
      } else yerBul(k).classList.add("bos");
      $("atVc").classList.remove("acik"); T.api.playSfx("lock"); takili = k;
      await bekle(260); karinca(900); const v = await okuma;
      kutu = v || resimler[k]?.kutu || {}; oynayan = k; izListe = ""; ciz();
    } finally { mesgul = false; izRaf = ""; ciz(); }
  }
  async function geriAl() {
    const k = takili; takili = oynayan = null; kutu = {}; izListe = ""; secim = ""; ciz(); karinca(300);
    const yer = yerBul(k); if (!yer) return;
    if (!sakin) { $("atVc").classList.add("acik"); await bekle(200); const { u, kare } = ucur(k); await u.animate(kare, { duration: 800, direction: "reverse", fill: "forwards" }).finished; u.remove(); $("atVc").classList.remove("acik"); }
    yer.classList.remove("bos"); izRaf = "";
  }

  // ---------- Kapsül: kaset, TV'nin üstündeki oynatıcının yuvasından çıkar ----------
  async function cikar(k, { baslik, yazi }) {
    const yuva = document.querySelector(".dvd-yuva i"); if (!yuva) return;
    try { await T.oku(k).then(y => { resimler[k.k] = { ...y, t: Date.now() }; }); } catch (e) {}
    yuva.scrollIntoView({ block: "center" }); await new Promise(r => requestAnimationFrame(r));
    const p = document.createElement("div"); p.className = "ks-perde"; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.setAttribute("aria-label", baslik); p.style.background = "transparent"; p.style.transition = "background .5s";
    p.innerHTML = `<div class="ks ks-ucan">${kasetIc(k)}</div><div class="ks-soz" style="visibility:hidden"><b>${esc(baslik)}</b><p>${esc(yazi)}</p><div><button type="button" data-git>Arşive git</button><button type="button" data-tamam>Tamam</button></div></div>`;
    document.body.append(p);
    const u = p.querySelector(".ks-ucan"), r = yuva.getBoundingClientRect(), W = innerWidth, H = innerHeight, w = u.offsetWidth, h = u.offsetHeight;
    u.style.left = (W - w) / 2 + "px"; u.style.top = H / 2 - h / 2 - 20 + "px";
    const o = u.getBoundingClientRect(), dx = r.left + r.width / 2 - o.left - w / 2, dy = r.top + r.height / 2 - o.top - h / 2, s = Math.min(1, r.width * .94 / w);
    const f = (x, y, b, a) => `perspective(900px) translate(${x}px, ${y}px) scale(${b}) rotateX(${a}deg)`;
    T.api.playSfx("tick"); setTimeout(() => { p.style.background = ""; }, 500);
    if (!sakin) await u.animate([{ transform: f(dx, dy, s * .9, 86), opacity: 0 }, { transform: f(dx, dy + 3, s, 80), opacity: 1, offset: .16 }, { transform: f(dx, dy + 24, s, 62), offset: .5, easing: "ease-in-out" }, { transform: f(0, 0, 1, 0), opacity: 1 }], { duration: 1500 }).finished;
    T.api.playSfx("lock"); const soz = p.querySelector(".ks-soz"); soz.style.visibility = ""; soz.querySelector("button").focus({ preventScroll: true });
    const git = await new Promise(b => {
      const tus = (e) => { if (e.key === "Escape") son(false); }, son = (x) => { removeEventListener("keydown", tus); b(x); };
      addEventListener("keydown", tus); p.addEventListener("click", (e) => { if (e.target.closest("[data-git]")) son(true); else if (e.target.closest("[data-tamam]")) son(false); });
    });
    T.api.playSfx("click"); soz.style.visibility = "hidden";
    const m = ($("menuBtn") || yuva).getBoundingClientRect();
    if (!sakin) await u.animate([{ transform: f(0, 0, 1, 0) }, { transform: f(m.left + m.width / 2 - o.left - w / 2, m.top + m.height / 2 - o.top - h / 2, .1, 0), opacity: .5 }], { duration: 420, easing: "ease-in" }).finished;
    p.remove(); if (git) git_(k.k);
  }
  function git_(k) { kanal = 2; izListe = ""; if (k) vurgula = k; document.querySelector('.y2k-tab[data-tab="servers"]')?.click(); ciz(); }

  window.ArsivTv = { kur, ciz, cikar, git: git_, unut(k) { delete resimler[k]; } };
})();
