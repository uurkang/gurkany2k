// İKİLİ SERİ: iki arkadaş her gün (Türkiye saati) en az birer kutu doldurdukça uzar, bir gün eksik kalırsa kopar. Hangi tabloda doldurulduğu fark etmez.
// Veri: seri/{a~b} {uye:[a,b] (sıralı), g:{uid: son kutu günü}, n: gün sayısı, gun: ikisinin de tamamladığı son gün, en: en uzun, at}. Kural: firestore.rules → seri.
//       users.kutuGun = son kutu günü (sayfa kapalıyken doldurulan da sayılsın), users.seriEn = en uzun serisi ("En iyiler" kürsüsü)
// index.html kutu kaydedilince Seri.kutu() çağırır; karşı taraf bekleniyorsa günde bir kez "sıra sende" bildirimi gider.
(() => {
  "use strict";
  const EN_COK = 5, GUN = 86400000, sakin = matchMedia("(prefers-reduced-motion: reduce)");
  // Seviye: kaç günde, adı, iki renk (kart, kutlama ve sayaç bu renklerle boyanır)
  const SEVIYE = [[0, "Kuru", "#8a93a8", "#59617a"], [1, "Damla", "#2fd6ff", "#1672ff"], [3, "Sızıntı", "#8cff4a", "#06b86b"], [7, "Sağanak", "#ffc21a", "#ff5a1f"], [14, "Sel", "#ff6cc4", "#f0145f"], [30, "Girdap", "#b98aff", "#5b2bff"], [60, "Altın Sifon", "#fff07a", "#ff9a00"], [100, "Efsane", "#ff4fb8", "#22d3ff"]];
  const $ = (id) => document.getElementById(id);
  let api = null, uid = null, birak = null, var_ = null, seriler = {}, mesgul = new Set(), kutlanan = [], kutluyor = null;

  const D = (...y) => api.fs.doc(api.db, ...y), esc = (s) => api.escapeHtml(s), ad = (u) => api.users[u]?.name || "?";
  const bugun = () => Math.floor((Date.now() + 10800000) / GUN);
  const kimlik = (a, b) => [a, b].sort().join("~");
  const diger = (s) => s.uye[0] === uid ? s.uye[1] : s.uye[0];
  const sayi = (s) => s.gun >= bugun() - 1 ? s.n : 0;
  const seviye = (n) => { let k = 0; SEVIYE.forEach((s, i) => { if (n >= s[0]) k = i; }); return k; };
  const al = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const liste = () => Object.entries(seriler).filter(([, s]) => api.users[diger(s)]).sort((a, b) => sayi(b[1]) - sayi(a[1]) || b[1].en - a[1].en);

  // ---------- Dinleme ----------
  function onUser(u) {
    birak?.(); birak = null; uid = u?.uid || null; seriler = {}; var_ = null; kutlanan = []; ciz(); if (!uid) return;
    const ben = uid;
    birak = api.fs.onSnapshot(api.fs.query(api.fs.collection(api.db, "seri"), api.fs.where("uye", "array-contains", uid)), (s) => {
      if (uid !== ben) return; var_ = true; seriler = {}; s.forEach(d => { seriler[d.id] = d.data(); });
      let en = 0;
      for (const id in seriler) {
        const x = seriler[id], k = `seriGordu:${uid}:${id}`, gordu = +(al(k) || 0); en = Math.max(en, x.en);
        if (x.n > 0 && x.gun >= bugun() - 1 && x.gun > gordu) kutlanan.push(id);
        yaz(k, Math.max(gordu, x.gun));
      }
      if (api.profile && en > (api.profile.seriEn || 0)) api.fs.updateDoc(D("users", uid), { seriEn: en }).catch(() => {});
      isaretleHepsi(); ciz(); kutla();
    }, () => { if (uid === ben) { var_ = false; ciz(); } });
  }
  function isaretleHepsi() { if (api.profile?.kutuGun === bugun()) for (const id in seriler) if (seriler[id].g?.[uid] !== bugun()) isaretle(id); }
  async function isaretle(id) {
    if (mesgul.has(id)) return; mesgul.add(id); const b = bugun(), ben = uid; let bekle = null;
    try {
      await api.fs.runTransaction(api.db, async (tx) => {
        const s = await tx.get(D("seri", id)); if (!s.exists()) return; const x = s.data(), o = diger(x); bekle = null; if (x.g?.[ben] === b) return;
        const yeni = { ["g." + ben]: b };
        if (x.g?.[o] === b) { yeni.n = x.gun === b - 1 ? x.n + 1 : 1; yeni.gun = b; yeni.en = Math.max(x.en, yeni.n); } else bekle = o;
        tx.update(D("seri", id), yeni);
      });
      if (bekle && al("seriSira:" + id) !== String(b)) { yaz("seriSira:" + id, b); window.Sosyal?.bildir(bekle, "sira").catch(() => {}); }
    } catch (e) { console.warn("Seri:", e?.code || e); } finally { mesgul.delete(id); }
  }
  // Kutu dolduruldu (hangi tablo olursa olsun)
  function kutu() {
    if (!uid) return; const b = bugun();
    if (api.profile?.kutuGun !== b) api.fs.updateDoc(D("users", uid), { kutuGun: b }).catch(() => {});
    if (var_) for (const id in seriler) if (seriler[id].g?.[uid] !== b) isaretle(id);
  }
  async function baslat(o) {
    if (Object.keys(seriler).length >= EN_COK) return api.dialog({ title: "SERİ DOLU", message: `Aynı anda en çok ${EN_COK} seri yürütebilirsin. Yenisi için birini bitir.` });
    await api.fs.setDoc(D("seri", kimlik(uid, o)), { uye: [uid, o].sort(), g: {}, n: 0, gun: 0, en: 0, at: api.fs.serverTimestamp() });
    window.Sosyal?.bildir(o, "seri").catch(() => {}); api.playSfx("lock");
  }
  async function bitir(id, sormadan) {
    const s = seriler[id]; if (!s) return;
    if (!sormadan && !await api.dialog({ title: "SERİYİ BİTİR", confirm: true, message: `${ad(diger(s))} ile serin silinir, geri gelmez. Bitireyim mi?` })) return;
    await api.fs.deleteDoc(D("seri", id));
  }

  // ---------- Çizim ----------
  const yuz = (u, tamam, sen) => `<div class="sr-yuz ${tamam ? "tamam" : "bekler"}"><img src="${api.avatarHeadUrl(u)}" alt="" /><i aria-hidden="true">${tamam ? "✓" : "?"}</i><span ${sen ? "" : "data-ham"}>${sen ? "Sen" : esc(ad(u))}</span></div>`;
  function durum(s) {
    const b = bugun(), o = diger(s), ben = s.g?.[uid] === b, onun = s.g?.[o] === b, koptu = s.n > 0 && s.gun < b - 1, saat = Math.max(1, Math.floor(((b + 1) * GUN - 10800000 - Date.now()) / 3600e3));
    return { b, o, ben, onun, koptu, n: sayi(s), saat };
  }
  function kart(id, s) {
    const d = durum(s), k = seviye(d.n), [, isim, r1, r2] = SEVIYE[k], sonra = SEVIYE[k + 1], tam = d.ben && d.onun, oran = sonra ? Math.round((d.n - SEVIYE[k][0]) / (sonra[0] - SEVIYE[k][0]) * 100) : 100;
    const yazi = tam ? "Bugün tamam, yarın görüşürüz." : d.koptu && !d.ben ? "Seri koptu. Bugün birer kutu doldurun, yeniden başlasın." : d.ben ? "Sen tamamsın, arkadaşın bekleniyor." : d.onun ? "Sıra sende, bir kutu doldur." : "Bugün ikiniz de birer kutu doldurun.";
    return `<article class="sr-kart ${tam ? "sr-tam" : ""} ${k === SEVIYE.length - 1 ? "sr-efsane" : ""}" style="--r1:${r1};--r2:${r2}">
      <div class="sr-kopru">${yuz(uid, d.ben, true)}
        <div class="sr-orta"><svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path class="sr-kagit" d="M0 14 Q100 62 200 14"/><path class="sr-delik" d="M0 14 Q100 62 200 14"/><path class="sr-akis" d="M0 14 Q100 62 200 14"/></svg>
          <div class="sr-sayi"><b>${d.n}</b><span>gün</span></div></div>
        ${yuz(d.o, d.onun)}</div>
      <div class="sr-alt"><div class="sr-seviye"><b>${isim}</b>${sonra ? `<span>${sonra[1]} için ${sonra[0] - d.n} gün</span>` : "<span>En üst seviye</span>"}</div><div class="sr-cubuk"><i style="width:${oran}%"></i></div>
        <p>${yazi}</p>${tam ? "" : `<p class="sr-saat">Gün bitimine ${d.saat} saat</p>`}
        <div class="sr-is">${!d.ben ? `<button type="button" data-sr="git" class="sn-dugme sn-yesil">Kutu doldur</button>` : ""}<button type="button" data-sr="bitir" data-id="${esc(id)}" class="sn-dugme">Seriyi bitir</button>${s.en > d.n ? `<span>En uzun: ${s.en} gün</span>` : ""}</div></div></article>`;
  }
  function pencereCiz(k) { // posta kutusu → Serilerim
    if (!k) return; const l = liste(), var2 = new Set(l.map(([, s]) => diger(s))), bos = (window.Sosyal?.arkadaslar() || []).filter(u => !var2.has(u));
    k.innerHTML = var_ !== true ? `<p class="so-yok">Seriler şu an açılamadı, birazdan tekrar dene.</p>` : `<div class="sr-liste">${l.map(([id, s]) => kart(id, s)).join("")}</div>
      ${l.length ? "" : `<div class="sr-bos"><b>Bir arkadaşınla seri başlat</b><p>Her gün ikiniz de en az bir kutu doldurun, seri uzadıkça rengi ve seviyesi değişir. Bir gün kaçarsa baştan başlar.</p></div>`}
      ${l.length < EN_COK ? `<h3 class="sn-ara-baslik" style="margin-top:18px">Yeni seri</h3>${bos.length ? `<div class="sn-sure">${bos.map(u => `<button type="button" data-sr="baslat" data-u="${esc(u)}" class="so-cip"><img src="${api.avatarHeadUrl(u)}" alt="" /><span data-ham>${esc(ad(u))}</span></button>`).join("")}</div>` : `<p>${(window.Sosyal?.arkadaslar() || []).length ? "Bütün arkadaşlarınla serin var." : "Önce arkadaş eklemen gerekiyor."}</p>`}` : ""}`;
  }
  function seritCiz() { // Kapsül'ün üstündeki küçük şerit
    const k = $("seriSerit"); if (!k) return; const l = var_ === true ? liste() : [], cagri = var_ === true && !l.length && (window.Sosyal?.arkadaslar() || []).length && !al("seriCagriKapali");
    const html = l.length ? l.map(([, s]) => { const d = durum(s), [, , r1, r2] = SEVIYE[seviye(d.n)], tam = d.ben && d.onun; return `<button type="button" data-sr="ac" class="sr-mini ${tam ? "sr-tam" : ""} ${!d.ben ? "sr-sira" : ""}" style="--r1:${r1};--r2:${r2}"><img src="${api.avatarHeadUrl(d.o)}" alt="" /><b>${d.n}</b><span><strong data-ham>${esc(ad(d.o))}</strong><small>${tam ? "Bugün tamam" : d.ben ? "O bekleniyor" : "Sıra sende"}</small></span></button>`; }).join("")
      : cagri ? `<div class="sr-cagri"><button type="button" data-sr="ac"><b>Bir arkadaşınla ikili seri başlat</b><span>Her gün birer kutu, seri uzadıkça renklenir.</span></button><button type="button" data-sr="cagriKapat" aria-label="Kapat" class="sr-x">×</button></div>` : "";
    if (k.dataset.iz !== html) { k.dataset.iz = html; k.innerHTML = html; } k.hidden = !html;
  }
  function ciz() { if (!api) return; seritCiz(); window.Sosyal?.seriYenile?.(); }

  // ---------- Kutlama: seri uzayınca tam ekran ----------
  function kutla() {
    if (kutluyor || !kutlanan.length) return;
    if (!$("tab-games").classList.contains("hidden") || document.hidden || !$("promptModal").classList.contains("hidden") || !$("claimModal").classList.contains("hidden")) { setTimeout(kutla, 3000); return; } // oyunun ortasında açılmaz
    const id = kutlanan.shift(), s = seriler[id]; if (!s || !api.users[diger(s)]) return kutla();
    const o = diger(s), k = seviye(s.n), [bas, isim, r1, r2] = SEVIYE[k], yeni = s.n === bas, w = kutluyor = document.createElement("div");
    w.className = "sr-kutla"; w.style.cssText = `--r1:${r1};--r2:${r2}`; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "Seri uzadı");
    w.innerHTML = `<div class="sr-isin" aria-hidden="true"></div><canvas class="sr-konfeti" aria-hidden="true"></canvas><div class="sr-sahne">
      <div class="sr-ikili"><canvas class="sr-av sr-av1" width="128" height="248"></canvas><div class="sr-buyuk"><i>${Math.max(0, s.n - 1)}</i><b>${s.n}</b></div><canvas class="sr-av sr-av2" width="128" height="248"></canvas></div>
      <h2>${s.n} günlük seri!</h2><p><b data-ham>${esc(ad(o))}</b> <span>ile birlikte</span></p>${yeni ? `<div class="sr-rozet"><span>Yeni seviye</span><b>${isim}</b></div>` : ""}<button type="button" data-sr="kapat" class="sr-devam">Devam</button></div>`;
    document.body.append(w); api.playSfx("win");
    const c = w.querySelectorAll(".sr-av"); [[uid, false], [o, true]].forEach(([u, ayna], i) => { const x = c[i].getContext("2d"); if (!ayna) { x.translate(128, 0); x.scale(-1, 1); } api.avatarCiz(x, api.avatarOf(u), 0, 0, 4, false); }); // iki karakter birbirine bakar
    w.querySelector(".sr-devam").focus({ preventScroll: true }); konfeti(w.querySelector(".sr-konfeti"), [r1, r2, "#ffffff"]);
    w.addEventListener("keydown", (e) => { if (e.key === "Escape") kapat(); }); w._t = setTimeout(kapat, 9000);
  }
  function kapat() { if (!kutluyor) return; clearTimeout(kutluyor._t); cancelAnimationFrame(kutluyor._k); kutluyor.remove(); kutluyor = null; setTimeout(kutla, 300); }
  function konfeti(cv, renkler) { // tuvalet kâğıdı şeritleri + renkli kareler, tek seferlik
    if (sakin.matches) return; const w = cv.width = innerWidth, h = cv.height = innerHeight, x = cv.getContext("2d"), P = [], az = w < 700 ? 70 : 130;
    for (let i = 0; i < az; i++) { const sol = i % 2, a = (sol ? -1 : 1) * (.25 + Math.random() * .7), v = h * (.9 + Math.random() * .75); P.push({ x: sol ? w * .02 : w * .98, y: h * .92, vx: -Math.sin(a) * v * .75, vy: -Math.cos(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 9, k: i % 3 === 0, c: renkler[i % renkler.length], b: 7 + Math.random() * 8 }); }
    let son = performance.now(), t0 = son;
    const kare = (t) => {
      const dt = Math.min(.033, (t - son) / 1000); son = t; x.clearRect(0, 0, w, h);
      for (const p of P) {
        p.vy += h * 1.05 * dt; p.vx *= 1 - 1.1 * dt; p.vy *= 1 - .5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); 
        if (p.k) { x.fillStyle = "#ffffff"; x.fillRect(-p.b * 1.8, -p.b * .55, p.b * 3.6, p.b * 1.1); x.fillStyle = "#c9cfdd"; x.fillRect(-1, -p.b * .55, 1.5, p.b * 1.1); } else { x.fillStyle = p.c; x.fillRect(-p.b / 2, -p.b / 2 * Math.abs(Math.cos(p.r * 1.7)), p.b, p.b * Math.abs(Math.cos(p.r * 1.7)) + 1); }
        x.restore();
      }
      if (kutluyor && t - t0 < 5200) kutluyor._k = requestAnimationFrame(kare); else x.clearRect(0, 0, w, h);
    };
    kutluyor._k = requestAnimationFrame(kare);
  }

  // Başkasının profili: seri düğmesi
  function profil(u) {
    if (var_ !== true) return ""; const s = seriler[kimlik(uid, u)];
    return s ? `<button type="button" class="win-btn sr-pr" data-sr="ac">${sayi(s)} günlük seriniz</button>` : `<button type="button" class="win-btn sr-pr" data-sr="baslat" data-u="${esc(u)}">İkili seri başlat</button>`;
  }
  function init(a) {
    api = a;
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-sr]"); if (!b) return; const i = b.dataset.sr; api.playSfx("click");
      if (i === "kapat") return kapat(); if (i === "ac") return window.Sosyal?.ac("seri"); if (i === "cagriKapat") { yaz("seriCagriKapali", 1); return seritCiz(); }
      if (i === "git") { window.Sosyal?.kapat(); return api.goCapsule(); }
      b.disabled = true;
      try { if (i === "baslat") { await baslat(b.dataset.u); $("profileModal").classList.add("hidden"); window.Sosyal?.ac("seri"); } else if (i === "bitir") await bitir(b.dataset.id); }
      catch (err) { console.warn(err); api.playSfx("error"); api.dialog({ title: "OLMADI", message: "Bağlantı sorunu oldu, tekrar dene." }); } finally { b.disabled = false; }
    });
    let g = bugun(); setInterval(() => { if (bugun() !== g) { g = bugun(); ciz(); } }, 60000);
  }
  window.Seri = { acik: () => var_ === true, init, onUser, kutu, ciz, pencereCiz, profil, ayir: (u) => bitir(kimlik(uid, u), true), isaretle: () => { if (var_) isaretleHepsi(); } };
})();
