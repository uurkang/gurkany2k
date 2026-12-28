// =========================================================================
// PINBALL "SİFON" — window.Pinball.{init,mount,show,hide}. Fizik motoru DOM'suz (node ile denge testi yapılır).
// Rekor: users.pinball {best, oyun}. Oyun sonunda skora göre en çok 1107 rulo (oduler).
// =========================================================================
(function () {
  "use strict";
  const W = 420, H = 760, R = 8, G = 720, TAU = Math.PI * 2;
  // 500 bine kadar 10 kat; 500 bin-1 milyon arası 265'ten 318'e düz artar; sonrası katlanarak, 20 milyonda durur (tavan 1107)
  const oduler = (s) => s <= 5e5 ? Math.floor(10 * (Math.sqrt(s / 1500) + s / 60000))
    : s < 1e6 ? Math.floor(265 + 53 * (s - 5e5) / 5e5)
    : Math.round(318 * (1107 / 318) ** ((Math.min(s, 2e7) / 1e6 - 1) / 19));

  // ------------------------------------------------------------ masa
  // duvar: x1,y1,x2,y2,yarıçap,sekme,tür
  const seg = (a, b, c, d, e = .45, t = "duvar", r = 3) => ({ a, b, c, d, e, t, r });
  const DUVAR = [seg(20, 211, 20, 760), seg(402, 211, 402, 760), seg(370, 236, 370, 760), seg(370, 730, 402, 730, .1, "taban")];
  for (let i = 0; i < 30; i++) { const p = Math.PI + Math.PI * i / 30, q = Math.PI + Math.PI * (i + 1) / 30; DUVAR.push(seg(211 + 191 * Math.cos(p), 211 + 191 * Math.sin(p), 211 + 191 * Math.cos(q), 211 + 191 * Math.sin(q), .3)); }
  for (const m of [(x) => x, (x) => 390 - x]) DUVAR.push(seg(m(46), 556, m(46), 626, .3), seg(m(46), 626, m(120), 680, .2), seg(m(84), 532, m(84), 602, .4), seg(m(84), 602, m(122), 632, .4));
  DUVAR.push(seg(84, 532, 122, 632, .5, "sapan0"), seg(306, 532, 268, 632, .5, "sapan1"));
  for (const x of [135, 175, 215, 255]) DUVAR.push(seg(x, 92, x, 122, .5));
  DUVAR.push(seg(29, 122, 98, 164, .55)); // sol üst saptırıcı: fırlatılan top ışıklara ve tamponlara düşer
  const KAPI = seg(368, 234, 404, 186, .4);
  const TAMPON = [{ x: 148, y: 222, r: 25 }, { x: 246, y: 222, r: 25 }, { x: 197, y: 300, r: 25 }];
  const HEDEF = [0, 1, 2, 3].map(i => ({ x: 33, y1: 330 + i * 32, y2: 354 + i * 32, h: "PISS"[i] }));
  const DUR = [0, 1, 2].map(i => ({ x: 358, y1: 400 + i * 32, y2: 424 + i * 32 }));
  const SERIT = [155, 195, 235], KLOZET = { x: 330, y: 318, r: 15 }, FIR = { x1: 22, x2: 74, y: 268 };
  const KOL = [{ x: 122, y: 686, s: 1 }, { x: 268, y: 686, s: -1 }], KOLB = 57, DIN = .5, KAL = -.52, KOLV = 19;

  function yeni(rng = Math.random) {
    return { rng, top: [], skor: 0, kalan: 3, carpan: 1, hedef: [0, 0, 0, 0], dur: [0, 0, 0], serit: [0, 0, 0], kilit: 0, coklu: 0, sifon: 0, kurtar: 0, kombo: 0, komboT: 0, kol: [DIN, DIN], kolV: [0, 0], bas: [0, 0], yay: 0, cek: 0, olay: [], bitti: 0, t: 0, fir: 0, firV: 0, sars: 0, isik: {}, bekle: .6, sure: 0 };
  }
  const olay = (g, k, o) => g.olay.push({ k, ...o });
  function puan(g, n, x, y, ad) {
    g.kombo++; g.komboT = 2.2; const c = g.carpan * (g.sifon > 0 ? 2 : 1) * (g.coklu ? 2 : 1), v = Math.round(n * c * (1 + Math.min(g.kombo, 30) * .05) / 10) * 10; g.skor += v; olay(g, "puan", { v, x, y, ad }); return v;
  }
  function topVer(g, kurt) { g.top.push({ x: 386, y: 716, vx: 0, vy: 0, kanal: 1, iz: [], c: 0, don: 0 }); g.yay = 0; g.kurtar = kurt ? Math.max(g.kurtar, 6) : 12; olay(g, "yeni"); }
  function firlat(g, guc) { const b = g.top.find(b => b.kanal && b.y > 690); if (!b) return false; b.vy = -(880 + 520 * guc); b.vx = 0; olay(g, "firlat", { guc }); return true; }

  function cozSeg(g, b, s, vx = 0, vy = 0) {
    const dx = s.c - s.a, dy = s.d - s.b, u = Math.max(0, Math.min(1, ((b.x - s.a) * dx + (b.y - s.b) * dy) / (dx * dx + dy * dy))), nx = b.x - s.a - dx * u, ny = b.y - s.b - dy * u, m = R + s.r, d2 = nx * nx + ny * ny;
    if (d2 >= m * m || d2 === 0) return 0;
    const d = Math.sqrt(d2), ax = nx / d, ay = ny / d; b.x += ax * (m - d); b.y += ay * (m - d);
    const v = (b.vx - vx) * ax + (b.vy - vy) * ay; if (v < 0) { b.vx -= (1 + s.e) * v * ax; b.vy -= (1 + s.e) * v * ay; }
    return v < 0 ? -v : .001;
  }
  function kolSeg(i, a) { const k = KOL[i]; return { a: k.x, b: k.y, c: k.x + k.s * Math.cos(a) * KOLB, d: k.y + Math.sin(a) * KOLB, r: 6, e: .42 }; }

  function adim(g, dt) { // tek küçük fizik adımı
    for (let i = 0; i < 2; i++) { const h = g.bas[i] ? KAL : DIN, f = h - g.kol[i], m = KOLV * dt, d = Math.abs(f) < m ? f : Math.sign(f) * m; g.kol[i] += d; g.kolV[i] = d / dt; }
    for (let q = g.top.length - 1; q >= 0; q--) {
      const b = g.top[q];
      if (b.tut > 0) { b.tut -= dt; b.x += (KLOZET.x - b.x) * 12 * dt; b.y += (KLOZET.y - b.y) * 12 * dt; b.vx = b.vy = 0; if (b.tut <= 0) { b.vx = -300 - g.rng() * 130; b.vy = 260 + g.rng() * 90; b.kac = .7; olay(g, "tukur", { x: b.x, y: b.y }); } continue; }
      b.kac = Math.max(0, (b.kac || 0) - dt); b.vy += G * dt; const sv = Math.hypot(b.vx, b.vy); if (sv > 1500) { b.vx *= 1500 / sv; b.vy *= 1500 / sv; }
      const oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const s of DUVAR) {
        const v = cozSeg(g, b, s); if (!v) continue;
        if (s.t[0] === "s" && v > 120) { const i = +s.t[5], n = i ? [-.76, -.65] : [.76, -.65], hz = 400 + g.rng() * 130; b.vx = n[0] * hz; b.vy = n[1] * hz + Math.min(0, b.vy * .3); g.isik["sapan" + i] = 1; puan(g, 500, b.x, b.y); olay(g, "sapan", { i, x: b.x, y: b.y }); }
        else if (v > 220 && s.t === "duvar") olay(g, "tik", { v, x: b.x, y: b.y });
      }
      if (b.kanal) { if (b.y < 200 && b.x < 356) b.kanal = 0; } else cozSeg(g, b, KAPI);
      TAMPON.forEach((t, i) => { const dx = b.x - t.x, dy = b.y - t.y, d = Math.hypot(dx, dy); if (d < t.r + R) { const nx = dx / d, ny = dy / d; b.x = t.x + nx * (t.r + R); b.y = t.y + ny * (t.r + R); const v = 440 + g.rng() * 120, tx = b.vx - (b.vx * nx + b.vy * ny) * nx, ty = b.vy - (b.vx * nx + b.vy * ny) * ny; b.vx = nx * v + tx * .7; b.vy = ny * v + ty * .7; g.isik["tampon" + i] = 1; puan(g, 1000, t.x, t.y - 20); olay(g, "tampon", { i, x: b.x, y: b.y }); } });
      HEDEF.forEach((h, i) => { if (g.hedef[i]) return; const v = cozSeg(g, b, { a: h.x, b: h.y1, c: h.x, d: h.y2, r: 4, e: .5 }); if (v > 95) { g.hedef[i] = 1; puan(g, 4000, 70, h.y1 + 12); olay(g, "hedef", { i, x: h.x, y: h.y1 + 12 }); if (g.hedef.every(Boolean)) { g.sifon = 20; g.hedefT = 1.2; puan(g, 40000, W / 2, 380); olay(g, "sifon"); } } });
      DUR.forEach((h, i) => { const v = cozSeg(g, b, { a: h.x, b: h.y1, c: h.x, d: h.y2, r: 4, e: .7 }); if (v > 40) { puan(g, g.dur[i] ? 1000 : 3000, 320, h.y1 + 12); g.isik["dur" + i] = 1; if (!g.dur[i]) { g.dur[i] = 1; if (g.dur.every(Boolean)) { g.dur = [0, 0, 0]; g.kurtar = Math.max(g.kurtar, 0) + 10; puan(g, 15000, 300, 440); olay(g, "kurtarma"); } } olay(g, "dur", { i, x: h.x, y: h.y1 + 12 }); } });
      if ((oy - 107) * (b.y - 107) <= 0 && oy !== b.y) SERIT.forEach((x, i) => { if (Math.abs(b.x - x) < 16) { if (!g.serit[i]) { g.serit[i] = 1; puan(g, 2000, x, 100); olay(g, "serit", { i, x, y: 107 }); if (g.serit.every(Boolean)) { g.serit = [0, 0, 0]; g.carpan = Math.min(6, g.carpan + 1); puan(g, 20000, W / 2, 140); olay(g, "carpan", { n: g.carpan }); } } else puan(g, 300, x, 100); } });
      if ((oy - FIR.y) * (b.y - FIR.y) <= 0 && oy !== b.y && b.x > FIR.x1 && b.x < FIR.x2 && Math.abs(b.vy) > 60) { g.firV += Math.abs(b.vy) / 20; olay(g, "firildak", { x: 48, y: FIR.y }); }
      if (!b.kac && !b.kanal && Math.hypot(b.x - KLOZET.x, b.y - KLOZET.y) < 13) {
        b.tut = 1.1; b.vx = b.vy = 0;
        if (g.coklu) { puan(g, 75000, KLOZET.x - 60, KLOZET.y, "JACKPOT"); olay(g, "jackpot", { x: KLOZET.x, y: KLOZET.y }); }
        else { g.kilit++; puan(g, 8000 * g.kilit, KLOZET.x - 60, KLOZET.y); if (g.kilit >= 3) { g.kilit = 0; g.coklu = 1; g.ekle = 2; g.ekleT = 1.2; g.kurtar = Math.max(g.kurtar, 14); olay(g, "coklu"); } else olay(g, "kilit", { n: g.kilit, x: KLOZET.x, y: KLOZET.y }); }
      }
      for (let i = 0; i < 2; i++) { const s = kolSeg(i, g.kol[i]), k = KOL[i], w = g.kolV[i] * k.s, rx = b.x - k.x, ry = b.y - k.y, v = cozSeg(g, b, s, -w * ry, w * rx); if (v > 260) olay(g, "kolTop", { x: b.x, y: b.y, v }); }
      // takılma emniyeti: neredeyse duran topu dürt
      if (!b.kanal && Math.hypot(b.vx, b.vy) < 22 && !g.bas[0] && !g.bas[1]) { b.dur = (b.dur || 0) + dt; if (b.dur > 1.6) { b.vx += (g.rng() - .5) * 260; b.vy -= 160; b.dur = 0; } } else b.dur = 0;
      if (b.y > H + 20 || b.x < -30 || b.x > W + 30) {
        g.top.splice(q, 1); olay(g, "cikti", { x: b.x });
        if (g.kurtar > 0) { g.ekle = (g.ekle || 0) + 1; g.ekleT = Math.max(g.ekleT || 0, .5); olay(g, "kurtardi"); }
        else if (!g.top.length && !g.ekle) { g.coklu = 0; g.kalan--; g.kombo = 0; g.sifon = 0; olay(g, "dustu", { kalan: g.kalan }); if (g.kalan <= 0) { g.bitti = 1; olay(g, "bitti"); } else { g.bekle = 1.3; g.kilit = Math.min(g.kilit, 2); g.serit = [0, 0, 0]; } }
        else if (g.coklu && g.top.length + (g.ekle || 0) <= 1) { g.coklu = 0; olay(g, "cokluBitti"); }
      }
    }
  }
  function guncelle(g, dt) {
    if (g.bitti) return;
    g.t += dt; const n = Math.ceil(dt * 1000); for (let i = 0; i < n && !g.bitti; i++) adim(g, dt / n);
    const oyunda = g.top.some(b => !b.kanal); if (oyunda) { g.sure += dt; g.kurtar = Math.max(0, g.kurtar - dt); if (g.sifon > 0) { g.sifon = Math.max(0, g.sifon - dt); if (!g.sifon) olay(g, "sifonBitti"); } }
    if (g.hedefT > 0) { g.hedefT -= dt; if (g.hedefT <= 0) g.hedef = [0, 0, 0, 0]; }
    if (g.komboT > 0) { g.komboT -= dt; if (g.komboT <= 0) g.kombo = 0; }
    if (g.firV > .4) { const o = g.fir; g.fir += g.firV * dt; g.firV *= Math.pow(.32, dt); if (Math.floor(g.fir / Math.PI) !== Math.floor(o / Math.PI)) { puan(g, 400, 76, FIR.y - 8); olay(g, "tur"); } } else g.firV = 0;
    for (const k in g.isik) if ((g.isik[k] -= dt * 4) <= 0) delete g.isik[k];
    if (g.ekle > 0 && (g.ekleT -= dt) <= 0) { if (!g.top.some(b => b.kanal && b.y > 600)) { g.ekle--; g.ekleT = .9; topVer(g, true); firlat(g, .7 + g.rng() * .3); } else g.ekleT = .3; }
    if (!g.top.length && !g.ekle && g.kalan > 0) { g.bekle -= dt; if (g.bekle <= 0) topVer(g); }
  }
  const M = { yeni, guncelle, firlat, oduler, W, H, KOL };
  if (typeof module !== "undefined") { module.exports = M; return; }

  // ============================================================ arayüz
  const DOKUNMA = window.DOKUNMATIK ?? matchMedia("(pointer: coarse)").matches;
  let api = null, root = null, cv, pn, sb, sabitIz = "", c, g = null, raf = 0, son = 0, gorunur = false, dur = false, sakin = false, taban = null, olcek = 1;
  let par = [], halka = [], yazi = [], dmd = null, sars = 0, ton = 190, parla = 0, bulT = 0, sonOdul = null, sarj = 0, dokunus = {}, yavas = 0, gosterSkor = 0;
  const $ = (id) => document.getElementById(id), tl = (n) => Math.round(n).toLocaleString("tr-TR"), UST = 74;

  // ses: katmanlı sentez, kombo arttıkça tizleşir
  let ac = null, ana = null, gur = null, sesSay = 0, sonTik = 0;
  function sesAc() { if (!api?.ses) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const k = ac.createDynamicsCompressor(); ana = ac.createGain(); ana.gain.value = .8; ana.connect(k).connect(ac.destination); const e = ac.createDelay(), f = ac.createGain(); e.delayTime.value = .13; f.gain.value = .22; ana.connect(e).connect(f).connect(k); gur = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === "suspended") ac.resume(); return ac; } catch (e) { return null; } }
  function nota(f, d, v = .08, tip = "triangle", g0 = 0, kay = 0) { if (sesSay > 26) return; const a = sesAc(); if (!a) return; const t = a.currentTime + g0, o = a.createOscillator(), n = a.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * kay), t + d); n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(n).connect(ana); sesSay++; o.onended = () => { sesSay--; n.disconnect(); }; o.start(t); o.stop(t + d + .02); }
  function hisir(f, d, v) { if (sesSay > 26) return; const a = sesAc(); if (!a) return; const t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), n = a.createGain(); s.buffer = gur; b.type = "bandpass"; b.frequency.value = f; n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(n).connect(ana); sesSay++; s.onended = () => { sesSay--; n.disconnect(); }; s.start(t); s.stop(t + d); }
  const PEN = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], kn = () => 330 * Math.pow(2, PEN[Math.min(PEN.length - 1, Math.floor((g?.kombo || 0) / 2))] / 12);

  // ışık lekesi
  const leke = {};
  // Safari'de tuvalden tuvale çizim her seferinde kopya çıkarır; hazır resim (ImageBitmap) çok daha ucuz. Hazır olana kadar tuval kullanılır.
  const hizliResim = (k, f) => { try { createImageBitmap(k).then(f, () => { }); } catch (e) { } return k; };
  function isikLeke(renk) { if (leke[renk]) return leke[renk]; const k = document.createElement("canvas"); k.width = k.height = 64; const x = k.getContext("2d"), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, renk); r.addColorStop(.35, renk); r.addColorStop(1, "transparent"); x.globalAlpha = .9; x.fillStyle = r; x.fillRect(0, 0, 64, 64); return leke[renk] = hizliResim(k, b => { leke[renk] = b; }); }
  const isiklar = []; // [x, y, r, renk, a, ...]
  function isi(x, y, r, renk, a = 1) { if (a > .02) isiklar.push(x, y, r, renk, a); }
  function isikBas() { // birikenleri tek karışım kipinde çizer
    if (!isiklar.length) return; c.globalCompositeOperation = "lighter";
    for (let i = 0; i < isiklar.length; i += 5) { const r = isiklar[i + 2]; c.globalAlpha = Math.min(1, isiklar[i + 4]); c.drawImage(isikLeke(isiklar[i + 3]), isiklar[i] - r, isiklar[i + 1] - r, r * 2, r * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; isiklar.length = 0;
  }
  // Her karede değişmeyen parçalar küçük resim olarak saklanır
  const resimYap = (w, h, f, k = olcek) => { const t = document.createElement("canvas"); t.width = Math.ceil(w * k); t.height = Math.ceil(h * k); const x = t.getContext("2d"); x.scale(k, k); f(x); return t; };
  let topR = null; const yaziR = new Map();
  function yaziResmi(y) { // uçan skor yazısı: bir kez çizilir, sonra büyütülüp soldurulur
    const a = y.t + "|" + Math.round(y.b) + "|" + y.r; let k = yaziR.get(a);
    if (!k) { const w = y.t.length * y.b * .62 + 14, h = y.b * 1.5; k = { w, h, i: resimYap(w, h, (x) => { x.font = `700 ${y.b}px 'Space Mono',monospace`; x.textAlign = "center"; x.lineWidth = 5; x.lineJoin = "round"; x.strokeStyle = "#0a0f26"; x.strokeText(y.t, w / 2, y.b * 1.08); x.fillStyle = y.r; x.fillText(y.t, w / 2, y.b * 1.08); }) }; if (yaziR.size > 40) yaziR.delete(yaziR.keys().next().value); yaziR.set(a, k); }
    return k;
  }
  function sac(x, y, n, renkler, hiz = 260) { if (par.length > 420) return; if (sakin) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = hiz * (.25 + Math.random()); par.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: .35 + Math.random() * .55, c: renkler[i % renkler.length], b: 1.5 + Math.random() * 2.6 }); } }
  const GOK = ["#ff4d8d", "#ffcf3a", "#4dffb8", "#4db8ff", "#c77dff"];
  const goster = (t, s = 1.6, r = "#ffcf3a") => { dmd = { t, s, m: s, r }; };
  const buyuk = (t, r) => yazi.push({ t, x: W / 2, y: 430, o: 1.5, m: 1.5, b: 34, r });

  function olaylar() {
    for (const e of g.olay.splice(0)) {
      if (e.k === "puan") { if (e.v >= 900) yazi.push({ t: (e.ad ? e.ad + " " : "") + "+" + tl(e.v), x: e.x, y: e.y, o: .9, m: .9, b: Math.min(26, 11 + Math.log10(e.v) * 2.1), r: e.v > 30000 ? "#ffcf3a" : "#fff" }); }
      else if (e.k === "tampon") { nota(kn(), .22, .12); nota(kn() * 2, .12, .05, "sine"); hisir(900, .06, .25); sac(e.x, e.y, 14, [["#ff4d8d", "#fff"], ["#4db8ff", "#fff"], ["#ffcf3a", "#fff"]][e.i]); halka.push({ x: TAMPON[e.i].x, y: TAMPON[e.i].y, r: 26, o: .4, c: ["#ff4d8d", "#4db8ff", "#ffcf3a"][e.i] }); sars = Math.max(sars, 3); parla = Math.min(1, parla + .16); ton += 9; }
      else if (e.k === "sapan") { nota(210, .12, .1, "square", 0, 1.9); hisir(1500, .05, .2); sac(e.x, e.y, 9, ["#4dffb8", "#fff"]); sars = Math.max(sars, 2); }
      else if (e.k === "hedef") { nota(kn() * 1.5, .3, .12); nota(90, .1, .14, "sine"); sac(e.x + 8, e.y, 18, GOK); goster("PISS".split("").map((h, i) => g.hedef[i] ? h : "_").join(" "), 1.3); }
      else if (e.k === "dur") { nota(kn() * 1.2, .16, .09); sac(e.x - 6, e.y, 8, ["#4db8ff", "#fff"]); }
      else if (e.k === "kurtarma") { [440, 554, 659].forEach((f, i) => nota(f, .25, .08, "triangle", i * .07)); goster("KURTARMA +10 SN", 1.8, "#4dffb8"); }
      else if (e.k === "serit") { nota(880, .2, .08, "sine"); nota(1320, .2, .05, "sine", .05); halka.push({ x: e.x, y: e.y, r: 8, o: .4, c: "#4dffb8" }); }
      else if (e.k === "carpan") { [523, 659, 784, 1047].forEach((f, i) => nota(f, .3, .09, "triangle", i * .06)); goster(`ÇARPAN ${e.n}X`, 2); buyuk(`${e.n}X`, "#4dffb8"); parla = 1; sac(W / 2, 110, 40, GOK, 340); }
      else if (e.k === "firildak") hisir(2600, .08, .12); else if (e.k === "tur") { nota(700 + Math.random() * 60, .05, .05, "square"); }
      else if (e.k === "kilit") { [392, 494, 587].forEach((f, i) => nota(f, .3, .09, "triangle", i * .08)); goster(`KLOZET ${e.n}/3`, 1.8, "#c77dff"); sac(e.x, e.y, 26, ["#c77dff", "#fff"]); }
      else if (e.k === "tukur") { nota(160, .2, .14, "sawtooth", 0, 3); hisir(600, .15, .3); }
      else if (e.k === "sifon") { fan(0); goster("SİFON! 20 SN 2X", 2.6); buyuk("SİFON!", "#4db8ff"); sars = 10; parla = 1; sac(60, 390, 60, ["#4db8ff", "#fff", "#4dffb8"], 420); hisir(500, .5, .4); }
      else if (e.k === "coklu") { fan(1); goster("ÇOKLU TOP!", 2.8, "#ff4d8d"); buyuk("ÇOKLU TOP!", "#ff4d8d"); sars = 12; parla = 1; sac(W / 2, 330, 90, GOK, 460); }
      else if (e.k === "jackpot") { fan(2); goster("★ JACKPOT ★", 2.6); buyuk("JACKPOT!", "#ffcf3a"); sars = 14; parla = 1; yavas = .35; sac(e.x, e.y, 110, ["#ffcf3a", "#fff", "#ff4d8d"], 520); }
      else if (e.k === "firlat") { hisir(420, .3, .35); nota(130, .3, .12, "sawtooth", 0, 4); }
      else if (e.k === "kurtardi") { [660, 880].forEach((f, i) => nota(f, .18, .08, "triangle", i * .08)); goster("TOP KURTARILDI", 1.6, "#4dffb8"); }
      else if (e.k === "dustu") { [330, 262, 208, 165].forEach((f, i) => nota(f, .3, .09, "triangle", i * .12)); goster(e.kalan ? `TOP GİTTİ, KALAN ${e.kalan}` : "OYUN BİTTİ", 2, "#ff7b88"); }
      else if (e.k === "kolTop") nota(150, .06, .06, "sine"); else if (e.k === "tik") { const n = performance.now(); if (e.v > 380 && n - sonTik > 70) { sonTik = n; nota(1500, .025, .02, "sine"); } }
      else if (e.k === "bitti") bitir();
    }
  }
  function fan(n) { [[523, 659, 784, 1047, 1319], [392, 523, 659, 784, 1047, 1319, 1568], [784, 988, 1175, 1568, 1976, 2349, 3136]][n].forEach((f, i) => { nota(f, .45, .1, "triangle", i * .07); nota(f / 2, .4, .05, "sawtooth", i * .07); }); nota(65, .7, .2, "sine", 0, .6); }

  // sabit zemin bir kez çizilir
  function tabanYap() {
    const k = document.createElement("canvas"); k.width = W * olcek; k.height = H * olcek; const x = k.getContext("2d"); x.scale(olcek, olcek);
    let r = x.createLinearGradient(0, 0, 0, H); r.addColorStop(0, "#1b1147"); r.addColorStop(.5, "#10204f"); r.addColorStop(1, "#071a33"); x.fillStyle = r; x.fillRect(0, 0, W, H);
    // girdap deseni
    x.save(); x.beginPath(); x.rect(20, 20, 350, H); x.clip(); for (let i = 0; i < 12; i++) { x.beginPath(); for (let t = 0; t < 3.4; t += .06) { const a = t * 1.7 + i * TAU / 12, d = 14 + t * 125; x.lineTo(195 + Math.cos(a) * d, 440 + Math.sin(a) * d); } x.lineWidth = 11; x.strokeStyle = i % 2 ? "rgba(77,184,255,.10)" : "rgba(199,125,255,.10)"; x.stroke(); } x.restore();
    x.fillStyle = "rgba(0,0,0,.4)"; x.fillRect(372, 236, 29, 524);
    // klozet kabartması
    x.fillStyle = "#e9f0ff"; x.beginPath(); x.ellipse(KLOZET.x, KLOZET.y, 25, 23, 0, 0, TAU); x.fill(); x.fillStyle = "#b9c8ea"; x.beginPath(); x.ellipse(KLOZET.x, KLOZET.y + 2, 20, 18, 0, 0, TAU); x.fill(); r = x.createRadialGradient(KLOZET.x, KLOZET.y, 2, KLOZET.x, KLOZET.y, 17); r.addColorStop(0, "#03060f"); r.addColorStop(1, "#1f5fae"); x.fillStyle = r; x.beginPath(); x.arc(KLOZET.x, KLOZET.y, 16, 0, TAU); x.fill();
    // sapan gövdeleri
    for (const m of [(q) => q, (q) => 390 - q]) { x.beginPath(); x.moveTo(m(84), 532); x.lineTo(m(84), 602); x.lineTo(m(122), 632); x.closePath(); x.fillStyle = "#0d6b58"; x.fill(); x.fillStyle = "#17a184"; x.beginPath(); x.moveTo(m(90), 562); x.lineTo(m(90), 598); x.lineTo(m(108), 612); x.closePath(); x.fill(); }
    // raylar: gölge, metal, parlak çizgi
    const ray = (y, l, s) => { x.lineWidth = l; x.strokeStyle = s; x.lineCap = "round"; x.beginPath(); for (const d of DUVAR) if (d.t === "duvar") { x.moveTo(d.a, d.b + y); x.lineTo(d.c, d.d + y); } x.stroke(); };
    ray(4, 7, "rgba(0,0,0,.45)"); ray(0, 7, "#5d6fa8"); ray(-1, 3, "#dfe8ff");
    x.font = "700 13px 'Space Mono',monospace"; x.fillStyle = "rgba(255,255,255,.55)"; x.textAlign = "center"; x.fillText("SİFON", 195, 520);
    // çerçeve ampulleri: 4 yanma düzeni zemine işlenir, oyunda sadece sıradaki resim seçilir
    taban = [0, 1, 2, 3].map(f => { const t = $("pbZemin" + f); t.width = k.width; t.height = k.height; const x = t.getContext("2d", { alpha: false }); x.scale(olcek, olcek); x.drawImage(k, 0, 0, W, H);
      const am = []; for (let i = 0; i < 44; i++) { const a = Math.PI + Math.PI * i / 43; am.push([211 + 203 * Math.cos(a), 211 + 203 * Math.sin(a), i]); } for (let i = 0; i < 20; i++) for (const q of [8, 412]) am.push([q, 235 + i * 26, i]);
      for (const [q, y, i] of am) { const on = (i + f) % 4 === 0; x.fillStyle = on ? GOK[i % 5] : "#2b3563"; x.beginPath(); x.arc(q, y, 3, 0, TAU); x.fill(); if (on) { x.globalCompositeOperation = "lighter"; x.globalAlpha = .7; x.drawImage(isikLeke(GOK[i % 5]), q - 13, y - 13, 26, 26); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; } }
      return t;
    }); duzen = -1;
    topR = resimYap(R * 2, R * 2, (x) => { const r = x.createRadialGradient(R - 3, R - 3, 1, R, R, R); r.addColorStop(0, "#fff"); r.addColorStop(.5, "#c3cde8"); r.addColorStop(1, "#5b6a94"); x.fillStyle = r; x.beginPath(); x.arc(R, R, R, 0, TAU); x.fill(); }); hizliResim(topR, b => { topR = b; }); sabitIz = "";
    yaziR.clear();
  }

  // Duran parçalar (lambalar, hedefler, tamponlar, sapanlar) ayrı tuvalde: sadece durumları değişince yeniden çizilir.
  // Oyun tuvaline her karede sadece oynayan ve parlayan şeyler çizilir (28 Aralık 2026, iPad'de kasıyordu).
  const TAMPON_RENK = ["#ff4d8d", "#4db8ff", "#ffcf3a"];
  function tamponCiz(x, b, i, v) { const k = b.r + v * 4, d = (r, f, y = 0) => { x.fillStyle = f; x.beginPath(); x.arc(b.x, b.y + y, r, 0, TAU); x.fill(); }; d(k, "rgba(0,0,0,.4)", 6); d(k, "#f4f6ff"); d(k * .78, TAMPON_RENK[i]); d(k * .46, v > .2 ? "#fff" : "#fff6"); d(k * .2, "#a8703a"); }
  function sapanCiz(x, i, v) { x.strokeStyle = v ? "#fff" : "#4dffb8"; x.lineWidth = 6 + v * 4; x.lineCap = "round"; x.beginPath(); x.moveTo(i ? 306 : 84, 532); x.lineTo(i ? 268 : 122, 632); x.stroke(); }
  function sabitKatman(t, ck) {
    const kurt = g.kurtar > 0, kurtA = kurt && (g.kurtar > 3 || Math.floor(t * 4) % 2 === 1), kl = [0, 1, 2].map(i => ck ? Math.floor(t * 5) % 3 === i : g.kilit > i);
    const iz = [g.serit, g.carpan, kl, kurt, kurtA, g.hedef, g.dur, olcek].join("|"); if (iz === sabitIz) return; sabitIz = iz;
    const x = sb.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, sb.width, sb.height); x.setTransform(olcek, 0, 0, olcek, 0, 0); x.textAlign = "center";
    const isik = (q, y, r, renk, a) => { x.globalCompositeOperation = "lighter"; x.globalAlpha = a; x.drawImage(isikLeke(renk), q - r, y - r, r * 2, r * 2); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; };
    const lamba = (q, y, r, renk, acik) => { x.beginPath(); x.arc(q, y, r, 0, TAU); x.fillStyle = acik ? renk : "rgba(255,255,255,.13)"; x.fill(); if (acik) isik(q, y, r * 3.6, renk, .75); };
    const yaz = (m, q, y, b, f) => { x.fillStyle = f; x.font = `700 ${b}px 'Space Mono',monospace`; x.fillText(m, q, y); };
    SERIT.forEach((q, i) => lamba(q, 107, 7, "#4dffb8", g.serit[i]));
    for (let i = 0; i < 5; i++) { const q = 195 + (i - 2) * 26, a = g.carpan > i + 1; lamba(q, 486, 9, "#ffcf3a", a); yaz(i + 2 + "x", q, 490, 10, a ? "#3a2600" : "rgba(255,255,255,.65)"); }
    kl.forEach((a, i) => lamba(292 - i * 17, 344 + i * 13, 6, "#c77dff", a));
    lamba(195, 664, 8, "#4dffb8", kurtA); if (kurt) yaz("KURTARMA", 195, 650, 11, "#fff");
    HEDEF.forEach((h, i) => { const a = g.hedef[i]; x.fillStyle = a ? "#1b2a55" : "#ff4d8d"; x.fillRect(h.x - 5, h.y1 - 3, a ? 3 : 9, h.y2 - h.y1 + 6); if (!a) { x.fillStyle = "#ffd0e0"; x.fillRect(h.x + 1, h.y1 - 1, 2, h.y2 - h.y1 + 2); } lamba(56, h.y1 + 12, 9, "#ff4d8d", a); yaz(h.h, 56, h.y1 + 16, 12, "#fff"); });
    DUR.forEach((h, i) => { x.fillStyle = g.dur[i] ? "#4db8ff" : "#2c5c92"; x.fillRect(h.x - 4, h.y1 - 3, 9, h.y2 - h.y1 + 6); if (g.dur[i]) isik(h.x, h.y1 + 12, 26, "#4db8ff", .6); });
    TAMPON.forEach((b, i) => { isik(b.x, b.y, 48, TAMPON_RENK[i], .32); tamponCiz(x, b, i, 0); });
    sapanCiz(x, 0, 0); sapanCiz(x, 1, 0);
  }
  // Skor ekranı ayrı küçük tuval: sadece yazısı değişince çizilir
  let panelYazi = "";
  function panelCiz(sf, ck) {
    gosterSkor += ((g?.skor || 0) - gosterSkor) * .2; if (Math.abs((g?.skor || 0) - gosterSkor) < 5) gosterSkor = g?.skor || 0;
    const ust = dmd ? dmd.t : tl(Math.round(gosterSkor / 10) * 10), renk = dmd ? dmd.r : "#ff9d2e";
    const alt = g ? `TOP ${Math.max(0, g.kalan)}   ÇARPAN ${g.carpan}X${sf ? `   SİFON ${Math.ceil(g.sifon)}` : ""}${ck ? "   ÇOKLU 2X" : ""}${g.kombo > 3 ? `   KOMBO ${g.kombo}` : ""}` : "";
    const iz = ust + renk + alt + olcek; if (iz === panelYazi) return; panelYazi = iz;
    const x = pn.getContext("2d", { alpha: false }); x.setTransform(olcek, 0, 0, olcek, 0, 0);
    x.fillStyle = "#05070f"; x.fillRect(0, 0, W, UST); x.fillStyle = "#170a05"; x.fillRect(6, 5, W - 12, UST - 11); x.strokeStyle = "#5d6fa8"; x.lineWidth = 2; x.strokeRect(6, 5, W - 12, UST - 11);
    x.textAlign = "center"; x.fillStyle = renk; x.font = "700 27px 'Space Mono',monospace"; x.fillText(ust, W / 2, 38);
    x.font = "700 12px 'Space Mono',monospace"; x.fillStyle = "#ffbe70"; x.fillText(alt, W / 2, 58);
    x.fillStyle = "rgba(0,0,0,.28)"; for (let y = 7; y < UST - 7; y += 3) x.fillRect(7, y, W - 14, 1);
  }
  // Zemin, ortam ışığı ve sifon ışınları tuvale çizilmez: ayrı katmanlardır, tarayıcı onları boyamadan üst üste koyar.
  // Bunları tuvale geri taşıma: her karede bütün masayı yeniden boyamak telefonları kastırıyordu (27 Aralık 2026).
  let duzen = -1, ortamIz = "", isinAcik = null, sarsIz = "", ortamA = "";
  function katmanlar(t, sf, ck, sx, sy) {
    const d = Math.floor(t * (sf || ck ? 14 : 5)) % 4; if (d !== duzen) { taban.forEach((k, i) => { k.style.visibility = i === d ? "visible" : "hidden"; }); duzen = d; }
    const h = Math.round(ton / 20) * 20 % 360; if (h !== ortamIz) { ortamIz = h; $("pbOrtam").style.background = `radial-gradient(circle farthest-side at 46.4% 52.6%, hsl(${h} 90% 55%), hsl(${h} 90% 55% / 0) 100%)`; }
    const a = (.1 + parla * .22 + (sf || ck ? .12 : 0)).toFixed(2); if (a !== ortamA) { ortamA = a; $("pbOrtam").style.opacity = a; }
    const is = !!(sf && !sakin && !hafif && !DOKUNMA); if (is !== isinAcik) { isinAcik = is; $("pbIsin").style.display = is ? "block" : "none"; }
    const z = sx || sy ? `translate(${(sx * cv.clientWidth / W).toFixed(1)}px,${(sy * cv.clientWidth / W).toFixed(1)}px)` : ""; if (z !== sarsIz) { sarsIz = z; $("pbSahne").style.transform = z; }
  }
  function ciz(now) {
    const t = now / 1000, sf = g && g.sifon > 0, ck = g && g.coklu;
    if (!taban) tabanYap(); isiklar.length = 0;
    panelCiz(sf, ck);
    const sx = sakin || !sars ? 0 : (Math.random() - .5) * sars, sy = sakin || !sars ? 0 : (Math.random() - .5) * sars;
    katmanlar(t, sf, ck, sx, sy);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(olcek, 0, 0, olcek, sx * olcek, sy * olcek);
    if (g) {
      sabitKatman(t, ck);
      DUR.forEach((h, i) => { if (g.isik["dur" + i]) isi(h.x, h.y1 + 12, 44, "#ffffff", g.isik["dur" + i]); });
      // fırıldak
      const fh = Math.abs(Math.cos(g.fir)) * 13 + 1.5; c.strokeStyle = "#dfe8ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(24, FIR.y); c.lineTo(72, FIR.y); c.stroke(); c.fillStyle = Math.cos(g.fir) > 0 ? "#ffcf3a" : "#ff4d8d"; c.fillRect(32, FIR.y - fh, 32, fh * 2); if (g.firV > 3) isi(48, FIR.y, 40, "#ffcf3a", .5);
      // klozet girdabı
      c.save(); c.translate(KLOZET.x, KLOZET.y); c.rotate(-t * (ck ? 9 : 3)); c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.strokeStyle = "rgba(160,220,255,.75)"; c.beginPath(); c.arc(4, 0, 9, 0, 1.7); c.stroke(); } c.restore(); isi(KLOZET.x, KLOZET.y, ck ? 52 : 34, ck ? "#ffcf3a" : "#4db8ff", .35 + .2 * Math.sin(t * 5));
      // tamponlar
      TAMPON.forEach((b, i) => { const v = g.isik["tampon" + i] || 0; if (v > 0) isi(b.x, b.y, 48 + v * 44, TAMPON_RENK[i], v * .7); }); isikBas(); // ışık tamponun arkasında kalsın
      TAMPON.forEach((b, i) => { const v = g.isik["tampon" + i] || 0; if (v > 0) tamponCiz(c, b, i, v); });
      for (let i = 0; i < 2; i++) { const v = g.isik["sapan" + i] || 0; if (v > 0) { sapanCiz(c, i, v); isi(i ? 287 : 103, 582, 70, "#4dffb8", v); } }
      // yay
      const by = 727 - 0, yk = sarj * 22; c.strokeStyle = "#cfd8f5"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(i % 2 ? 394 : 378, by + yk + i * (30 - yk) / 6 - 2); c.stroke(); c.fillStyle = "#ff4d8d"; c.fillRect(376, by + yk - 4, 20, 5); if (sarj) { c.fillStyle = `hsl(${140 - sarj * 140} 90% 55%)`; c.fillRect(374, 690 - sarj * 200, 5, sarj * 200); }
      isikBas(); // toplardan önceki bütün ışıklar
      // toplar
      for (const b of g.top) { b.iz.push([b.x, b.y]); if (b.iz.length > 13) b.iz.shift(); b.iz.forEach(([x, y], i) => (hafif ? i % 2 : 1) && isi(x, y, 4 + i * .8, sf ? "#4db8ff" : ck ? "#ff4d8d" : "#ffffff", i / (hafif ? 26 : 40))); isikBas(); if (b.tut > 0) c.globalAlpha = .5; c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.arc(b.x + 3, b.y + 5, R, 0, TAU); c.fill(); c.drawImage(topR, b.x - R, b.y - R, R * 2, R * 2); c.globalAlpha = 1; }
      // kollar
      for (let i = 0; i < 2; i++) { const s = kolSeg(i, g.kol[i]); for (const [y, l, q] of [[5, 14, "rgba(0,0,0,.4)"], [0, 14, "#b01345"], [0, 9, "#ff4d8d"], [-2, 3, "#ffd0e0"]]) { c.strokeStyle = q; c.lineWidth = l; c.lineCap = "round"; c.beginPath(); c.moveTo(s.a, s.b + y); c.lineTo(s.c, s.d + y); c.stroke(); } c.fillStyle = "#fff"; c.beginPath(); c.arc(s.a, s.b, 3.5, 0, TAU); c.fill(); }
      const bk = g.top.find(b => b.kanal && b.y > 690); if (bk && !sarj) { c.fillStyle = "#fff"; c.font = "700 13px 'Space Mono',monospace"; c.textAlign = "center"; c.fillText("Basılı tut, bırak, topu fırlat", 195, 560); }
    }
    for (const h of halka) { c.strokeStyle = h.c; c.globalAlpha = h.o / .4; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    c.globalCompositeOperation = "lighter"; for (const p of par) { c.globalAlpha = Math.min(1, p.o * 2.4); c.fillStyle = p.c; c.fillRect(p.x - p.b / 2, p.y - p.b / 2, p.b, p.b); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    for (const y of yazi) { const k = 1 - y.o / y.m, s = k < .15 ? .4 + k * 5 : 1.1; c.save(); c.translate(Math.max(60, Math.min(W - 80, y.x)), y.y - k * 34); c.globalAlpha = Math.min(1, y.o * 3); const q = yaziResmi(y); c.drawImage(q.i, -q.w * s / 2, -y.b * 1.08 * s, q.w * s, q.h * s); c.restore(); }
  }
  // Yavaş cihaz emniyeti: kareler uzun süre 21 ms'yi aşarsa çözünürlük düşer, en ağır süsler kapanır (oyun hızı değişmez)
  let hafif = 0, ortKare = 16, agir = 0;
  function hizBak(ms) {
    if (ms > 200 || !g || dur || g.bitti) return; // sekme değişimi, duraklama sayılmaz
    ortKare += (ms - ortKare) * .05; agir = ortKare > 21 ? agir + ms : 0;
    if (agir > 1500 && hafif < 2) { hafif++; agir = 0; ortKare = 16; boyut(); }
  }
  function kare(now) {
    raf = requestAnimationFrame(kare); if (now - son < 10) return; // 120 Hz ekranda (iPad Pro) saniyede 60 kare yeter
    hizBak(now - son); let dt = Math.min(.05, (now - son) / 1000 || 0); son = now;
    if (yavas > 0) { yavas -= dt; dt *= .35; }
    if (g && !dur && !g.bitti) { if (g.yayBas) sarj = Math.min(1, sarj + dt * 1.1); guncelle(g, dt); olaylar(); }
    sars = Math.max(0, sars - dt * 26); parla = Math.max(0, parla - dt * .8); ton += dt * (g?.sifon > 0 ? 70 : 12);
    par = par.filter(p => { p.vy += 380 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return (p.o -= dt) > 0; }); halka = halka.filter(h => { h.r += 130 * dt; return (h.o -= dt) > 0; }); yazi = yazi.filter(y => (y.o -= dt) > 0).slice(-14); if (dmd && (dmd.s -= dt) <= 0) dmd = null;
    ciz(now);
  }

  // ------------------------------------------------------------ kontroller
  function kol(i, a) { if (!g || g.bitti || dur) return; if (a && !g.bas[i]) { nota(95, .05, .12, "square"); hisir(2400, .03, .12); g.serit = i ? [g.serit[2], g.serit[0], g.serit[1]] : [g.serit[1], g.serit[2], g.serit[0]]; } g.bas[i] = a ? 1 : 0; }
  const bekleyen = () => g && !g.bitti && g.top.some(b => b.kanal && b.y > 690);
  function yayBas() { if (bekleyen()) { g.yayBas = 1; sarj = 0; } }
  function yayBirak() { if (!g?.yayBas) return; g.yayBas = 0; firlat(g, sarj); olaylar(); sarj = 0; }
  const SOL = ["ArrowLeft", "KeyZ", "KeyA"], SAG = ["ArrowRight", "KeyM", "KeyD"], YAY = ["Space", "ArrowDown"];
  function tus(e, a) {
    if (!gorunur || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const s = SOL.includes(e.code), d = SAG.includes(e.code), y = YAY.includes(e.code); if (!s && !d && !y) return; if (!g || g.bitti) return; e.preventDefault(); if (e.repeat) return;
    if (s) kol(0, a); if (d) kol(1, a); if (y) a ? yayBas() : yayBirak();
  }
  function isaret(e, a) {
    if (!g || g.bitti || dur) return; e.preventDefault();
    if (a) { const r = cv.getBoundingClientRect(), i = e.clientX - r.left < r.width / 2 ? 0 : 1; dokunus[e.pointerId] = i; try { cv.setPointerCapture(e.pointerId); } catch (x) { } kol(i, 1); yayBas(); }
    else if (e.pointerId in dokunus) { const i = dokunus[e.pointerId]; delete dokunus[e.pointerId]; if (!Object.values(dokunus).includes(i)) kol(i, 0); if (!Object.keys(dokunus).length) yayBirak(); }
  }

  // ------------------------------------------------------------ menü / sonuç
  function kapak() {
    const o = $("pbKapak"); if (!o) return; const acik = !g || g.bitti || dur; o.style.display = acik ? "flex" : "none"; if (!acik) return;
    const pr = api?.profile, best = pr?.pinball?.best || 0;
    o.innerHTML = `<div style="text-align:center;color:#fff;max-width:320px">${dur ? `<div style="font-size:26px;font-weight:700;margin-bottom:12px">Durakladı</div>` : g?.bitti ? `<div style="font-size:14px">Skorun</div><div style="font-size:36px;font-weight:700;color:#ffcf3a;line-height:1.2">${tl(g.skor)}</div>${sonOdul?.rekor ? `<div style="font-weight:700;color:#4dffb8;margin:4px 0">Yeni rekorun!</div>` : ""}<div style="margin:6px 0 14px">${sonOdul?.r ? `+${sonOdul.r} 🧻 rulo` : pr ? "" : "Rulo kazanmak için giriş yap."}</div>` : `<div style="font-size:34px;font-weight:700;color:#4db8ff;line-height:1.1">SİFON</div><div style="margin:4px 0 14px;font-size:14px">P-I-S-S hedeflerini düşür, klozete 3 top sok, jackpot'u patlat.${best ? `<br>Rekorun: <b>${tl(best)}</b>` : ""}</div>`}
      <button type="button" data-pb="${dur ? "devam" : "basla"}" class="win-btn-primary" style="min-height:48px;padding:10px 26px;font-weight:700;font-size:15px;cursor:pointer">${dur ? "DEVAM ET" : g?.bitti ? "TEKRAR OYNA" : "OYNA"}</button></div>`;
  }
  function basla() { g = yeni(); dur = false; sarj = 0; gosterSkor = 0; par = []; yazi = []; halka = []; dokunus = {}; sonOdul = null; goster("BAŞLA!", 1.3, "#4dffb8"); kapak(); sesAc(); }
  async function bitir() {
    const skor = g.skor, r = oduler(skor), pr = api?.profile, uid = api?.user?.uid; const rekor = skor > (pr?.pinball?.best || 0); sonOdul = { r: uid && pr ? r : 0, rekor: !!pr && rekor && skor > 0 }; setTimeout(kapak, 1100);
    if (!uid || !pr) return;
    const u = { rulo: api.fs.increment(r), "pinball.oyun": api.fs.increment(1) }; if (rekor) u["pinball.best"] = skor;
    try { await api.fs.updateDoc(api.fs.doc(api.db, "users", uid), u); if (rekor && skor >= 100000) api.postActivity?.("rekor", `Klozet Pinball'da yeni rekor kırdı: ${tl(skor)} puan! 🎰`); } catch (e) { console.warn("Pinball sonucu yazılamadı:", e); }
    setTimeout(tablo, 800);
  }
  function tablo() {
    const b = $("pbTablo"); if (!b || !api) return; const l = Object.values(api.users || {}).filter(u => u.pinball?.best).sort((x, y) => y.pinball.best - x.pinball.best).slice(0, 10);
    b.innerHTML = l.length ? l.map((u, i) => `<div class="flex justify-between gap-2 win-inset px-2 py-1"><span class="truncate"><b>${i + 1}.</b> ${api.escapeHtml(u.name || "?")}</span><b>${tl(u.pinball.best)}</b></div>`).join("") : "Henüz rekor yok, ilk sen kır.";
  }
  function boyut() { if (!cv) return; const w = cv.clientWidth; if (!w) return; const o = Math.min(1.8, w * Math.min(DOKUNMA ? 1.4 : 2, devicePixelRatio || 1) / W) * [1, .75, .55][hafif]; if (Math.abs(o - olcek) > .02 || cv.width !== Math.round(W * o)) { olcek = o; cv.width = Math.round(W * o); cv.height = Math.round(H * o); pn.width = cv.width; pn.height = Math.round(UST * o); sb.width = cv.width; sb.height = cv.height; sabitIz = ""; panelYazi = ""; taban = null; } }
  function mount(el) {
    root = el; sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.innerHTML = `<div class="flex flex-wrap gap-3 justify-center items-start">
      <div style="position:relative;flex:none;box-sizing:border-box;width:min(100%,calc((96vh - 20px)*${W}/${H + UST}),500px);border:4px solid #2b3563;border-radius:14px;overflow:hidden;background:#05070f">
        <style>.pb-kat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none} @keyframes pbDon{to{transform:rotate(360deg)}}</style>
        <canvas id="pbPanel" style="display:block;width:100%;aspect-ratio:${W}/${UST}"></canvas>
        <div style="position:relative;width:100%;aspect-ratio:${W}/${H};overflow:hidden"><div id="pbSahne" class="pb-kat">${[0, 1, 2, 3].map(i => `<canvas id="pbZemin${i}" class="pb-kat" style="visibility:hidden"></canvas>`).join("")}<div id="pbOrtam" class="pb-kat" style="will-change:opacity"></div>
          <div id="pbIsin" style="display:none;position:absolute;pointer-events:none;left:-53.6%;top:2.6%;width:200%;aspect-ratio:1;border-radius:50%;background:conic-gradient(${[0, 60, 120, 180, 240, 300].map(d => `hsl(${d} 90% 60% / .13) ${d}deg ${d + 26}deg,transparent ${d + 26}deg ${d + 60}deg`).join(",")});animation:pbDon 3.5s linear infinite;will-change:transform"></div><canvas id="pbSabit" class="pb-kat"></canvas></div>
        <canvas id="pbCanvas" class="pb-kat" style="pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none"></canvas></div>
        <div id="pbKapak" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,8,22,.78);padding:16px;font-family:'Space Mono',monospace"></div>
        <button type="button" id="pbDur" class="win-btn" aria-label="Duraklat" style="position:absolute;right:12px;top:10.5%;width:34px;height:30px;font-weight:700">II</button></div>
      <div class="space-y-3 text-black text-xs" style="flex:1 1 240px;max-width:420px"><div class="win-window p-3"><div class="font-bold text-sm mb-1">Rekorlar</div><div id="pbTablo" class="space-y-1"></div></div>
        <div class="win-window p-3"><div class="font-bold text-sm mb-1">Nasıl oynanır</div><ul style="list-style:disc;padding-left:18px;line-height:1.6"><li><b>Telefon:</b> sol yarı sol kol, sağ yarı sağ kol. Fırlatmak için basılı tut, bırak.</li><li><b>Bilgisayar:</b> ← ve → kollar, boşluk fırlatma.</li><li>Soldaki <b>P-I-S-S</b> hedefleri: 20 saniye 2 kat puan.</li><li>Sağdaki <b>klozete</b> 3 kez gir: üç top birden, klozet jackpot olur.</li><li>Üstteki 3 ışığı yak: çarpan artar. Kolla ışıkların yerini kaydırabilirsin.</li><li>Oyun sonunda skoruna göre rulo kazanırsın: 1 milyon ${oduler(1e6)}, 10 milyon ${oduler(1e7)}, 20 milyon ve üstü ${oduler(2e7).toLocaleString("tr-TR")} rulo.</li></ul></div></div></div>`;
    cv = $("pbCanvas"); pn = $("pbPanel"); sb = $("pbSabit"); c = cv.getContext("2d"); cv.addEventListener("pointerdown", e => isaret(e, 1)); for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, e => isaret(e, 0)); cv.addEventListener("contextmenu", e => e.preventDefault()); cv.addEventListener("touchstart", e => { if (g && !g.bitti && !dur) e.preventDefault(); }, { passive: false });
    $("pbDur").addEventListener("click", () => { if (g && !g.bitti) { dur = !dur; kapak(); } }); $("pbKapak").addEventListener("click", e => { const b = e.target.closest("[data-pb]"); if (!b) return; if (b.dataset.pb === "devam") { dur = false; kapak(); } else basla(); });
    document.addEventListener("keydown", e => tus(e, 1)); document.addEventListener("keyup", e => tus(e, 0)); new ResizeObserver(boyut).observe(cv); document.addEventListener("visibilitychange", () => { if (document.hidden && gorunur && g && !g.bitti) { dur = true; g.bas = [0, 0]; kapak(); } });
  }
  function show() { gorunur = true; boyut(); kapak(); tablo(); if (!raf) { son = performance.now(); raf = requestAnimationFrame(kare); } }
  function hide() { if (gorunur && g && !g.bitti) { dur = true; g.bas = [0, 0]; } gorunur = false; cancelAnimationFrame(raf); raf = 0; }
  window.Pinball = { init: a => { api = a; }, mount, show, hide, onProfileChanged: () => { if (gorunur) tablo(); }, _t: { get g() { return g; }, bitir() { g.kalan = 1; g.kurtar = 0; g.ekle = 0; g.top.forEach(b => b.y = 900); } } };
})();
