// =========================================================================
// RULET — tek sıfırlı Avrupa ruleti, rulo ile. window.Rulet.{init,mount,show,hide}
// Krupiye her elde rastgele başka bir kullanıcının avatarı. Bahis çevirmeden önce düşer, sonuç localStorage'a yazılır
// (sayfa kapanırsa ödeme bir sonraki açılışta yapılır). İstatistik: users.rulet {el, net}. blackjack.js'teki OyunOrtak'ı kullanır.
// =========================================================================
(function () {
  "use strict";
  const SIRA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const KIRMIZI = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const renk = (n) => n === 0 ? "yesil" : KIRMIZI.has(n) ? "kirmizi" : "siyah";
  // bahis kimliği -> [tutar mı, kaça kaç, ad]
  const BAHIS = { kirmizi: [n => renk(n) === "kirmizi", 1, "KIRMIZI"], siyah: [n => renk(n) === "siyah", 1, "SİYAH"], tek: [n => n % 2 === 1, 1, "TEK"], cift: [n => n && n % 2 === 0, 1, "ÇİFT"], dusuk: [n => n >= 1 && n <= 18, 1, "1-18"], yuksek: [n => n >= 19, 1, "19-36"] };
  for (let i = 0; i < 3; i++) { BAHIS["d" + i] = [n => n > i * 12 && n <= i * 12 + 12, 2, ["1-12", "13-24", "25-36"][i]]; BAHIS["k" + i] = [n => n && (n - 1) % 3 === i, 2, "2'ye 1"]; }
  for (let i = 0; i <= 36; i++) BAHIS["n" + i] = [n => n === i, 35, String(i)];
  // Tek sayı 35 katı ödediği için çift sınır: sayı başına en çok rulo + bir elde en çok farklı sayı
  const SAYI_MAX = 100, SAYI_ADET = 14;
  const sayi = (k) => /^n\d/.test(k), sayiAdet = (b) => Object.keys(b).filter(sayi).length;
  const izinli = (b, k, v) => !sayi(k) ? v : !b[k] && sayiAdet(b) >= SAYI_ADET ? 0 : Math.min(v, SAYI_MAX - (b[k] || 0));
  const odeme = (b, n) => Object.entries(b).reduce((t, [k, v]) => t + (BAHIS[k][0](n) ? v * (BAHIS[k][1] + 1) : 0), 0);
  if (typeof module !== "undefined") { module.exports = { izinli, SIRA, KIRMIZI, BAHIS, odeme, renk }; return; }

  const O = window.OyunOrtak, TAU = Math.PI * 2, $ = (id) => document.getElementById(id), tl = (n) => Math.round(n).toLocaleString("tr-TR");
  let api = null, root = null, cv, c, zemin = null, carkR = null, raf = 0, son = 0, gorunur = false, sakin = false, olcek = 1;
  let masa = {}, sirali = [], sonMasa = null, pul = 10, donus = null, mesgul = false, gecmis = [], aci = 0, hiz = .25, topYer = 0, cosku = 0, parca = [], buyuk = null, masaUid = null, yon = "";
  let kr = null, eskiKr = null, krT = 1, balon = null, ziplama = 0;
  const uid = () => api?.user?.uid, bakiye = () => Math.max(0, Math.floor(api?.profile?.rulo || 0)), toplam = () => Object.values(masa).reduce((a, b) => a + b, 0);
  const anahtar = () => "ruletEl:" + uid();

  // ------------------------------------------------------------ krupiye
  function krupiyeSec() {
    const hepsi = Object.keys(api?.users || {}).filter(u => api.users[u]?.name), l = hepsi.filter(u => u !== kr?.uid && (u !== uid() || hepsi.length < 3)); if (!l.length && kr) return;
    const u = l.length ? l[O.rast(l.length)] : null, k = document.createElement("canvas"); k.width = 32 * 6; k.height = 58 * 6;
    if (u) try { api.drawAvatar(k.getContext("2d"), api.avatarOf(u), 0, 12, 6, false); } catch (e) { console.warn(e); }
    eskiKr = kr; kr = { uid: u, ad: u ? api.users[u].name : "Krupiye", renk: (u && api.users[u].color) || "#ffcf3a", k }; krT = 0;
  }
  const de = (t, s = 2.6) => { balon = { t, s }; };
  const sec = (a) => a[O.rast(a.length)];

  // ------------------------------------------------------------ çark
  const R = 150, EGIM = .58, CX = 200, CY = 216;
  function carkYap() { // üstten görünüş, bir kez çizilir
    const Q = 3, k = document.createElement("canvas"); k.width = k.height = R * 2 * Q; const x = k.getContext("2d"); x.scale(Q, Q); x.translate(R, R);
    const halka = (r, f) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = f; x.fill(); }; const D = TAU / 37;
    halka(119, "#e8c25a");
    SIRA.forEach((n, i) => { const a = i * D - D / 2, q = { yesil: ["#16a34a", "#0c6b30"], kirmizi: ["#e0263f", "#97122a"], siyah: ["#23232f", "#0f0f17"] }[renk(n)]; for (const [r, f] of [[116, q[0]], [92, q[1]]]) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a, a + D); x.closePath(); x.fillStyle = f; x.fill(); } });
    x.strokeStyle = "#f3d889"; x.lineWidth = 1.3; for (let i = 0; i < 37; i++) { const a = i * D - D / 2; x.beginPath(); x.moveTo(Math.cos(a) * 68, Math.sin(a) * 68); x.lineTo(Math.cos(a) * 116, Math.sin(a) * 116); x.stroke(); }
    x.lineWidth = 2; for (const r of [116, 92]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }
    x.fillStyle = "#fff"; x.font = "700 13px 'Space Mono',monospace"; x.textAlign = "center"; x.textBaseline = "middle"; SIRA.forEach((n, i) => { x.save(); x.rotate(i * D); x.translate(104, 0); x.rotate(Math.PI / 2); x.fillText(n, 0, 0); x.restore(); });
    let g = x.createRadialGradient(0, 0, 4, 0, 0, 68); g.addColorStop(0, "#d99a4e"); g.addColorStop(.55, "#8a4a20"); g.addColorStop(1, "#5a2b10"); halka(68, g); x.strokeStyle = "rgba(255,220,150,.35)"; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(i * TAU / 8) * 66, Math.sin(i * TAU / 8) * 66); x.stroke(); }
    carkR = k;
  }
  const elips = (r, dy, f) => { c.beginPath(); c.ellipse(CX, CY + dy, r, r * EGIM, 0, 0, TAU); c.fillStyle = f; c.fill(); };
  function yazi(t, x, y, b, f, k = 4) { c.font = `700 ${b}px 'Space Mono',monospace`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = k; c.strokeStyle = "#0a0f26"; c.strokeText(t, x, y); c.fillStyle = f; c.fillText(t, x, y); }

  function ciz(now, dt) {
    const t = now / 1000; c.setTransform(olcek, 0, 0, olcek, 0, 0); c.clearRect(0, 0, 400, 330);
    // tepe ışığı
    let g = c.createRadialGradient(CX, -20, 10, CX, 60, 210); g.addColorStop(0, "rgba(255,226,150,.5)"); g.addColorStop(1, "rgba(255,226,150,0)"); c.fillStyle = g; c.fillRect(0, 0, 400, 260);
    // krupiye(ler): eskisi sola çıkar, yenisi sağdan girer
    krT = Math.min(1, krT + dt * 1.5); ziplama = Math.max(0, ziplama - dt * 2.2); const e = 1 - Math.pow(1 - krT, 3), H = 190, B = H * 32 / 58;
    const adam = (k, x) => { if (!k || x < -120 || x > 520) return; const yuru = krT < 1 ? Math.abs(Math.sin(krT * 16)) * 5 : 0, sal = sakin ? 0 : Math.sin(t * 1.9) * 1.6, z = Math.sin(ziplama * Math.PI) * 13; c.imageSmoothingEnabled = false; c.drawImage(k.k, x - B / 2, -4 + sal - yuru - z, B, H); c.imageSmoothingEnabled = true; };
    if (krT < 1) adam(eskiKr, CX - e * 300); adam(kr, CX + (1 - e) * 300);
    // masa kenarı ve çark gövdesi
    c.fillStyle = "#3b1a0c"; c.beginPath(); c.ellipse(CX, 290, 330, 158, 0, 0, TAU); c.fill(); c.fillStyle = "#6b3416"; c.beginPath(); c.ellipse(CX, 296, 330, 158, 0, 0, TAU); c.fill(); c.fillStyle = "#0d5c43"; c.beginPath(); c.ellipse(CX, 304, 318, 150, 0, 0, TAU); c.fill();
    elips(156, 20, "rgba(0,0,0,.45)"); elips(152, 13, "#2f1408"); g = c.createLinearGradient(CX - 150, 0, CX + 150, 0); g.addColorStop(0, "#7a3d1a"); g.addColorStop(.3, "#d08a45"); g.addColorStop(.55, "#8a4a20"); g.addColorStop(1, "#5a2b10"); elips(152, 0, g); elips(139, 2, "#3b1a0c"); elips(137, 4, "#a5652f"); elips(120, 7, "#2a1208");
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; c.fillStyle = "#f3d889"; c.save(); c.translate(CX + Math.cos(a) * 128, CY + 4 + Math.sin(a) * 128 * EGIM); c.rotate(a); c.beginPath(); c.moveTo(-5, 0); c.lineTo(0, -2.6); c.lineTo(5, 0); c.lineTo(0, 2.6); c.fill(); c.restore(); }
    c.save(); c.translate(CX, CY + 7); c.scale(1, EGIM); c.rotate(aci); c.drawImage(carkR, -R, -R, R * 2, R * 2); c.restore();
    // top
    let br = topYer, bm = 80, bz = 0; if (donus) { const u = Math.min(1, donus.t / donus.T); br = donus.pa - donus.D * Math.pow(1 - u, 2.3); const v = Math.max(0, (u - .6) / .4); bm = 129 - 49 * Math.min(1, v * 1.35); if (v > 0 && v < 1) { bz = Math.abs(Math.sin(Math.pow(v, .8) * Math.PI * 5)) * 17 * (1 - v); br += Math.sin(v * 23) * .11 * (1 - v); } }
    const ba = aci + br, bx = CX + Math.cos(ba) * bm, by = CY + 5 + Math.sin(ba) * bm * EGIM;
    const topCiz = () => { if (topYer === null && !donus) return; if (donus && !sakin) for (let i = 1; i < 7; i++) { const a = ba + i * .05 * Math.min(1, (1 - donus.t / donus.T) * 3); c.globalAlpha = .28 - i * .04; c.fillStyle = "#fff"; c.beginPath(); c.arc(CX + Math.cos(a) * bm, CY + 5 + Math.sin(a) * bm * EGIM - bz, 5 - i * .4, 0, TAU); c.fill(); } c.globalAlpha = 1; c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(bx + 2, by + 2, 5, 3, 0, 0, TAU); c.fill(); const q = c.createRadialGradient(bx - 2, by - bz - 2, .5, bx, by - bz, 6); q.addColorStop(0, "#fff"); q.addColorStop(1, "#c9cfde"); c.fillStyle = q; c.beginPath(); c.arc(bx, by - bz, 5.6, 0, TAU); c.fill(); };
    const kule = () => { for (const [r, y, f] of [[21, 2, "#a5702a"], [17, -5, "#e8c25a"], [8, -12, "#a5702a"], [7, -26, "#f3d889"], [11, -31, "#e8c25a"], [6, -37, "#fff0b8"]]) { c.beginPath(); c.ellipse(CX, CY + 7 + y, r, r * .55, 0, 0, TAU); c.fillStyle = f; c.fill(); } };
    if (Math.sin(ba) < 0) { topCiz(); kule(); } else { kule(); topCiz(); }
    if (!donus && topYer !== null && buyuk) { c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(bx, by, 2, bx, by, 30); q.addColorStop(0, "rgba(255,240,170,.9)"); q.addColorStop(1, "rgba(255,240,170,0)"); c.fillStyle = q; c.fillRect(bx - 30, by - 30, 60, 60); c.globalCompositeOperation = "source-over"; }
    // isimlik ve konuşma balonu
    if (kr && krT > .6) { c.globalAlpha = (krT - .6) / .4; c.font = "700 12px 'Space Mono',monospace"; const w = Math.max(70, c.measureText(kr.ad).width + 20); c.fillStyle = "#0c101e"; c.fillRect(CX + 52, 92, w, 32); c.fillStyle = kr.renk; c.fillRect(CX + 52, 92, 4, 32); c.textAlign = "left"; c.fillStyle = "#ffe07a"; c.font = "700 10px 'Space Mono',monospace"; c.fillText("Krupiye", CX + 62, 104); c.fillStyle = "#fff"; c.font = "700 12px 'Space Mono',monospace"; c.fillText(kr.ad.slice(0, 16), CX + 62, 118); c.globalAlpha = 1; }
    if (balon && krT > .8) { c.font = "700 13px 'Space Mono',monospace"; const w = Math.min(152, c.measureText(balon.t).width + 18), s = []; let q = ""; for (const k of balon.t.split(" ")) { if (c.measureText(q + k).width > 134) { s.push(q.trim()); q = ""; } q += k + " "; } s.push(q.trim()); const h = s.length * 16 + 12, x0 = CX - 52 - w, y0 = 42; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x0 + w - 2, y0 + 12); c.lineTo(x0 + w + 13, y0 + 22); c.lineTo(x0 + w - 2, y0 + 26); c.fill(); c.fillRect(x0, y0, w, h); c.fillStyle = "#14172a"; c.textAlign = "center"; s.forEach((l, i) => c.fillText(l, x0 + w / 2, y0 + 19 + i * 16)); if ((balon.s -= dt) <= 0) balon = null; }
    // sonuç rozeti
    if (buyuk) { buyuk.t += dt; const k = Math.min(1, buyuk.t * 4), z = sakin ? 1 : k < 1 ? .3 + k * .9 : 1 + .2 * Math.exp(-(buyuk.t - .25) * 7), yy = 268; c.save(); c.translate(CX, yy); c.scale(z, z); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.fill(); c.fillStyle = { yesil: "#16a34a", kirmizi: "#e0263f", siyah: "#23232f" }[renk(buyuk.n)]; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.textBaseline = "middle"; yazi(String(buyuk.n), 0, 2, 31, "#fff", 5); c.textBaseline = "alphabetic"; c.restore(); if (buyuk.y) yazi(buyuk.y, CX, 322, buyuk.net > 0 ? 22 : 15, buyuk.net > 0 ? "#ffe07a" : "#fff", 6); }
    parca = parca.filter(p => (p.o -= dt) > 0); for (const p of parca) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; c.save(); c.globalAlpha = Math.min(1, p.o * 2); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.b / 2, -p.b / 3, p.b, p.b * .66); c.restore(); }
  }
  function konfeti(n) { if (sakin) return; const r = ["#ffe07a", "#e0263f", "#fff", "#16a34a", "#3a8dff"]; for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 90 + Math.random() * 330; parca.push({ x: CX, y: 200, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - .5) * 14, o: .9 + Math.random() * 1.1, b: 4 + Math.random() * 6, c: r[i % 5] }); } }
  function kare(now) {
    raf = requestAnimationFrame(kare); const dt = Math.min(.05, (now - son) / 1000 || 0); son = now; const s = $("rlSahne"); if (!s.clientWidth) return;
    zemin?.(s.clientWidth, s.clientHeight, sakin ? 8 : now / 1000, cosku); cosku = Math.max(0, cosku - dt * .22);
    aci = (aci + hiz * dt) % TAU; hiz += ((donus ? 1.5 : .22) - hiz) * Math.min(1, dt * 1.4);
    if (donus) { const o = donus.t / donus.T; donus.t += dt * (donus.hizli ? 3.5 : 1); const u = Math.min(1, donus.t / donus.T), a = donus.pa - donus.D * Math.pow(1 - u, 2.3);
      const cep = Math.floor(a / (TAU / 37)); if (u > .56 ? cep !== donus.cep : Math.floor(a / TAU * 8) !== donus.tur) { if (u > .56) { O.nota(1500 + Math.random() * 700, .035, .045 * (1.2 - u), "square"); O.hisir(3400, .025, .16 * (1.2 - u)); } else O.hisir(700 + 900 * (1 - u), .09, .09); } donus.cep = cep; donus.tur = Math.floor(a / TAU * 8);
      if (o < 1 && u >= 1) { topYer = donus.pa; const d = donus; donus = null; sonuc(d); } }
    ciz(now, dt); const b = $("rlBakiye"); if (b) b.textContent = tl(bakiye() - (mesgul ? 0 : toplam()));
  }

  // ------------------------------------------------------------ bahis masası
  function hucre(k, alan, sinif, ad) { return `<button type="button" class="rlh ${sinif}" data-b="${k}" style="grid-area:${alan}" aria-label="${ad || BAHIS[k][2]}"><i>${BAHIS[k][2]}</i><span class="rlp"></span></button>`; }
  function masaCiz() {
    const dik = root.clientWidth < 620, y = dik ? "dik" : "yatay"; if (y === yon) return; yon = y; let h = ""; const A = (r, s, R1 = 1, S1 = 1) => `${r}/${s}/span ${R1}/span ${S1}`;
    if (dik) { h += hucre("n0", A(1, 3, 1, 3), "yesil"); for (let n = 1; n <= 36; n++) h += hucre("n" + n, A(1 + Math.ceil(n / 3), 3 + (n - 1) % 3), renk(n)); for (let i = 0; i < 3; i++) { h += hucre("k" + i, A(14, 3 + i), "dis"); h += hucre("d" + i, A(2 + i * 4, 2, 4), "dis dikey"); } ["dusuk", "cift", "kirmizi", "siyah", "tek", "yuksek"].forEach((k, i) => h += hucre(k, A(2 + i * 2, 1, 2), `dis dikey ${k === "kirmizi" || k === "siyah" ? k : ""}`)); }
    else { h += hucre("n0", A(1, 1, 3), "yesil"); for (let n = 1; n <= 36; n++) h += hucre("n" + n, A(3 - (n - 1) % 3, 1 + Math.ceil(n / 3)), renk(n)); for (let i = 0; i < 3; i++) { h += hucre("k" + i, A(3 - i, 14), "dis"); h += hucre("d" + i, A(4, 2 + i * 4, 1, 4), "dis"); } ["dusuk", "cift", "kirmizi", "siyah", "tek", "yuksek"].forEach((k, i) => h += hucre(k, A(5, 2 + i * 2, 1, 2), `dis ${k === "kirmizi" || k === "siyah" ? k : ""}`)); }
    const m = $("rlMasa"); m.className = y; m.innerHTML = h; pulCiz();
  }
  const kisa = (v) => v >= 10000 ? Math.floor(v / 1000) + "K" : v;
  const pulRenk = (v) => O.RENK[[...O.PUL].reverse().find(p => v >= p) || 5];
  function pulCiz() {
    for (const b of $("rlMasa").children) { const v = masa[b.dataset.b], p = b.lastElementChild; p.style.display = v ? "grid" : "none"; if (v) { p.textContent = kisa(v); p.style.setProperty("--r", pulRenk(v)); p.style.color = v < 10 ? "#2b2b38" : "#fff"; } }
    $("rlToplam").textContent = tl(toplam());
  }
  function altCiz() {
    const a = $("rlAlt"); if (!uid() || !api.profile) { a.innerHTML = `<div class="rls"><button type="button" class="rlb y" data-a="giris">Oynamak için giriş yap</button></div>`; return; }
    const k = bakiye() - (mesgul ? 0 : toplam()), t = toplam(), st = sonMasa ? Object.values(sonMasa).reduce((x, y) => x + y, 0) : 0;
    if (mesgul) { a.innerHTML = `<div class="rls"><button type="button" class="rlb g" data-a="hizli">Hızlandır</button></div>`; return; }
    a.innerHTML = `<div class="rls">${O.PUL.map(p => `<button type="button" class="rlpul${p === pul ? " sec" : ""}" data-p="${p}" style="--r:${O.RENK[p]};${p === 5 ? "color:#2b2b38" : ""}" aria-label="${p} rulo pulu" aria-pressed="${p === pul}">${p}</button>`).join("")}</div>
      <div class="rls"><button type="button" class="rlb g" data-a="geri" ${t ? "" : "disabled"}>Geri al</button><button type="button" class="rlb g" data-a="temiz" ${t ? "" : "disabled"}>Temizle</button>${t ? `<button type="button" class="rlb s" data-a="kat" ${t <= k ? "" : "disabled"}>2 katı</button>` : st ? `<button type="button" class="rlb s" data-a="ayni" ${st <= k ? "" : "disabled"}>Aynısı (${tl(st)})</button>` : ""}<button type="button" class="rlb y" data-a="cevir" ${t ? "" : "disabled"}>ÇEVİR</button></div>`;
  }
  function koy(k) {
    if (mesgul) return; if (!uid()) return api.openLogin?.("Rulet oynamak için giriş yap.");
    const v = izinli(masa, k, pul);
    if (v <= 0) { O.S.yok(); de(masa[k] ? `Bir sayıya en çok ${SAYI_MAX} rulo.` : `Bir elde en çok ${SAYI_ADET} sayı.`); return; }
    if (v < pul) de(`Bir sayıya en çok ${SAYI_MAX} rulo.`);
    if (v > bakiye() - toplam()) { O.S.yok(); de("O kadar rulon yok."); return; }
    if (buyuk) { buyuk = null; $("rlMasa").querySelectorAll(".kazan").forEach(e => e.classList.remove("kazan")); }
    masa[k] = (masa[k] || 0) + v; sirali.push([k, v]); O.S.pul(); pulCiz(); altCiz(); const p = $("rlMasa").querySelector(`[data-b="${k}"] .rlp`); if (!sakin) p.animate([{ transform: "translate(-50%,-190%) scale(1.7)" }, { transform: "translate(-50%,-50%) scale(.85)" }, { transform: "translate(-50%,-50%)" }], { duration: 210, easing: "ease-in" });
  }
  async function dus(n) {
    let ok = false; await api.fs.runTransaction(api.db, async (tx) => { const r = api.fs.doc(api.db, "users", uid()), v = Math.max(0, Math.floor((await tx.get(r)).data()?.rulo || 0)); ok = v >= n; if (ok) tx.update(r, { rulo: v - n }); }); return ok;
  }
  async function cevir() {
    const t = toplam(); if (mesgul || !t) return; mesgul = true; altCiz(); buyuk = null; $("rlMasa").querySelectorAll(".kazan").forEach(e => e.classList.remove("kazan"));
    try { if (!(await dus(t))) { mesgul = false; O.S.yok(); de("Rulon yetmiyor."); return altCiz(); } } catch (e) { mesgul = false; de("Bağlantı sorunu, tekrar dene."); return altCiz(); }
    const n = O.rast(37); sonMasa = { ...masa }; try { localStorage.setItem(anahtar(), JSON.stringify({ n, b: masa, t })); } catch (e) { }
    de(sec(["Bahisler kapandı!", "Top dönüyor!", "Eller masadan!"])); ziplama = 1; O.nota(196, .3, .08, "triangle"); O.hisir(500, .5, .3);
    const pa = SIRA.indexOf(n) * TAU / 37; donus = { n, t: 0, T: sakin ? 1.2 : 7, pa, D: TAU * (9 + Math.random() * 2), uid: uid() };
    if (!gorunur) { const d = donus; donus = null; sonuc(d); } else $("rlSahne").scrollIntoView({ block: "start", behavior: sakin ? "auto" : "smooth" });
  }
  function ode(n, b, t) { const p = odeme(b, n), u = { "rulet.el": api.fs.increment(1), "rulet.net": api.fs.increment(p - t) }; if (p) u.rulo = api.fs.increment(p); try { localStorage.removeItem(anahtar()); } catch (e) { } api.fs.updateDoc(api.fs.doc(api.db, "users", uid()), u).catch(e => console.warn("Rulet ödemesi yazılamadı:", e)); return p; }
  function sonuc(d) {
    if (d.uid !== uid()) { mesgul = false; masa = {}; sirali = []; pulCiz(); altCiz(); return; }
    const n = d.n, t = toplam(), p = ode(n, masa, t), net = p - t, tam = !!masa["n" + n], ad = { yesil: "yeşil", kirmizi: "kırmızı", siyah: "siyah" }[renk(n)];
    topYer = d.pa; gecmis.unshift(n); gecmis = gecmis.slice(0, 14); gecmisCiz();
    buyuk = { n, t: 0, net, y: net > 0 ? `+${tl(net)} RULO` : p ? net ? `${tl(net)} rulo` : "Bahsin geri döndü" : `${tl(net)} rulo` };
    for (const k in BAHIS) if (BAHIS[k][0](n)) $("rlMasa").querySelector(`[data-b="${k}"]`)?.classList.add("kazan");
    if (net > 0) { cosku = tam ? 1.5 : .9; konfeti(tam ? 170 : 50); tam ? O.S.bj() : O.S.kazan(); ziplama = 1; de(n + " " + ad + "! " + sec(tam ? ["Tam isabet, inanılmaz!", "Kasayı batırdın!"] : ["Helal olsun!", "Güzel gördün!", "Şans seninle."]), 4); if (tam) api.postActivity?.("rekor", `Rulette ${n} sayısını tutturdu ve ${tl(net)} rulo kazandı! 🎡`); }
    else { p ? O.S.bere() : O.S.kaybet(); de(n + (n ? " " + ad : " yeşil") + ". " + sec(["Kasa kazanır.", "Bir dahakine artık.", "Olur öyle.", "Az kalmıştı."]), 4); }
    masa = {}; sirali = []; setTimeout(() => { mesgul = false; if (!root) return; pulCiz(); altCiz(); krupiyeSec(); tablo(); }, gorunur ? 2300 : 0);
  }
  const gecmisCiz = () => { $("rlGecmis").innerHTML = gecmis.length ? gecmis.map(n => `<span class="${renk(n)}">${n}</span>`).join("") : `<i>Son gelen sayılar burada görünecek</i>`; };
  function tablo() {
    const b = $("rlTablo"); if (!b || !api) return; const l = Object.values(api.users || {}).filter(u => u.rulet?.el).sort((x, y) => (y.rulet.net || 0) - (x.rulet.net || 0)).slice(0, 8);
    b.innerHTML = l.length ? l.map((u, i) => `<div class="flex justify-between gap-2 win-inset px-2 py-1"><span class="truncate"><b>${i + 1}.</b> ${api.escapeHtml(u.name || "?")} <span class="text-gray-700">(${tl(u.rulet.el)} el)</span></span><b style="color:${(u.rulet.net || 0) >= 0 ? "#0b6b34" : "#b00020"}">${u.rulet.net > 0 ? "+" : ""}${tl(u.rulet.net || 0)}</b></div>`).join("") : "Henüz kimse oynamadı, ilk topu sen attır.";
  }
  const CSS = `#rlSahne{position:relative;overflow:hidden;overflow:clip;border:3px solid #10131f;border-radius:10px;background:#3a1030;color:#fff;font-family:'Space Mono',monospace;user-select:none;-webkit-user-select:none}#rlSahne>.zemin{position:absolute;inset:0;width:100%;height:100%}#rlIc{position:relative;padding:10px;display:flex;flex-direction:column;gap:9px}
  .rlust{display:flex;justify-content:space-between;font-size:12px}.rlust div{background:rgba(12,16,30,.82);border:2px solid rgba(255,255,255,.16);border-radius:8px;padding:5px 10px}.rlust b{display:block;font-size:18px;color:#ffe07a;line-height:1.15;font-variant-numeric:tabular-nums}
  #rlCark{display:block;width:100%;max-width:560px;aspect-ratio:400/330;margin:-34px auto 0;pointer-events:none}
  #rlGecmis{display:flex;gap:4px;justify-content:center;overflow:hidden;min-height:26px;font-size:12px}#rlGecmis span{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-weight:700;border:2px solid rgba(255,255,255,.5)}#rlGecmis span:first-child{border-color:#ffe07a;transform:scale(1.12)}#rlGecmis i{font-style:normal;opacity:.85}
  .yesil{background:#16a34a}.kirmizi{background:#d3203a}.siyah{background:#1d1d29}
  #rlMasa{display:grid;gap:3px;background:rgba(6,40,30,.88);border:2px solid #e8c25a;border-radius:8px;padding:5px}#rlMasa.dik{grid-template-columns:1fr 1fr repeat(3,1.35fr);grid-auto-rows:35px}#rlMasa.yatay{grid-template-columns:repeat(13,1fr) 1.3fr;grid-auto-rows:46px}
  .rlh{position:relative;border:1px solid rgba(255,255,255,.35);border-radius:5px;color:#fff;font:700 15px 'Space Mono',monospace;cursor:pointer;padding:0;min-width:0}.rlh.dis{font-size:12px}.rlh.dis:not(.kirmizi):not(.siyah){background:#0f6b4e}.rlh i{font-style:normal;display:inline-block}.rlh.dikey i{writing-mode:vertical-rl;transform:rotate(180deg)}.rlh:hover{filter:brightness(1.25)}.rlh:focus-visible,.rlb:focus-visible,.rlpul:focus-visible{outline:3px solid #fff;outline-offset:1px;z-index:3}
  .rlp{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:31px;height:31px;border-radius:50%;place-items:center;border:3px dashed #fff;background:var(--r);font:700 10px/1 'Space Mono',monospace;box-shadow:0 3px 0 rgba(0,0,0,.5);z-index:2}
  .rlh.kazan{box-shadow:0 0 0 3px #ffe07a,0 0 16px 3px rgba(255,224,122,.8);z-index:1;animation:rlk .8s ease-in-out infinite alternate}@keyframes rlk{to{filter:brightness(1.5)}}
  #rlAlt{position:sticky;bottom:0;z-index:5;margin:0 -10px -10px;padding:12px 6px 10px;background:rgba(20,8,22,.94);border-top:2px solid #e8c25a;display:flex;flex-direction:column;gap:9px;min-height:126px;justify-content:center}.rls{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
  .rlpul{width:44px;height:44px;border-radius:50%;border:4px dashed rgba(255,255,255,.92);background:var(--r);color:#fff;font:700 12px 'Space Mono',monospace;box-shadow:0 4px 0 rgba(0,0,0,.45);cursor:pointer;padding:0;transition:transform .12s}.rlpul.sec{transform:translateY(-6px) scale(1.12);box-shadow:0 0 0 3px #ffe07a,0 9px 0 rgba(0,0,0,.4)}
  .rlb{border:0;border-radius:9px;min-height:46px;padding:8px 10px;font:700 13px 'Space Mono',monospace;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.45);cursor:pointer}.rlb:active{transform:translateY(4px);box-shadow:none}.rlb:disabled{opacity:.4;cursor:default}.rlb.g{background:#4a5170}.rlb.s{background:#e07a10}.rlb.y{background:#1f9d55;font-size:15px}
  @media(prefers-reduced-motion:reduce){.rlh.kazan{animation:none}}`;
  function mount(el) {
    root = el; sakin = matchMedia("(prefers-reduced-motion: reduce)").matches; carkYap(); topYer = 0;
    el.innerHTML = `<style>${CSS}</style><div id="rlSahne"><canvas class="zemin"></canvas><div id="rlIc"><div class="rlust"><div>Rulon<b id="rlBakiye">0</b></div><div style="text-align:right">Masadaki bahis<b id="rlToplam">0</b></div></div>
      <canvas id="rlCark" role="img" aria-label="Rulet çarkı ve krupiye"></canvas><div id="rlGecmis"></div><div id="rlMasa"></div><div id="rlAlt"></div></div></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-black text-xs"><div class="win-window p-3"><div class="font-bold text-sm mb-1">Nasıl oynanır</div><ul style="list-style:disc;padding-left:18px;line-height:1.6"><li>Pul seç, masada istediğin yere dokun. Aynı yere tekrar dokundukça üst üste biner.</li><li>Tek sayı 35 katını, 12'lik gruplar ve sütunlar 2 katını kazandırır.</li><li>Kırmızı-siyah, tek-çift, 1-18 ve 19-36 bahsin kadar kazandırır.</li><li>Tek sayıya en çok ${SAYI_MAX} rulo, bir elde en çok ${SAYI_ADET} farklı sayı oynanır. Diğer bahislerde sınır yok.</li><li>0 yeşildir, gelirse sayı dışındaki bütün bahisler kaybeder.</li></ul></div><div class="win-window p-3"><div class="font-bold text-sm mb-1">En kârlı oyuncular</div><div id="rlTablo" class="space-y-1"></div></div></div>`;
    cv = $("rlCark"); c = cv.getContext("2d"); zemin = O.zeminYap(root.querySelector(".zemin"), [[.24, .05, .2], [.55, .3, .04], [.45, .08, .2], [.95, .62, .15], [.09, .03, .13]]);
    $("rlMasa").addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (b) koy(b.dataset.b); });
    $("rlAlt").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return; const a = b.dataset.a; if (b.dataset.p) { pul = +b.dataset.p; O.S.pul(); return altCiz(); }
      if (a === "giris") return api.openLogin?.("Rulet oynamak için giriş yap."); if (a === "hizli") { if (donus) donus.hizli = 1; return; } if (a === "cevir") return cevir();
      if (a === "geri") { const s = sirali.pop(); if (s) { masa[s[0]] -= s[1]; if (masa[s[0]] <= 0) delete masa[s[0]]; } } else if (a === "temiz") { masa = {}; sirali = []; } else if (a === "kat") { for (const k in masa) { const v = izinli(masa, k, masa[k]); if (v > 0) { sirali.push([k, v]); masa[k] += v; } } } else if (a === "ayni") { masa = { ...sonMasa }; sirali = Object.entries(masa); buyuk = null; $("rlMasa").querySelectorAll(".kazan").forEach(x => x.classList.remove("kazan")); }
      O.S.pul(); pulCiz(); altCiz();
    });
    new ResizeObserver(() => { boyut(); masaCiz(); }).observe(root);
  }
  function boyut() { const w = cv.clientWidth; if (!w) return; const o = w * Math.min(2, devicePixelRatio || 1) / 400; if (Math.abs(o - olcek) > .01 || cv.width < 10 || cv.width !== Math.round(400 * o)) { olcek = o; cv.width = Math.round(400 * o); cv.height = Math.round(330 * o); } }
  function kur() {
    masaUid = uid() || null; masa = {}; sirali = []; sonMasa = null; buyuk = null; mesgul = false; donus = null; pulCiz(); altCiz(); gecmisCiz();
    if (!uid() || !api.profile) return; let k = null; try { k = JSON.parse(localStorage.getItem(anahtar())); } catch (e) { }
    if (k && k.b) { const p = ode(k.n, k.b, k.t); topYer = SIRA.indexOf(k.n) * TAU / 37; gecmis.unshift(k.n); gecmisCiz(); buyuk = { n: k.n, t: 0, net: p - k.t, y: p > k.t ? `+${tl(p - k.t)} RULO` : `${tl(p - k.t)} rulo` }; de("Yarım kalan elinde " + k.n + " gelmişti.", 5); }
  }
  function show() { gorunur = true; boyut(); masaCiz(); let yarim = null; try { yarim = localStorage.getItem(anahtar()); } catch (e) { } if (masaUid !== (uid() || null) || !$("rlAlt").firstChild || (yarim && !mesgul)) kur(); else if (!mesgul) altCiz(); if (!kr || !kr.uid) krupiyeSec(); tablo(); if (!raf) { son = performance.now(); raf = requestAnimationFrame(kare); } }
  function hide() { gorunur = false; cancelAnimationFrame(raf); raf = 0; if (donus) { const d = donus; donus = null; sonuc(d); } }
  window.Rulet = { init: a => { api = a; }, mount, show, hide, onProfileChanged() { if (!root || !gorunur) return; if (masaUid !== (uid() || null)) kur(); else if (!mesgul) altCiz(); if (!kr?.uid) krupiyeSec(); }, _t: { get mesgul() { return mesgul; }, get kr() { return kr; }, get donus() { return donus; }, set n(v) { donus.n = v; donus.pa = SIRA.indexOf(v) * TAU / 37; const k = JSON.parse(localStorage.getItem(anahtar())); k.n = v; localStorage.setItem(anahtar(), JSON.stringify(k)); } } };
})();
