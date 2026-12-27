// =========================================================================
// ÇAĞLAR BOYU SAVAŞ — oyun motoru (çizim yok). Tarayıcıda window.CaglarMotor,
// node'da module.exports. Para (altın) sadece oyunun içinde, rulo vermez.
// =========================================================================
(function (root) {
  const W = 1040, H = 240, GY = 206;     // 28 Aralık 2026: üsler arası ~2 katına çıktı (eski 560), hız ve menziller ona göre arttı
  const PBX = 98, EBX = W - 98;          // üslerin ön yüzü
  const CAP = 14;                         // aynı anda sahadaki asker sınırı
  const QMAX = 5;                         // eğitim kuyruğu
  const COSTM = a => Math.pow(2.0, a);    // fiyat çarpanı
  const POWM = a => Math.pow(2.3, a);     // güç çarpanı (yeni çağ daha verimli)
  const baseHp = a => Math.round(900 * Math.pow(2.3, a));

  const AGES = [
    { id: "tas", name: "Taş Devri" },
    { id: "antik", name: "Antik Çağ" },
    { id: "orta", name: "Orta Çağ" },
    { id: "barut", name: "Barut Çağı" },
    { id: "modern", name: "Modern Çağ" },
    { id: "uzay", name: "Uzay Çağı" },
  ];

  // tür: 0 ucuz yakın dövüş · 1 uzaktan · 2 tank · 3 özel
  const BASE = [
    { cost: 15, hp: 62, dmg: 11, rate: 1.0, range: 5, speed: 38, w: 15, train: 1.1 },
    { cost: 25, hp: 40, dmg: 8, rate: 1.25, range: 106, speed: 35, w: 15, train: 1.5 },
    { cost: 100, hp: 300, dmg: 22, rate: 1.5, range: 7, speed: 25, w: 42, train: 3.2 },
    { cost: 220, hp: 430, dmg: 40, rate: 1.5, range: 9, speed: 28, w: 46, train: 4.6, splash: 26 },
  ];
  // çağa özel isim + farklılık
  const UNIT_INFO = [
    [{ n: "Sopalı" }, { n: "Sapancı", proj: "rock" }, { n: "Mamut" }, { n: "Dino Binici", splash: 30 }],
    [{ n: "Hoplit" }, { n: "Okçu", proj: "arrow" }, { n: "Savaş Fili" }, { n: "Savaş Arabası", speed: 40, w: 62 }],
    [{ n: "Kılıççı" }, { n: "Arbaletçi", proj: "bolt" }, { n: "Atlı Şövalye", speed: 36 }, { n: "Ejderha", range: 66, proj: "fire", fly: 1, splash: 34 }],
    [{ n: "Süngülü" }, { n: "Tüfekçi", proj: "bullet", range: 116 }, { n: "Zırhlı Süvari", speed: 36 }, { n: "Sahra Topu", range: 172, proj: "shell", splash: 34, speed: 20, hpM: 0.7 }],
    [{ n: "Komando" }, { n: "Makineli", proj: "bullet", range: 116, rate: 0.5, dmgM: 0.42 }, { n: "Tank", range: 92, proj: "shell", splash: 18 }, { n: "Helikopter", range: 138, proj: "rocket", fly: 1, splash: 30, hpM: 0.8 }],
    [{ n: "Plazma Kılıç" }, { n: "Lazer Asker", proj: "laser", range: 121 }, { n: "Mech", range: 82, proj: "laser" }, { n: "Uzay Gemisi", range: 150, proj: "beam", fly: 1, splash: 36, hpM: 0.85 }],
  ];
  const UNITS = UNIT_INFO.map((row, a) => row.map((inf, t) => {
    const b = BASE[t];
    return {
      name: inf.n, age: a, type: t,
      cost: Math.round(b.cost * COSTM(a)),
      hp: Math.round(b.hp * POWM(a) * (inf.hpM || 1)),
      dmg: Math.round(b.dmg * POWM(a) * (inf.dmgM || 1) * 10) / 10,
      rate: inf.rate || b.rate, range: inf.range || b.range, speed: inf.speed || b.speed,
      w: inf.w || b.w, train: b.train, splash: inf.splash || b.splash || 0, proj: inf.proj || null, fly: inf.fly || 0,
    };
  }));

  const TURRETS = [
    { name: "Taş Atar", proj: "rock", dmg: 14, rate: 1.4, range: 200, splash: 0 },
    { name: "Balista", proj: "bolt", dmg: 26, rate: 1.7, range: 215, splash: 0 },
    { name: "Mancınık", proj: "boulder", dmg: 30, rate: 2.4, range: 225, splash: 30 },
    { name: "Barut Topu", proj: "shell", dmg: 34, rate: 2.0, range: 230, splash: 28 },
    { name: "Roket Kulesi", proj: "rocket", dmg: 30, rate: 1.6, range: 240, splash: 30 },
    { name: "Lazer Kulesi", proj: "laser", dmg: 13, rate: 0.35, range: 250, splash: 0 },
  ].map((t, a) => ({ ...t, range: Math.round(t.range * 1.2), age: a, cost: Math.round(110 * COSTM(a) * (a ? 1.2 : 1)), dmg: Math.round(t.dmg * POWM(a)) }));
  const SLOT_COST = [0, 400, 1600];
  const POWERS = ["Göktaşı Yağmuru", "Ok Yağmuru", "Ateş Yağmuru", "Top Ateşi", "Hava Saldırısı", "Yörünge Lazeri"];
  const POWER_CD = 80;
  const UPG_MAX = 5, upgCost = (S) => Math.round(500 * COSTM(S.age) * (S.upg + 1));       // 2. ve 3. kule katı
  const XP_NEED = [2400, 9000, 25000, 64000, 165000]; // oyuncunun çağ atlaması için
  const INCOME = 1.6;                     // saniyede pasif altın (× fiyat çarpanı)
  const KILL_G = 1.1, KILL_X = 1.15;
  // Rakip (yapay zeka): çağ atlama dakikaları ve gelir çarpanı
  const DIFF = {
    kolay: { name: "Kolay", ageMin: [8, 16, 24, 32, 40], inc: 0.85, pick: 0.6, catchS: 70, upg: 1 },
    normal: { name: "Normal", ageMin: [6.5, 13, 19.5, 26, 32.5], inc: 1.0, pick: 0.8, catchS: 30, upg: 2 },
    zor: { name: "Zor", ageMin: [5.5, 11, 16.5, 22, 27.5], inc: 1.2, pick: 1, catchS: 8, upg: 4 },
  };

  function mkSide(i) {
    return { age: 0, gold: 175, xp: 0, hp: baseHp(0), maxHp: baseHp(0), queue: [], qt: 0, slots: 1, turrets: [null, null, null], kills: 0, upg: 0, pcd: 45, aiT: 1, aiSave: null, hitT: 0, spent: 0 };
  }
  function newGame(diff) {
    return { v: 2, t: 0, diff: DIFF[diff] ? diff : "normal", over: 0, sides: [mkSide(0), mkSide(1)], units: [], projs: [], fx: [], rain: [], nid: 1, events: [] };
  }
  // Eski (kısa alan) kaydı yeni alana taşır; olmuyorsa null
  function yukle(g) {
    if (!g || !g.sides || g.over) return null; if (g.v === 1) { g.units.forEach(u => { u.x = PBX + (u.x - 62) / 436 * (EBX - PBX); }); g.projs = []; g.rain = []; g.fx = []; g.v = 2; }
    return g.v === 2 ? g : null;
  }
  const def = u => UNITS[u.age][u.type];
  const dirOf = s => (s ? -1 : 1);
  const unitH = d => (d.type >= 2 ? 44 : 29);

  // ------------------------------------------------------------ eylemler
  function canAfford(g, s, c) { return g.sides[s].gold >= c; }
  function train(g, s, type) {
    const S = g.sides[s], d = UNITS[S.age][type];
    if (g.over || S.queue.length >= QMAX || S.gold < d.cost) return false;
    S.gold -= d.cost; S.spent += d.cost; S.queue.push({ type, age: S.age });
    return true;
  }
  function cancelLast(g, s) {
    const S = g.sides[s]; if (!S.queue.length) return false;
    const q = S.queue.pop(); S.gold += UNITS[q.age][q.type].cost; if (!S.queue.length) S.qt = 0; return true;
  }
  function cancelAt(g, s, i) { const S = g.sides[s], q = S.queue[i]; if (!q) return false; S.queue.splice(i, 1); S.gold += UNITS[q.age][q.type].cost; if (!i) S.qt = 0; return true; }
  function canAge(g, s) { const S = g.sides[s]; return S.age < 5 && S.xp >= XP_NEED[S.age]; }
  function ageUp(g, s) {
    const S = g.sides[s]; if (S.age >= 5) return false;
    S.age++; const nm = baseHp(S.age); S.hp += nm - S.maxHp; S.maxHp = nm;
    g.events.push({ k: "age", s, age: S.age }); return true;
  }
  function buySlot(g, s) {
    const S = g.sides[s]; if (S.slots >= 3) return false; const c = SLOT_COST[S.slots];
    if (S.gold < c) return false; S.gold -= c; S.slots++; return true;
  }
  function buyTurret(g, s, slot, age) {
    const S = g.sides[s]; if (slot >= S.slots || S.turrets[slot]) return false;
    const T = TURRETS[age]; if (age > S.age || S.gold < T.cost) return false;
    S.gold -= T.cost; S.turrets[slot] = { age, cd: 0.5, aim: 0 }; return true;
  }
  function sellTurret(g, s, slot) {
    const S = g.sides[s], t = S.turrets[slot]; if (!t) return false;
    S.gold += Math.floor(TURRETS[t.age].cost * 0.5); S.turrets[slot] = null; return true;
  }
  function buyUpg(g, s) {
    const S = g.sides[s]; if (S.upg >= UPG_MAX) return false; const c = upgCost(S);
    if (S.gold < c) return false; S.gold -= c; S.upg++; return true;
  }
  function usePower(g, s) {
    const S = g.sides[s]; if (g.over || S.pcd > 0) return false;
    S.pcd = POWER_CD;
    const foes = g.units.filter(u => u.side !== s);
    const dmg = UNITS[S.age][0].hp * 0.85;
    const lo = s ? PBX + 10 : W * 0.3, hi = s ? W * 0.7 : EBX - 10;
    for (let i = 0; i < 16; i++) {
      const f = foes.length && i % 2 === 0 ? foes[Math.floor(Math.random() * foes.length)] : null;
      const x = f ? f.x + (Math.random() - 0.5) * 16 : lo + Math.random() * (hi - lo);
      g.rain.push({ s, age: S.age, x, delay: i * 0.11 + Math.random() * 0.1, t: 0, dmg });
    }
    g.events.push({ k: "power", s }); return true;
  }
  function turretPos(s, slot) { return { x: s ? W - 48 : 48, y: GY - 84 - slot * 30 }; }

  // ------------------------------------------------------------ hasar
  function killUnit(g, u, bySide) {
    u.hp = 0; u.dead = 1;
    const d = def(u), K = g.sides[bySide];
    K.gold += Math.round(d.cost * KILL_G * (bySide === 1 ? DIFF[g.diff].inc : 1));
    K.xp += Math.round(d.cost * KILL_X); K.kills++;
    g.fx.push({ k: "die", x: u.x, y: GY - (d.fly ? 64 : 6), t: 0, age: u.age, type: u.type, side: u.side });
    if (bySide === 0) g.fx.push({ k: "txt", x: u.x, y: GY - 34, t: 0, s: "+" + Math.round(d.cost * KILL_G) });
  }
  function hitBase(g, s, dmg) {
    const S = g.sides[s]; if (g.over) return;
    S.hp -= dmg; S.hitT = 0.15;
    g.sides[1 - s].xp += Math.round(dmg * 0.25);
    if (S.hp <= 0) { S.hp = 0; g.over = s === 1 ? 1 : -1; g.events.push({ k: "over", win: g.over > 0 }); }
  }
  function damageAt(g, bySide, target, dmg, splash, x) {
    if (target === "base") { hitBase(g, 1 - bySide, dmg); return; }
    if (target && !target.dead) { target.hp -= dmg; target.hitT = 0.12; if (target.hp <= 0) killUnit(g, target, bySide); }
    if (splash) {
      for (const e of g.units) if (!e.dead && e.side !== bySide && e !== target && Math.abs(e.x - x) <= splash) {
        e.hp -= dmg * 0.6; e.hitT = 0.12; if (e.hp <= 0) killUnit(g, e, bySide);
      }
      g.fx.push({ k: "boom", x, y: GY - 8, t: 0, r: splash });
    }
  }
  function shoot(g, side, kind, sx, sy, target, dmg, splash) {
    const toBase = target === "base";
    const ex = toBase ? (side ? PBX - 10 : EBX + 10) : target.x;
    const ty = toBase ? GY - 26 : GY - (def(target).fly ? 64 : unitH(def(target)) * 0.5);
    const dist = Math.hypot(ex - sx, ty - sy);
    const fast = { bullet: 520, laser: 900, beam: 2000, arrow: 320, bolt: 360, rocket: 260, fire: 200 }[kind] || 230;
    const arc = { rock: 0.35, boulder: 0.45, shell: 0.25, arrow: 0.12 }[kind] || 0;
    g.projs.push({ kind, side, sx, sy, ex, ey: ty, t: 0, dur: Math.max(0.06, dist / fast), arc, dmg, splash, tgt: toBase ? "base" : target.id });
  }

  // ------------------------------------------------------------ güncelle
  function update(g, dt) {
    if (g.over) { stepFx(g, dt); return; }
    g.t += dt;
    for (let s = 0; s < 2; s++) {
      const S = g.sides[s];
      S.gold += INCOME * COSTM(S.age) * dt * (s ? DIFF[g.diff].inc : 1);
      if (S.hitT > 0) S.hitT -= dt;
      if (S.pcd > 0) S.pcd -= dt;
      if (S.queue.length) {
        const q = S.queue[0], d = UNITS[q.age][q.type];
        S.qt += dt;
        if (S.qt >= d.train) {
          const pop = g.units.filter(u => u.side === s && !u.dead).length;
          const sx = s ? EBX + 4 : PBX - 4;
          const busy = g.units.some(u => u.side === s && !u.dead && Math.abs(u.x - sx) < (d.w + def(u).w) / 2 + 1 && !def(u).fly === !d.fly);
          if (pop < CAP && !busy) {
            S.queue.shift(); S.qt = 0;
            g.units.push({ id: g.nid++, side: s, age: q.age, type: q.type, x: sx, hp: d.hp * (1 + 0.12 * S.upg), mx: d.hp * (1 + 0.12 * S.upg), cd: 0.3, walk: 0, atk: 0, hitT: 0 });
          } else S.qt = d.train;
        }
      }
    }
    // askerler
    const alive = g.units;
    for (const u of alive) {
      if (u.dead) continue;
      const d = def(u), dir = dirOf(u.side);
      if (u.hitT > 0) u.hitT -= dt; if (u.atk > 0) u.atk -= dt;
      let best = null, bd = 1e9;
      for (const e of alive) {
        if (e.dead || e.side === u.side) continue;
        const gap = (e.x - u.x) * dir - (d.w + def(e).w) / 2;
        if (gap > -60 && gap < bd) { bd = gap; best = e; }
      }
      const bgap = ((u.side ? PBX : EBX) - u.x) * dir - d.w / 2;
      let target = "base", tgap = bgap;
      if (best && bd <= bgap) { target = best; tgap = bd; }
      u.cd -= dt;
      if (tgap <= d.range) {
        if (u.cd <= 0) {
          u.cd = d.rate; u.atk = 0.28;
          const dm = d.dmg * (1 + 0.12 * g.sides[u.side].upg);
          if (d.proj) shoot(g, u.side, d.proj, u.x + dir * d.w / 2, GY - (d.fly ? 64 : unitH(d) * 0.6), target, dm, d.splash);
          else damageAt(g, u.side, target, dm, d.splash, target === "base" ? u.x : target.x);
        }
      } else {
        let blocked = false;
        if (!d.fly) for (const a of alive) {
          if (a === u || a.dead || a.side !== u.side || def(a).fly) continue;
          const ag = (a.x - u.x) * dir; if (ag > 0 && ag - (d.w + def(a).w) / 2 < 2) { blocked = true; break; }
        }
        if (!blocked) { u.x += dir * d.speed * dt; u.walk += dt; }
        if (u.cd < 0) u.cd = 0;
      }
    }
    // kuleler
    for (let s = 0; s < 2; s++) {
      const S = g.sides[s], front = s ? EBX : PBX, dir = dirOf(s);
      for (let i = 0; i < S.slots; i++) {
        const t = S.turrets[i]; if (!t) continue; const T = TURRETS[t.age];
        t.cd -= dt; if (t.cd > 0) continue;
        let best = null, bd = 1e9;
        for (const e of alive) if (!e.dead && e.side !== s) { const dd = (e.x - front) * dir; if (dd < bd) { bd = dd; best = e; } }
        if (best && bd <= T.range) {
          const p = turretPos(s, i); t.cd = T.rate; t.aim = Math.atan2(GY - 12 - p.y, best.x - p.x);
          shoot(g, s, T.proj, p.x + dir * 14, p.y - 6, best, T.dmg, T.splash);
        } else t.cd = 0.15;
      }
    }
    // mermiler
    for (const p of g.projs) {
      p.t += dt;
      if (p.t >= p.dur && !p.done) {
        p.done = 1;
        if (p.tgt === "base") damageAt(g, p.side, "base", p.dmg, 0, p.ex);
        else {
          const tg = alive.find(u => u.id === p.tgt);
          const ok = tg && !tg.dead && Math.abs(tg.x - p.ex) < 32;
          damageAt(g, p.side, ok ? tg : null, p.dmg, p.splash, p.ex);
          if (!p.splash) g.fx.push({ k: "spark", x: p.ex, y: p.ey, t: 0, c: p.kind });
        }
      }
    }
    for (const r of g.rain) {
      r.t += dt;
      if (!r.done && r.t >= r.delay + 0.45) { r.done = 1; damageAt(g, r.s, null, r.dmg, 18, r.x); }
    }
    g.rain = g.rain.filter(r => !r.done);
    g.projs = g.projs.filter(p => !p.done || (p.kind === "laser" || p.kind === "beam") && p.t < p.dur + 0.08);
    g.units = alive.filter(u => !u.dead);
    stepFx(g, dt);
    ai(g, dt);
  }
  function stepFx(g, dt) { for (const f of g.fx) f.t += dt; g.fx = g.fx.filter(f => f.t < (f.k === "txt" ? 0.9 : f.k === "die" ? 0.7 : 0.35)); }

  // ------------------------------------------------------------ yapay zeka
  function ai(g, dt) {
    const s = 1, S = g.sides[1], D = DIFF[g.diff];
    S.aiT -= dt; if (S.aiT > 0) return; S.aiT = 0.5;
    const min = g.t / 60;
    // zamanı gelince ya da oyuncu çağ atlayınca bir süre sonra o da atlar
    if (g.sides[0].age > S.age) S.behind = (S.behind || 0) + 0.5; else S.behind = 0;
    if (S.age < 5 && (min >= D.ageMin[S.age] || S.behind >= D.catchS)) { ageUp(g, 1); S.behind = 0; }
    // tehdit: oyuncu askerleri üsse ne kadar yakın
    const threat = g.units.filter(u => u.side === 0 && u.x > W * 0.45).length;
    if (S.pcd <= 0 && threat >= 4 + (g.diff === "kolay" ? 2 : 0)) usePower(g, 1);
    if (S.upg < D.upg && S.age >= 3 && min > D.ageMin[2] + S.upg * 4 && Math.random() < 0.05) buyUpg(g, 1);
    // kule
    if (!S.aiSave) {
      const empty = S.turrets.findIndex((t, i) => i < S.slots && !t);
      const old = S.turrets.findIndex((t, i) => i < S.slots && t && t.age < S.age - 1);
      if (S.slots < 3 && min > 4 + S.slots * 6 && Math.random() < 0.06 * D.pick) S.aiSave = { k: "slot" };
      else if (empty >= 0 && min > 1.5 && Math.random() < 0.08 * D.pick) S.aiSave = { k: "tur", i: empty };
      else if (old >= 0 && Math.random() < 0.05 * D.pick) { sellTurret(g, 1, old); S.aiSave = { k: "tur", i: old }; }
    }
    if (S.aiSave) {
      if (S.aiSave.k === "slot") { if (buySlot(g, 1)) S.aiSave = null; else if (threat < 3) return; }
      else if (S.aiSave.k === "tur") { if (S.turrets[S.aiSave.i]) S.aiSave = null; else if (buyTurret(g, 1, S.aiSave.i, S.age)) S.aiSave = null; else if (threat < 3) return; }
    }
    if (S.queue.length >= 2) return;
    const R = UNITS[S.age];
    let w = [5, 4, 2, 1];
    if (S.gold > R[3].cost * 1.6) w = [2, 3, 3, 3];
    else if (S.gold > R[2].cost * 1.4) w = [3, 3, 3, 1];
    if (threat >= 4) w = [6, 3, 2, 1];
    const opts = [0, 1, 2, 3].filter(t => S.gold >= R[t].cost);
    if (!opts.length) return;
    let tot = opts.reduce((a, t) => a + w[t], 0), r = Math.random() * tot;
    for (const t of opts) { r -= w[t]; if (r <= 0) { train(g, 1, t); break; } }
  }

  const api = { W, H, GY, PBX, EBX, CAP, QMAX, AGES, UNITS, TURRETS, SLOT_COST, XP_NEED, DIFF, COSTM, baseHp, newGame, yukle, update, train, cancelLast, cancelAt, canAge, ageUp, buySlot, buyUpg, upgCost, UPG_MAX, usePower, POWERS, POWER_CD, buyTurret, sellTurret, turretPos, def, unitH };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CaglarMotor = api;
})(typeof window !== "undefined" ? window : globalThis);
