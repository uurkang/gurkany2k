// EN İYİLER (menü): her dal için üç basamaklı kürsü; ortada 1., solda 2., sağda 3., üstlerinde kişilerin avatarı.
// Şans oyunları, Taht Savaşları ve Cubun BİLEREK yok (Gürkan, 28 Aralık 2026). Yeni dal: DALLAR'a satır ekle.
(() => {
  "use strict";
  const tl = (n) => Number(n).toLocaleString("tr-TR"), HAFTA = 604800000, ILK_HAFTA = 2973;
  const DALLAR = [
    { id: "kutu", ad: "En çok kutu dolduran", birim: (n) => `${tl(n)} kutu`, renk: "#ff5cc8", deger: (u) => (api.anaSayi(u).n || 0) + (dis[u] || 0) },
    { id: "rozet", ad: "En çok rozet toplayan", birim: (n) => `${tl(n)} rozet`, renk: "#00f0ff", deger: (u) => api.rozetSay(u) },
    { id: "zipla", ad: "En yükseğe zıplayan", alt: "Lağımdan Uzaya", birim: (n) => `${tl(n)} puan`, renk: "#ff9a3c", deger: (u) => boing[u] || 0 },
    { id: "pinball", ad: "Pinball rekoru", alt: "Klozet Pinball", birim: (n) => `${tl(n)} puan`, renk: "#aaff00", deger: (u) => api.users[u].pinball?.best || 0 },
    { id: "tugla", ad: "Fayans rekoru", alt: "Fayans Kıran", birim: (n) => `${tl(n)} puan`, renk: "#ff6b7f", deger: (u) => api.users[u].tugla?.best || 0 },
    { id: "yilan", ad: "Yılan rekoru", alt: "Kâğıt Yılan", birim: (n) => `${tl(n)} puan`, renk: "#ffffff", deger: (u) => api.users[u].yilan?.best || 0 },
    { id: "balik", ad: "En çok balık tutan", alt: "Rezervuar", birim: (n) => `${tl(n)} balık`, renk: "#4fd18b", deger: (u) => api.users[u].fishCaught || 0 },
    { id: "tepki", ad: "Notları en çok tepki alan", birim: (n) => `${tl(n)} tepki`, renk: "#ffd23c", deger: (u) => api.anaSayi(u).t || 0 },
    { id: "seri", ad: "En uzun ikili seri", birim: (n) => `${tl(n)} gün`, renk: "#b98aff", deger: (u) => api.users[u].seriEn || 0 }
  ];
  let api = null, dis = {}, disZaman = 0, boing = {}, izler = {}, gozcu = null;
  const kok = () => document.getElementById("tab-enler"), esc = (s) => api.escapeHtml(s);

  // Ana Tablo dışındaki kutular: özel tabloların bütün sezonları + herkese açık tablonun haftaları (hepsi herkese açık belgeler). Biten haftalar bir kez okunup saklanır.
  async function disTopla() {
    if (Date.now() - disZaman < 300000) return; disZaman = Date.now();
    const D = (...y) => api.fs.doc(api.db, ...y), say = {}, ekle = (l) => l.forEach(u => { say[u] = (say[u] || 0) + 1; }), is = [];
    for (const id in Tablolar.liste) for (let n = 0; n <= Tablolar.sezonNo(id); n++) is.push(api.fs.getDoc(D("haritalar", n ? `${id}~${n}` : id)).then(s => { if (s.exists()) ekle(Object.values(s.data().k || {})); }));
    const bu = Math.floor((Date.now() + 270000000) / HAFTA);
    for (let h = ILK_HAFTA; h <= bu; h++) {
      const a = "acikHafta:" + h; let c = null; if (h < bu) try { c = JSON.parse(localStorage.getItem(a)); } catch (e) {}
      if (c) { ekle(c); continue; }
      is.push(api.fs.getDoc(D("acik", "h" + h)).then(s => { const l = s.exists() ? Object.values(s.data().k || {}).map(x => x.u) : []; ekle(l); if (h < bu) try { localStorage.setItem(a, JSON.stringify(l)); } catch (e) {} }));
    }
    try { await Promise.all(is); dis = say; ciz(); } catch (e) { disZaman = 0; }
  }

  const sirala = (d) => Object.keys(api.users).filter(u => api.users[u]?.name).map(u => ({ u, n: d.deger(u) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n || api.users[a.u].name.localeCompare(api.users[b.u].name, "tr"));
  const basamak = (d, x, yer) => `<div class="en-yer en-y${yer}">${x ? `<div class="en-kisi">${yer === 1 ? `<svg class="en-tac" viewBox="0 0 22 14" aria-hidden="true"><path fill="#7a4a00" d="M0 1h3v2h2v2h3V3h1V0h4v3h1v2h3V3h2V1h3v13H0z"/><path fill="#ffd23c" d="M1 2h1v2h2v2h5V3h1V1h2v2h1v3h5V4h2V2h1v11H1z"/><path fill="#fff3a8" d="M2 9h18v1H2z"/><path fill="#ff4f8b" d="M10 6h2v2h-2z"/></svg>` : ""}<canvas width="128" height="248" data-av="${esc(x.u)}"></canvas></div>` : `<div class="en-kisi en-boskisi">?</div>`}
      <div class="en-blok"><em>${yer}</em>${x ? `<button type="button" data-en-u="${esc(x.u)}" data-ham title="${esc(api.users[x.u].name)}">${esc(api.users[x.u].name)}</button><b>${d.birim(x.n)}</b>` : `<span>Bu basamak boş</span>`}</div></div>`;
  function ciz() {
    const k = kok(); if (!api || !k || k.classList.contains("hidden")) return;
    if (!k.firstChild) {
      k.innerHTML = `<div class="en-bas"><h2>En iyiler</h2><p>Her dalın kürsüsü. Bir isme dokun, profilini gör.</p></div><div class="en-izgara">${DALLAR.map(d => `<section class="en-kart dj" data-dal="${d.id}" style="--dal:${d.renk}"></section>`).join("")}</div>`;
      k.addEventListener("click", (e) => { const b = e.target.closest("[data-en-u]"); if (b) { api.playSfx("click"); api.profilAc(b.dataset.enU); } });
      gozcu = new IntersectionObserver((l) => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("en-acik"); gozcu.unobserve(e.target); } }), { threshold: .25 });
    }
    boing = Object.fromEntries(api.boingListe().filter(r => r.uid).map(r => [r.uid, r.score])); const ben = api.user?.uid;
    DALLAR.forEach(d => {
      const l = sirala(d), s = k.querySelector(`[data-dal="${d.id}"]`), sen = ben ? l.findIndex(x => x.u === ben) : -1; s.classList.toggle("hidden", !l.length);
      const iz = JSON.stringify([l.slice(0, 5).map(x => [x.u, x.n, api.users[x.u].name, api.users[x.u].avatar, api.users[x.u].equipped]), sen, sen >= 0 && l[sen].n]); if (izler[d.id] === iz) return; izler[d.id] = iz;
      s.innerHTML = `<div class="dj-serit"><span>${d.ad}</span>${d.alt ? `<span>${d.alt}</span>` : ""}</div><div class="en-sahne dj-cam"><div class="en-isik" aria-hidden="true"></div><div class="en-kursu">${basamak(d, l[1], 2)}${basamak(d, l[0], 1)}${basamak(d, l[2], 3)}</div></div>
        <ol class="en-diger" start="4">${l.slice(3, 5).map((x, i) => `<li><i>${i + 4}</i><button type="button" data-en-u="${esc(x.u)}" data-ham>${esc(api.users[x.u].name)}</button><b>${d.birim(x.n)}</b></li>`).join("")}</ol>${sen > 4 ? `<p class="en-sen">Sen ${sen + 1}. sıradasın: <b>${d.birim(l[sen].n)}</b></p>` : sen < 0 && ben ? `<p class="en-sen">Sen henüz bu listede yoksun.</p>` : ""}`;
      s.querySelectorAll("canvas[data-av]").forEach(c => {
        const x = c.getContext("2d"); api.avatarCiz(x, api.avatarOf(c.dataset.av), 0, 0, 4, false); const tac = c.parentNode.querySelector(".en-tac"); if (!tac) return;
        const p = x.getImageData(0, 0, 128, 248).data; let i = 3; while (i < p.length && p[i] < 128) i += 4; // taç saçın ya da şapkanın hemen üstüne oturur
        tac.style.top = Math.max(-38, Math.floor(i / 512) - 14 - 25) + "px";
      });
      if (!s.classList.contains("en-acik")) gozcu.observe(s);
    });
    disTopla();
  }
  // Sekme her açılışta kürsüler yeniden yükselir
  function ac() { document.querySelectorAll(".en-kart.en-acik").forEach(s => { s.classList.remove("en-acik"); gozcu?.observe(s); }); ciz(); }
  window.Enler = { init: (a) => { api = a; }, ciz, ac };
})();
