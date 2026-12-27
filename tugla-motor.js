// FAYANS KIRAN kuralları (DOM yok; node'da require edilip botla denenebilir → denge). Çizim ve arayüz: tugla.js
// Bölüm harfleri: a-f renkli fayans (1 vuruş), 2 ve 3 = sert (o kadar vuruş), # = demir (kırılmaz, bomba söker), * = bomba, $ = altın (kesin pul düşürür), . = boş
(function () {
  "use strict";
  const W = 400, H = 540, R = 6.5, RY = 494, RH = 13, KOL = 11, PX = 35, PY = 20, BW = 33, BH = 18, X0 = 8.5, Y0 = 44, EN = 76;
  const BOLUM = [
    { ad: "Isınma", d: ["aaaaaaaaaaa", "bbbbb$bbbbb", "ccccccccccc"] },
    { ad: "Banyo duvarı", d: ["f.f.f.f.f.f", "bfbfbfbfbfb", "fbfb$f$bfbf", "bfbfbfbfbfb"] },
    { ad: "Piramit", d: ["....a$a....", "...ddddd...", "..eeeeeee..", ".bbbbbbbbb.", "ccccccccccc"] },
    { ad: "Rulo", d: ["..fffffff..", ".ff.....ff.", ".f.ddddd.f.", ".f.d$*$d.f.", ".f.ddddd.f.", ".ff.....ff.", "..fffffff.."] },
    { ad: "Kupa", d: ["..aa...aa..", ".aaaa.aaaa.", ".aa$aaa$aa.", ".aaaaaaaaa.", "..aa2*2aa..", "...aa2aa...", "....aaa....", ".....a....."] },
    { ad: "Karo", d: [".....a.....", "....a2a....", "...a2d2a...", "..a2d$d2a..", ".a2d$*$d2a.", "..a2d$d2a..", "...a2d2a...", "....a2a....", ".....a....."] },
    { ad: "Sinek", d: ["....ccc....", "...cc2cc...", "....ccc....", ".ccc.c.ccc.", "cc2cc*cc2cc", ".ccc.c.ccc.", "....$c$....", "...22222..."] },
    { ad: "Maça", d: [".....e.....", "....eee....", "...ee2ee...", "..ee2$2ee..", ".ee2***2ee.", ".eeee2eeee.", "..ee.2.ee..", "....222...."] },
    { ad: "Borular", d: ["#.bb.#.bb.#", "#.b$.#.$b.#", "#.bb.#.bb.#", "..bb...bb..", "2222222222.", "eeeee*eeeee", ".2222222222"] },
    { ad: "Yirmi bir", d: ["dddd....aa.", "...d...aaa.", "...2..a.2a.", "dddd....2a.", "d....$..2a.", "2.......2a.", "dddd..22222", "...........", "bbbb*b*bbbb"] },
    { ad: "Damalı", d: ["2f2f2f2f2f2", "f2f2f2f2f2f", "2f$f2*2f$f2", "f2f2f2f2f2f", "2f2f2f2f2f2"] },
    { ad: "Pul", d: ["...a2a2a...", ".2affffa22.", ".aff222ffa.", "a2f2$*$2f2a", "2af2*3*2fa2", "a2f2$*$2f2a", ".aff222ffa.", ".22affffa2.", "...a2a2a..."] },
    { ad: "Kale", d: ["3.3.3.3.3.3", "33333333333", "e#e#e$e#e#e", "e*eeeeeee*e", "2222...2222", "#d#d...d#d#", "2222...2222"] },
    { ad: "Süzülen duvar", in: 3, d: ["ababababa$a", "23232323232", "cdcdc*cdcdc", "32323232323", "efefe$efefe", "#d#d#d#d#d#"] },
    { ad: "Üç yedili", d: ["222.222.222", "..2...2...2", ".2*.2*..2*.", ".2..2...2..", ".3..3...3..", "...........", "#a#a#$#a#a#", "ddddddddddd"] },
    { ad: "İstila", in: 3, d: ["..2.....2..", "...2...2...", "..3333333..", ".33a222a33.", "33333*33333", "3.2222222.3", "3.3.....3.3", "...33.33...", "$c#cc.cc#c$"] },
    { ad: "Kötü koku", d: [".....3.....", "....33.....", "...3333....", "...3d*d3...", "..3333333..", "..3f3#3f3..", ".333333333.", ".3dd$*$dd3.", "33333333333"] },
    { ad: "Süzgeç", in: 2.4, d: ["33333333333", "2#2#2#2#2#2", "a$a*a.a*a$a", "#2#2#2#2#2#", "eeeeeeeeeee", "2#2#2#2#2#2", "b*bbb.bbb*b"] },
    { ad: "Tıkalı boru", d: ["33333333333", "3bbbbbbbbb3", "3b#######b3", "3b#$*e*$#b3", "3b#eeeee#b3", "3b#.....#b3", "3b#.....#b3", "3b2.....2b3", "222.....222"] },
    { ad: "Altın Klozet", in: 2.5, d: ["#.3333333.#", "#.3$$$$$3.#", "#.3#3*3#3.#", "..3333333..", "33333333333", "3$d*ddd*d$3", "#3ddd3ddd3#", ".#3#3*3#3#.", "..#33333#..", "...33333...", "#2#22222#2#"] }
  ];
  // Güçlendirmeler: ağırlık, süre (sn; 0 = anlık), kötü mü
  const GUC = {
    genis: { ad: "Geniş raket", a: 14, s: 16 }, coklu: { ad: "Üç top", a: 13, s: 0 }, ates: { ad: "Ateş topu", a: 8, s: 7 }, lazer: { ad: "Lazer", a: 10, s: 9 },
    miknatis: { ad: "Mıknatıs", a: 8, s: 14 }, yavas: { ad: "Yavaş top", a: 10, s: 10 }, kalkan: { ad: "Kalkan", a: 8, s: 0 }, ikikat: { ad: "2 kat puan", a: 9, s: 15 }, can: { ad: "Fazladan can", a: 3, s: 0 },
    dar: { ad: "Dar raket", a: 9, s: 10, k: 1 }, hizli: { ad: "Hızlı top", a: 9, s: 8, k: 1 }
  };
  const PUAN = { "2": 20, "3": 30, "*": 20, "$": 50 };
  const hizi = (g) => (g.hizK || 1) * (236 + g.bolum * 9) * (1 + Math.min(.2, g.sure / 100 * .2)) * (g.etki.yavas > 0 ? .7 : 1) * (g.etki.hizli > 0 ? 1.25 : 1);
  const raketEn = (g) => (EN - g.bolum * .9) * (g.etki.genis > 0 ? 1.5 : 1) * (g.etki.dar > 0 ? .68 : 1);

  function bolumKur(g, n) {
    g.bolum = n; g.sure = 0; g.oy = 0; g.kombo = 0; g.etki = {}; g.cip = []; g.mermi = []; g.pat = []; g.kalkan = 0; g.bos = 0; g.gecis = 0; g.cipsiz = 0; g.yardim = 0;
    g.t = BOLUM[n - 1].d.map((s) => [...s].map((k) => k === "." ? null : { k, c: k === "2" ? 2 : k === "3" ? 3 : 1, p: 0 }));
    g.r.w = raketEn(g); servis(g);
  }
  function servis(g) { g.top = [{ x: g.r.x, y: RY - R, vx: 0, vy: 0, tut: 0, dx: 6 }]; }
  function yeni(bolum = 1, rast = Math.random) { const g = { rast, skor: 0, can: 3, r: { x: W / 2, w: EN, hedef: W / 2 }, olay: [], kirilan: 0, bitti: 0 }; bolumKur(g, bolum); return g; }
  const kalan = (g) => { let n = 0; for (const s of g.t) for (const b of s) if (b && b.k !== "#") n++; return n; };
  const yer = (g, r, c) => [X0 + c * PX, Y0 + r * PY + g.oy];

  function puan(g, n, x, y) { const k = 1 + Math.min(4, Math.floor(g.kombo / 6)), p = n * k * (g.etki.ikikat > 0 ? 2 : 1); g.skor += p; g.olay.push(["puan", x, y, p, k]); }
  function cipSec(g, iyi) { const l = Object.entries(GUC).filter(([k, v]) => !(iyi && v.k) && !(k === "can" && g.can >= 5)); const ag = ([, v]) => v.a + (v.k ? g.bolum * .3 : 0); let t = g.rast() * l.reduce((a, x) => a + ag(x), 0); for (const x of l) if ((t -= ag(x)) <= 0) return x[0]; return l[0][0]; }
  function vur(g, r, c, guc = 1, bomba) {
    const b = g.t[r]?.[c]; if (!b) return; const [x, y] = yer(g, r, c), mx = x + BW / 2, my = y + BH / 2;
    if (b.k === "#" && !bomba) { b.p = 1; g.olay.push(["demir", mx, my]); return; }
    b.c -= guc; b.p = 1; g.bos = 0; g.yardim = 0; g.kombo++;
    if (b.c > 0) { puan(g, 5, mx, my); g.olay.push(["catlak", mx, my, b.k]); return; }
    g.t[r][c] = null; g.kirilan++; puan(g, PUAN[b.k] || 10, mx, my); g.olay.push(["kir", mx, my, b.k]);
    if (b.k === "*") g.pat.push({ r, c, t: .07 });
    g.cipsiz++; if (b.k === "$" || (b.k !== "#" && (g.rast() < .13 || g.cipsiz > 11) && g.cip.length < 4)) { g.cipsiz = 0; g.cip.push({ x: mx, y: my, tur: cipSec(g, b.k === "$") }); }
  }
  function egim(b, v) { // hızı v'ye getir, yatay kalmasın
    let a = Math.atan2(b.vy, b.vx); const m = Math.sin(a); if (Math.abs(m) < .26) a = Math.atan2(.27 * (m < 0 ? -1 : 1), Math.cos(a) < 0 ? -1 : 1); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
  }
  function birak(g) { const v = hizi(g); let n = 0; for (const b of g.top) if (b.tut !== null) { const a = -Math.PI / 2 + Math.max(-1, Math.min(1, b.dx / (g.r.w / 2))) * 1.05; b.tut = null; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; n++; } if (n) g.olay.push(["firlat"]); return n; }
  function al(g, tur) {
    const G = GUC[tur]; if (G.s) g.etki[tur] = G.s; if (tur === "genis") g.etki.dar = 0; if (tur === "dar") g.etki.genis = 0; if (tur === "yavas") g.etki.hizli = 0; if (tur === "hizli") g.etki.yavas = 0;
    if (tur === "can") g.can = Math.min(5, g.can + 1); if (tur === "kalkan") g.kalkan = Math.min(2, g.kalkan + 1);
    if (tur === "coklu") for (const b of g.top.slice(0, 3)) for (const s of [-.35, .35]) { if (g.top.length >= 9) break; const v = hizi(g), a = b.tut !== null ? -Math.PI / 2 : Math.atan2(b.vy, b.vx); g.top.push({ x: b.x, y: b.y, vx: Math.cos(a + s) * v, vy: Math.sin(a + s) * v, tut: null, dx: 0 }); }
    g.olay.push(["guc", tur, G.k ? 1 : 0]);
  }
  function topAdim(g, b, dx, dy) {
    b.x += dx; b.y += dy; let c = 0;
    if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); c = 1; } else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); c = 1; } if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); c = 1; }
    if (c) g.olay.push(["duvar", b.x, b.y]);
    // raket
    if (b.vy > 0 && b.y + R >= RY && b.y < RY + RH && Math.abs(b.x - g.r.x) < g.r.w / 2 + R) {
      const k = Math.max(-1, Math.min(1, (b.x - g.r.x) / (g.r.w / 2))), v = hizi(g), a = -Math.PI / 2 + k * 1.05; b.y = RY - R; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; if (g.top.length < 3) g.kombo = 0; g.olay.push(["raket", b.x, b.y]);
      if (g.etki.miknatis > 0) { b.tut = 2.5; b.dx = b.x - g.r.x; } return 1;
    }
    if (g.kalkan && b.vy > 0 && b.y > H - 12) { g.kalkan--; b.y = H - 12; b.vy = -Math.abs(b.vy); egim(b, hizi(g)); g.olay.push(["kalkan", b.x, H - 10]); return 1; }
    // fayanslar: değen en yakın olan
    const r0 = Math.floor((b.y - R - Y0 - g.oy) / PY), r1 = Math.floor((b.y + R - Y0 - g.oy) / PY), c0 = Math.floor((b.x - R - X0) / PX), c1 = Math.floor((b.x + R - X0) / PX); let en = null;
    for (let r = Math.max(0, r0); r <= r1 && r < g.t.length; r++) for (let k = Math.max(0, c0); k <= c1 && k < KOL; k++) if (g.t[r][k]) { const [x, y] = yer(g, r, k), nx = b.x - Math.max(x, Math.min(x + BW, b.x)), ny = b.y - Math.max(y, Math.min(y + BH, b.y)), m = nx * nx + ny * ny; if (m < R * R && (!en || m < en.m)) en = { m, nx, ny, r, k, x, y }; }
    if (!en) return 0; const f = g.t[en.r][en.k];
    if (g.etki.ates > 0 && f.k !== "#") { vur(g, en.r, en.k, 9); return 0; }
    if (!en.m) { en.nx = b.x - en.x - BW / 2; en.ny = (b.y - en.y - BH / 2) * BW / BH; } // merkez içeride
    if (Math.abs(en.nx) > Math.abs(en.ny)) { b.vx = Math.abs(b.vx) * (en.nx < 0 ? -1 : 1); b.x = en.nx < 0 ? en.x - R : en.x + BW + R; } else { b.vy = Math.abs(b.vy) * (en.ny < 0 ? -1 : 1); b.y = en.ny < 0 ? en.y - R : en.y + BH + R; }
    vur(g, en.r, en.k);
    if (g.bos > 7) { const a = Math.atan2(b.vy, b.vx) + (g.rast() - .5) * .9; b.vx = Math.cos(a); b.vy = Math.sin(a); } // demirler arasında kısır döngüye girmesin
    egim(b, hizi(g)); return 1;
  }
  function guncelle(g, dt) {
    if (g.bitti) return;
    // raket
    const rw = raketEn(g); g.r.w += (rw - g.r.w) * Math.min(1, dt * 12); g.r.x += (g.r.hedef - g.r.x) * Math.min(1, dt * 28); g.r.x = Math.max(g.r.w / 2, Math.min(W - g.r.w / 2, g.r.x));
    if (g.gecis > 0) { g.gecis -= dt; if (g.gecis <= 0) { if (g.bolum >= BOLUM.length) { g.bitti = 2; g.olay.push(["kazandi"]); } else { bolumKur(g, g.bolum + 1); g.olay.push(["bolum"]); } } return; }
    const oynuyor = g.top.some(b => b.tut === null); if (oynuyor) { g.sure += dt; g.bos += dt; g.yardim += dt; for (const k in g.etki) if (g.etki[k] > 0) g.etki[k] -= dt; }
    const hiz = hizi(g);
    if (g.yardim > 11 && !g.cip.length) { g.yardim = 0; const l = []; g.t.forEach((s, r) => s.forEach((b, c) => b && b.k !== "#" && l.push([r, c]))); if (l.length && l.length < 9) { const [r, c] = l[Math.floor(g.rast() * l.length)], [x, y] = yer(g, r, c); g.cip.push({ x: x + BW / 2, y: y + BH, tur: "lazer" }); } } // son fayansları kovalamak uzamasın
    if (BOLUM[g.bolum - 1].in && oynuyor) { let alt = 0; g.t.forEach((s, r) => { if (s.some(b => b && b.k !== "#")) alt = r; }); if (Y0 + alt * PY + g.oy < 360) g.oy += BOLUM[g.bolum - 1].in * dt; }
    for (const s of g.t) for (const b of s) if (b && b.p > 0) b.p -= dt * 5;
    for (const b of g.top) {
      if (b.tut !== null) { b.x = Math.max(R, Math.min(W - R, g.r.x + b.dx)); b.y = RY - R; if (b.tut > 0 && (b.tut -= dt) <= 0) { b.tut = .001; const h = g.top.filter(q => q !== b && q.tut !== null); h.forEach(q => q._t = q.tut); const a = -Math.PI / 2 + Math.max(-1, Math.min(1, b.dx / (g.r.w / 2))) * 1.05; b.tut = null; b.vx = Math.cos(a) * hiz; b.vy = Math.sin(a) * hiz; } continue; }
      const v = Math.hypot(b.vx, b.vy) || 1; b.vx *= hiz / v; b.vy *= hiz / v; let yol = hiz * dt; while (yol > 0 && b.tut === null) { const a = Math.min(4, yol), q = Math.hypot(b.vx, b.vy); topAdim(g, b, b.vx / q * a, b.vy / q * a); yol -= a; }
    }
    // bombalar
    for (const p of g.pat) p.t -= dt; const pt = g.pat.filter(p => p.t <= 0); g.pat = g.pat.filter(p => p.t > 0);
    for (const p of pt) { const [x, y] = yer(g, p.r, p.c); g.olay.push(["patla", x + BW / 2, y + BH / 2]); for (let r = p.r - 1; r <= p.r + 1; r++) for (let c = p.c - 1; c <= p.c + 1; c++) vur(g, r, c, 3, 1); }
    // lazer: kendiliğinden ateşler
    if (g.etki.lazer > 0 && oynuyor) { g.lz = (g.lz || 0) - dt; if (g.lz <= 0) { g.lz = .36; for (const s of [-1, 1]) g.mermi.push({ x: g.r.x + s * (g.r.w / 2 - 6), y: RY - 4 }); g.olay.push(["lazer"]); } }
    for (const m of g.mermi) { m.y -= 560 * dt; const r = Math.floor((m.y - Y0 - g.oy) / PY), c = Math.floor((m.x - X0) / PX); if (g.t[r]?.[c]) { vur(g, r, c); m.y = -99; } } g.mermi = g.mermi.filter(m => m.y > 0);
    // pullar
    for (const p of g.cip) { p.y += (112 + g.bolum * 2) * dt; if (p.y > RY - 12 && p.y < RY + RH + 10 && Math.abs(p.x - g.r.x) < g.r.w / 2 + 12) { al(g, p.tur); p.y = 9999; } } g.cip = g.cip.filter(p => p.y < H + 20);
    g.top = g.top.filter(b => b.y < H + 16);
    if (!kalan(g)) { const b = 100 * g.bolum + 50 * g.can; g.skor += b; g.gecis = 2.1; g.cip = []; g.mermi = []; g.pat = []; g.olay.push(["temiz", b]); return; }
    if (!g.top.length) { g.can--; g.kombo = 0; g.etki = {}; g.cip = []; g.mermi = []; if (g.can <= 0) { g.bitti = 1; g.olay.push(["bitti"]); } else { servis(g); g.olay.push(["can"]); } }
  }
  const M = { W, H, R, RY, RH, KOL, PX, PY, BW, BH, X0, Y0, BOLUM, GUC, yeni, guncelle, birak, kalan, yer, bolumKur, al };
  if (typeof module !== "undefined") module.exports = M; else window.TuglaMotor = M;
})();
