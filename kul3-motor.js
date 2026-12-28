// KÜL KRALLIĞI (nemo'nun tasarımı) — savaş motoru. DOM'suz ve belirlenimci: aynı tohum + aynı hamleler = aynı savaş (yarım kalan savaş böyle geri yüklenir). window.Kul3Motor
// B = savas({kahraman:[...], dusman:[...], tohum, canta, kademe}); B.basla() olay listesi döndürür; B.durum: "pre" (sıra başı, kanama işlemeden eşya) | "act" | "son"
// Hamle: {t:"yet", id, slot, side, d} · {t:"git", d} · {t:"durt"} · {t:"pas"} · {t:"esya", k, slot} · {t:"cekil"} ; "pre"de {t:"esya", k} ya da {t:"gec"}
(function (kok) {
  "use strict";
  const node = typeof module !== "undefined", A = node ? require("./kul3-ayar.js") : kok.Kul3Ayar, V = node ? require("./kul3-veri.js") : kok.Kul3Veri;
  const { max, min, round, floor, abs } = Math, sik = (x, a, b) => max(a, min(b, x)), top = (l) => l.reduce((a, b) => a + b, 0);
  const rng = (s) => { let a = s >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.s = () => a; return f; };

  // ------------------------------------------------------------ birimler
  const tKos = (k, slot, oran, tur) => k.pos ? k.pos.includes(slot) : k.r1 !== undefined ? (tur === 1) === !!k.r1 : k.hp ? (k.hp[2] ? oran > k.hp[0] : oran >= k.hp[0]) && (k.hp[1] > 1 || oran < k.hp[1]) : true;
  const tSabit = (tr, key) => top(tr.map(id => V.TILSIM[id]?.st[key] || 0));
  function maxCan(h) { const n = round(V.SINIF[h.cls].hp * A.gear_mult[h.a] * (1 + tSabit(h.tr || [], "hp"))); return h.scar ? round(n * A.scar.hp) : n; }
  // Kahraman kaydından savaş birimi. h: {id, cls, sub, lv, w, a, sec, tr, scar, hp?}
  function kahramanBirim(h) {
    const c = V.SINIF[h.cls], m = maxCan(h); return { id: h.id, side: "p", ad: h.ad, cls: h.cls, race: "hero", max: m, hp: h.hp === undefined ? m : h.hp, dmg: c.dmg, wm: A.gear_mult[h.w], am: A.gear_mult[h.a], base: { crit: c.crit, spd: c.spd + (h.scar ? A.scar.spd : 0), acc: c.acc, dodge: c.dodge, prot: c.prot }, res: { ...c.res }, bonusRes: h.lv >= 5 ? A.mastery_res : 0, tr: (h.tr || []).filter(Boolean), skills: h.sec.slice(), dots: (h.dots || []).map(d => ({ ...d })) };
  }
  function dusmanBirim(id, anahtar, kademe, elit, r = Math.random) {
    const D = V.DUSMAN[anahtar], K = A.enemy_races[D.race], c = V.SINIF[D.cls], s = A.difficulty_tiers[kademe].scale, yer = sik(A.enemy_class_place[D.cls] + (r() - .5) * .2, 0, 1), can = round((K.hp[0] + (K.hp[1] - K.hp[0]) * yer) * s * A.enemy_hp_mult);
    return { id, side: "e", ad: null, tur: anahtar, yaratik: D.yaratik, cls: D.cls, race: D.race, elit: !!elit, max: can, hp: can, dmg: c.dmg, wm: s * A.enemy_dmg_mult, am: s * A.enemy_support_mult, base: { crit: c.crit, spd: round(K.spd[0] + (K.spd[1] - K.spd[0]) * A.enemy_spd_place[D.cls]), acc: c.acc, dodge: K.dodge, prot: K.prot }, res: { ...K.res }, bonusRes: 0, tr: [], skills: elit ? [D.normal, ...D.elit] : [D.normal], normal: D.normal, dots: [] };
  }
  function patronBirim(id, tur, kademe, r = Math.random) {
    const P = V.PATRON[tur], K = tur === "final" ? A.final_boss : A.miniboss, s = A.difficulty_tiers[kademe].scale, can = round((K.hp[0] + (K.hp[1] - K.hp[0]) * r()) * s * A.enemy_hp_mult), f = tur === "final", kit = f ? P.kits[0] : P.kits;
    return { id, side: "e", ad: P.ad, tur, yaratik: P.yaratik, cls: P.cls, patron: true, race: f ? K.phases[0].race : P.races[0], races: f ? null : P.races, elit: true, max: can, hp: can, dmg: K.dmg, wm: s * A.enemy_dmg_mult, am: s * A.enemy_support_mult, base: { crit: K.crit, spd: K.slots[0], acc: K.acc, dodge: K.dodge, prot: K.prot }, slots: K.slots, res: { ...(f ? K.phases[0].res : K.res) }, bonusRes: 0, tr: [], kits: kit, skills: kit.flat(), normal: kit[0][0], faz: 0, dots: [] };
  }

  // ------------------------------------------------------------ savaş
  function savas({ kahraman, dusman, tohum = 1, canta = {}, gir = null }) {
    const rnd = rng(tohum), B = { tur: 0, durum: "bas", son: null, p: [], e: [], olen: [], sum: null, sira: [], i: -1, cur: null, slot: 0, canta: { bandage: 0, holy: 0, ...canta }, niyet: {}, cekil: null, rnd, girdi: [] };
    let O = []; const SIRALI = new Set(["yer", "ol", "diril", "cagir", "tur"]), ol = (t, o = {}) => { O.push({ t, ...o, ...(SIRALI.has(t) ? { p: B.p.map(u => u.id), e: B.e.map(u => u.id) } : {}) }); };
    const kur = (u) => Object.assign(u, { cd: {}, cdYeni: {}, kul: {}, st: [], shield: null, stun: 0, stunSay: 0, kaydi: false, kaydiYeni: false, giris: 1 });
    B.p = kahraman.map(kur); B.e = dusman.map(kur);
    const tarafi = (u) => u.side === "p" ? B.p : B.e, yer = (u) => u.nobetci ? 5 : tarafi(u).indexOf(u) + 1, canli = (u) => u.nobetci ? B.sum === u : tarafi(u).includes(u), hepsi = () => [...B.p, ...B.e, ...(B.sum ? [B.sum] : [])], bul = (id) => hepsi().find(u => u.id === id);
    B.yer = yer; B.bul = bul; B.hepsi = hepsi;
    const vari = (u, k) => u.st.some(s => s.k === k);
    // Toplam değer: tılsımlar (sıra, can ve tur koşulu o AN bakılır) + süreli etkiler
    function ek(u, key) { let n = 0; if (u.tr.length) { const s = yer(u), o = u.hp / u.max; for (const id of u.tr) { const t = V.TILSIM[id]; n += t.st[key] || 0; for (const k of t.kos) if (k[key] && tKos(k, s, o, B.tur)) n += k[key]; } } for (const s of u.st) { if (s.st?.[key]) n += s.st[key]; if (s.k === "curse" && A.curse[key]) n += A.curse[key]; if (s.k === "root" && key === "spd") n -= 2; } return n; }
    const stat = (u, k) => u.base[k] + ek(u, k); B.ek = ek;
    const hiz = (u) => max(A.spd_floor, stat(u, "spd")), kacin = (u) => max(A.dodge_floor, stat(u, "dodge")), zirh = (u, del = 0) => sik(stat(u, "prot") * (1 - del), 0, A.prot_cap); B.hiz = hiz; B.kacin = kacin; B.zirh = zirh;
    const direnc = (u, k) => u.res[k] >= 1 ? 1 : min(A.res_cap, u.res[k] + ek(u, "r_" + k) + u.bonusRes); B.direnc = direnc;
    const sans = (u, h, k, base, sansK = k) => { const r = direnc(h, k); if (r >= 1) return 0; let c = sik(base + (sansK ? ek(u, "c_" + sansK) : 0) - r, A.chance_min, A.chance_max); if (k === "stun") c = sik(c * A.stun_diminish[min(2, h.stunSay)], A.chance_min, A.chance_max); return c; }; B.sans = sans;
    const hp = (u) => ({ hp: u.hp, sh: u.shield ? u.shield.v : 0 });

    function etki(h, s, kaynak) { // aynı kaynaktan gelen aynı etki yenilenir, birikmez
      const e = h.st.findIndex(q => q.k === s.k && (["curse", "mark", "taunt", "riposte", "stealth", "root", "dr", "reflect"].includes(s.k) || q.kay === kaynak)); if (e >= 0) h.st.splice(e, 1); h.st.push({ ...s, kay: kaynak, yeni: B.cur === h }); ol("durum", { b: h.id, k: s.k, st: s.st });
    }
    function kalkan(h, v, n, kay) { const s = h.shield, y = { v, n, kay, yeni: B.cur === h }; if (!s || s.kay === kay || v > s.v || (v === s.v && n > s.n)) h.shield = y; ol("kalkan", { b: h.id, d: v, ...hp(h) }); }
    function sifa(u, h, v) { if (!canli(h) || h.hp <= 0) return; const n = max(1, round(v * u.am * (1 + ek(u, "heal")) * (1 + ek(h, "heald")))), e = h.hp; h.hp = min(h.max, h.hp + n); ol("iyi", { a: u.id, b: h.id, d: h.hp - e, ham: n, ...hp(h) }); }
    function dotEkle(h, d) { d.top = d.v * d.n; h.dots.push(d); const l = h.dots.filter(q => q.k === d.k); if (l.length > A.dot_max_stacks) { const eski = l.slice(0, -1).reduce((a, b) => b.v * b.n < a.v * a.n ? b : a); h.dots.splice(h.dots.indexOf(eski), 1); } ol("durum", { b: h.id, k: d.k }); }
    function oldur(h) {
      const s = yer(h); if (h.nobetci) B.sum = null; else { const l = tarafi(h); l.splice(l.indexOf(h), 1); if (h.side === "p") B.olen.push(h); } h.hp = 0; h.dots = []; h.st = []; h.shield = null; h.stun = 0; ol("ol", { b: h.id, yer: s });
      if (B.sum && B.sum.sahip === h.id) { const n = B.sum; B.sum = null; ol("ol", { b: n.id, yer: 5 }); }
      if (h.side === "p" && B.p.length === 1) B.p[0].st = B.p[0].st.filter(q => q.k !== "stealth"); if (B.cekil) B.cekil.delete(h.id); bitti();
    }
    function bitti() { if (B.son) return true; if (!B.p.length) B.son = "wipe"; else if (!B.e.length) B.son = "win"; return !!B.son; }
    function canDus(h, n, o = {}) { // kalkan önce erir (dot ve patlama hariç)
      let k = n; if (!o.del && h.shield) { const e = min(h.shield.v, k); h.shield.v -= e; k -= e; if (h.shield.v <= 0) h.shield = null; } h.hp = max(o.nl ? 1 : 0, h.hp - k); return k;
    }
    function fazBak(h) { if (h.tur !== "final" || h.hp <= 0) return; const F = A.final_boss; while (h.faz < 2 && h.hp / h.max <= F.phase_at[h.faz]) { h.faz++; const f = F.phases[h.faz]; h.race = f.race; h.res = { ...f.res }; h.kits = V.PATRON.final.kits[h.faz]; h.skills = h.kits.flat(); h.normal = h.kits[0][0]; h.cd = {}; if (F.clear_dots_on_phase) h.dots = []; if (F.clear_debuffs_on_phase) h.st = h.st.filter(s => !["debuff", "curse", "mark", "root"].includes(s.k)); if (F.reset_stun_counter_on_phase) h.stunSay = 0; ol("faz", { b: h.id, n: h.faz, race: h.race }); } }

    // ---- vuruş
    const irk = (h, r) => h.race === r || !!h.races?.includes(r);
    function synCarp(u, h, y) { let s = 1; if (vari(h, "mark")) s += A.mark.syn; s += ek(h, "taken"); for (const [k, v] of y.syn || []) if (V.IRK[k] ? irk(h, k) : k === "marked" ? vari(h, "mark") : k === "marked_or_broken" ? vari(h, "mark") || h.st.some(q => q.st?.prot < 0) : k === "low_hp" ? h.hp / h.max < .35 : k === "shifted" ? u.kaydi : false) s += v; if (A.vs_race_in_synergy_cap) s += vsIrk(u, h); return s; }
    const vsIrk = (u, h) => top(Object.keys(V.IRK).filter(r => irk(h, r)).map(r => ek(u, "vs_" + r)));
    const etiket = (y) => y.tag === "MELEE" ? "m" : y.tag === "RANGED" ? "r" : null;
    const isabet = (u, h, y) => { const g = etiket(y); return sik(stat(u, "acc") + (y.acc || 0) + (g ? ek(u, "acc_" + g) : 0) + (vari(h, "mark") ? A.mark.acc : 0) - kacin(h), A.hit_min, A.hit_max) / 100; }; B.isabet = isabet;
    const kritik = (u, h, y) => { const g = etiket(y); return sik(stat(u, "crit") + (y.crit || 0) + (g === "m" ? ek(u, "crit_m") : 0) + (y.shiftCrit && u.kaydi ? y.shiftCrit : 0) + (vari(h, "mark") ? A.mark.crit : 0), 0, A.crit_cap); }; B.kritik = kritik;
    function hasar(u, h, y, kr, zar) { // zar 0-1: hasar aralığındaki yer
      const [a, b] = u.dmg, g = etiket(y), ham = (a + (b - a) * (A.damage_roll === "midpoint" ? .5 : zar)) * u.wm * y.mult, ekle = max(A.dmg_floor, 1 + ek(u, "dmg") + (g ? ek(u, "dmg_" + g) : 0) + (A.vs_race_in_synergy_cap ? 0 : vsIrk(u, h))), car = min(A.synergy_cap, (kr ? A.crit_mult : 1) * synCarp(u, h, y));
      const az = y.tag === "MAGIC" && A.magic_mitigation === "curse_res" ? direnc(h, "curse") : zirh(h, y.pen || 0); if (az >= 1) return 0; let d = max(1, round(ham * ekle * car * (1 - az))); if (vari(h, "dr")) d = max(1, round(d * (1 - A.sonyemin_dr))); return d;
    }
    B.hasar = hasar; B.synCarp = synCarp;
    function vurus(u, h, y, o = {}) { // tek vuruş: tuttu mu
      if (rnd() >= isabet(u, h, y)) { ol("iska", { a: u.id, b: h.id }); return false; } const kr = rnd() < kritik(u, h, y), d = hasar(u, h, y, kr, rnd()); canDus(h, d); ol("vur", { a: u.id, b: h.id, d, kr, tag: y.tag, karsi: o.karsi, ...hp(h) });
      const ya = h.st.find(s => s.k === "reflect"); if (ya && !o.karsi && irk(u, "undead") && u.hp > 0) { canDus(u, ya.v); ol("vur", { a: h.id, b: u.id, d: ya.v, yan: 1, ...hp(u) }); if (u.hp <= 0) oldur(u); else fazBak(u); }
      if (h.hp <= 0) oldur(h); else fazBak(h); return true;
    }
    function kaydir(u, d, zorla) { // d < 0 öne. Köklenen birimin üstünden geçilmez. Gerçekten kaydıysa true
      if (u.nobetci || vari(u, "root")) return false; const l = tarafi(u); let i = l.indexOf(u), n = 0; const y = d < 0 ? -1 : 1; for (let q = 0; q < abs(d); q++) { const k = l[i + y]; if (!k || vari(k, "root")) break; l[i] = k; l[i + y] = u; if (A.displaced_ally_counts_as_shifted) { k.kaydi = true; } i += y; n++; } if (n) { u.kaydi = true; u.kaydiYeni = B.cur === u; ol("yer", { b: u.id }); } return n > 0;
    }
    const tut = (u, h, k, base, sk) => { const c = sans(u, h, k, base, sk); if (c > 0 && rnd() < c) return true; ol("diren", { b: h.id, k, bagisik: c === 0 }); return false; };
    function dusmanaEtki(u, h, y) {
      for (const [k, o] of y.e || []) { if (!canli(h) || h.hp <= 0) return; switch (k) {
        case "stun": if (tut(u, h, "stun", o.base)) { h.stun = 1; h.stunSay++; ol("durum", { b: h.id, k: "stun" }); } break;
        case "dot": if (tut(u, h, o.k, o.base)) dotEkle(h, { k: o.k, v: max(1, round(o.v * u.wm)), n: o.n }); break;
        case "debuff": if (tut(u, h, "debuff", o.base)) etki(h, { k: "debuff", st: o.st, n: o.n }, y.id); break;
        case "curse": if (tut(u, h, "curse", o.base, null)) etki(h, { k: "curse", n: o.n }, y.id); break;
        case "mark": etki(h, { k: "mark", n: o.n }, y.id); break; case "root": if (tut(u, h, "move", o.base)) etki(h, { k: "root", n: o.n }, y.id); break;
        case "move": if (tut(u, h, "move", o.base)) kaydir(h, o.d); break;
        case "swap": { const l = tarafi(h), i = l.indexOf(h), q = l[i - 1]; if (!q) break; if (vari(h, "root") || vari(q, "root")) break; if (tut(u, h, "move", o.base) && tut(u, q, "move", o.base)) { l[i] = q; l[i - 1] = h; for (const z of [h, q]) { z.kaydi = true; z.kaydiYeni = false; } ol("yer", { b: h.id }); } break; }
        case "strip": h.st = h.st.filter(s => !(o.ne === "dodge" ? s.k === "stealth" || (s.k === "buff" && s.st.dodge > 0) : ["stealth", "dr", "riposte", "reflect", "taunt"].includes(s.k) || (s.k === "buff" && !s.eksi))); if (o.ne === "all") h.shield = null; ol("sil", { b: h.id, ...hp(h) }); break;
        case "detonate": { const l = h.dots, t = round(top(l.map(d => d.v * d.n)) * o.v); if (!l.length) break; h.dots = []; canDus(h, max(1, t), { del: 1 }); ol("vur", { a: u.id, b: h.id, d: max(1, t), dot: "poison", ...hp(h) }); if (h.hp <= 0) oldur(h); else fazBak(h); break; }
      } }
    }
    function dostaEtki(u, h, l, y) { for (const [k, o] of l || []) { if (!canli(h)) return; switch (k) {
      case "shield": kalkan(h, max(1, round(o.v * u.am)), o.n, y.id + u.id); break; case "heal": { const v = Array.isArray(o.v) ? o.v[0] + rnd() * (o.v[1] - o.v[0]) : o.v; sifa(u, h, v); break; }
      case "buff": etki(h, { k: "buff", st: o.st, n: o.n, eksi: Object.values(o.st).every(v => v < 0) }, y.id); break; case "taunt": case "riposte": case "stealth": case "dr": if (k === "stealth" && tarafi(h).length < 2) break; etki(h, { k, n: o.n }, y.id); break;
      case "reflect": etki(h, { k, n: o.n, v: max(1, round(o.v * u.wm)) }, y.id); break; case "cleanse": h.dots = h.dots.filter(d => !o.k.includes(d.k)); if (o.k.includes("curse")) h.st = h.st.filter(s => s.k !== "curse"); ol("arin", { b: h.id }); break;
      case "cost": if (rnd() < o.chance) dotEkle(h, { k: "bleed", v: A.friendly_bleed_cost_scales ? max(1, round(o.v * u.wm)) : o.v, n: o.n, nl: true }); break; case "step": kaydir(h, o.d); break;
    } } }
    const komsu = (l, S, z) => l[S] && z.includes(S + 1) ? S + 1 : S > 1 && l[S - 2] && z.includes(S - 1) ? S - 1 : null;
    function hedefler(u, y, S) { const l = u.side === "p" ? B.e : B.p; if (y.hedef === "eA") return [...l, ...(u.side === "e" && B.sum ? [B.sum] : [])]; if (y.hedef === "eF") return y.to.map(s => l[s - 1]).filter(Boolean); if (y.hedef === "eR") { const k = komsu(l, S, y.to); return [l[S - 1], k && l[k - 1]].filter(Boolean); } if (y.hedef === "eC") { const k = l[S] ? S + 1 : l[S - 2] ? S - 1 : null; return [l[S - 1], k && l[k - 1]].filter(Boolean); } return [l[S - 1]].filter(Boolean); }
    B.hedefler = hedefler;
    const SALDIRI = (y) => y.hedef[0] === "e" || y.hedef === "both";
    function yap(u, y, S, side, d) { // yeteneği uygula
      if (y.cd) { u.cd[y.id] = y.cd; u.cdYeni[y.id] = 1; } if (y.charge) u.kul[y.id] = 1;
      const saldir = SALDIRI(y) && !(y.hedef === "both" && side === "dost"), l = saldir ? hedefler(u, y, S) : []; ol("yet", { a: u.id, id: y.id, ad: y.ad, tag: y.tag, hedef: l.map(h => h.id) });
      if (y.harvest && B.sum) { const n = B.sum; B.sum = null; ol("ol", { b: n.id, yer: 5 }); }
      if (saldir) {
        const vurulan = []; for (const h of l) { let t = 0; for (let q = 0; q < (y.hits || 1); q++) { if (!canli(h) || u.hp <= 0 || B.son) break; if (vurus(u, h, y)) t++; } if (t) { vurulan.push(h); if (canli(h) && !B.son) dusmanaEtki(u, h, y); } if (B.son) break; }
        const P = u.side === "e" && !u.nobetci && y.id === u.normal && A.enemy_racial_passives[u.race]; if (P && !B.son) { const h = vurulan.find(q => canli(q) && q.side === "p"); if (h && direnc(h, P.dot) < 1 && rnd() < (A.racial_passive_resist === "multiply" ? P.chance * (1 - direnc(h, P.dot)) : sik(P.chance - direnc(h, P.dot), A.chance_min, A.chance_max))) dotEkle(h, { k: P.dot, v: max(1, round(P.v * u.wm / A.enemy_dmg_mult)), n: P.n }); }
        if (u.hp > 0 && canli(u) && !B.son) { if (y.low) { const q = [...tarafi(u), ...(u.side === "p" && B.sum ? [B.sum] : [])].sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (q) sifa(u, q, y.low); } dostaEtki(u, u, y.s, y); }
        for (const h of vurulan) if (!B.son && canli(h) && u.hp > 0 && canli(u) && vari(h, "riposte")) vurus(h, u, { id: "karsilik", tag: "MELEE", mult: A.riposte_mult }, { karsi: 1 });
        return;
      }
      if (y.hedef === "self") { const s = (y.s || []).find(q => q[0] === "choose"); if (s && d && s[1].d.includes(d)) kaydir(u, d); dostaEtki(u, u, y.s, y); }
      else if (y.hedef === "ally" || y.hedef === "both") { const h = S === 5 ? B.sum : tarafi(u)[S - 1]; if (h) dostaEtki(u, h, y.a, y); }
      else if (y.hedef === "allies") for (const h of [...tarafi(u), ...(u.side === "p" && B.sum ? [B.sum] : [])]) dostaEtki(u, h, y.a, y);
      else if (y.hedef === "self1") for (const h of new Set([u, tarafi(u)[0]])) dostaEtki(u, h, y.a, y);
      else if (y.hedef === "summon") { const N = V.NOBETCI, m = max(1, round(u.max * N.hp_pct)); B.sum = kur({ id: "n" + B.tur + u.id, side: "p", nobetci: 1, sahip: u.id, ad: N.ad, cls: "nobetci", race: N.race, max: m, hp: m, dmg: u.dmg, wm: u.wm * N.dmg_pct, am: 1, base: { crit: N.crit, spd: N.spd, acc: N.acc, dodge: N.dodge, prot: N.prot }, res: { ...N.res }, bonusRes: 0, tr: [], skills: [], dots: [] }); B.sum.giris = B.tur + 1; ol("cagir", { b: B.sum.id, a: u.id }); }
      else if (y.hedef === "downed") { const h = B.olen.find(q => q.id === S) || B.olen[0]; if (h) { B.olen.splice(B.olen.indexOf(h), 1); const c = h.cd, k = h.kul; Object.assign(h, { st: [], dots: [], shield: null, stun: 0, kaydi: false, hp: max(1, round(h.max * y.revive)), giris: B.tur + 1, cd: c, kul: k }); B.p.push(h); ol("diril", { b: h.id, a: u.id, ...hp(h) }); u.hp = max(1, u.hp - round(u.max * y.cost)); ol("vur", { a: u.id, b: u.id, d: round(u.max * y.cost), yan: 1, ...hp(u) }); } }
    }

    // ---- neler yapılabilir
    const cagiran = (l) => l.find(h => vari(h, "taunt")), kayabilir = (u, d) => { if (u.nobetci || vari(u, "root")) return false; const l = tarafi(u), i = l.indexOf(u); return (d ? [d] : [-1, 1]).some(q => l[i + q] && !vari(l[i + q], "root")); }; B.kayabilir = kayabilir;
    function slotlar(u, y, side) { // geçerli hedef sıraları (seçim gerekmiyorsa [0])
      const l = u.side === "p" ? B.e : B.p, D = tarafi(u);
      if (y.hedef[0] === "e" || (y.hedef === "both" && side !== "dost")) { if (y.hedef === "eA") return l.length ? [0] : []; if (y.hedef === "eF") return y.to.some(s => l[s - 1]) ? [0] : []; let s = y.to.filter(q => l[q - 1] && (y.seeStealth || y.hedef !== "e" && y.hedef !== "both" || !vari(l[q - 1], "stealth"))); if (y.hedef === "e" || y.hedef === "both") { const c = cagiran(l), k = c && l.indexOf(c) + 1; if (k && s.includes(k)) s = [k]; } return s; }
      if (y.hedef === "ally" || y.hedef === "both") return [...D.map((_, i) => i + 1), ...(u.side === "p" && B.sum ? [5] : [])].filter(q => A.ally_target_includes_self || D[q - 1] !== u); if (y.hedef === "downed") return B.olen.map(h => h.id); return [0];
    }
    B.slotlar = slotlar;
    function engel(u, y) { if (u.cd[y.id] > 0) return "cd"; if (y.charge && u.kul[y.id]) return "bitti"; if (!(u.patron && A.boss_ignores_cast_slot) && !y.from.includes(yer(u))) return "yer"; if (y.hedef === "summon" && B.sum) return "nobetci"; if (y.harvest && !B.sum) return "nobetciyok"; if (!slotlar(u, y).length && !(y.hedef === "both" && slotlar(u, y, "dost").length)) return "hedef"; return null; }
    B.engel = engel;
    const DURT = { ...V.ORTAK[2], id: "yakin_durtme" };
    const durtebilir = (u) => !kayabilir(u) && (u.side === "p" ? B.e : B.p).length > 0 && !u.skills.some(id => { const y = V.YET[id]; return SALDIRI(y) && !engel(u, y) && slotlar(u, y).length; }); B.durtebilir = durtebilir;

    // ---- düşman aklı
    function agirlik(l) { const W = A.enemy_ai, t = l.map(([s, h]) => [s, 1 + W.low_hp * (1 - h.hp / h.max) + (vari(h, "mark") ? W.marked : 0) + (s === 1 ? W.front : 0)]); let r = rnd() * top(t.map(q => q[1])); for (const [s, w] of t) if ((r -= w) <= 0) return s; return t[0][0]; }
    function faydali(u, y) { if (y.hedef === "self") return !vari(u, "taunt") && B.e.length > 1; if (y.id === "arindirma") return B.e.some(h => h.dots.length || vari(h, "curse") || h.hp / h.max < A.enemy_ai.heal_below); if (y.id === "kutsanmis_siginak") return B.e.some(h => !h.shield && h.hp / h.max < .95); return true; }
    function planla(u, k) { // {id, slot}
      const kit = u.kits ? u.kits[k] : u.skills, ok = kit.map(i => V.YET[i]).filter(y => !engel(u, y)), n = V.YET[kit[0]], oz = ok.filter(y => y !== n && faydali(u, y)); let y = oz.length && (rnd() < A.enemy_ai.skill_use || !ok.includes(n)) ? oz[floor(rnd() * oz.length)] : ok.includes(n) ? n : null;
      if (!y) { if (durtebilir(u)) return { id: "yakin_durtme", slot: 1 }; const i = yer(u), d = n.from.some(f => f < i) && !n.from.includes(i) ? -1 : !n.from.includes(i) ? 1 : 0; return d && kayabilir(u, d) ? { id: "konum_degistir", d } : { id: "pas_gec" }; }
      if (y.hedef[0] === "e" && y.hedef !== "eA" && y.hedef !== "eF") return { id: y.id, slot: agirlik(slotlar(u, y).map(s => [s, B.p[s - 1]])) }; return { id: y.id, slot: 0 };
    }
    function dusmanOyna(u, k) {
      let N = B.niyet[u.id + "/" + k]; const kit = u.kits ? u.kits[k] : u.skills, y0 = N && V.YET[N.id]; if (!N || (y0 && (engel(u, y0) || !kit.includes(N.id))) || (N.id === "yakin_durtme" && !durtebilir(u)) || (N.id === "konum_degistir" && !kayabilir(u, N.d))) N = planla(u, k);
      if (N.id === "pas_gec") { ol("pas", { a: u.id }); return; } if (N.id === "konum_degistir") { ol("yet", { a: u.id, id: N.id, ad: V.ORTAK[0].ad, hedef: [] }); kaydir(u, N.d); return; } if (N.id === "yakin_durtme") { yap(u, DURT, 1); return; }
      const y = V.YET[N.id]; let S = N.slot; if (y.hedef === "e") { const c = cagiran(B.p); if (c) S = B.p.indexOf(c) + 1; else { const g = slotlar(u, y); if (!g.includes(S)) S = g.reduce((a, b) => abs(b - S) < abs(a - S) ? b : a, g[0]); } } else if (y.hedef === "eR") { const g = slotlar(u, y); if (!g.includes(S)) S = g[g.length - 1]; } else if (y.hedef === "ally") S = B.e.indexOf(B.e.slice().sort((a, b) => a.hp / a.max - (a.dots.length ? .3 : 0) - (b.hp / b.max - (b.dots.length ? .3 : 0)))[0]) + 1;
      yap(u, y, S);
    }
    function nobetciOyna(u) { const l = [1, 2].filter(s => B.e[s - 1]); if (!l.length) return; const c = cagiran(B.e), ci = c ? B.e.indexOf(c) + 1 : 0, S = l.includes(ci) ? ci : l.reduce((a, b) => B.e[b - 1].hp < B.e[a - 1].hp ? b : a); yap(u, { id: "nobetci", ad: V.NOBETCI.ad, tag: "MELEE", cd: 0, hedef: "e", to: [1, 2], mult: 1 }, S); }

    // ---- tur akışı
    function yeniTur() {
      if (B.tur >= A.max_battle_turns) { B.son = "retreat"; B.zorunlu = 1; return; } B.tur++; ol("tur", { n: B.tur }); const l = []; for (const u of hepsi()) { if (u.giris > B.tur) continue; l.push({ u, k: 0, spd: hiz(u) }); if (u.slots) l.push({ u, k: 1, spd: max(A.spd_floor, u.slots[1] + ek(u, "spd")) }); }
      const T = { side: (a, b) => (a.u.side === "p" ? 0 : 1) - (b.u.side === "p" ? 0 : 1), slot: (a, b) => yer(a.u) - yer(b.u), id: (a, b) => String(a.u.id) < String(b.u.id) ? -1 : 1 }; l.sort((a, b) => { if (b.spd !== a.spd) return b.spd - a.spd; for (const t of A.spd_tiebreak) { const n = T[t](a, b); if (n) return n; } return 0; }); B.sira = l; B.i = -1; B.niyet = {}; for (const q of l) if (q.u.side === "e") B.niyet[q.u.id + "/" + q.k] = planla(q.u, q.k); ol("niyet", { l: JSON.parse(JSON.stringify(B.niyet)) });
    }
    function sonTur(u, isle) { // sıranın sonu: süreler ve beklemeler azalır (kendi sırasında kendine verilenler bu sefer azalmaz)
      if (canli(u)) { if (isle) { u.st = u.st.filter(s => s.yeni || --s.n > 0); if (u.shield && !u.shield.yeni && --u.shield.n <= 0) u.shield = null; for (const k in u.cd) if (!u.cdYeni[k] && u.cd[k] > 0) u.cd[k]--; if (u.kaydiYeni) u.kaydiYeni = false; else u.kaydi = false; } u.st.forEach(s => s.yeni = false); if (u.shield) u.shield.yeni = false; u.cdYeni = {}; }
      B.cur = null; if (B.cekil) { B.cekil.delete(u.id); }
    }
    const isler = () => B.slot === 0 || A.second_slot_ticks;
    function ilerle() { // karar gerekene ya da savaş bitene kadar oynat
      for (; ;) {
        if (B.son) break; if (B.cekil && !B.cekil.size) { B.cekil = null; if (rnd() < A.retreat_chance) { B.son = "retreat"; break; } ol("cekilme", { ok: 0 }); }
        B.i++; if (B.tur === 0 || B.i >= B.sira.length) { yeniTur(); continue; } const { u, k } = B.sira[B.i]; if (!canli(u) || u.giris > B.tur) continue;
        B.cur = u; B.slot = k; u.esya = 0; ol("sira", { a: u.id, k }); if (u.side === "p" && !u.nobetci && !u.stun && onEsya(u).length) { B.durum = "pre"; return; } if (basla2(u)) return;
      }
      B.durum = "son"; ol("son", { k: B.son });
    }
    const onEsya = (u) => [...(B.canta.bandage && u.dots.some(d => d.k === "bleed") ? ["bandage"] : []), ...(B.canta.holy && (u.dots.some(d => d.k === "poison") || vari(u, "curse")) ? ["holy"] : [])]; B.onEsya = onEsya;
    function basla2(u) { // dot'lar işler, sonra oynar. true = oyuncu bekleniyor
      if (isler() && u.dots.length) { for (const d of u.dots.slice()) { if (u.hp <= 0) break; canDus(u, d.v, { del: 1, nl: d.nl }); d.n--; ol("vur", { b: u.id, d: d.v, dot: d.k, ...hp(u) }); } u.dots = u.dots.filter(d => d.n > 0); if (u.hp <= 0) { oldur(u); B.cur = null; return false; } fazBak(u); }
      if (u.stun) { u.stun = 0; ol("sersem", { b: u.id }); sonTur(u, isler()); return false; } if (u.nobetci) { nobetciOyna(u); sonTur(u, true); return false; } if (u.side === "e") { dusmanOyna(u, B.slot); sonTur(u, isler()); return false; } if (B.cekil) { ol("pas", { a: u.id, cekil: 1 }); sonTur(u, true); return false; } B.durum = "act"; return true;
    }
    function esya(u, k, h) { if (!B.canta[k] || u.esya || !h) return false; B.canta[k]--; u.esya = 1; if (k === "bandage") { h.dots = h.dots.filter(d => d.k !== "bleed"); const n = max(1, round(h.max * A.supplies.bandage.heal_pct)), e = h.hp; h.hp = min(h.max, h.hp + n); ol("esya", { a: u.id, b: h.id, k }); ol("iyi", { a: u.id, b: h.id, d: h.hp - e, ham: n, ...hp(h) }); } else { h.dots = h.dots.filter(d => d.k !== "poison"); h.st = h.st.filter(s => s.k !== "curse"); ol("esya", { a: u.id, b: h.id, k }); etki(h, { k: "buff", st: { r_curse: A.supplies.holy.curse_res }, n: A.supplies.holy.turns }, "holy"); } return true; }
    B.basla = () => { O = []; ilerle(); return O; };
    B.oyna = (g) => {
      O = []; const u = B.cur; if (B.durum === "pre") { if (g.t === "esya") { if (!onEsya(u).includes(g.k) || !esya(u, g.k, u)) return null; } else if (g.t !== "gec") return null; B.girdi.push(g); if (!basla2(u)) ilerle(); return O; }
      if (B.durum !== "act") return null; let biter = true;
      if (g.t === "esya") { if (!["bandage", "holy"].includes(g.k) || !esya(u, g.k, g.slot === 5 ? B.sum : B.p[(g.slot || yer(u)) - 1])) return null; biter = false; }
      else if (g.t === "yet") { const y = V.YET[g.id]; if (!y || !u.skills.includes(g.id) || engel(u, y)) return null; const l = slotlar(u, y, g.side), S = l.includes(g.slot) ? g.slot : l.length === 1 ? l[0] : null; if (S === null) return null; yap(u, y, S, g.side, g.d); }
      else if (g.t === "git") { if (![-1, 1].includes(g.d) || !kayabilir(u, g.d)) return null; ol("yet", { a: u.id, id: "konum_degistir", ad: V.ORTAK[0].ad, hedef: [] }); kaydir(u, g.d); }
      else if (g.t === "durt") { if (!durtebilir(u)) return null; yap(u, DURT, 1); } else if (g.t === "pas") ol("pas", { a: u.id }); else if (g.t === "cekil") { if (B.cekil) return null; B.cekil = new Set(B.p.map(h => h.id)); ol("cekilme", { basla: 1 }); } else return null;
      B.girdi.push(g); if (biter) { if (canli(u)) sonTur(u, true); else B.cur = null; ilerle(); } return O;
    };
    if (gir) { B.basla(); for (const g of gir) if (B.oyna(g) === null) break; B.yuklendi = 1; }
    return B;
  }
  // Olayı okunur satıra çevirir (savaş kaydı penceresi ve rapor). adOf(id) → ad
  const DUR = { stun: "Sersem", bleed: "Kanama", poison: "Zehir", curse: "Lanet", mark: "İşaret", root: "Kök", taunt: "Kışkırtma", riposte: "Karşılık", stealth: "Gizli", dr: "Son Yemin", reflect: "Yansıtma", buff: "Güçlenme", debuff: "Zayıflama", move: "İtme" };
  function satir(e, ad) { const a = e.a && ad(e.a), b = e.b && ad(e.b); switch (e.t) {
    case "tur": return `Tur ${e.n}`; case "yet": return `${a}: ${e.ad}`; case "vur": return e.dot ? `${b} ${e.d} ${DUR[e.dot]} hasarı aldı (${e.hp} can)` : e.karsi ? `${a} karşılık verdi, ${b} ${e.d} hasar aldı (${e.hp} can)` : e.yan ? `${b} ${e.d} hasar aldı (${e.hp} can)` : `${a}, ${b} hedefine ${e.d} vurdu${e.kr ? " (kritik)" : ""} (${e.hp} can)`;
    case "iska": return `${a}, ${b} hedefini ıskaladı`; case "iyi": return `${b} ${e.d} iyileşti (${e.hp} can)`; case "kalkan": return `${b} ${e.sh} kalkan aldı`; case "durum": return `${b}: ${DUR[e.k]}`; case "diren": return `${b} direndi: ${DUR[e.k]}`; case "ol": return `${b} düştü`; case "sersem": return `${b} sersem, sırasını kaybetti`; case "esya": return `${a}, ${b} için ${e.k === "bandage" ? "Bandaj" : "Kutsal Su"} kullandı`; case "diril": return `${b} dirildi (${e.hp} can)`; case "cagir": return `${a} Kemik Nöbetçisi çağırdı`; case "faz": return `${b} yeni aşamaya geçti: ${V.IRK[e.race].ad}`; case "pas": return `${a} bekledi`; case "cekilme": return e.basla ? "Parti geri çekilmeye çalışıyor" : "Geri çekilme başarısız"; case "son": return { win: "Zafer", wipe: "Yenilgi", retreat: "Geri çekilme" }[e.k]; } return null; }
  const M = { satir, DUR, savas, rng, maxCan, kahramanBirim, dusmanBirim, patronBirim, tSabit, V, A };
  if (node) module.exports = M; else kok.Kul3Motor = M;
})(typeof window !== "undefined" ? window : globalThis);
