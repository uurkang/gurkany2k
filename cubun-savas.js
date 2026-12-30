// =========================================================================
// CUBUN SAVAŞ — sıra tabanlı savaş, hamleler, element üstünlüğü, yakalama
// CubunSavas.start(opts) → Promise<{ result: "win"|"lose"|"run"|"caught" }>
// opts: { host: HTMLElement, kind: "wild"|"trainer", foes: [{sp, lv}], trainer?: {name, intro, lose},
//         zoneBg?: "cayir"|"koy", reward?: rulo, winUpdates?: {firestore alanları} }
// =========================================================================
(function () {
  const C = () => window.Cubun;
  const MOVES = {
    "Ateş": [["Kıvılcım", 40, 100], ["Alev Dalgası", 65, 92], ["Magma Patlaması", 90, 85]],
    "Su": [["Su Tükürüğü", 40, 100], ["Dalga Çarpması", 65, 92], ["Tufan", 90, 85]],
    "Bitki": [["Yaprak Fırlat", 40, 100], ["Diken Sarmaşık", 65, 92], ["Orman Öfkesi", 90, 85]],
    "Elektrik": [["Çıtırtı", 40, 100], ["Volt Pençe", 65, 92], ["Gök Gürültüsü", 90, 85]],
    "Hava": [["Esinti", 40, 100], ["Kasırga Kanat", 65, 92], ["Fırtına", 90, 85]],
    "Toprak": [["Çakıl Atışı", 40, 100], ["Kaya Yumruğu", 65, 92], ["Deprem", 90, 85]],
    "Kozmik": [["Yıldız Tozu", 45, 100], ["Nebula Işını", 70, 92], ["Galaksi Çöküşü", 95, 85]],
  };
  const TACKLE = { name: "Çarpma", el: null, pow: 35, acc: 100 };
  const BALLS = {
    top1: { name: "Rulo Topu", emoji: "🧻", mult: 1, color: "#ffffff" },
    top2: { name: "Süper Rulo", emoji: "🧻✨", mult: 2, color: "#00f0ff" },
    top3: { name: "Altın Rulo", emoji: "🧻👑", mult: 3.5, color: "#ffd23f" },
  };
  const CATCH_BASE = { yaygin: 0.55, nadir: 0.38, epik: 0.22, efsanevi: 0.09, mitik: 0 };
  const PARTICLE = { "Ateş": ["#ff3b1f", "#ffd23f"], "Su": ["#2f7cff", "#9fe8ff"], "Bitki": ["#2fa84f", "#b8ff6b"], "Elektrik": ["#ffe14d", "#ffffff"],
    "Hava": ["#e8f6ff", "#9fd8ff"], "Toprak": ["#8a5a32", "#c9a06b"], "Kozmik": ["#ff6ad5", "#00f0ff"], null: ["#ffffff", "#d0d0d0"] };

  // ---------------- İMZA YETENEKLERİ: her türe özel, ilk evrimde açılır, son evrimde ★ olur.
  // Güç ve etki nadirlikle artar. Savaş başına 3 kullanım.
  const SIGS = {
    kivilcik: ["Kızgın Pati", "crit"], kozcuk: ["Kor Işıltısı", "stun"], kertenkor: ["Ejder Nefesi", "defDown"],
    salyo: ["Sümük Kalkanı", "shield"], buzgaga: ["Buz Gagası", "stun"], baloncuk: ["Derin Yutuş", "drain"],
    virak: ["Yosun Emişi", "drain"], yoncatik: ["Diken Yağmuru", "multi"], kokgeyik: ["Kadim Kökler", "heal"],
    zipzap: ["Statik Zıplama", "stun"], voltapot: ["Sekiz Kollu Şok", "multi"], simsekkurt: ["Yıldırım Dişi", "crit"],
    ruzgaga: ["Vakvak Fırtınası", "defDown"], pusyarasa: ["Gölge Isırığı", "drain"], kartal: ["Gökyüzü Pikesi", "recoil"],
    havtas: ["Taş Havlama", "atkUp"], kostebek: ["Matkap Delici", "defDown"], altinzirh: ["Altın Zırh", "shield"],
    nebulika: ["Nebula Pençesi", "drain"], kuantilki: ["Kuantum Kuyruk", "multi"],
  };
  const SIG_POW = { yaygin: 55, nadir: 70, epik: 85, efsanevi: 100, mitik: 115 };
  const SIG_RF = { yaygin: 1, nadir: 1.3, epik: 1.6, efsanevi: 2, mitik: 2.4 };
  const SIG_USES = 3;
  function effText(kind, rf) {
    const pct = (x) => Math.round(x * 100);
    return { crit: "her zaman kritik vurur", stun: `%${pct(Math.min(0.4, 0.15 * rf))} ihtimalle rakibi sersemletir`, defDown: `rakibin savunmasını %${pct(0.1 * rf)} düşürür`,
      shield: `sonraki darbeyi %${pct(Math.min(0.6, 0.25 * rf))} azaltır`, drain: `verdiği hasarın %${pct(Math.min(0.6, 0.25 * rf))}'ini can olarak emer`,
      multi: `${rf >= 1.6 ? 3 : 2} kez vurur`, heal: `canının %${pct(0.1 * rf)}'ini yeniler`, recoil: "çok güçlü ama kendine de hasar verir",
      atkUp: `saldırısını %${pct(0.1 * rf)} artırır` }[kind] || "";
  }
  function sigOf(spId, stage) {
    const sg = SIGS[spId]; const s = C().SP[spId]; if (!sg || !s) return null;
    const rf = SIG_RF[s.rarity] || 1; const star = stage >= 2;
    let pow = Math.round((SIG_POW[s.rarity] || 55) * (star ? 1.2 : 1));
    if (sg[1] === "recoil") pow = Math.round(pow * 1.3);
    return { name: sg[0] + (star ? " ★" : ""), el: s.el, pow, acc: sg[1] === "crit" || sg[1] === "multi" ? 95 : 100, sig: sg[1], rf: rf * (star ? 1.15 : 1), desc: effText(sg[1], rf * (star ? 1.15 : 1)) };
  }
  function movesOf(m) {
    if (m.moves) return m.moves;
    const list = [TACKLE];
    const el = MOVES[m.el] || MOVES["Ateş"];
    const mk = (i) => ({ name: el[i][0], el: m.el, pow: el[i][1], acc: el[i][2] });
    if (m.stage >= 2) list.push(mk(1), mk(2)); else { list.push(mk(0)); if (m.stage >= 1) list.push(mk(1)); }
    if (m.stage >= 1) { const sg = sigOf(m.sp, m.stage); if (sg) list.push(sg); }
    return list;
  }
  function effOf(mvEl, defEl) {
    const B = C().BEATS;
    if (!mvEl) return 1;
    if (B[mvEl] === defEl) return 1.5;
    if (B[defEl] === mvEl) return 0.67;
    return 1;
  }
  function mkMon(sp, xp, extra = {}) {
    const s = C().SP[sp]; const lv = C().levelOf(xp); const stage = C().stageOf({ sp, xp });
    const st = C().statsOf({ sp, xp });
    return { sp, xp, lv, stage, el: s.el, rarity: s.rarity, name: s.names[stage], maxHp: st.hp, hp: st.hp, atk: st.atk, df: st.df, spd: st.spd, power: 1, ...extra };
  }
  const wild = (sp, lv) => mkMon(sp, C().xpForLevel(lv));
  function mine(id, cub) {
    const t = C().tick(cub, Date.now());
    const m = mkMon(cub.sp, cub.xp || 0, { id, nick: cub.nick || "" });
    if (cub.nick) m.name = cub.nick;
    m.hp = cub.hp == null ? m.maxHp : Math.max(0, Math.min(m.maxHp, cub.hp));
    m.power = C().powerOf(C().formOf(t));
    return m;
  }

  // ------------------------------------------------------------ arayüz
  let S = null; // aktif savaş durumu
  function buildDom(host) {
    host.innerHTML = `
      <div class="relative">
        <canvas id="svCanvas" width="256" height="176" class="w-full block select-none" style="image-rendering:pixelated;aspect-ratio:256/176"></canvas>
        <div id="svFoeBox" class="absolute left-[3%] top-[5%] w-[46%] bg-[#fff8e6] border-2 border-black px-2 py-1 text-black shadow-[2px_2px_0_#000]"></div>
        <div id="svMineBox" class="absolute right-[3%] bottom-[6%] w-[46%] bg-[#fff8e6] border-2 border-black px-2 py-1 text-black shadow-[2px_2px_0_#000]"></div>
      </div>
      <div class="bg-[#0b1030] border-2 border-black mt-1 p-2 text-white">
        <div id="svMsg" data-ham class="min-h-[44px] text-[13px] sm:text-[15px] leading-snug font-bold cursor-pointer"></div>
        <div id="svMenu" class="grid grid-cols-2 gap-1.5 mt-2"></div>
      </div>`;
  }
  function hpColor(f) { return f > 0.5 ? "#34c759" : f > 0.2 ? "#ffcc00" : "#ff3b30"; }
  function boxHtml(m, showNums) {
    const f = m.hp / m.maxHp; const E = C().ELEMENTS[m.el];
    const xpPct = (() => { if (!showNums) return 0; const a = C().xpForLevel(m.lv), b = C().xpForLevel(m.lv + 1); return Math.max(0, Math.min(100, ((m.xp - a) / Math.max(1, b - a)) * 100)); })();
    return `<div class="flex items-center justify-between gap-1 text-[11px] sm:text-[13px] font-bold"><span class="truncate">${E.emoji} ${C().api.escapeHtml(m.name)}</span><span>Lv${m.lv}</span></div>
      <div class="flex items-center gap-1 mt-0.5"><span class="text-[9px] font-bold text-[#ff9500]">CAN</span>
        <div class="flex-1 h-2 bg-[#333] border border-black"><div class="h-full transition-all duration-300" style="width:${Math.max(0, f * 100)}%;background:${hpColor(f)}"></div></div></div>
      ${showNums ? `<div class="flex justify-between text-[10px] mt-0.5"><span>${Math.ceil(m.hp)}/${m.maxHp}</span><span>${m.power < 1 ? `form %${Math.round(m.power * 100)}` : ""}</span></div>
        <div class="h-1 bg-[#ccc] mt-0.5"><div class="h-full bg-[#00a8ff]" style="width:${xpPct}%"></div></div>` : ""}`;
  }
  function refreshBoxes() {
    if (!S) return;
    const fb = document.getElementById("svFoeBox"), mb = document.getElementById("svMineBox");
    if (fb) fb.innerHTML = boxHtml(S.foe, false);
    if (mb) mb.innerHTML = S.mine ? boxHtml(S.mine, true) : "";
  }
  function say(text, wait = 1100) {
    text = window.ceviri(text); // harf harf yazıldığı için baştan çevrilir
    return new Promise((res) => {
      const el = document.getElementById("svMsg"); if (!el) return res();
      document.getElementById("svMenu").innerHTML = "";
      let i = 0; el.textContent = "";
      const typer = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) clearInterval(typer); }, 18);
      let done = false; const fin = () => { if (done) return; done = true; clearInterval(typer); el.textContent = text; el.onclick = null; res(); };
      el.onclick = fin; setTimeout(fin, Math.max(wait, text.length * 22 + 500));
    });
  }
  function menu(options) { // [{label, value, sub?, color?, disabled?}]
    return new Promise((res) => {
      const box = document.getElementById("svMenu"); if (!box) return res(null);
      box.innerHTML = options.map((o, i) => `<button type="button" data-i="${i}" ${o.disabled ? "disabled" : ""}
        class="win-btn px-2 py-2 text-[13px] sm:text-[14px] font-bold text-left leading-tight ${o.disabled ? "opacity-50" : ""}"
        style="${o.color ? `background:${o.color};color:${o.fg || "#000"}` : ""}">${o.label}${o.sub ? `<div class="text-[10px] font-normal">${o.sub}</div>` : ""}</button>`).join("");
      box.onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b || b.disabled) return; box.onclick = null; C().api?.playSfx?.("click"); res(options[+b.dataset.i].value); };
    });
  }

  // ------------------------------------------------------------ çizim döngüsü
  const FX = { foeOff: 0, mineOff: 0, foeShake: 0, mineShake: 0, foeFlash: 0, mineFlash: 0, foeGone: 0, mineGone: 0, parts: [], ball: null, t: 0 };
  let raf = 0;
  const BG = {
    cayir: { top: "#8fd3ff", bot: "#d8f4ff", ground: "#7ccf5a", plat: "#5aa83f", plat2: "#3f8a2c" },
    koy: { top: "#ffd6a0", bot: "#fff0d8", ground: "#c9e07a", plat: "#a8c25a", plat2: "#7d9a3a" },
    gol: { top: "#8fd3ff", bot: "#e0f6ff", ground: "#f2dfa8", plat: "#7fb6e8", plat2: "#4f86c8" },
    magara: { top: "#1a1222", bot: "#3a2e44", ground: "#4a3e4c", plat: "#6e5e70", plat2: "#2e2432" },
    zirve: { top: "#9fc0ff", bot: "#f0f4ff", ground: "#d8dde8", plat: "#b8bcd0", plat2: "#8a90a8" },
    kule: { top: "#3a1d8a", bot: "#ff00aa", ground: "#d6a050", plat: "#c0103a", plat2: "#7a0a24" },
    boss: { top: "#0a0503", bot: "#3a2a1a", ground: "#2e2014", plat: "#4a3522", plat2: "#1a0a05" },
  };
  let lastDraw = 0;
  function draw(ts = 0) {
    raf = 0; if (!S) return;
    if (ts && ts - lastDraw < 1000 / 61) { raf = requestAnimationFrame(draw); return; } // 60 fps sınırı
    lastDraw = ts;
    const cv = document.getElementById("svCanvas"); if (!cv) return;
    const ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
    const b = BG[S.bg] || BG.cayir; FX.t++;
    for (let y = 0; y < 100; y += 4) { ctx.fillStyle = mix(b.top, b.bot, y / 100); ctx.fillRect(0, y, 256, 4); }
    ctx.fillStyle = b.ground; ctx.fillRect(0, 100, 256, 76);
    ctx.fillStyle = "#ffffff"; [[30, 20], [150, 32], [210, 14]].forEach(([x, y], i) => { const xx = (x + FX.t * 0.1 * (i + 1)) % 290 - 30; ctx.fillRect(xx, y, 26, 5); ctx.fillRect(xx + 5, y - 3, 14, 3); });
    const plat = (cx, cy, rx, ry) => { ctx.fillStyle = b.plat2; ctx.beginPath(); ctx.ellipse(cx, cy + 3, rx, ry, 0, 0, 7); ctx.fill(); ctx.fillStyle = b.plat; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); };
    plat(184, 86, 54, 12); plat(70, 158, 64, 14);
    const sh = (k) => (FX[k] > 0 ? (FX[k]--, (FX[k] % 2 ? 3 : -3)) : 0);
    // rakip
    if (S.foe && FX.foeGone < 30) {
      const key = S.foe.sp + ":" + S.foe.stage;
      const fh = (C().spritePixels(S.foe.sp, S.foe.stage)?.h || 20) * 3;
      const y = Math.max(88, fh + 4) + FX.foeGone * 3; // büyük boss tepeden taşmasın
      if (!(S.catching)) C().drawFormAt(ctx, key, 184 + sh("foeShake") - FX.foeOff, y, 3, { silhouette: FX.foeFlash > 0 && FX.foeFlash-- % 4 < 2 ? "#ffffff" : "" });
    }
    // bizimki (ters çevrilmiş ön görünüm)
    if (S.mine && FX.mineGone < 30) {
      const key = S.mine.sp + ":" + S.mine.stage;
      C().drawFormAt(ctx, key, 70 + sh("mineShake") + FX.mineOff, 162 + FX.mineGone * 3, 3, { flip: true, silhouette: FX.mineFlash > 0 && FX.mineFlash-- % 4 < 2 ? "#ffffff" : "" });
    }
    if (FX.foeGone > 0 && FX.foeGone < 30) FX.foeGone++;
    if (FX.mineGone > 0 && FX.mineGone < 30) FX.mineGone++;
    FX.foeOff *= 0.8; FX.mineOff *= 0.8;
    // parçacıklar
    FX.parts = FX.parts.filter(p => p.life-- > 0);
    FX.parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); });
    // top
    if (FX.ball) {
      const bl = FX.ball; bl.t++;
      let x, y;
      if (bl.t < 24) { const k = bl.t / 24; x = 70 + (184 - 70) * k; y = 140 - Math.sin(k * Math.PI) * 70 - (140 - 70) * k; }
      else { x = 184; y = 76 + (bl.shake ? Math.sin(bl.t / 2) * 2 : 0); }
      ctx.fillStyle = "#141010"; ctx.fillRect(x - 5, y - 5, 10, 10);
      ctx.fillStyle = bl.color; ctx.fillRect(x - 4, y - 4, 8, 8);
      ctx.fillStyle = "#d6d6d6"; ctx.fillRect(x - 1, y - 1, 3, 3);
    }
    raf = requestAnimationFrame(draw);
  }
  function mix(a, b, k) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k), g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k), bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
    return `rgb(${r},${g},${bl})`;
  }
  function burst(x, y, el, n = 18) {
    const [c1, c2] = PARTICLE[el] || PARTICLE.null;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2.5; FX.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: i % 2 ? c1 : c2, s: 2 + (i % 2), life: 16 + Math.random() * 10 }); }
  }
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  // ------------------------------------------------------------ savaş mantığı
  function damage(att, def, mv) {
    const base = (((2 * att.lv) / 5 + 2) * mv.pow * att.atk / Math.max(1, def.df)) / 50 + 2;
    const stab = mv.el && mv.el === att.el ? 1.2 : 1;
    const eff = effOf(mv.el, def.el);
    const crit = Math.random() < 0.06 ? 1.5 : 1;
    const dmg = Math.max(1, Math.round(base * stab * eff * crit * (0.85 + Math.random() * 0.15) * (att.power || 1)));
    return { dmg, eff, crit: crit > 1 };
  }
  async function attack(att, def, mv, attIsMine) {
    const who = (m, mine) => `${mine ? "" : (S.kind === "wild" ? "Vahşi " : "Rakip ")}${m.name}`;
    if (att.stunned) { att.stunned = false; await say(`${who(att, attIsMine)} sersemlemiş, hareket edemiyor!`, 800); return; }
    if (mv.sig) { att.sigLeft = (att.sigLeft ?? SIG_USES) - 1; await say(`⭐ ${who(att, attIsMine)}, İMZA YETENEĞİ: ${mv.name}!`, 900); }
    else await say(`${who(att, attIsMine)}, ${mv.name} kullandı!`, 700);
    if (Math.random() * 100 >= mv.acc) { await say("Ama ıskaladı!", 700); return; }
    const tx = attIsMine ? 184 : 70, ty = attIsMine ? 64 : 130;
    if (mv.sig === "heal") { const h = Math.round(att.maxHp * 0.1 * mv.rf); att.hp = Math.min(att.maxHp, att.hp + h); burst(attIsMine ? 70 : 184, attIsMine ? 130 : 64, "Bitki", 14); refreshBoxes(); await say(`${att.name} ${h} can yeniledi!`, 700); }
    const hits = mv.sig === "multi" ? (mv.rf >= 1.6 ? 3 : 2) : 1;
    let total = 0, last = null;
    for (let i = 0; i < hits && def.hp > 0; i++) {
      if (attIsMine) FX.mineOff = 18; else FX.foeOff = 18;
      await sleep(160);
      const r = damage(att, def, hits > 1 ? { ...mv, pow: Math.round(mv.pow * 0.45) } : mv);
      if (mv.sig === "crit" && !r.crit) { r.dmg = Math.round(r.dmg * 1.5); r.crit = true; }
      if (def.shield) { r.dmg = Math.max(1, Math.round(r.dmg * (1 - def.shield))); def.shield = 0; await say("Kalkan darbeyi azalttı!", 500); }
      burst(tx, ty, mv.el);
      if (attIsMine) { FX.foeShake = 12; FX.foeFlash = 12; } else { FX.mineShake = 12; FX.mineFlash = 12; }
      C().api?.playSfx?.(r.eff > 1 ? "lock" : "tick");
      def.hp = Math.max(0, def.hp - r.dmg); total += r.dmg; last = r; refreshBoxes();
      await sleep(hits > 1 ? 220 : 350);
    }
    if (hits > 1) await say(`${hits} kez vurdu!`, 600);
    if (last?.crit) await say("Kritik vuruş!", 600);
    if (last?.eff > 1) await say("Çok etkili!", 650);
    else if (last?.eff < 1) await say("Pek etkili değil...", 650);
    if (!mv.sig) return;
    const rf = mv.rf || 1;
    if (mv.sig === "drain" && total) { const h = Math.round(total * Math.min(0.6, 0.25 * rf)); att.hp = Math.min(att.maxHp, att.hp + h); refreshBoxes(); await say(`${att.name} ${h} can emdi!`, 700); }
    if (mv.sig === "stun" && def.hp > 0 && Math.random() < Math.min(0.4, 0.15 * rf)) { def.stunned = true; await say(`${def.name} sersemledi!`, 700); }
    if (mv.sig === "defDown" && def.hp > 0) { def.df = Math.max(1, Math.round(def.df * (1 - 0.1 * rf))); await say(`🛡️⬇️ ${def.name}: savunma düştü!`, 700); }
    if (mv.sig === "atkUp") { att.atk = Math.round(att.atk * (1 + 0.1 * rf)); await say(`⚔️⬆️ ${att.name}: saldırı arttı!`, 700); }
    if (mv.sig === "shield") { att.shield = Math.min(0.6, 0.25 * rf); await say(`${att.name} kalkan kurdu!`, 700); }
    if (mv.sig === "recoil" && total) { const rc = Math.max(1, Math.round(total * 0.25)); att.hp = Math.max(0, att.hp - rc); refreshBoxes(); await say(`${att.name} geri tepmeden ${rc} hasar aldı!`, 700); }
  }
  function foeMove() {
    const ms = movesOf(S.foe).filter(m => !m.sig || (S.foe.sigLeft ?? SIG_USES) > 0);
    if (Math.random() < 0.3) return ms[Math.floor(Math.random() * ms.length)];
    return ms.reduce((best, m) => (m.pow * effOf(m.el, S.mine.el) * (m.el === S.foe.el ? 1.2 : 1) * m.acc > best.pow * effOf(best.el, S.mine.el) * best.acc ? m : best), ms[0]);
  }
  function alive() { return Object.values(S.team).filter(m => m.hp > 0); }

  async function chooseSwitch(forced) {
    const opts = Object.values(S.team).filter(m => m !== S.mine).map(m => ({
      label: `${C().ELEMENTS[m.el].emoji} ${m.name} Lv${m.lv}`, sub: `Can ${Math.ceil(m.hp)}/${m.maxHp}`, value: m.id, disabled: m.hp <= 0,
    }));
    if (!forced) opts.push({ label: "↩ Geri", value: null });
    if (!opts.some(o => !o.disabled && o.value)) return null;
    await say(forced ? "Sıradaki Cubun'unu seç." : "Hangi Cubun girsin?", 300);
    return menu(opts.slice(0, 12));
  }
  async function sendIn(id) {
    S.mine = S.team[id]; S.used.add(id); FX.mineGone = 0; refreshBoxes();
    await say(`Haydi ${S.mine.name}!`, 700);
  }

  async function playerTurn() {
    for (;;) {
      await say(`${S.mine.name} ne yapsın?`, 200);
      const act = await menu([
        { label: "⚔️ Saldır", value: "fight", color: "#ff5a1f", fg: "#fff" },
        { label: "🎒 Çanta", value: "bag", color: "#ffcc00" },
        { label: "🔄 Cubun", value: "switch", color: "#34c759", fg: "#fff" },
        { label: "🏃 Kaç", value: "run", color: "#5aa6e0", fg: "#fff" },
      ]);
      if (act === "fight") {
        const ms = movesOf(S.mine);
        const left = S.mine.sigLeft ?? SIG_USES;
        const opts = ms.map(m => ({ label: m.sig ? `⭐ ${m.name}` : m.name,
          sub: m.sig ? `İMZA · güç ${m.pow} · ${m.desc} · ${left}/${SIG_USES}` : `${m.el ? C().ELEMENTS[m.el].emoji + " " + m.el : "Normal"} · güç ${m.pow}${m.el && effOf(m.el, S.foe.el) > 1 ? " · ÇOK ETKİLİ" : m.el && effOf(m.el, S.foe.el) < 1 ? " · zayıf" : ""}`,
          value: m, disabled: !!m.sig && left <= 0,
          color: m.sig ? "#ffd23f" : m.el ? C().ELEMENTS[m.el].color : "#d0d0d0", fg: m.sig ? "#000" : m.el ? "#fff" : "#000" }));
        if (S.mine.stage < 1) { opts.push({ label: "🔒 ???", sub: "evrimle açılır", value: null, disabled: true }); const sg = sigOf(S.mine.sp, 1); opts.push({ label: `🔒 ⭐ ${sg ? sg.name : "İmza"}`, sub: "ilk evrimde açılır", value: null, disabled: true }); }
        opts.push({ label: "↩ Geri", value: "back" });
        const mv = await menu(opts);
        if (mv === "back" || !mv) continue;
        return { type: "move", mv };
      }
      if (act === "bag" && S.noItems) { await say("Arena savaşlarında çanta kullanılamaz!", 800); continue; }
      if (act === "bag") {
        const it = S.items;
        const opts = [
          { label: `💊 İyileştirici ×${it.iksir || 0}`, sub: "canın %50'si", value: "iksir", disabled: !(it.iksir > 0) || S.mine.hp >= S.mine.maxHp },
          ...Object.entries(BALLS).map(([k, b]) => ({ label: `${b.emoji} ${b.name} ×${it[k] || 0}`, sub: S.kind === "wild" ? `yakalama ×${b.mult}` : "sadece vahşi Cubun", value: k, disabled: !(it[k] > 0) || S.kind !== "wild" })),
          { label: "↩ Geri", value: null },
        ];
        const v = await menu(opts);
        if (!v) continue;
        return { type: "item", item: v };
      }
      if (act === "switch") {
        const id = await chooseSwitch(false);
        if (!id) continue;
        return { type: "switch", id };
      }
      if (act === "run") {
        if (S.kind !== "wild") { await say("Eğitmen savaşından kaçamazsın!", 800); continue; }
        return { type: "run" };
      }
    }
  }

  async function tryCatch(ballKey) {
    const b = BALLS[ballKey]; S.items[ballKey]--; S.itemsUsed[ballKey] = (S.itemsUsed[ballKey] || 0) + 1;
    await say(`${b.name} fırlattın!`, 500);
    FX.ball = { t: 0, color: b.color, shake: false };
    await sleep(450); S.catching = true; FX.ball.shake = true;
    const base = CATCH_BASE[S.foe.rarity] || 0;
    const p = Math.min(0.95, base * b.mult * (1.6 - (S.foe.hp / S.foe.maxHp)));
    const roll = Math.random();
    const shakes = roll < p ? 3 : roll < p * 1.6 ? 2 : roll < p * 2.4 ? 1 : 0;
    for (let i = 0; i < shakes; i++) { C().api?.playSfx?.("tick"); await say(["Sallanıyor...", "Sallanıyor...", "Sallanıyor..."][i], 550); }
    if (base > 0 && roll < p) {
      C().api?.playSfx?.("win"); burst(184, 74, null, 24);
      await say(`Yakaladın! ${S.foe.name} artık senin!`, 1200);
      FX.ball = null; return true;
    }
    FX.ball = null; S.catching = false; burst(184, 74, null, 10);
    await say(base === 0 ? "Bu Cubun yakalanamaz!" : "Ah! Kurtuldu!", 900);
    return false;
  }

  async function foeFainted() {
    FX.foeGone = 1; C().api?.playSfx?.("win");
    await say(`${S.kind === "wild" ? "Vahşi " : "Rakip "}${S.foe.name} bayıldı!`, 900);
    const gain = Math.round((8 + S.foe.lv * 4) * (S.kind === "trainer" ? 1.5 : 1));
    await giveXp(S.mine, gain);
  }
  async function giveXp(m, gain) {
    if (S.noXp) { if (!S.noXpSaid) { S.noXpSaid = true; await say(S.noXpMsg || "Bu savaştan XP kazanılmaz.", 900); } return; }
    const before = m.lv;
    m.xp += gain; S.xpGain[m.id] = (S.xpGain[m.id] || 0) + gain;
    const st = C().statsOf({ sp: m.sp, xp: m.xp }); const nl = C().levelOf(m.xp);
    await say(`${m.name} ${gain} XP kazandı!`, 700);
    if (nl > before) {
      const ratio = m.hp / m.maxHp;
      Object.assign(m, { lv: nl, maxHp: st.hp, atk: st.atk, df: st.df, spd: st.spd });
      m.hp = Math.max(1, Math.round(st.hp * ratio));
      refreshBoxes(); C().api?.playSfx?.("win");
      await say(`${m.name} seviye atladı! Artık Lv ${nl}!`, 900);
    } else refreshBoxes();
  }

  async function run(opts) {
    const api = C().api; const prof = api.profile || {};
    const cubs = prof.cubuns || {};
    const team = {};
    Object.entries(cubs).forEach(([id, c]) => { if (C().SP[c.sp]) { team[id] = mine(id, c); if (opts.fullHp) team[id].hp = team[id].maxHp; } });
    const leadId = prof.activeCubun && team[prof.activeCubun]?.hp > 0 ? prof.activeCubun : Object.keys(team).find(id => team[id].hp > 0);
    if (!leadId) { api.showSystemDialog?.({ title: "SAVAŞAMAZSIN", message: "Savaşabilecek Cubun'un yok. Hemşire Rulo'ya git ya da bir yumurta çatlat." }); return { result: "none" }; }
    S = { kind: opts.kind, bg: opts.zoneBg || "cayir", team, mine: null, foes: opts.foes.map(f => { const m = f.xp != null ? mkMon(f.sp, f.xp) : wild(f.sp, f.lv); if (f.name) m.name = f.name; if (f.power) m.power = f.power; if (f.boost) { m.maxHp = m.hp = Math.round(m.maxHp * f.boost); } if (f.moves) m.moves = f.moves; return m; }), foeIdx: 0, foe: null,
      items: { ...(prof.items || {}) }, itemsUsed: {}, noItems: !!opts.noItems, noXp: !!opts.noXp, noXpMsg: opts.noXpMsg, used: new Set(), xpGain: {}, caught: null, catching: false };
    Object.assign(FX, { foeOff: 0, mineOff: 0, foeShake: 0, mineShake: 0, foeFlash: 0, mineFlash: 0, foeGone: 0, mineGone: 0, parts: [], ball: null });
    S.foe = S.foes[0];
    buildDom(opts.host); refreshBoxes(); draw();
    if (S.kind === "wild") await say(`Vahşi bir ${S.foe.name} çıktı! (${C().ELEMENTS[S.foe.el].emoji} ${S.foe.el}, Lv ${S.foe.lv})`, 1100);
    else { await say(opts.trainer?.intro || `${opts.trainer?.name} savaşmak istiyor!`, 1400); await say(`${opts.trainer?.name}, ${S.foe.name} gönderdi! (Lv ${S.foe.lv})`, 900); }
    await sendIn(leadId);

    let result = null;
    while (!result) {
      const act = await playerTurn();
      if (act.type === "run") {
        const p = Math.max(0.3, Math.min(0.95, 0.55 + (S.mine.spd - S.foe.spd) / 60));
        if (Math.random() < p) { await say("Kaçmayı başardın!", 800); result = "run"; break; }
        await say("Kaçamadın!", 700);
      } else if (act.type === "switch") {
        await say(`${S.mine.name}, geri gel!`, 500); await sendIn(act.id);
      } else if (act.type === "item") {
        if (act.item === "iksir") {
          S.items.iksir--; S.itemsUsed.iksir = (S.itemsUsed.iksir || 0) + 1;
          const h = Math.round(S.mine.maxHp * 0.5); S.mine.hp = Math.min(S.mine.maxHp, S.mine.hp + h); refreshBoxes();
          burst(70, 130, "Bitki", 12); await say(`${S.mine.name} iyileşti!`, 700);
        } else if (await tryCatch(act.item)) {
          S.caught = { sp: S.foe.sp, xp: S.foe.xp }; await giveXp(S.mine, Math.round((8 + S.foe.lv * 4) / 2)); result = "caught"; break;
        }
      }
      // hamle sırası
      const foeMv = foeMove();
      if (act.type === "move") {
        const meFirst = true; // hamleni seçince her zaman önce sen vurursun (öneri: nemo)
        const order = meFirst ? [[S.mine, S.foe, act.mv, true], [S.foe, S.mine, foeMv, false]] : [[S.foe, S.mine, foeMv, false], [S.mine, S.foe, act.mv, true]];
        for (const [a, d, mv, isMine] of order) {
          if (a.hp <= 0 || d.hp <= 0) continue;
          await attack(a, d, mv, isMine);
          if (d.hp <= 0) break;
        }
      } else if (S.foe.hp > 0 && S.mine.hp > 0) {
        await attack(S.foe, S.mine, foeMv, false);
      }
      // bayılmalar
      if (S.foe.hp <= 0) {
        await foeFainted();
        if (S.foeIdx < S.foes.length - 1) {
          S.foeIdx++; S.foe = S.foes[S.foeIdx]; FX.foeGone = 0; refreshBoxes();
          await say(`${opts.trainer?.name}, ${S.foe.name} gönderdi!`, 900);
        } else { result = "win"; break; }
      }
      if (S.mine.hp <= 0) {
        FX.mineGone = 1; await say(`${S.mine.name} bayıldı!`, 900);
        if (!alive().length) { await say("Savaşacak Cubun'un kalmadı... Gözlerin karardı.", 1300); result = "lose"; break; }
        const id = await chooseSwitch(true); await sendIn(id);
      }
    }
    if (result === "win" && S.kind === "trainer" && opts.trainer?.lose) await say(`${opts.trainer.name}: "${opts.trainer.lose}"`, 1500);
    if (result === "win" && opts.reward) await say(`${opts.reward} rulo kazandın! 🧻`, 900);
    const out = await commit(result, opts);
    cancelAnimationFrame(raf); raf = 0;
    S = null;
    return { result, ...out };
  }

  // Sonucu kaydet: XP, can, eşyalar, yakalanan Cubun, ödül
  async function commit(result, opts) {
    const api = C().api; const evolved = [];
    if (!api.user || !api.db) return {};
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); const data = snap.data() || {};
        const upd = {}; const now = Date.now();
        Object.values(S.team).forEach(m => {
          const cur = data.cubuns?.[m.id]; if (!cur) return;
          const gain = S.xpGain[m.id] || 0;
          const before = C().stageOf(cur);
          const xp = (cur.xp || 0) + gain;
          const hp = result === "lose" ? null : (m.hp >= m.maxHp ? null : Math.round(m.hp));
          if (gain) upd[`cubuns.${m.id}.xp`] = xp;
          if (!opts.keepHp && (S.used.has(m.id) || result === "lose")) upd[`cubuns.${m.id}.hp`] = hp;
          const after = C().stageOf({ sp: cur.sp, xp });
          if (after !== before) {
            evolved.push([C().SP[cur.sp].names[before], C().SP[cur.sp].names[after]]);
            upd.cubunMaxStage = Math.max(data.cubunMaxStage || 0, after, upd.cubunMaxStage || 0);
            if (data.activeCubun === m.id) upd.activePet = cur.sp + ":" + after;
          }
        });
        const items = { ...(data.items || {}) };
        Object.entries(S.itemsUsed).forEach(([k, n]) => { items[k] = Math.max(0, (items[k] || 0) - n); });
        if (Object.keys(S.itemsUsed).length) upd.items = items;
        if (S.caught) {
          const id = now.toString(36) + Math.random().toString(36).slice(2, 6);
          const cub = C().newCub(S.caught.sp, now); cub.xp = S.caught.xp;
          upd[`cubuns.${id}`] = cub;
          upd["macera.caught"] = (data.macera?.caught || 0) + 1;
        }
        if (result === "win" || result === "caught") upd["macera.wins"] = (data.macera?.wins || 0) + 1;
        if (result === "win") { if (opts.reward) upd.rulo = (data.rulo || 0) + opts.reward; Object.assign(upd, opts.winUpdates || {}); }
        if (opts.extraFn) Object.assign(upd, opts.extraFn(data, result) || {});
        tx.update(ref, upd);
      });
    } catch (e) { console.warn("savaş kaydı:", e); api.showSystemDialog?.({ title: "KAYIT HATASI", message: "Savaş sonucu kaydedilemedi, bağlantını kontrol et." }); }
    for (const [a, b] of evolved) { api.showSystemDialog?.({ title: "✨ EVRİM! ✨", message: `${a}, ${b} oldu!` }); api.postActivity?.("pet", `Cubun'u savaşta evrimleşti: ${a} → ${b}!`); }
    if (S.caught) { const s = C().SP[S.caught.sp]; if (["epik", "efsanevi"].includes(s.rarity)) api.postActivity?.("pet", `doğada ${C().RARITY[s.rarity].label.toLocaleLowerCase("tr")} bir Cubun yakaladı: ${s.names[C().stageOf(S.caught)]}!`); }
    return { evolved };
  }

  window.CubunSavas = { start: run, BALLS, movesOf, effOf, sigOf, get active() { return !!S; } };
})();
