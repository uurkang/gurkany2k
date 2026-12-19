// =========================================================================
// ÇAĞLAR BOYU SAVAŞ — arayüz + oyun döngüsü. window.CaglarOyun.{mount,show,hide}
// Altın sadece bu oyunun içinde; rulo kazandırmaz. Kayıt: localStorage.
// =========================================================================
(function () {
  const M = window.CaglarMotor, C = window.CaglarCizim;
  const SAVE = "caglarSave1", STATS = "caglarStats1";
  const AGE_IC = ["🪨", "🏛️", "🏰", "💣", "🚁", "🚀"];
  const TYPE_LBL = ["Yakın dövüş", "Uzaktan", "Tank", "Özel"];
  let root, cv, ctx, g = null, visible = false, paused = false, speed = 1, raf = 0, last = 0, acc = 0;
  let saveT = 0, uiT = 0, banner = null, iconAge = -1, muted = false;
  const $ = id => document.getElementById(id);
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const fmt = n => n >= 100000 ? Math.round(n / 1000) + "B" : n >= 10000 ? (n / 1000).toFixed(1) + "B" : String(Math.floor(n));
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

  // ------------------------------------------------------------ ses
  let ac = null;
  function beep(f, d, type = "square", v = 0.05, slide = 0) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
      gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) { }
  }
  const sfx = {
    buy: () => beep(660, 0.06), no: () => beep(160, 0.12, "sawtooth", 0.04),
    age: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.18, "square", 0.05), i * 110)),
    power: () => beep(220, 0.5, "sawtooth", 0.05, -160),
    win: () => [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.25), i * 150)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, 0.3, "triangle", 0.06), i * 180)),
  };

  // ------------------------------------------------------------ HTML
  function mount(el) {
    root = el;
    const btn = "win-btn px-2 py-1.5 text-[11px] font-bold";
    el.innerHTML = `
      <div class="win-window p-2">
        <div class="win-titlebar px-2 py-1 font-pixel text-[10px] mb-2 flex items-center justify-between gap-2">
          <span>⚔️ ÇAĞLAR BOYU SAVAŞ</span>
          <span class="flex items-center gap-1">
            <span id="cgClock" class="opacity-80 mr-1">0:00</span>
            <button type="button" id="cgSpeed" class="win-btn px-1.5 text-black text-[10px]">1x</button>
            <button type="button" id="cgPause" class="win-btn px-1.5 text-black text-[10px]">⏸</button>
            <button type="button" id="cgMute" class="win-btn px-1.5 text-black text-[10px]">🔊</button>
            <button type="button" id="cgMenu" class="win-btn px-1.5 text-black text-[10px]">☰</button>
          </span>
        </div>
        <div class="relative">
          <canvas id="cgCanvas" width="${M.W}" height="${M.H}" class="w-full block select-none" style="image-rendering:pixelated; aspect-ratio:${M.W}/${M.H}; background:#000"></canvas>
          <div id="cgOverlay" class="absolute inset-0 hidden items-center justify-center p-2" style="background:rgba(0,0,30,0.72)"></div>
        </div>
        <div class="flex flex-wrap items-center gap-2 mt-2 text-[11px]">
          <div class="win-inset-dark px-2 py-1 text-[#ffe14a] font-bold font-pixel text-[10px]">💰 <span id="cgGold">0</span></div>
          <div class="win-inset-dark px-2 py-1 text-white font-bold"><span id="cgAgeIc"></span> <span id="cgAge"></span></div>
          <div class="flex-1 min-w-[140px]">
            <div class="text-[10px] text-gray-700 flex justify-between"><span>⭐ Tecrübe</span><span id="cgXpTxt"></span></div>
            <div class="h-2.5 bg-gray-800 border border-black"><div id="cgXpBar" class="h-full bg-[#00f0ff]" style="width:0%"></div></div>
          </div>
          <button type="button" id="cgAgeBtn" class="${btn}">⏫ ÇAĞ ATLA</button>
        </div>
        <div id="cgUnits" class="grid grid-cols-4 gap-1.5 mt-2"></div>
        <div class="flex items-center gap-1 mt-1.5 min-h-[22px]">
          <span class="text-[10px] text-gray-700 mr-1">Sıra:</span>
          <div id="cgQueue" class="flex gap-1 flex-1"></div>
          <button type="button" id="cgCancel" class="win-btn px-2 py-0.5 text-[10px]" title="Son askeri iptal et">✖ İptal</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5 mt-1.5">
          <button type="button" id="cgPower" class="${btn}"></button>
          <button type="button" id="cgUpg" class="${btn}"></button>
        </div>
        <div class="win-titlebar px-2 py-0.5 font-pixel text-[9px] mt-2 mb-1">🗼 KULELER</div>
        <div id="cgTowers" class="grid grid-cols-3 gap-1.5"></div>
        <div class="text-[10px] sm:text-[11px] text-gray-700 mt-2 leading-snug">
          <strong>Nasıl oynanır:</strong> Altınla asker yolla, rakibin üssünü yık. Düşman öldürünce altın ve ⭐ tecrübe gelir; tecrübe dolunca <strong>çağ atla</strong> (6 çağ, her çağda askerler ve üs değişir). Kule katı aç, kat başına bir savunma silahı tak; eskiyince sat (yarı fiyatına), yenisini al. ⚡ Çağ gücü düşman askerlerine yağmur yağdırır. Kısayollar: <strong>1-4</strong> asker, <strong>Q</strong> güç. Oyun kayıtlıdır, sekmeyi kapatsan da kaldığın yerden devam edersin.
        </div>
      </div>`;
    cv = $("cgCanvas"); ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
    const U = $("cgUnits");
    for (let t = 0; t < 4; t++) {
      const b = document.createElement("button"); b.type = "button"; b.className = "win-btn p-1 flex flex-col items-center text-[10px] leading-tight"; b.dataset.t = t;
      b.innerHTML = `<canvas width="60" height="44" class="w-full max-w-[60px]" style="image-rendering:pixelated"></canvas><span class="font-bold cg-n truncate max-w-full"></span><span class="cg-p text-[#a06000] font-bold"></span><span class="text-[9px] text-gray-600 hidden sm:block">${TYPE_LBL[t]} · ${t + 1}</span>`;
      b.addEventListener("click", () => act("train", t)); U.appendChild(b);
    }
    $("cgAgeBtn").addEventListener("click", () => act("age"));
    $("cgCancel").addEventListener("click", () => act("cancel"));
    $("cgPower").addEventListener("click", () => act("power"));
    $("cgUpg").addEventListener("click", () => act("upg"));
    $("cgTowers").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) act(b.dataset.a, +b.dataset.i); });
    $("cgSpeed").addEventListener("click", () => { speed = speed === 1 ? 2 : 1; $("cgSpeed").textContent = speed + "x"; });
    $("cgPause").addEventListener("click", () => { if (g && !g.over) { paused = !paused; $("cgPause").textContent = paused ? "▶" : "⏸"; if (paused) menu("pause"); else hideOverlay(); } });
    $("cgMute").addEventListener("click", () => { muted = !muted; $("cgMute").textContent = muted ? "🔇" : "🔊"; ls.set("caglarMute", muted); });
    $("cgMenu").addEventListener("click", () => { if (g && !g.over) { paused = true; $("cgPause").textContent = "▶"; } menu(g && !g.over ? "pause" : "start"); });
    $("cgOverlay").addEventListener("click", e => {
      const b = e.target.closest("[data-o]"); if (!b) return;
      const o = b.dataset.o;
      if (o === "new") menu("diff");
      else if (o === "cont") { const s = ls.get(SAVE); if (s && s.v === 1) { g = s; paused = false; $("cgPause").textContent = "⏸"; hideOverlay(); iconAge = -1; } }
      else if (o.startsWith("d:")) { g = M.newGame(o.slice(2)); ls.set(SAVE, g); paused = false; $("cgPause").textContent = "⏸"; hideOverlay(); iconAge = -1; banner = { s: M.AGES[0].name.toLocaleUpperCase("tr"), t: 2.2 }; }
      else if (o === "resume") { paused = false; $("cgPause").textContent = "⏸"; hideOverlay(); }
      else if (o === "quit") { if (g && !g.over) ls.set(SAVE, g); g = null; menu("start"); }
      else if (o === "back") menu("start");
    });
    window.addEventListener("keydown", e => {
      if (!visible || !g || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      if (e.key >= "1" && e.key <= "4") { act("train", +e.key - 1); e.preventDefault(); }
      else if (e.key === "q" || e.key === "Q") act("power");
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && g && !g.over) ls.set(SAVE, g); });
    window.addEventListener("pagehide", () => { if (g && !g.over) ls.set(SAVE, g); });
    muted = !!ls.get("caglarMute"); $("cgMute").textContent = muted ? "🔇" : "🔊";
    menu("start");
  }

  // ------------------------------------------------------------ menüler
  function hideOverlay() { const o = $("cgOverlay"); o.classList.add("hidden"); o.classList.remove("flex"); }
  function overlay(html) { const o = $("cgOverlay"); o.innerHTML = `<div class="text-center text-white max-w-[420px]">${html}</div>`; o.classList.remove("hidden"); o.classList.add("flex"); }
  function statsLine() {
    const st = ls.get(STATS) || {}; const w = st.wins || {};
    const best = st.best ? ` · en hızlı zafer ${mmss(st.best)}` : "";
    return `<div class="text-[10px] text-gray-300 mt-2">Zaferler: Kolay ${w.kolay || 0} · Normal ${w.normal || 0} · Zor ${w.zor || 0}${best}</div>`;
  }
  const ob = (o, txt, extra = "") => `<button type="button" data-o="${o}" class="win-btn px-3 py-1.5 text-xs font-bold text-black m-1 ${extra}">${txt}</button>`;
  function menu(kind) {
    if (kind === "start") {
      const s = ls.get(SAVE);
      const cont = s && s.v === 1 && !s.over ? ob("cont", `▶ DEVAM ET <span class="font-normal">(${M.DIFF[s.diff].name} · ${M.AGES[s.sides[0].age].name} · ${mmss(s.t)})</span>`) + "<br>" : "";
      overlay(`<div class="font-pixel text-[13px] sm:text-[16px] text-[#00f0ff] drop-shadow-[2px_2px_0px_#ff00aa] mb-1">ÇAĞLAR BOYU SAVAŞ</div>
        <div class="text-[11px] text-gray-200 mb-2">Taş devrinden uzay çağına 6 çağ. Asker yolla, üssünü koru, rakibin üssünü yık. Bir oyun ~30-45 dk.</div>
        ${cont}${ob("new", "⚔️ YENİ OYUN")}${statsLine()}`);
    } else if (kind === "diff") {
      const s = ls.get(SAVE);
      overlay(`<div class="font-pixel text-[11px] text-[#ffe14a] mb-2">ZORLUK SEÇ</div>
        ${ob("d:kolay", "😌 Kolay")}${ob("d:normal", "😤 Normal")}${ob("d:zor", "💀 Zor")}<br>
        <div class="text-[10px] text-gray-300 mt-1">Zorlukta rakip daha hızlı çağ atlar ve daha çok altın kazanır.${s && !s.over ? "<br>Yeni oyun kayıtlı oyunun üstüne yazar." : ""}</div>${ob("back", "← Geri", "mt-2")}`);
    } else if (kind === "pause") {
      overlay(`<div class="font-pixel text-[12px] text-[#ffe14a] mb-2">DURAKLATILDI</div>${ob("resume", "▶ DEVAM")}${ob("quit", "☰ ANA MENÜ")}<div class="text-[10px] text-gray-300 mt-1">Oyun kaydedildi.</div>`);
    } else if (kind === "end") {
      const win = g.over > 0;
      overlay(`<div class="font-pixel text-[16px] ${win ? "text-[#50ff90]" : "text-[#ff5050]"} mb-1">${win ? "KAZANDIN!" : "ÜSSÜN YIKILDI"}</div>
        <div class="text-[11px] text-gray-200">${M.DIFF[g.diff].name} · ${mmss(g.t)} · ${M.AGES[g.sides[0].age].name}<br>Öldürdüğün: ${g.sides[0].kills} · Kaybettiğin: ${g.sides[1].kills}</div>
        ${ob("new", "⚔️ YENİ OYUN", "mt-2")}${statsLine()}`);
    }
  }

  // ------------------------------------------------------------ eylemler
  function act(a, i) {
    if (!g || g.over || paused) return;
    let ok = false;
    if (a === "train") ok = M.train(g, 0, i);
    else if (a === "cancel") ok = M.cancelLast(g, 0);
    else if (a === "age") { ok = M.canAge(g, 0) && M.ageUp(g, 0); }
    else if (a === "power") ok = M.usePower(g, 0);
    else if (a === "upg") ok = M.buyUpg(g, 0);
    else if (a === "slot") ok = M.buySlot(g, 0);
    else if (a === "tbuy") ok = M.buyTurret(g, 0, i, g.sides[0].age);
    else if (a === "tsell") ok = M.sellTurret(g, 0, i);
    if (a !== "age" && a !== "power") (ok ? sfx.buy : sfx.no)();
    if (!ok && a === "age") sfx.no();
    uiT = 0;
  }

  // ------------------------------------------------------------ UI güncelle
  function updateUI() {
    if (!g) return;
    const S = g.sides[0], R = M.UNITS[S.age];
    $("cgGold").textContent = fmt(S.gold);
    $("cgAge").textContent = M.AGES[S.age].name; $("cgAgeIc").textContent = AGE_IC[S.age];
    $("cgClock").textContent = mmss(g.t);
    if (S.age < 5) {
      const need = M.XP_NEED[S.age], k = Math.min(1, S.xp / need);
      $("cgXpBar").style.width = (k * 100) + "%"; $("cgXpTxt").textContent = `${fmt(S.xp)} / ${fmt(need)}`;
      const ab = $("cgAgeBtn"); ab.disabled = k < 1; ab.style.opacity = k < 1 ? 0.5 : 1;
      ab.style.background = k >= 1 ? "#ffe14a" : ""; ab.textContent = k >= 1 ? `⏫ ${M.AGES[S.age + 1].name.toLocaleUpperCase("tr")}!` : "⏫ ÇAĞ ATLA";
    } else { $("cgXpBar").style.width = "100%"; $("cgXpTxt").textContent = "SON ÇAĞ"; const ab = $("cgAgeBtn"); ab.disabled = true; ab.style.opacity = 0.5; ab.style.background = ""; ab.textContent = "🚀 SON ÇAĞ"; }
    const btns = $("cgUnits").children;
    for (let t = 0; t < 4; t++) {
      const b = btns[t], d = R[t];
      if (iconAge !== S.age) { C.unitIcon(b.querySelector("canvas"), S.age, t, 0); b.querySelector(".cg-n").textContent = d.name; }
      b.querySelector(".cg-p").textContent = "💰" + fmt(d.cost);
      const can = S.gold >= d.cost && S.queue.length < M.QMAX; b.style.opacity = can ? 1 : 0.55;
      b.title = `${d.name} — can ${fmt(d.hp)}, hasar ${fmt(d.dmg)}${d.range > 20 ? ", menzil " + d.range : ""}${d.splash ? ", alan hasarı" : ""}`;
    }
    iconAge = S.age;
    // sıra
    const q = $("cgQueue"); let h = "";
    for (let i = 0; i < M.QMAX; i++) {
      const it = S.queue[i];
      if (!it) { h += `<div class="w-6 h-5 border border-gray-500 bg-gray-300/40"></div>`; continue; }
      const d = M.UNITS[it.age][it.type], k = i === 0 ? Math.min(1, S.qt / d.train) : 0;
      h += `<div class="w-6 h-5 border border-black bg-[#000080] relative text-[9px] text-white flex items-center justify-center font-bold" title="${d.name}">${it.type + 1}<div class="absolute left-0 bottom-0 h-[3px] bg-[#50ff90]" style="width:${k * 100}%"></div></div>`;
    }
    const pop = g.units.filter(u => u.side === 0).length;
    h += `<span class="text-[10px] text-gray-700 ml-1 self-center">👥 ${pop}/${M.CAP}</span>`;
    q.innerHTML = h;
    // güç & güçlendirme
    const pb = $("cgPower"), pr = S.pcd > 0;
    pb.textContent = pr ? `⚡ ${M.POWERS[S.age]} · ${Math.ceil(S.pcd)} sn` : `⚡ ${M.POWERS[S.age]} (Q)`;
    pb.style.opacity = pr ? 0.55 : 1; pb.style.background = pr ? "" : "#ffd0f0";
    const ub = $("cgUpg");
    if (S.upg >= M.UPG_MAX) { ub.textContent = "💪 Güçlendirme MAKS"; ub.style.opacity = 0.55; }
    else { const c = M.upgCost(S); ub.textContent = `💪 Asker gücü +%12 (${S.upg}/${M.UPG_MAX}) · 💰${fmt(c)}`; ub.style.opacity = S.gold >= c ? 1 : 0.55; }
    // kuleler
    const T = M.TURRETS[S.age]; let th = "";
    for (let i = 0; i < 3; i++) {
      const tu = S.turrets[i];
      th += `<div class="win-inset-dark p-1.5 text-white text-[10px] leading-tight min-h-[54px] flex flex-col justify-between"><div class="font-bold text-[#00f0ff]">KAT ${i + 1}</div>`;
      if (i < S.slots && tu) {
        const TT = M.TURRETS[tu.age];
        th += `<div>${AGE_IC[tu.age]} ${TT.name}</div><button type="button" data-a="tsell" data-i="${i}" class="win-btn px-1 py-0.5 text-black text-[10px] mt-1">SAT +💰${fmt(TT.cost * 0.5)}</button>`;
      } else if (i < S.slots) {
        th += `<div class="text-gray-400">boş</div><button type="button" data-a="tbuy" data-i="${i}" class="win-btn px-1 py-0.5 text-black text-[10px] mt-1" style="opacity:${S.gold >= T.cost ? 1 : 0.55}">${T.name} 💰${fmt(T.cost)}</button>`;
      } else if (i === S.slots) {
        th += `<div class="text-gray-400">kilitli</div><button type="button" data-a="slot" data-i="${i}" class="win-btn px-1 py-0.5 text-black text-[10px] mt-1" style="opacity:${S.gold >= M.SLOT_COST[i] ? 1 : 0.55}">KAT AÇ 💰${fmt(M.SLOT_COST[i])}</button>`;
      } else th += `<div class="text-gray-500">🔒</div><div></div>`;
      th += `</div>`;
    }
    $("cgTowers").innerHTML = th;
  }

  // ------------------------------------------------------------ çizim
  function draw(t) {
    if (!g) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, M.W, M.H); C.background(ctx, 0); return; }
    const S = g.sides;
    C.background(ctx, S[0].age);
    C.base(ctx, 0, S[0], g); C.base(ctx, 1, S[1], g);
    for (let s = 0; s < 2; s++) for (let i = 0; i < S[s].slots; i++) if (S[s].turrets[i]) C.turret(ctx, s, i, S[s].turrets[i]);
    const us = g.units.slice().sort((a, b) => (M.def(a).fly - M.def(b).fly) || (a.side - b.side));
    for (const u of us) C.unit(ctx, u, g.t);
    C.projs(ctx, g); C.fx(ctx, g);
    // üs canları
    for (let s = 0; s < 2; s++) {
      const w = 110, x = s ? M.W - w - 6 : 6, k = S[s].hp / S[s].maxHp;
      ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(x - 2, 4, w + 4, 21);
      ctx.fillStyle = "#300"; ctx.fillRect(x, 15, w, 7);
      ctx.fillStyle = k > 0.5 ? "#50e070" : k > 0.25 ? "#ffd040" : "#ff4040"; ctx.fillRect(s ? x + w * (1 - k) : x, 15, w * k, 7);
      ctx.fillStyle = "#fff"; ctx.font = "bold 8px monospace"; ctx.textAlign = s ? "right" : "left";
      ctx.fillText(`${s ? "RAKİP" : "SEN"} · ${M.AGES[S[s].age].name}`, s ? x + w : x, 12);
      ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.fillText(fmt(S[s].hp), x + w / 2, 22);
    }
    if (banner && banner.t > 0) {
      const a = Math.min(1, banner.t);
      ctx.globalAlpha = a; ctx.fillStyle = "rgba(0,0,40,0.6)"; ctx.fillRect(0, 70, M.W, 40);
      ctx.fillStyle = banner.c || "#ffe14a"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center"; ctx.fillText(banner.s, M.W / 2, 96); ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------ döngü
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    if (g && !paused && !g.over) {
      acc += dt * speed; let n = 0;
      while (acc >= 1 / 30 && n < 8) { M.update(g, 1 / 30); acc -= 1 / 30; n++; }
      if (n === 8) acc = 0;
      saveT += dt; if (saveT > 5) { saveT = 0; ls.set(SAVE, g); }
    } else if (g && g.over) M.update(g, dt);
    if (g) for (const e of g.events.splice(0)) {
      if (e.k === "age") { if (e.s === 0) { banner = { s: M.AGES[e.age].name.toLocaleUpperCase("tr") + "!", t: 2.2 }; sfx.age(); } else banner = { s: "Rakip " + M.AGES[e.age].name + "'na geçti!", t: 2, c: "#ff8080" }; }
      else if (e.k === "power") { sfx.power(); if (e.s === 1) banner = { s: "Rakip: " + M.POWERS[g.sides[1].age] + "!", t: 1.4, c: "#ff8080" }; }
      else if (e.k === "over") {
        ls.del(SAVE);
        const st = ls.get(STATS) || { wins: {} }; st.wins = st.wins || {};
        if (e.win) { st.wins[g.diff] = (st.wins[g.diff] || 0) + 1; if (!st.best || g.t < st.best) st.best = g.t; sfx.win(); } else sfx.lose();
        ls.set(STATS, st); setTimeout(() => menu("end"), 900);
      }
    }
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    draw(now / 1000);
    uiT -= dt; if (uiT <= 0) { uiT = 0.2; updateUI(); }
  }
  function show() {
    if (!root) return; visible = true;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function hide() {
    visible = false; if (raf) cancelAnimationFrame(raf); raf = 0;
    if (g && !g.over) ls.set(SAVE, g);
  }
  window.CaglarOyun = { mount, show, hide, _g: () => g };
})();
