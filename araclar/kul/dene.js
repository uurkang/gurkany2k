// Denge ölçümü: node araclar/kul/dene.js [class] [tur sayısı] — bot oyunu baştan oynar; bölge başına savaş, ölüm, hamle ve süre tahmini yazar.
const M = require("../../kul-motor.js"), V = M.V, C = process.argv[2] || "savasci", BITIS = +process.argv[3] || 1, SN = 4.2; // SN: hamle başına saniye (oyuncu + animasyon)
function donat(S) { // en iyileri giy, fazlayı parçala, silahı güçlendir
  for (const yv of ["silah", "zirh", "baslik", "pant", "bot", "yuzuk", "kolye"]) { const l = S.esya.filter(e => V.ESYA[e.id].yuva === yv && (yv !== "silah" || V.ESYA[e.id].sinif === C)).sort((a, b) => M.degeri(b, S.lv) - M.degeri(a, S.lv)); if (l[0]) S.giy[yv] = l[0].u; }
  if (S.giy.silah2 === S.giy.silah) delete S.giy.silah2; M.parcala(S, S.esya.filter(e => e.u !== S.giy.silah2).map(e => e.u)); for (const yv of ["silah", "zirh"]) while (M.giyili(S, yv).p < 5 && M.guclendir(S, S.giy[yv])); while (S.puan) { const k = ["kuvvet", "dayanik", "ceviklik"][S.puan % 3]; S.yet[k] = (S.yet[k] || 0) + 1; S.puan--; }
  if (S.us[C][0] >= 20 && !S.yol[C]) S.yol[C] = V.SINIF[C].yol[0].id; S.sec[C] = M.yetAcik(S, C).slice(-4).map(y => y.id); for (let i = 0; i < 4; i++) while (S.sandik[i]) M.sandikAc(S, i);
}
function savas(S, a) {
  const T = M.savasYap(S, a); T.basla(); let h = 0; while (!T.bitti && h < 300) { h++; const b = T.ben, D = T.bak.canlilar(T.dusman), hd = D.reduce((x, d) => d.can < x.can ? d : x), tehlike = D.some(d => d.niyet.t === "agir" && !d.kirik); if (b.can < b.max * .4 && T.iksir) { T.oyna({ t: "iksir" }); continue; }
    if (tehlike && b.can < b.max * .75) { T.oyna({ t: "savun" }); continue; } const l = S.sec[C].map(i => M.yetBul(C, i)).filter(T.yapabilir), ruh = T.parti.some(p => p.ruh && p.canli); let y = C === "cagirici" && !ruh ? l.find(q => q.cagir) : null; y = y || (D.length > 1 && l.find(q => q.h === "hepsi")) || l.filter(q => q.k && (!q.kombo || b.kombo >= 3)).sort((p, q) => q.k * (q.n || 1) - p.k * (p.n || 1))[0] || l.find(q => q.kalkan && b.can < b.max * .7); T.oyna(y ? { t: "yet", id: y.id, hedef: hd.no } : { t: "saldir", hedef: hd.no }); }
  return [T, h];
}
const S = M.yeniKayit(); S.giy.silah = S.esya.find(e => V.ESYA[e.id].sinif === C).u; donat(S); let top = 0, eskiZ = 0; const Y = [{ ad: "A", c: "okcu", el: "fiz" }, { ad: "B", c: "savasci", el: "ates" }];
while (S.z < BITIS && !(process.env.BOLGE && S.z * 10 + S.b >= +process.env.BOLGE)) {
  const z = S.z, b = S.b; let n = 0, ol = 0, ham = 0; while (S.z === z && S.b === b) { const a = { tur: "yol", z: S.z, b: S.b, d: S.d, yoldas: Y.slice(0, z || b > 2 ? 2 : b > 0 || S.d >= 4 ? 1 : 0) }, t = M.DURAK[S.d]; if (t === "sandik" || t === "kamp") { M.durakAl(S, a); donat(S); continue; } if (t === "olay") { M.olaySec(S, a, "oz"); continue; }
    let [T, h] = savas(S, a); n++; ham += h; if (T.bitti > 0) M.odul(S, T); else { ol++; for (let i = 0; i < 2; i++) { const e = { ...a, d: 0 }; for (let q = 0; q < 9; q++) { const k = Math.floor(Math.random() * S.d); if (M.DURAK[k] === "savas") e.d = Math.max(e.d, k); } const [T2, h2] = savas(S, e); n++; ham += h2; if (T2.bitti > 0) M.odul(S, T2); } } donat(S); if (n > 600) { console.log("TAKILDI", S.b, S.d, S.lv); process.exit(1); } }
  const dk = ham * SN / 60 + n * .6; top += dk; const w = M.giyili(S, "silah"); console.log(`z${z} b${b + 1} savaş ${n} yenilgi ${ol} hamle/savaş ${(ham / n).toFixed(1)} sv ${S.lv} (yaratık ${M.seviye(z, b, 19)}) ustalık ${S.us[C][0]} silah sv${w.s} n${w.n}+${w.p} ruh ${Object.keys(S.ruh).length} | ${dk.toFixed(0)} dk, toplam ${(top / 60).toFixed(1)} saat`);
}

// KAYIT=dosya.json BOLGE=n: n bölge oynanmış kaydı dosyaya yazar (arayüz denemesi için)
if (process.env.KAYIT) require("fs").writeFileSync(process.env.KAYIT, JSON.stringify(S));
