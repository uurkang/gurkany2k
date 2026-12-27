// KÂĞIT YILAN kuralları (DOM yok, node'da denenebilir). Çizim ve arayüz: yilan.js
(function () {
  "use strict";
  const EN = 15, BOY = 17, YON = { sol: [-1, 0], sag: [1, 0], yukari: [0, -1], asagi: [0, 1] };
  const hiz = (g) => Math.min(11.5, 6 + g.yenen * .1) * (g.sabun > 0 ? .68 : 1);
  const seviye = (g) => 1 + Math.floor(g.yenen / 6);
  const dolu = (g, x, y) => g.h.some(p => p[0] === x && p[1] === y) || [g.yem, g.altin, g.ek].some(p => p && p.x === x && p.y === y);
  function bos(g) { const l = []; for (let y = 0; y < BOY; y++) for (let x = 0; x < EN; x++) if (!dolu(g, x, y)) l.push([x, y]); return l.length ? l[Math.floor(g.rast() * l.length)] : null; }
  const koy = (g, ek) => { const b = bos(g); return b ? { x: b[0], y: b[1], ...ek } : null; };
  function yeni(rast = Math.random) { const g = { rast, h: [[5, 8], [4, 8], [3, 8], [2, 8]], ek: null, altin: null, yem: null, yon: "sag", sira: [], buyu: 0, skor: 0, yenen: 0, f: 0, sabun: 0, bekle: 0, bitti: 0, yedi: 0, sure: 0, olay: [], son: [1, 8] }; g.yem = koy(g, {}); return g; }
  // Anında tepki: yılan yeni kareye daha yeni girdiyse (f < .42) o adım geri alınır ve istenen yöne hemen dönülür. Yem yenen ya da zaten dönüş olan adım geri alınmaz.
  function hemen(g, y) {
    const e = g.eski; if (g.sira.length || g.bitti || g.f >= .42 || !e || !e.duz) return false; const simdi = [g.h, g.buyu]; g.h = e.h; g.buyu = e.buyu;
    if (olur(g, sonraki(g, y))) { [g.h, g.buyu] = simdi; return false; } g.sira.push(y); adim(g); return true;
  }
  function don(g, y) { const s = g.sira.length ? g.sira[g.sira.length - 1] : g.yon, a = YON[s], b = YON[y]; if (g.sira.length > 1 || (a[0] === b[0]) || (a[1] === b[1])) return; if (!hemen(g, y)) g.sira.push(y); } // geri dönüş ve aynı yön sayılmaz
  const olur = (g, [x, y]) => x < 0 || y < 0 || x >= EN || y >= BOY || g.h.some((p, i) => (i < g.h.length - 1 || g.buyu > 0) && p[0] === x && p[1] === y);
  const sonraki = (g, y) => [g.h[0][0] + YON[y][0], g.h[0][1] + YON[y][1]];
  function adim(g) {
    const once = g.yon; if (g.sira.length) g.yon = g.sira.shift(); const n = sonraki(g, g.yon), yedi0 = g.yedi; g.eski = { h: g.h.map(p => p), buyu: g.buyu, duz: g.yon === once };
    g.h.unshift(n); g.son = g.h[g.h.length - 1]; if (g.buyu > 0) g.buyu--; else g.h.pop();
    const de = (p) => p && p.x === n[0] && p.y === n[1], s = seviye(g); for (const k of ["yem", "altin", "ek"]) if (de(g[k])) g.yedi++; // yenen her şey (kaka, altın, sabun, makas) 5 rulo
    if (de(g.yem)) { g.yenen++; g.buyu++; g.skor += 10 * s; g.olay.push(["yem", n[0], n[1], 10 * s]); g.yem = koy(g, {}); if (seviye(g) > s) g.olay.push(["seviye", seviye(g)]);
      if (g.yenen % 5 === 0 && !g.altin) g.altin = koy(g, { t: 7, T: 7 }); if (g.yenen % 8 === 0 && !g.ek) g.ek = koy(g, { tur: g.h.length > 16 && g.rast() < .6 ? "makas" : "sabun", t: 9, T: 9 }); }
    if (de(g.altin)) { const p = Math.round(50 * s * (.5 + .5 * g.altin.t / g.altin.T) / 5) * 5; g.skor += p; g.buyu += 2; g.olay.push(["altin", n[0], n[1], p]); g.altin = null; }
    if (de(g.ek)) { if (g.ek.tur === "makas") { const k = g.h.splice(Math.max(4, g.h.length - 6)); g.buyu = 0; g.son = g.h[g.h.length - 1]; g.skor += 20 * s; g.olay.push(["makas", n[0], n[1], 20 * s, k]); } else { g.sabun = 8; g.olay.push(["sabun", n[0], n[1]]); } g.ek = null; }
    if (g.yedi !== yedi0) g.eski = null;
    if (!g.yem && g.h.length >= EN * BOY - 2) { g.bitti = 2; g.olay.push(["kazandi"]); } else if (!g.yem) g.yem = koy(g, {});
  }
  function guncelle(g, dt) {
    if (g.bitti) return; g.sure += dt; if (g.sabun > 0) g.sabun -= dt; for (const k of ["altin", "ek"]) if (g[k] && (g[k].t -= dt) <= 0) g[k] = null;
    // çarpmadan önce çok kısa bir pay: son anda dönebilsin
    const y = g.sira[0] || g.yon; if (g.f + dt * hiz(g) >= 1 && olur(g, sonraki(g, y))) { g.f = .999; g.bekle += dt; if (g.sira.length && olur(g, sonraki(g, y)) && !olur(g, sonraki(g, g.yon))) { g.sira.shift(); g.bekle = 0; return; } if (g.bekle > .11) { g.bitti = 1; g.olay.push(["bitti"]); } return; }
    g.bekle = 0; g.f += dt * hiz(g) * (g.sira.length ? 2.4 : 1); /* dönüş bekliyorsa kareyi çabuk bitir */ while (g.f >= 1 && !g.bitti) { g.f -= 1; adim(g); if (olur(g, sonraki(g, g.sira[0] || g.yon))) break; }
  }
  const M = { EN, BOY, YON, yeni, don, guncelle, hiz, seviye, olur, sonraki };
  if (typeof module !== "undefined") module.exports = M; else window.YilanMotor = M;
})();
