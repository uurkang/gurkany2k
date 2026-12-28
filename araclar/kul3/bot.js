// Deneme oyuncusu: her hamleyi basit puanla seçer. dene.js ve rapor.js kullanır
const T = require("../../kul3-tur.js"), { V, A, K } = T;
function hamle(B) {
  if (B.durum === "pre") { const l = B.onEsya(B.cur), u = B.cur, d = u.dots.reduce((a, q) => a + q.v * q.n, 0); return l.length && (d > u.hp * .25 || d >= u.hp || u.hp / u.max < .5) ? { t: "esya", k: l[0] } : { t: "gec" }; }
  const u = B.cur; let en = null, ep = -1; const koy = (p, g) => { if (p > ep) { ep = p; en = g; } };
  const dus = B.p.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (B.canta.bandage && !u.esya && dus.hp / dus.max < .35) return { t: "esya", k: "bandage", slot: B.yer(dus) };
  const ort = (h, y) => { const c = B.kritik(u, h, y); return (B.hasar(u, h, y, false, .5) * (1 - c) + B.hasar(u, h, y, true, .5) * c) * B.isabet(u, h, y) * (y.hits || 1); };
  for (const id of u.skills) { const y = V.YET[id]; if (B.engel(u, y)) continue;
    if (y.hedef[0] === "e" || y.hedef === "both") for (const S of B.slotlar(u, y)) { let p = 0; for (const h of B.hedefler(u, y, S)) { const d = ort(h, y); p += d >= h.hp ? h.hp + 14 : d + d / h.hp * 4; if (h.shield) p -= min(h.shield.v, d) * .6;
      for (const [k, o] of y.e || []) p += k === "stun" ? B.sans(u, h, "stun", o.base) * 11 * (h.patron ? 1 : 1) : k === "dot" ? B.sans(u, h, o.k, o.base) * Math.min(h.hp, o.v * u.wm * o.n) * .8 : k === "debuff" ? 2.2 : k === "curse" ? 4 * B.sans(u, h, "curse", o.base, null) : k === "mark" ? (h.st.some(s => s.k === "mark") ? 0 : h.hp > 25 ? 6 : 0) : k === "detonate" ? h.dots.reduce((a, q) => a + q.v * q.n, 0) * .3 : 0; }
      if (y.low) p += Math.min(4, dus.max - dus.hp); if (y.harvest) p -= 7; koy(p, { t: "yet", id, slot: S }); }
    if (y.hedef === "ally" || y.hedef === "both" || y.hedef === "self" || y.hedef === "allies" || y.hedef === "self1") {
      const L = y.hedef === "self" ? [u] : y.hedef === "allies" ? B.p : y.hedef === "self1" ? [...new Set([u, B.p[0]])] : null, puan = (h) => { let p = 0; const tehdit = h === B.p[0] || h === B.p[1] ? 1 : .7; for (const [k, o] of [...(y.a || []), ...(y.hedef === "self" ? y.s || [] : [])]) p += k === "heal" ? Math.min(h.max - h.hp, (Array.isArray(o.v) ? 21 : o.v) * u.am) * (h.hp / h.max < .5 ? 1.5 : 1) : k === "shield" ? Math.max(0, o.v * u.am - (h.shield?.v || 0)) * .75 * tehdit : k === "dr" ? 9 : k === "cleanse" ? h.dots.reduce((a, q) => a + q.v * q.n, 0) : k === "taunt" ? (h.hp / h.max > .5 && B.e.length > 1 ? 6 : 0) : k === "riposte" ? 7 : k === "buff" ? (o.st.dmg ? 6 : 1.5) : 0; return p; };
      if (L) koy(L.reduce((a, h) => a + puan(h), 0) * SV, { t: "yet", id }); else for (const S of B.slotlar(u, y, "dost")) { const h = S === 5 ? B.sum : B.p[S - 1]; koy(puan(h) * SV * (S === 5 ? .3 : 1), { t: "yet", id, slot: S, side: "dost" }); } }
    if (y.hedef === "summon") koy(12, { t: "yet", id }); if (y.hedef === "downed") koy(40, { t: "yet", id, slot: B.olen[0].id });
  }
  if (ep <= .5) { if (B.durtebilir(u)) return { t: "durt" }; const i = B.yer(u), iyi = V.SINIF[u.cls].yer, d = i < iyi ? 1 : -1; if (B.kayabilir(u, d)) return { t: "git", d }; if (B.kayabilir(u, -d)) return { t: "git", d: -d }; if (!en) return { t: "pas" }; } return en;
}
const { min } = Math, SV = +process.env.SAVUN || 1; // savunma ve şifaya verilen önem
function savasOyna(B, olay) { let l = B.basla(); olay?.(l, null); let n = 0; while (B.durum !== "son") { if (++n > 4000) throw Error("savaş bitmiyor"); const g = hamle(B); l = B.oyna(g); if (l === null) throw Error("geçersiz hamle " + JSON.stringify(g)); olay?.(l, g); } return B; }
// Bütün sefer. ayar: {cekil: takım zayıfken geri çekil}
function sefer(S, o = {}) {
  const F0 = T.basla(S, o.ids || parti(S), o.zor ?? S.acikZor); if (!F0) throw Error("sefer başlamadı"); const ek = o.kayit || (() => { }); let bit = null;
  while (S.sefer) { const F = S.sefer;
    for (const id of F.yer) { const h = T.bul(S, id), m = T.M.maxCan(h); while (F.canta.bandage > 0 && F.hp[id] / m < .45) { const R = T.yolEsya(S, "bandage", id); ek("esya", { h, R }); } }
    if (F.faz === "yol") { const c = F.yer.reduce((a, id) => a + F.hp[id] / T.M.maxCan(T.bul(S, id)), 0); if (o.cekil && c < o.cekil && F.gecen >= 4) { bit = T.cekil(S); break; } const Y = T.yuru(S); ek("yuru", Y); continue; }
    if (F.faz === "tuzak") { const id = F.yer.slice().sort((a, b) => T.bozmaSans(T.bul(S, b)) - T.bozmaSans(T.bul(S, a)))[0]; ek("boz", { h: T.bul(S, id), R: T.tuzakBoz(S, id) }); continue; }
    if (F.faz === "rest") { const e = F.yer.some(id => F.hp[id] / T.M.maxCan(T.bul(S, id)) < .85); ek("mola", T.mola(S, e ? "heal" : "safe")); continue; }
    if (F.faz === "sandik") { const nas = F.canta.key ? "key" : F.yer.slice(0, 2).every(id => F.hp[id] / T.M.maxCan(T.bul(S, id)) > .5) ? "force" : "leave"; ek("sandik", { nas, R: T.sandikAc(S, nas) }); continue; }
    const B = T.savasKur(S), l = []; savasOyna(B, (q, g) => l.push([q, g])); const R = T.savasBitti(S, B); ek("savas", { B, l, R }); if (R.bitis) bit = R.bitis; }
  return bit;
}
function parti(S) { const g = (h) => h.lv * 2 + h.w + h.a - (h.scar ? 1 : 0), l = T.hazir(S).slice().sort((a, b) => g(b) - g(a)), s = []; const he = l.find(h => h.cls === "healer"); if (he) s.push(he); for (const h of l) if (s.length < 4 && !s.includes(h) && !s.some(q => q.cls === h.cls)) s.push(h); for (const h of l) if (s.length < 4 && !s.includes(h)) s.push(h); return s.sort((a, b) => V.SINIF[a.cls].yer - V.SINIF[b.cls].yer || a.id - b.id).map(h => h.id); }
const SUB = { knight: ["warrior", ["keskin_darbe", "savas_cigligi", "kabza_darbesi", "son_yemin"]], mage: ["sorcerer", ["kivilcim_atisi", "arkana_soku", "kor_patlamasi", "kataklizma"]], rogue: ["bowman", ["hizli_atis", "avci_isareti", "arbalet_ignesi", "olumcul_salvo"]], healer: ["rahip", ["kutsal_dokunus", "sifa_dalgasi", "kutsanmis_siginak", "mucizevi_dirilis"]], damned: ["plague", ["kara_tirnak", "veba_sisesi", "curume_yayilimi", "lanetli_cinlama"]], assassin: ["robber", ["cift_kesik", "pasli_bicak", "kemik_aralayici", "infaz"]] };
function kampYap(S) { // seferden sonra: alt sınıf, güçlendirme, tılsım, kiralama, erzak
  for (const h of S.kad) if (h.lv >= 3 && !h.sub) { K.altSinif(S, h.id, SUB[h.cls][0]); K.yetenekler(S, h.id, SUB[h.cls][1]); }
  for (const id of parti(S)) for (let y = 0; y < 3; y++) { const h = T.bul(S, id); if (!h.tr[y] && S.depo.length) for (let i = 0; i < S.depo.length; i++) if (K.tak(S, id, y, i)) break; }
  if (S.kad.length < 6 && S.altin > 900) K.kirala(S); let d = true; while (d) { d = false; for (const id of parti(S)) for (const t of ["a", "w"]) if (S.altin >= 450 && K.guclendir(S, id, t)) d = true; }
  while (S.canta.bandage < 6 && S.altin >= 100 && K.al(S, "bandage")); if (S.altin > 700) K.al(S, "key"); if (S.altin > 700) K.al(S, "holy");
}
module.exports = { T, hamle, savasOyna, sefer, parti, kampYap };
