// =========================================================================
// CUBUN ARENA (Faz 3) — asenkron PvP, savaş geçmişi, skor tablosu
// Rakibin Cubun'larını yapay zeka yönetir; rakibin online olması gerekmez.
// Kayıtlar sadece saldıranın kendi belgesine yazılır: users/{uid}.pvpLog (son 40)
// Puanlar herkesin kayıtlarından hesaplanır: saldırı kazan +20 / kaybet −8,
// savunma kazan +6 / kaybet −3. Günde en fazla 10 saldırı, aynı kişiye 3.
// =========================================================================
(function () {
  const C = () => window.Cubun;
  const PTS = { atkWin: 20, atkLose: -8, defWin: 6, defLose: -3 };
  const DAY_LIMIT = 10, PER_FOE = 3, LOG_MAX = 40, WIN_RULO = 15;
  const XP_EVERY = 12 * 36e5; // arena 12 saatte bir XP verir
  const xpLeft = () => Math.max(0, (api?.profile?.pvpXpAt || 0) + XP_EVERY - Date.now());
  const fmt = (ms) => { const m = Math.ceil(ms / 6e4); return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`; };
  let api = null, wired = false, fighting = false;

  const esc = (s) => (api?.escapeHtml ? api.escapeHtml(String(s ?? "")) : String(s ?? ""));
  const users = () => api?.users || {};
  const me = () => api?.user?.uid;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); };
  const dayOf = (t) => { const d = new Date(t); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); };
  const timeAgo = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? "az önce" : s < 3600 ? `${Math.floor(s / 60)} dk önce` : s < 86400 ? `${Math.floor(s / 3600)} sa önce` : `${Math.floor(s / 86400)} gün önce`; };

  // Bir oyuncunun takımı: yanındaki + en yüksek seviyeli 2 Cubun
  function teamOf(uid) {
    const u = users()[uid]; const cubs = Object.entries(u?.cubuns || {}).filter(([, c]) => C().SP[c.sp] && !C().SP[c.sp].hidden);
    if (!cubs.length) return [];
    const act = u.activeCubun;
    cubs.sort((a, b) => (b[0] === act) - (a[0] === act) || (b[1].xp || 0) - (a[1].xp || 0));
    return cubs.slice(0, 3).map(([id, c]) => {
      const t = id === act ? C().tick(c, Date.now()) : c; // sadece yanındakinin zamanı akar
      return { sp: c.sp, xp: c.xp || 0, name: c.nick || C().SP[c.sp].names[C().stageOf(c)], power: C().powerOf(C().formOf(t)) };
    });
  }
  // Güç kıyası: en güçlü Cubun ağır basar, takımın geri kalanı da sayılır
  const teamPower = (team) => { const lv = team.map(m => C().levelOf(m.xp)); return lv.length ? Math.max(...lv) * 1.5 + lv.reduce((a, b) => a + b, 0) * 0.5 : 0; };

  // Tüm kayıtlardan skor tablosu
  function allLogs() {
    const out = [];
    Object.entries(users()).forEach(([uid, u]) => (u.pvpLog || []).forEach(l => out.push({ ...l, a: uid, aName: u.name })));
    return out.sort((x, y) => y.at - x.at);
  }
  function standings() {
    const st = {};
    const get = (uid) => (st[uid] = st[uid] || { uid, pts: 0, w: 0, l: 0 });
    // saldırı tarafı: kalıcı toplamlar (pvpAtk); savunma tarafı: saldıranların kayıtlarından
    Object.entries(users()).forEach(([uid, u]) => { if (u.pvpAtk) { const a = get(uid); a.pts += u.pvpAtk.pts || 0; a.w += u.pvpAtk.w || 0; a.l += u.pvpAtk.l || 0; } });
    allLogs().forEach(l => {
      const d = users()[l.d] ? get(l.d) : null; if (!d) return;
      if (l.win) { d.pts += PTS.defLose; d.l++; } else { d.pts += PTS.defWin; d.w++; }
    });
    return Object.values(st).map(s => ({ ...s, pts: Math.max(0, s.pts) })).sort((a, b) => b.pts - a.pts || b.w - a.w);
  }
  function limitsLeft(foeUid) {
    const log = (users()[me()]?.pvpLog || []).filter(l => dayOf(l.at) === today());
    return { day: DAY_LIMIT - log.length, foe: PER_FOE - log.filter(l => l.d === foeUid).length };
  }

  // ------------------------------------------------------------ arayüz
  function render() {
    const panel = document.getElementById("arenaPanel");
    if (!panel || panel.classList.contains("hidden") || fighting) return;
    const box = document.getElementById("arenaList"), board = document.getElementById("arenaBoard"), hist = document.getElementById("arenaHistory");
    if (!api?.user) { box.innerHTML = `<div class="text-xs p-2 bg-[#fff3cd] border border-[#d9a400]">Arenaya girmek için giriş yap.</div>`; board.innerHTML = hist.innerHTML = ""; return; }
    const myTeam = teamOf(me());
    const lim = limitsLeft(null);
    const rows = Object.entries(users()).filter(([uid]) => uid !== me()).map(([uid, u]) => ({ uid, u, team: teamOf(uid) })).filter(r => r.team.length)
      .sort((a, b) => teamPower(b.team) - teamPower(a.team));
    const myPow = teamPower(myTeam);
    box.innerHTML = `<div class="text-[11px] mb-2 p-1.5 bg-[#0b1030] text-white flex flex-wrap gap-x-3">
        <span>⚔️ Bugün kalan saldırı: <strong>${Math.max(0, lim.day)}/${DAY_LIMIT}</strong></span>
        <span>✨ XP: <strong>${xpLeft() ? fmt(xpLeft()) + " sonra" : "hazır!"}</strong></span><span>Takımın: ${myTeam.length ? myTeam.map(m => esc(m.name)).join(", ") : "yok"}</span></div>
      ${rows.length ? rows.map(({ uid, u, team }) => {
        const l = limitsLeft(uid); const can = myTeam.length && l.day > 0 && l.foe > 0;
        const diff = teamPower(team) - myPow;
        const tag = diff > 8 ? `<span class="text-[#ff3b30] font-bold">zor</span>` : diff < -8 ? `<span class="text-[#34c759] font-bold">kolay</span>` : `<span class="text-[#ff9500] font-bold">denk</span>`;
        return `<div class="win-inset p-1.5 mb-1.5 flex items-center gap-2">
          <div class="flex items-end gap-0.5 shrink-0">${team.map(m => `<img src="${C().cubunUrl(m.sp, C().stageOf(m), 1)}" alt="" style="image-rendering:pixelated;height:${20 + C().stageOf(m) * 6}px" title="${esc(m.name)} Lv${C().levelOf(m.xp)}">`).join("")}</div>
          <div class="flex-1 min-w-0"><div class="text-[12px] font-bold truncate" style="color:${esc(u.color || "#000080")}">${esc(u.name)}</div>
            <div class="text-[10px] text-gray-700">${team.map(m => `${C().ELEMENTS[C().SP[m.sp].el].emoji}Lv${C().levelOf(m.xp)}`).join(" · ")} · ${tag}</div></div>
          <button type="button" data-arena-fight="${esc(uid)}" class="${can ? "" : "opacity-50"} win-btn px-2 py-1.5 text-[12px] font-bold" style="background:${can ? "#ff5a1f" : "#8a8a8a"};color:#fff" ${can ? "" : "disabled"}>${l.foe <= 0 ? "Yarın" : "⚔️ Meydan Oku"}</button>
        </div>`;
      }).join("") : `<div class="text-[11px] text-gray-500 italic">Henüz Cubun'u olan başka oyuncu yok.</div>`}`;

    const st = standings();
    board.innerHTML = st.length ? st.slice(0, 15).map((s, i) => `<div class="flex items-center gap-2 text-[12px] px-1.5 py-1 ${s.uid === me() ? "bg-[#fff3cd] border border-[#ff00aa]" : "bg-white border border-gray-400"}">
        <span class="w-5 font-bold">${["🥇", "🥈", "🥉"][i] || i + 1}</span><span class="flex-1 truncate font-bold" style="color:${esc(users()[s.uid]?.color || "#000")}">${esc(users()[s.uid]?.name || "?")}</span>
        <span class="text-[10px] text-gray-600">${s.w}G ${s.l}M</span><span class="font-vt text-lg leading-none w-10 text-right">${s.pts}</span></div>`).join("")
      : `<div class="text-[11px] text-gray-500 italic">Henüz arena savaşı yok. İlk sen ol!</div>`;

    const mine = allLogs().filter(l => l.a === me() || l.d === me()).slice(0, 25);
    hist.innerHTML = mine.length ? mine.map(l => {
      const atk = l.a === me(); const iWon = atk ? l.win : !l.win;
      const other = atk ? (users()[l.d]?.name || l.dName) : l.aName;
      return `<div class="text-[11px] px-1.5 py-1 border-l-4 ${iWon ? "border-[#34c759] bg-[#eaffea]" : "border-[#ff3b30] bg-[#ffecec]"}">
        ${atk ? `⚔️ Saldırdın: <strong>${esc(other)}</strong>` : `🛡️ Sana saldırdı: <strong>${esc(other)}</strong>`} → <strong>${iWon ? "KAZANDIN" : "KAYBETTİN"}</strong>
        <span class="text-gray-500">· ${timeAgo(l.at)}</span></div>`;
    }).join("") : `<div class="text-[11px] text-gray-500 italic">Henüz savaşın yok.</div>`;
  }

  async function fight(foeUid) {
    if (fighting) return;
    const foe = users()[foeUid]; const team = teamOf(foeUid);
    const l = limitsLeft(foeUid);
    if (!foe || !team.length || l.day <= 0 || l.foe <= 0) return;
    fighting = true;
    const panel = document.getElementById("arenaMain"), host = document.getElementById("arenaBattle");
    panel.classList.add("hidden"); host.classList.remove("hidden");
    let r = { result: "none" };
    const xpOk = !xpLeft();
    try {
      r = await window.CubunSavas.start({
        noXp: !xpOk, noXpMsg: `Arena XP'si 12 saatte bir verilir (${fmt(xpLeft())} kaldı). Bu savaş sadece puan ve rulo için.`,
        host, kind: "trainer", zoneBg: "kule", noItems: true, fullHp: true, keepHp: true,
        trainer: { name: foe.name, intro: `⚔️ ARENA! Rakip: ${foe.name}. Cubun'larını yapay zeka yönetiyor!`, lose: "Bu sefer sen kazandın!" },
        foes: team, reward: WIN_RULO,
        extraFn: (data, result) => {
          if (result !== "win" && result !== "lose") return {};
          const entry = { d: foeUid, dName: foe.name, win: result === "win", at: Date.now(), my: teamOf(me()).map(m => m.sp + ":" + C().stageOf(m)), foe: team.map(m => m.sp + ":" + C().stageOf(m)) };
          const agg = data.pvpAtk || { pts: 0, w: 0, l: 0 };
          const xpStamp = xpOk ? { pvpXpAt: Date.now() } : {};
          return { pvpLog: [...(data.pvpLog || []), entry].slice(-LOG_MAX),
                   pvpAtk: { pts: agg.pts + (entry.win ? PTS.atkWin : PTS.atkLose), w: agg.w + (entry.win ? 1 : 0), l: agg.l + (entry.win ? 0 : 1) }, ...xpStamp };
        },
      });
    } catch (e) { console.error(e); }
    host.classList.add("hidden"); host.innerHTML = ""; panel.classList.remove("hidden");
    if (r.result === "win") api.postActivity?.("record", `arenada ${foe.name} ile kapıştı ve kazandı! ⚔️`);
    fighting = false; render();
  }

  function wire() {
    if (wired) return; wired = true;
    document.getElementById("arenaPanel")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-arena-fight]"); if (b && !b.disabled) { api.playSfx?.("click"); fight(b.dataset.arenaFight); }
    });
  }

  // Bir kerelik düzeltme: 12 saat kuralından önce arenada kasılan XP'yi geri al.
  // Her 12 saatlik dilimde ilk savaş sayılır; sonraki KAZANILAN savaşların tahmini XP'si,
  // savaşa ilk giren Cubun'dan düşülür (evrim sınırının altına inerse evrim de geri gider).
  const RULE_TS = Date.UTC(2026, 11, 19, 11, 45);
  let fixing = false;
  async function maybeFixXp() {
    const p = api?.profile;
    if (!p || fixing || p.pvpXpFix1 || !api.user || !api.db) return;
    if (!(p.pvpLog || []).some(l => l.at < RULE_TS)) return;
    fixing = true; let total = 0;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const d = (await tx.get(ref)).data() || {}; if (d.pvpXpFix1) return;
        const cubs = JSON.parse(JSON.stringify(d.cubuns || {}));
        const log = (d.pvpLog || []).filter(l => l.at < RULE_TS).sort((a, b) => a.at - b.at);
        let last = -Infinity; total = 0; const minus = {};
        log.forEach(l => {
          if (l.at - last >= XP_EVERY) { last = l.at; return; } // bu dilimin ilk savaşı: XP hakkıydı
          if (!l.win) return;
          const foeU = users()[l.d] || {};
          const gain = (l.foe || []).reduce((sum, f) => {
            const sp = String(f).split(":")[0];
            const fc = Object.values(foeU.cubuns || {}).filter(c => c.sp === sp).sort((a, b) => (b.xp || 0) - (a.xp || 0))[0];
            const lv = fc ? C().levelOf(fc.xp || 0) : 10;
            return sum + Math.round((8 + lv * 4) * 1.5);
          }, 0);
          const leadSp = String((l.my || [])[0] || "").split(":")[0];
          const id = Object.keys(cubs).filter(k => cubs[k].sp === leadSp).sort((a, b) => (cubs[b].xp || 0) - (cubs[a].xp || 0))[0] || d.activeCubun;
          if (!id || !cubs[id]) return;
          minus[id] = (minus[id] || 0) + gain;
        });
        const upd = { pvpXpFix1: { at: Date.now(), xp: 0 } };
        Object.entries(minus).forEach(([id, n]) => {
          const before = cubs[id].xp || 0; const after = Math.max(0, before - n);
          total += before - after; upd[`cubuns.${id}.xp`] = after;
          if (id === d.activeCubun) upd.activePet = cubs[id].sp + ":" + C().stageOf({ sp: cubs[id].sp, xp: after });
        });
        upd.pvpXpFix1.xp = total;
        tx.update(ref, upd);
      });
      if (total > 0) api.showSystemDialog?.({ title: "ARENA DÜZELTMESİ", message: `Arena XP'si artık 12 saatte bir veriliyor. Daha önce arenada fazladan kazanılan ${total} XP geri alındı.` });
    } catch (e) { console.warn("arena düzeltmesi:", e); }
    fixing = false;
  }

  window.CubunArena = {
    init(a) { api = a; },
    onProfileChanged() { maybeFixXp(); },
    show() { wire(); render(); },
    render, standings,
  };
})();
