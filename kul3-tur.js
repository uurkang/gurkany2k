// KÜL KRALLIĞI (nemo'nun tasarımı) — kamp ateşi ve 20 duraklık sefer. DOM'suz. S = kayıt (JSON'a yazılabilir), S.sefer = süren sefer. window.Kul3Tur
(function (kok) {
  "use strict";
  const node = typeof module !== "undefined", A = node ? require("./kul3-ayar.js") : kok.Kul3Ayar, V = node ? require("./kul3-veri.js") : kok.Kul3Veri, M = node ? require("./kul3-motor.js") : kok.Kul3Motor;
  const { max, min, round, floor } = Math, SINIFLAR = Object.keys(V.SINIF), AD = ["Aldric", "Berengar", "Cedric", "Doruk", "Edda", "Falko", "Gisela", "Hadrian", "Isolde", "Joran", "Katla", "Leofric", "Mirelle", "Nestor", "Osric", "Petra", "Quill", "Rowena", "Sigrun", "Toran", "Ulric", "Vesna", "Wulfric", "Ysolt", "Zorin"];
  // Tohumlu rastgelelik: durum S.rs'te, her çekişte ilerler
  const zar = (S) => { const r = M.rng(S.rs); const f = () => { const v = r(); S.rs = r.s(); return v; }; f.ara = (a, b) => a + floor(f() * (b - a + 1)); f.sec = (l) => l[floor(f() * l.length)]; f.kar = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; };

  function kahraman(S, cls) { const r = zar(S), id = ++S.no, l = AD.filter(a => !S.kad.some(h => h.ad === a)); const h = { id, cls, ad: r.sec(l.length ? l : AD), xp: 0, lv: 1, w: 0, a: 0, sub: null, sec: V.temel(cls).slice(0, 4).map(y => y.id), tr: [null, null, null], scar: 0, dinlen: 0, yuz: floor(r() * 1e9) }; if (cls === "healer") h.sec = ["kutsal_dokunus", "arindirma", "isik_muhru", "kutsanmis_siginak"]; if (cls === "knight") h.sec = ["keskin_darbe", "kalkan_duvari", "savas_cigligi", "kabza_darbesi"]; if (cls === "mage") h.sec = ["kivilcim_atisi", "ayaz_zinciri", "cozen_muhur", "arkana_soku"]; S.kad.push(h); return h; }
  function yeniKayit(tohum = floor(Math.random() * 4294967296)) {
    const b = A.starting_resources, S = { v: 3, rs: tohum >>> 0, no: 0, altin: b.gold, oz: b.essence, depo: b.trinkets.slice(), kad: [], kamp: 1, canta: { bandage: 0, holy: 0, key: 0 }, acikZor: 0, sonZor: 0, tur: 0, zafer: 0, ilk5: false, sefer: null, parti: [], bitti: 0, rekor: 0, yendi: 0 };
    const r = zar(S), d = r.kar(SINIFLAR.filter(c => c !== "healer")).slice(0, 3); kahraman(S, "healer"); d.forEach(c => kahraman(S, c)); S.parti = S.kad.slice().sort((a, b) => V.SINIF[a.cls].yer - V.SINIF[b.cls].yer).map(h => h.id); return S;
  }
  const bul = (S, id) => S.kad.find(h => h.id === id), hazir = (S) => S.kad.filter(h => !h.dinlen), yerSay = (S) => A.campfire_levels[S.kamp - 1].slots, kademeSinir = (h) => min(3, h.lv - 1), havuz = (h) => [...V.temel(h.cls), ...(h.sub ? V.altYet(h.sub) : [])].map(y => y.id);

  // ------------------------------------------------------------ kamp ateşi (sadece sefer yokken)
  const odeyebilir = (S, c) => S.altin >= (c.gold || 0) && S.oz >= (c.essence || 0), ode = (S, c) => { S.altin -= c.gold || 0; S.oz -= c.essence || 0; };
  const K = {
    guclendir(S, id, tur) { const h = bul(S, id); if (S.sefer || !h || !["w", "a"].includes(tur) || h[tur] >= kademeSinir(h)) return false; const c = A.upgrade_cost[h[tur]]; if (!odeyebilir(S, c)) return false; ode(S, c); h[tur]++; return true; },
    altSinif(S, id, sub) { const h = bul(S, id); if (S.sefer || !h || h.lv < 3 || V.ALT[sub]?.sinif !== h.cls || h.sub === sub) return false; if (h.sub) { if (!odeyebilir(S, A.respec_cost)) return false; ode(S, A.respec_cost); } h.sub = sub; const p = havuz(h); h.sec = h.sec.filter(i => p.includes(i)); for (const y of V.temel(h.cls)) if (h.sec.length < 4 && !h.sec.includes(y.id)) h.sec.push(y.id); return true; },
    yetenekler(S, id, l) { const h = bul(S, id), p = h && havuz(h); if (S.sefer || !h || l.length !== 4 || new Set(l).size !== 4 || !l.every(i => p.includes(i))) return false; h.sec = l.slice(); return true; },
    tak(S, id, yuva, i) { const h = bul(S, id), t = S.depo[i]; if (S.sefer || !h || !t || yuva < 0 || yuva >= A.trinket_slots) return false; if (A.unique_per_hero && h.tr.some((q, n) => q === t && n !== yuva)) return false; S.depo.splice(i, 1); if (h.tr[yuva]) S.depo.push(h.tr[yuva]); h.tr[yuva] = t; return true; },
    cikar(S, id, yuva) { const h = bul(S, id); if (S.sefer || !h?.tr[yuva]) return false; S.depo.push(h.tr[yuva]); h.tr[yuva] = null; return true; },
    satisDeger: (t) => { const o = A.overflow[V.TILSIM[t].n]; return { gold: floor(o.gold * .5 + .5), essence: floor(o.essence * .5 + .5) }; },
    sat(S, i) { const t = S.depo[i]; if (S.sefer || !t) return false; const d = K.satisDeger(t); S.depo.splice(i, 1); S.altin += d.gold; S.oz += d.essence; return d; },
    kampYukselt(S) { const c = A.campfire_levels[S.kamp]; if (S.sefer || !c || S.oz < c.essence) return false; S.oz -= c.essence; S.kamp++; return true; },
    kiralanir: (S) => S.ilk5 && S.tur > 0 && !S.sefer && S.kad.length < yerSay(S),
    kirala(S) { if (!K.kiralanir(S) || S.altin < A.recruit_cost) return null; S.altin -= A.recruit_cost; return kahraman(S, zar(S).sec(SINIFLAR)); },
    // Hazır kahraman 4'ün altına inecekse de uğurlanamaz, yoksa sefere çıkılamaz
    ugurlanir: (S, id) => { const h = bul(S, id); return !S.sefer && !!h && S.kad.length > A.min_roster && hazir(S).filter(q => q !== h).length >= A.party_size; },
    ugurla(S, id) { if (!K.ugurlanir(S, id)) return false; const h = bul(S, id); h.tr.forEach(t => t && S.depo.push(t)); S.kad.splice(S.kad.indexOf(h), 1); S.parti = S.parti.filter(q => q !== id); return true; },
    cantaYer: (c) => ["bandage", "holy", "key"].reduce((n, k) => n + Math.ceil((c[k] || 0) / A.supplies[k].stack), 0),
    al(S, k) { const c = { ...S.canta, [k]: (S.canta[k] || 0) + 1 }; if (S.sefer || S.altin < A.supplies[k].cost || K.cantaYer(c) > A.bag_slots) return false; S.altin -= A.supplies[k].cost; S.canta = c; return true; },
    iade(S, k) { if (S.sefer || !S.canta[k]) return false; S.canta[k]--; S.altin += A.supplies[k].cost; return true; }
  };

  // ------------------------------------------------------------ sefer
  function basla(S, ids, zor) {
    if (S.sefer || ids.length !== A.party_size || new Set(ids).size !== A.party_size || zor > S.acikZor || zor < 0) return null; const l = ids.map(id => bul(S, id)); if (l.some(h => !h || h.dinlen)) return null; const r = zar(S), F = { zor, durak: 0, faz: "yol", yer: ids.slice(), ilkYer: ids.slice(), hp: {}, kanama: {}, dusen: [], altin: 0, oz: 0, xp: 0, esya: [], canta: { ...S.canta }, gecen: 0, tuzak: {}, sandik: {}, gorus: 0, guvence: 0, gunluk: [] };
    for (const h of l) F.hp[h.id] = M.maxCan(h); for (const [a, b] of V.BLOK) F.tuzak[r.ara(a, b)] = 1; for (const [a, b] of V.SANDIK_YER) { let n; do n = r.ara(a, b); while (V.DURAK[n - 1].tur !== "fight"); F.sandik[n] = 1; }
    S.canta = { bandage: 0, holy: 0, key: 0 }; S.sefer = F; S.parti = ids.slice(); S.sonZor = zor; return F;
  }
  const KA = (S) => A.difficulty_tiers[S.sefer.zor], ayakta = (S) => S.sefer.yer.map(id => bul(S, id)), can = (S, h) => S.sefer.hp[h.id];
  const gorusSans = (S) => min(A.scouting_cap, max(0, A.base_scouting + S.sefer.gorus + max(0, ...ayakta(S).map(h => M.tSabit(h.tr.filter(Boolean), "scout"))))), bozmaSans = (h) => min(A.disarm_cap, max(0, V.SINIF[h.cls].disarm + M.tSabit(h.tr.filter(Boolean), "disarm")));
  function hasarVer(S, oran) { return ayakta(S).slice(0, 2).map(h => { const F = S.sefer, d = max(1, round(M.maxCan(h) * oran)), e = F.hp[h.id]; F.hp[h.id] = max(1, e - d); return { id: h.id, d: e - F.hp[h.id] }; }); }
  // Sonraki durağa yürü: {tur: "tuzak" (görüldü, karar bekler) | "tuzakYedi" | "savas" | "rest"}
  function yuru(S) {
    const F = S.sefer; if (!F || F.faz !== "yol" || F.durak >= 20) return null; const n = F.durak + 1; if (F.tuzak[n] === 1) { F.tuzak[n] = 2; const r = zar(S); if (r() < gorusSans(S)) { F.faz = "tuzak"; return { tur: "tuzak", n }; } return { tur: "tuzakYedi", n, ...tuzakPatla(S) }; } return var_(S);
  }
  function tuzakPatla(S) { const F = S.sefer, vur = hasarVer(S, A.trap.hp_pct), v = max(1, round(A.trap.bleed * KA(S).scale)); for (const q of vur) { const l = F.kanama[q.id] = F.kanama[q.id] || []; l.push({ k: "bleed", v, n: A.trap.bleed_turns }); if (l.length > A.dot_max_stacks) l.shift(); } return { vur, kan: v }; }
  function tuzakBoz(S, id) { const F = S.sefer, h = bul(S, id); if (F?.faz !== "tuzak" || !F.yer.includes(id)) return null; F.faz = "yol"; const r = zar(S); if (r() < bozmaSans(h)) { const g = round(A.trap.gold * KA(S).currency_mult); F.altin += g; F.xp += A.trap.xp; return { ok: true, altin: g, xp: A.trap.xp }; } return { ok: false, ...tuzakPatla(S) }; }
  function var_(S) { const F = S.sefer, n = ++F.durak, D = V.DURAK[n - 1]; if (D.tur === "rest") { F.faz = "rest"; return { tur: "rest", n }; } F.faz = "savas"; const r = zar(S); F.sv = { tohum: floor(r() * 4294967296), dus: grup(S, n, r), gir: [] }; return { tur: "savas", n }; }
  function grup(S, n, r) { // düşman listesi: [anahtar, elit] (kayda sığsın diye kısa)
    const D = V.DURAK[n - 1]; if (D.tur === "final") return [["final"]]; if (D.tur === "miniboss") return [["miniboss"], ...Array.from({ length: r.ara(...A.miniboss.adds) }, () => ["undead_" + r.sec(["mage", "rogue", "damned"]), 0])];
    const [a, b, c, d] = A.enemy_groups[n], say = r.ara(a, b), el = min(say, r.ara(c, d)), on = Math.ceil(say / 2), l = []; for (let i = 0; i < say; i++) l.push(D.race + "_" + r.sec(i < on ? ["knight", "assassin", "damned", "healer"] : ["mage", "rogue", "healer", "damned"].filter(q => q !== "healer" || !l.some(z => z.endsWith("healer"))))); const e = r.kar(l.map((_, i) => i)).slice(0, el); const sira = { knight: 0, assassin: 1, damned: 2, healer: 3, rogue: 4, mage: 5 }; return l.map((k, i) => [k, e.includes(i) ? 1 : 0]).sort((x, y) => sira[x[0].split("_")[1]] - sira[y[0].split("_")[1]]);
  }
  function savasKur(S) { const F = S.sefer, r = M.rng(F.sv.tohum ^ 0x5bd1e995), dus = F.sv.dus.map(([k, e], i) => k === "final" || k === "miniboss" ? M.patronBirim("e" + (i + 1), k, F.zor, r) : M.dusmanBirim("e" + (i + 1), k, F.zor, e, r)); const kah = ayakta(S).map(h => ({ ...M.kahramanBirim({ ...h, hp: F.hp[h.id], dots: F.kanama[h.id] || [] }), id: "h" + h.id })); return M.savas({ kahraman: kah, dusman: dus, tohum: F.sv.tohum, canta: { bandage: F.canta.bandage, holy: F.canta.holy }, gir: F.sv.gir.length ? F.sv.gir : null }); }
  const hamleYaz = (S, B) => { if (S.sefer?.sv) S.sefer.sv.gir = B.girdi.slice(); };
  const tilsimDus = (S, r) => { const p = KA(S).rarity; let q = r() * p.reduce((a, b) => a + b, 0), n = 0; while (n < 3 && (q -= p[n]) > 0) n++; return r.sec(Object.keys(V.TILSIM).filter(t => V.TILSIM[t].n === n)); };
  function esyaEkle(S, t) { S.sefer.esya.push(t); }
  function savasBitti(S, B) { // → {son: "win"|"wipe"|"retreat", altin, oz, xp, esya, sandik, bitis}
    const F = S.sefer, n = F.durak, D = V.DURAK[n - 1], z = (u) => +String(u.id).slice(1); F.canta.bandage = B.canta.bandage; F.canta.holy = B.canta.holy; F.kanama = {}; F.sv = null; const dus = B.olen.map(z), sag = B.p.map(u => { F.hp[z(u)] = u.hp; return z(u); }); for (const id of dus) { F.hp[id] = 0; if (!F.dusen.includes(id)) F.dusen.push(id); } F.yer = [...F.ilkYer.filter(id => sag.includes(id))];
    if (B.son === "wipe") return { son: "wipe", bitis: bitir(S, "wipe") }; if (B.son === "retreat") return { son: "retreat", bitis: bitir(S, "retreat") };
    const r = zar(S), t = D.tur === "fight" ? "normal" : D.tur, d = A.drops[t], R = { son: "win", altin: round(r.ara(...d.gold) * KA(S).currency_mult), oz: round(r.ara(...d.essence) * KA(S).currency_mult), xp: A.xp[t], esya: [] }; F.gecen++; F.altin += R.altin; F.oz += R.oz; F.xp += R.xp; S.yendi++; if (r() < d.item) { const e = tilsimDus(S, r); R.esya.push(e); esyaEkle(S, e); }
    if (n === 20) { F.xp += A.xp.clear; R.bitis = bitir(S, "win"); return R; } F.faz = "yol"; if (F.sandik[n] === 1) { F.faz = "sandik"; R.sandik = 1; } return R;
  }
  function sandikAc(S, nasil) { // "key" | "force" | "leave"
    const F = S.sefer, c = A.chest; if (F?.faz !== "sandik" || (nasil === "key" && !F.canta.key)) return null; F.faz = "yol"; F.sandik[F.durak] = 2; if (nasil === "leave") return { birak: 1 }; const r = zar(S), key = nasil === "key", R = { esya: [] }; if (key) F.canta.key--; else if (r() < c.force_trap) R.vur = hasarVer(S, c.force_hp_pct);
    R.altin = round(r.ara(...(key ? c.gold : c.force_gold)) * KA(S).currency_mult); R.oz = round(r.ara(...(key ? c.essence : c.force_essence)) * KA(S).currency_mult); F.altin += R.altin; F.oz += R.oz; if (r() < (key ? c.item : c.force_item)) { const e = tilsimDus(S, r); R.esya.push(e); esyaEkle(S, e); } return R;
  }
  function mola(S, ne) { // "heal" | "scout" | "safe"
    const F = S.sefer; if (F?.faz !== "rest" || !["heal", "scout", "safe"].includes(ne)) return null; const R = { ne, iyi: [] }; if (ne === "heal") { for (const h of ayakta(S)) { const e = F.hp[h.id], m = M.maxCan(h); F.hp[h.id] = min(m, e + round(m * A.rest_stop.heal_pct)); R.iyi.push({ id: h.id, d: F.hp[h.id] - e }); } F.kanama = {}; } else if (ne === "scout") F.gorus = A.rest_stop.scout_bonus; else { F.guvence = 1; F.guvAltin = F.altin; F.guvOz = F.oz; F.guvEsya = F.esya.slice(); } F.faz = "yol"; return R;
  }
  function yolEsya(S, k, id) { // savaş aralarında eşya
    const F = S.sefer; if (!F || F.faz === "savas" || !F.canta[k] || !F.yer.includes(id) || !["bandage", "holy"].includes(k)) return null; const h = bul(S, id), m = M.maxCan(h); F.canta[k]--; if (k === "bandage") { delete F.kanama[id]; const e = F.hp[id]; F.hp[id] = min(m, e + max(1, round(m * A.supplies.bandage.heal_pct))); return { d: F.hp[id] - e }; } return { d: 0 };
  }
  function siraDegis(S, id, d) { const F = S.sefer; if (!A.corridor_reorder || !F || F.faz === "savas") return false; const i = F.yer.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= F.yer.length) return false; [F.yer[i], F.yer[j]] = [F.yer[j], F.yer[i]]; F.ilkYer = [...F.yer, ...F.ilkYer.filter(q => !F.yer.includes(q))]; return true; }
  const cekil = (S) => S.sefer && ["yol", "rest", "tuzak", "sandik"].includes(S.sefer.faz) ? bitir(S, "retreat") : null;
  const seviye = (xp) => { let l = 1; while (l < 5 && xp >= A.level_xp[l]) l++; return l; }, cdSinir = (n) => min(A.run_cd_max, max(0, n - A.run_cd_free_roster));
  function esyaAyir(l) { if (l.length <= A.max_items) return [l.slice(), []]; const s = A.overflow_mode === "keep_best" ? l.map((t, i) => [t, i]).sort((a, b) => V.TILSIM[b[0]].n - V.TILSIM[a[0]].n || a[1] - b[1]).map(q => q[0]) : l; return [s.slice(0, A.max_items), s.slice(A.max_items)]; }
  function bitir(S, son) {
    const F = S.sefer, R = { son, zor: F.zor, durak: F.durak, gecen: F.gecen, altin: 0, oz: 0, esya: [], bozulan: [], xp: 0, seviye: [], yara: [], dinlen: [], yeni: null, acilan: null }, al = (l) => { const [k, b] = esyaAyir(l); R.esya = k; R.bozulan = b; b.forEach(t => { const o = A.overflow[V.TILSIM[t].n]; R.altin += o.gold; R.oz += o.essence; }); };
    if (son === "win") { R.altin = F.altin; R.oz = F.oz; al(F.esya); } else { const g = F.guvence ? A.rest_stop.loot_safety_keep : 0, ga = g * (F.guvAltin || 0), go = g * (F.guvOz || 0); if (g) al(F.guvEsya); const k = son === "retreat" ? A.retreat_keep : 0; R.altin += round(ga + max(0, F.altin - ga) * k); R.oz += round(go + max(0, F.oz - go) * k); }
    S.altin += R.altin; S.oz += R.oz; S.depo.push(...R.esya); if (son === "win" || (son === "wipe" ? A.keep_xp_on_wipe : A.keep_xp_on_retreat)) R.xp = F.xp;
    const l = F.ilkYer.map(id => bul(S, id)); for (const h of l) { if (!A.downed_heroes_earn_xp && F.dusen.includes(h.id)) continue; h.xp += R.xp; const n = seviye(h.xp); if (n > h.lv) { R.seviye.push({ id: h.id, lv: n }); h.lv = n; } }
    const dus = F.dusen.slice(); for (const h of S.kad) { if (h.dinlen > 0) h.dinlen--; } for (const h of l) { if (dus.includes(h.id)) { h.scar = 1; R.yara.push(h.id); } else h.scar = 0; }
    const cd = cdSinir(S.kad.length); for (const id of dus.slice().sort((a, b) => F.ilkYer.indexOf(a) - F.ilkYer.indexOf(b) || a - b).slice(0, cd)) { bul(S, id).dinlen = 1; R.dinlen.push(id); }
    S.tur++; if (son === "win") { S.zafer++; if (F.zor === S.acikZor && S.acikZor < 3) { S.acikZor++; R.acilan = S.acikZor; } S.bitti = max(S.bitti, F.zor + 1); } S.rekor = max(S.rekor, F.zor * 20 + F.gecen); S.sefer = null; S.canta = { bandage: 0, holy: 0, key: 0 };
    if (!S.ilk5 && (son !== "retreat" || F.gecen >= A.run1_unlock_min_stops_on_retreat)) { S.ilk5 = true; if (S.kad.length < yerSay(S)) { const g = SINIFLAR.filter(c => !S.kad.some(h => h.cls === c)); R.yeni = kahraman(S, zar(S).sec(g.length ? g : SINIFLAR)).id; } } return R;
  }
  const T = { A, V, M, yeniKayit, kahraman, bul, hazir, yerSay, kademeSinir, havuz, K, basla, yuru, tuzakBoz, var_, savasKur, savasBitti, hamleYaz, sandikAc, mola, yolEsya, siraDegis, cekil, bitir, seviye, cdSinir, esyaAyir, gorusSans, bozmaSans, ayakta, can, tilsimDus, zar };
  if (node) module.exports = T; else kok.Kul3Tur = T;
})(typeof window !== "undefined" ? window : globalThis);
