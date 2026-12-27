// =========================================================================
// CUBUN — pet sistemi (Faz 1): yumurta, bakım, XP, evrim, koleksiyon
// index.html içindeki modül, window.Cubun.init(api) ile Firebase ve
// site yardımcılarını buraya verir.
// =========================================================================
(function () {
  const ALL_SPECIES = window.CUBUN_SPECIES || [];
  const SPECIES = ALL_SPECIES.filter(s => !s.hidden); // boss gibi gizli türler Cubundex ve yumurtalarda yok
  const SP = Object.fromEntries(ALL_SPECIES.map(s => [s.id, s]));
  const OLD_TO_SP = Object.fromEntries(SPECIES.filter(s => s.old).map(s => [s.old, s.id]));
  const HOUR = 36e5;

  const ELEMENTS = {
    "Ateş": { emoji: "🔥", color: "#ff5a1f" }, "Su": { emoji: "💧", color: "#2f7cff" }, "Bitki": { emoji: "🌿", color: "#2fa84f" },
    "Elektrik": { emoji: "⚡", color: "#c9a800" }, "Hava": { emoji: "🌪️", color: "#5aa6e0" }, "Toprak": { emoji: "🪨", color: "#8a5a32" },
    "Kozmik": { emoji: "✨", color: "#b03cff" },
  };
  // Üstünlük: Su>Ateş>Bitki>Su ve Elektrik>Hava>Toprak>Elektrik. Kozmik nötr. (Faz 2'de savaşta kullanılacak)
  const BEATS = { "Su": "Ateş", "Ateş": "Bitki", "Bitki": "Su", "Elektrik": "Hava", "Hava": "Toprak", "Toprak": "Elektrik" };
  const RARITY = {
    yaygin: { label: "YAYGIN", color: "#9e9e9e", mult: 1.0 }, nadir: { label: "NADİR", color: "#007aff", mult: 1.06 },
    epik: { label: "EPİK", color: "#af52de", mult: 1.12 }, efsanevi: { label: "EFSANEVİ", color: "#ff9500", mult: 1.2 },
    mitik: { label: "MİTİK", color: "#ff00aa", mult: 1.3 },
  };
  const EGGS = [
    { id: "basit", name: "Basit Yumurta", price: 300, hours: 12, shell: "#f3ead7", spot: "#c9b48a", odds: { yaygin: 75, nadir: 22, epik: 3, efsanevi: 0, mitik: 0 } },
    { id: "parlak", name: "Parlak Yumurta", price: 800, hours: 24, shell: "#bfe8ff", spot: "#7a7cff", odds: { yaygin: 45, nadir: 37, epik: 14, efsanevi: 4, mitik: 0 } },
    { id: "altin", name: "Altın Yumurta", price: 2000, hours: 48, shell: "#ffd84a", spot: "#ff9500", odds: { yaygin: 10, nadir: 38, epik: 35, efsanevi: 15, mitik: 2 } },
  ];
  const EGG_BY_ID = Object.fromEntries(EGGS.map(e => [e.id, e]));
  const MAX_EGGS = 3;
  const FOODS = { mama: { name: "Mama", emoji: "🍖", price: 15, f: 35, h: 5 }, ziyafet: { name: "Ziyafet", emoji: "🍗", price: 40, f: 80, h: 15 } };
  const CARE_XP_DAY = 35, CARE_XP_MAX_LEVEL = 20, MAX_LEVEL = 50;
  // Efsanevi ve mitikler güçlerinin bedeli olarak 5 seviye geç evrimleşir
  const evoLevels = (spId) => (["efsanevi", "mitik"].includes(SP[spId]?.rarity) ? [15, 30] : [10, 25]);

  let api = null;
  let busy = false;

  // ---------------------------------------------------------------- çizim
  const pixCache = new Map();
  function spritePixels(spId, stage) {
    const key = spId + ":" + stage;
    if (pixCache.has(key)) return pixCache.get(key);
    const s = SP[spId]; if (!s) return null;
    const g = s.st[stage] || s.st[0];
    const H = g.length + 2, W = g[0].length + 2;
    const buf = Array.from({ length: H }, () => Array(W).fill(null));
    g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") buf[y + 1][x + 1] = s.pal[ch] || "#ff00ff"; }));
    const out = buf.map(r => r.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!buf[y][x] && (buf[y - 1]?.[x] || buf[y + 1]?.[x] || buf[y][x - 1] || buf[y][x + 1])) out[y][x] = "#141010";
    }
    const res = { w: W, h: H, buf: out };
    pixCache.set(key, res);
    return res;
  }
  function drawCubun(ctx, spId, stage, ox, oy, px, opts = {}) {
    const p = spritePixels(spId, stage); if (!p) return;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const c = p.buf[y][x]; if (!c) continue;
      ctx.fillStyle = opts.silhouette ? (c === "#141010" ? "#141010" : opts.silhouette) : c;
      const x0 = Math.round(ox + x * px), y0 = Math.round(oy + y * px);
      ctx.fillRect(x0, y0, Math.round(ox + (x + 1) * px) - x0, Math.round(oy + (y + 1) * px) - y0);
    }
  }
  const urlCache = new Map();
  function cubunUrl(spId, stage, px = 3, silhouette = "") {
    const key = [spId, stage, px, silhouette].join("|");
    if (urlCache.has(key)) return urlCache.get(key);
    const p = spritePixels(spId, stage); if (!p) return "";
    const cv = document.createElement("canvas"); cv.width = p.w * px; cv.height = p.h * px;
    drawCubun(cv.getContext("2d"), spId, stage, 0, 0, px, { silhouette });
    const url = cv.toDataURL("image/png"); urlCache.set(key, url); return url;
  }
  // Avatar yanında gösterim: "tür:evrim" anahtarı; büyük evrimler biraz küçültülür ama yine de daha iri durur.
  function parseForm(key) {
    if (!key || typeof key !== "string") return null;
    if (OLD_TO_SP[key]) return { sp: OLD_TO_SP[key], stage: 0 };
    const [sp, st] = key.split(":");
    return SP[sp] ? { sp, stage: Math.max(0, Math.min(2, Number(st) || 0)) } : null;
  }
  function drawForm(ctx, key, ox, oy, px) {
    const f = parseForm(key); if (!f) return;
    const p = spritePixels(f.sp, f.stage);
    const scale = px * Math.min(1, 18 / p.h);
    // Taban çizgisi ve sağ kenar eski 14x14 petle aynı yerde kalsın
    drawCubun(ctx, f.sp, f.stage, ox + 14 * px - p.w * scale, oy + 14 * px - p.h * scale, scale);
  }
  // Sahnelerde (balık tutma, harita) tam boy: ortası cx, tabanı bottom
  function drawFormAt(ctx, key, cx, bottom, px = 1, opts = {}) {
    const f = parseForm(key); if (!f) return;
    const p = spritePixels(f.sp, f.stage);
    const w = p.w * px, h = p.h * px;
    if (opts.flip) {
      ctx.save(); ctx.translate(Math.round(cx + w / 2), 0); ctx.scale(-1, 1);
      drawCubun(ctx, f.sp, f.stage, 0, Math.round(bottom - h), px, opts); ctx.restore();
    } else drawCubun(ctx, f.sp, f.stage, Math.round(cx - w / 2), Math.round(bottom - h), px, opts);
  }
  function eggUrl(eggId, px = 4, crack = false) {
    const e = EGG_BY_ID[eggId]; if (!e) return "";
    const key = ["egg", eggId, px, crack].join("|"); if (urlCache.has(key)) return urlCache.get(key);
    const g = ["....XX....", "...XXXX...", "..XXXXXX..", "..XXsXXX..", ".XXXXXXsX.", ".XsXXXXXX.", ".XXXXsXXX.", ".XXXXXXXX.", "..XXXXXX..", "...XXXX..."];
    const cv = document.createElement("canvas"); cv.width = 12 * px; cv.height = 12 * px;
    const ctx = cv.getContext("2d");
    const buf = Array.from({ length: 12 }, () => Array(12).fill(null));
    g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") buf[y + 1][x + 1] = ch === "s" ? e.spot : e.shell; }));
    if (crack) [[4, 3], [5, 4], [4, 5], [5, 6], [6, 5], [7, 6]].forEach(([x, y]) => { if (buf[y][x]) buf[y][x] = "#141010"; });
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      let c = buf[y][x];
      if (!c && (buf[y - 1]?.[x] || buf[y + 1]?.[x] || buf[y][x - 1] || buf[y][x + 1])) c = "#141010";
      if (c) { ctx.fillStyle = c; ctx.fillRect(x * px, y * px, px, px); }
    }
    ctx.fillStyle = "#ffffff"; ctx.fillRect(4 * px, 3 * px, px, px);
    const url = cv.toDataURL("image/png"); urlCache.set(key, url); return url;
  }

  // ---------------------------------------------------------------- kurallar
  const xpForLevel = (L) => Math.round(2.7 * (L - 1) * (L - 1));
  function levelOf(xp) { let L = 1; while (L < MAX_LEVEL && xpForLevel(L + 1) <= xp) L++; return L; }
  const stageForLevel = (L, spId) => { const e = evoLevels(spId); return L >= e[1] ? 2 : L >= e[0] ? 1 : 0; };
  const stageOf = (c) => stageForLevel(levelOf(c.xp || 0), c.sp);
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const dayKey = (t) => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

  function newCub(spId, now) {
    return { sp: spId, xp: 0, born: now, nick: "", care: { f: 80, h: 80, c: 100, e: 100, t: now }, poops: 0, poopT: now, sleepUntil: 0, cxDay: "", cx: 0, lastPlay: 0, lastWash: 0 };
  }

  // Zaman geçtikçe ihtiyaçlar düşer. Sadece yanındaki (aktif) Cubun'un zamanı akar, kulübedekiler donar.
  function tick(cubIn, now) {
    const c = JSON.parse(JSON.stringify(cubIn));
    c.care = c.care || { f: 80, h: 80, c: 100, e: 100, t: now };
    const t0 = c.care.t || now;
    const dtH = Math.max(0, (now - t0) / HOUR);
    if (dtH <= 0) return c;
    const sleepEnd = Math.min(now, c.sleepUntil || 0);
    const sleepH = Math.max(0, sleepEnd - t0) / HOUR;
    const awakeH = Math.max(0, dtH - sleepH);
    // kaka: uyanıkken 3 saatte bir, en fazla 4
    c.poopT = c.poopT || t0;
    const n = Math.floor((now - c.poopT) / (3 * HOUR));
    if (n > 0) { c.poops = Math.min(4, (c.poops || 0) + n); c.poopT = c.poops >= 4 ? now : c.poopT + n * 3 * HOUR; }
    const poops = c.poops || 0;
    const k = c.care;
    k.f = clamp(k.f - sleepH * 2 - awakeH * 4);
    k.c = clamp(k.c - dtH * 1.5 - poops * 4 * dtH);
    k.h = clamp(k.h - awakeH * (3 + (k.f < 30 ? 2 : 0) + (poops >= 2 || k.c < 40 ? 2 : 0)));
    k.e = clamp(k.e + sleepH * 25 - awakeH * 1);
    k.t = now;
    return c;
  }
  const formOf = (c) => { const k = c.care || {}; return Math.round(((k.f ?? 80) + (k.h ?? 80) + (k.c ?? 100) + (k.e ?? 100)) / 4); };
  const powerOf = (form) => (form >= 80 ? 1 : form >= 50 ? 0.9 : form >= 20 ? 0.75 : 0.6);
  function moodOf(c, now) {
    if ((c.sleepUntil || 0) > now) return { emoji: "💤", text: "Uyuyor" };
    const k = c.care, f = formOf(c);
    if (k.f < 25) return { emoji: "😫", text: "Çok aç!" };
    if ((c.poops || 0) >= 2 || k.c < 30) return { emoji: "🤢", text: "Etraf pis kokuyor" };
    if (k.e < 20) return { emoji: "🥱", text: "Çok yorgun" };
    if (k.h < 30) return { emoji: "😒", text: "Canı sıkılıyor" };
    if (f >= 80) return { emoji: "😄", text: "Harika hissediyor" };
    if (f >= 50) return { emoji: "🙂", text: "İyi" };
    return { emoji: "😐", text: "Pek keyfi yok" };
  }
  function statsOf(c) {
    const s = SP[c.sp]; const L = levelOf(c.xp || 0); const st = stageForLevel(L, c.sp);
    const m = RARITY[s.rarity].mult * (1 + st * 0.15);
    const g = (b) => Math.round((b * 2 * L) / 50 * m + 5);
    return { hp: Math.round((s.base.hp * 2 * L) / 50 * m + L + 10), atk: g(s.base.atk), df: g(s.base.df), spd: g(s.base.spd) };
  }
  function addCareXp(c, base, now) {
    const L = levelOf(c.xp || 0);
    if (L >= CARE_XP_MAX_LEVEL) return 0;
    const d = dayKey(now);
    if (c.cxDay !== d) { c.cxDay = d; c.cx = 0; }
    const amt = Math.max(0, Math.min(Math.round(base * (formOf(c) >= 80 ? 1.2 : 1)), CARE_XP_DAY - (c.cx || 0)));
    c.xp = (c.xp || 0) + amt; c.cx = (c.cx || 0) + amt;
    return amt;
  }
  const nameOf = (c) => c.nick || SP[c.sp].names[stageOf(c)];
  const formKeyOf = (c) => c.sp + ":" + stageOf(c);

  // ---------------------------------------------------------------- veri
  const profile = () => api?.profile || null;
  const myCubuns = () => profile()?.cubuns || {};
  const activeId = () => { const a = profile()?.activeCubun; return a && myCubuns()[a] ? a : null; };
  const uidGen = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function activePetOf(uid) {
    const u = api?.users?.[uid];
    return u && parseForm(u.activePet) ? u.activePet : null;
  }

  // Eski petleri (pets: {kedi: 2, ...}) yeni Cubun'lara bir kereliğine dönüştür
  let migrating = false;
  async function maybeMigrate() {
    if (window.OyunSalonu?.BAKIM?.has("cubun")) return; // bakımdayken hediye Cubun verilmez; bakım bitince kendiliğinden gelir
    const p = profile();
    const noCubun = !Object.keys(p?.cubuns || {}).length;
    if (!p || (p.cubunMigrated && !(noCubun && !p.cubunGift)) || migrating || !api.user || !api.db) return;
    migrating = true; let gifted = null;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); if (!snap.exists()) return;
        const data = snap.data();
        const now = Date.now();
        const cubuns = { ...(data.cubuns || {}) };
        let active = data.activeCubun && cubuns[data.activeCubun] ? data.activeCubun : null;
        if (!data.cubunMigrated) {
        Object.entries(data.pets || {}).forEach(([oldId, n]) => {
          const sp = OLD_TO_SP[oldId]; if (!sp) return;
          for (let i = 0; i < (n || 0); i++) {
            const id = uidGen() + i; cubuns[id] = newCub(sp, now);
            if (!active && data.activePet === oldId) active = id;
          }
        });
        }
        // Hiç Cubun'u olmayan herkese bir kereliğine rastgele yaygın bir Cubun hediye
        const upd = { cubunMigrated: true };
        if (!Object.keys(cubuns).length && !data.cubunGift) {
          const pool = SPECIES.filter(s => s.rarity === "yaygin");
          const sp = pool[Math.floor(Math.random() * pool.length)].id;
          const id = uidGen() + "g"; cubuns[id] = newCub(sp, now); active = id;
          upd.cubunGift = sp; gifted = sp;
        }
        if (!active) active = Object.keys(cubuns)[0] || null;
        Object.assign(upd, { cubuns, activeCubun: active, activePet: active ? formKeyOf(cubuns[active]) : null });
        tx.update(ref, upd);
      });
    } catch (e) { console.warn("Cubun dönüşümü:", e); gifted = null; }
    migrating = false;
    if (gifted) {
      const s = SP[gifted];
      api.playSfx?.("win");
      api.showSystemDialog?.({ title: "🎁 HEDİYE CUBUN!", message: `Sana bir Cubun hediye edildi: ${s.names[0]} (${ELEMENTS[s.el].emoji} ${s.el})! Oyunlar'daki Cubun'dan ona bakabilirsin.` });
      api.postActivity?.("pet", `hediye Cubun'unu aldı: ${s.names[0]}!`);
    }
  }

  // Aktif Cubun üzerinde bir işlem yap (transaction): fn(cub, data, now) → { cub, extra, ok, msg }
  async function mutateActive(fn) {
    if (busy || !api.user || !api.db) return null;
    busy = true;
    let result = null, evolved = null;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); const data = snap.data() || {};
        const id = data.activeCubun; const raw = data.cubuns?.[id];
        if (!raw) throw new Error("none");
        const now = Date.now();
        const before = stageOf(raw);
        const cub = tick(raw, now);
        const r = fn(cub, data, now);
        if (!r || r.error) throw new Error(r?.error || "fail");
        const upd = { [`cubuns.${id}`]: cub, cubunCare: (data.cubunCare || 0) + 1, ...(r.extra || {}) };
        const after = stageOf(cub);
        if (after !== before) {
          upd.activePet = formKeyOf(cub);
          upd.cubunMaxStage = Math.max(data.cubunMaxStage || 0, after);
          evolved = { from: SP[cub.sp].names[before], to: SP[cub.sp].names[after], cub, stage: after, before };
        }
        tx.update(ref, upd);
        result = r;
      });
    } catch (e) {
      api.playSfx?.("error");
      const msgs = { none: "Yanında bir Cubun yok.", poor: "Yeterli rulon yok.", full: "Karnı tok, şimdi yemez.", sleeping: "Uyuyor, önce uyandır.",
        tired: "Çok yorgun, önce uyusun.", cooldown: "Biraz bekle, daha yeni yaptın.", nopoop: "Temizlenecek bir şey yok.", fail: "Olmadı, tekrar dene." };
      api.showSystemDialog?.({ title: "OLMADI", message: msgs[e.message] || msgs.fail });
      result = null;
    }
    busy = false;
    if (result) {
      api.playSfx?.("click");
      if (result.float) floatText(result.float);
    }
    if (evolved) celebrateEvolution(evolved);
    render();
    return result;
  }

  const actions = {
    feed(kind) {
      const fd = FOODS[kind];
      return mutateActive((c, data) => {
        if ((data.rulo || 0) < fd.price) return { error: "poor" };
        if ((c.sleepUntil || 0) > Date.now()) return { error: "sleeping" };
        if (c.care.f >= 95) return { error: "full" };
        c.care.f = clamp(c.care.f + fd.f); c.care.h = clamp(c.care.h + fd.h);
        const xp = addCareXp(c, 5, Date.now());
        return { extra: { rulo: (data.rulo || 0) - fd.price }, float: `${fd.emoji} +${fd.f}${xp ? "  ✨+" + xp + " XP" : ""}` };
      });
    },
    play() {
      return mutateActive((c, _d, now) => {
        if ((c.sleepUntil || 0) > now) return { error: "sleeping" };
        if (c.care.e < 15) return { error: "tired" };
        if (now - (c.lastPlay || 0) < HOUR) return { error: "cooldown" };
        c.care.h = clamp(c.care.h + 25); c.care.e = clamp(c.care.e - 10); c.lastPlay = now;
        const xp = addCareXp(c, 8, now);
        return { float: `🎾 +25${xp ? "  ✨+" + xp + " XP" : ""}` };
      });
    },
    cleanPoop() {
      return mutateActive((c, _d, now) => {
        if (!(c.poops > 0)) return { error: "nopoop" };
        c.poops -= 1; c.care.c = clamp(c.care.c + 12);
        if (c.poops === 0) c.poopT = now;
        const xp = addCareXp(c, 3, now);
        return { float: `🧻 temiz!${xp ? "  ✨+" + xp + " XP" : ""}` };
      });
    },
    wash() {
      return mutateActive((c, _d, now) => {
        if ((c.sleepUntil || 0) > now) return { error: "sleeping" };
        if (now - (c.lastWash || 0) < 3 * HOUR) return { error: "cooldown" };
        c.care.c = 100; c.poops = 0; c.poopT = now; c.lastWash = now;
        const xp = addCareXp(c, 6, now);
        return { float: `🧼 pırıl pırıl${xp ? "  ✨+" + xp + " XP" : ""}` };
      });
    },
    sleep() {
      return mutateActive((c, _d, now) => {
        if ((c.sleepUntil || 0) > now) { c.sleepUntil = now; return { float: "☀️ uyandı" }; }
        const hrs = Math.max(1, Math.min(6, Math.ceil((100 - c.care.e) / 25)));
        c.sleepUntil = now + hrs * HOUR;
        const xp = addCareXp(c, 4, now);
        return { float: `💤 ${hrs} saat uyuyacak${xp ? "  ✨+" + xp + " XP" : ""}` };
      });
    },
  };

  async function setActive(cid) {
    if (busy || !api.user || !api.db) return;
    busy = true;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); const data = snap.data() || {};
        const cubs = data.cubuns || {}; if (!cubs[cid]) throw new Error("none");
        const now = Date.now(); const upd = {};
        const old = data.activeCubun;
        if (old && cubs[old] && old !== cid) upd[`cubuns.${old}`] = tick(cubs[old], now); // donmadan önce son durumu kaydet
        const next = { ...cubs[cid], care: { ...(cubs[cid].care || {}), t: now }, poopT: now };
        upd[`cubuns.${cid}`] = next;
        upd.activeCubun = cid; upd.activePet = formKeyOf(next);
        tx.update(ref, upd);
      });
      api.playSfx?.("click");
    } catch (e) { api.playSfx?.("error"); }
    busy = false; render();
  }

  async function rename() {
    const id = activeId(); if (!id) return;
    const cur = myCubuns()[id];
    const v = await api.showSystemDialog({ title: "İSİM VER", message: "Cubun'una bir isim ver (en fazla 12 harf). Boş bırakırsan tür adı kullanılır.", isPrompt: true, placeholder: nameOf(cur) });
    if (v === null || v === undefined || v === false) return;
    const nick = String(v).trim().slice(0, 12);
    try { await api.fs.updateDoc(api.fs.doc(api.db, "users", api.user.uid), { [`cubuns.${id}.nick`]: nick }); } catch (e) { api.playSfx?.("error"); }
  }

  // ---------------------------------------------------------------- yumurtalar
  function rollSpecies(egg) {
    let r = Math.random() * 100, rarity = "yaygin";
    for (const k of ["mitik", "efsanevi", "epik", "nadir", "yaygin"]) { if (r < egg.odds[k]) { rarity = k; break; } r -= egg.odds[k]; }
    const pool = SPECIES.filter(s => s.rarity === rarity);
    return pool[Math.floor(Math.random() * pool.length)].id;
  }
  async function buyEgg(eggId) {
    const e = EGG_BY_ID[eggId]; if (!e || busy || !api.user) return;
    busy = true;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); const data = snap.data() || {};
        const bal = data.rulo || 0; const eggs = data.eggs || [];
        if (eggs.length >= MAX_EGGS) throw new Error("full");
        if (bal < e.price) throw new Error("poor");
        const now = Date.now();
        tx.update(ref, { rulo: bal - e.price, eggs: [...eggs, { id: uidGen(), type: e.id, boughtAt: now, hatchAt: now + e.hours * HOUR }] });
      });
      api.playSfx?.("win");
      api.showSystemDialog?.({ title: "YUMURTA ALINDI!", message: `${e.name} kuluçkaya kondu. ${e.hours} saat sonra çatlatabilirsin.` });
    } catch (err) {
      api.playSfx?.("error");
      api.showSystemDialog?.({ title: "OLMADI", message: err.message === "full" ? "Kuluçka dolu. Önce bir yumurta çatlat." : err.message === "poor" ? "Yeterli rulon yok." : "Alınamadı, tekrar dene." });
    }
    busy = false; render();
  }
  async function hatchEgg(eggUid) {
    if (busy || !api.user) return;
    busy = true; let got = null;
    try {
      const ref = api.fs.doc(api.db, "users", api.user.uid);
      await api.fs.runTransaction(api.db, async (tx) => {
        const snap = await tx.get(ref); const data = snap.data() || {};
        const eggs = data.eggs || []; const eg = eggs.find(x => x.id === eggUid);
        if (!eg) throw new Error("gone");
        const now = Date.now();
        if (eg.hatchAt > now) throw new Error("early");
        got = rollSpecies(EGG_BY_ID[eg.type] || EGGS[0]);
        const id = uidGen(); const cub = newCub(got, now);
        const upd = { eggs: eggs.filter(x => x.id !== eggUid), [`cubuns.${id}`]: cub, cubunHatched: (data.cubunHatched || 0) + 1, cubunMigrated: true };
        if (!data.activeCubun || !data.cubuns?.[data.activeCubun]) { upd.activeCubun = id; upd.activePet = formKeyOf(cub); }
        tx.update(ref, upd);
      });
      const s = SP[got];
      api.playSfx?.("win");
      api.showSystemDialog?.({ title: `🐣 ${RARITY[s.rarity].label} CUBUN!`, message: `Yumurtadan ${s.names[0]} çıktı! (${ELEMENTS[s.el].emoji} ${s.el})` });
      api.postActivity?.("pet", `yumurtadan ${RARITY[s.rarity].label.toLocaleLowerCase("tr")} bir Cubun çıkardı: ${s.names[0]}!`);
    } catch (err) {
      api.playSfx?.("error");
      if (err.message !== "gone") api.showSystemDialog?.({ title: "OLMADI", message: err.message === "early" ? "Daha çatlamaya hazır değil." : "Çatlatılamadı, tekrar dene." });
    }
    busy = false; render();
  }

  // ---------------------------------------------------------------- bakım odası (canvas)
  const ROOM_W = 256, ROOM_H = 160;
  const POOP_SPOTS = [[38, 128], [196, 134], [74, 142], [168, 122]];
  const POOP = ["...KK...", "..KBBK..", ".KBbBBK.", ".KBBBbK.", "KBbBBBBK", "KBBBBbBK", ".KKKKKK."];
  let floats = [], evoAnim = null, raf = 0, lastFrame = 0;

  function floatText(txt) { floats.push({ txt, t0: performance.now() }); }
  function celebrateEvolution(ev) {
    evoAnim = { sp: ev.cub.sp, from: ev.before, to: ev.stage, t0: performance.now() };
    api.playSfx?.("win");
    setTimeout(() => api.showSystemDialog?.({ title: "✨ EVRİM! ✨", message: `${ev.from}, ${ev.to} oldu!` }), 1700);
    api.postActivity?.("pet", `Cubun'u evrimleşti: ${ev.from} → ${ev.to}!`);
  }

  function drawRoom(ts) {
    const cv = document.getElementById("cubunRoom"); if (!cv) return;
    const ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    // duvar
    ctx.fillStyle = "#f6e7c8"; ctx.fillRect(0, 0, ROOM_W, 100);
    ctx.fillStyle = "#efd9b0"; for (let x = 0; x < ROOM_W; x += 16) ctx.fillRect(x, 0, 8, 100);
    ctx.fillStyle = "#7a4a2a"; ctx.fillRect(0, 96, ROOM_W, 6);
    // pencere
    ctx.fillStyle = "#141010"; ctx.fillRect(170, 18, 60, 44);
    const hr = new Date().getHours(); const night = hr < 6 || hr >= 20;
    ctx.fillStyle = night ? "#1b2550" : "#8fd3ff"; ctx.fillRect(173, 21, 54, 38);
    ctx.fillStyle = night ? "#fff2a8" : "#ffffff"; if (night) ctx.fillRect(212, 26, 6, 6); else { ctx.fillRect(180, 30, 14, 5); ctx.fillRect(184, 27, 8, 3); }
    ctx.fillStyle = "#141010"; ctx.fillRect(199, 21, 2, 38); ctx.fillRect(173, 39, 54, 2);
    // poster: rulo
    ctx.fillStyle = "#141010"; ctx.fillRect(26, 22, 34, 40); ctx.fillStyle = "#ff00aa"; ctx.fillRect(28, 24, 30, 36);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(34, 32, 18, 18); ctx.fillStyle = "#d6d6d6"; ctx.fillRect(40, 38, 6, 6);
    // zemin
    ctx.fillStyle = "#c99a6b"; ctx.fillRect(0, 102, ROOM_W, 58);
    ctx.fillStyle = "#b5865a"; for (let y = 102; y < ROOM_H; y += 10) ctx.fillRect(0, y, ROOM_W, 1);
    ctx.fillStyle = "#00f0ff"; ctx.beginPath(); ctx.ellipse(128, 138, 70, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7af6ff"; ctx.beginPath(); ctx.ellipse(128, 138, 56, 10, 0, 0, Math.PI * 2); ctx.fill();

    const id = activeId(); const now = Date.now();
    if (!id) {
      ctx.fillStyle = "#141010"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(api.user ? "Yanında bir Cubun yok. Yumurta al!" : "Cubun bakmak için giriş yap.", 128, 80);
      return;
    }
    const cub = tick(myCubuns()[id], now);
    // kakalar
    for (let i = 0; i < (cub.poops || 0); i++) {
      const [px0, py0] = POOP_SPOTS[i];
      POOP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === ".") return; ctx.fillStyle = ch === "K" ? "#141010" : ch === "b" ? "#5a3412" : "#8b5a2b"; ctx.fillRect(px0 + x * 2, py0 + y * 2, 2, 2); }));
      if (Math.floor(ts / 400 + i) % 2) { ctx.fillStyle = "#9bcf5a"; ctx.fillRect(px0 + 4, py0 - 6, 2, 2); ctx.fillRect(px0 + 10, py0 - 9, 2, 2); }
    }
    // Cubun
    let stage = stageOf(cub), sil = "";
    if (evoAnim) {
      const el = ts - evoAnim.t0;
      if (el > 1600) evoAnim = null;
      else { stage = Math.floor(el / (220 - el / 9)) % 2 ? evoAnim.to : evoAnim.from; sil = el < 1400 ? "#ffffff" : ""; }
    }
    const p = spritePixels(cub.sp, stage);
    const sc = 3;
    const sleeping = (cub.sleepUntil || 0) > now;
    const form = formOf(cub);
    const bob = sleeping ? 0 : Math.round(Math.abs(Math.sin(ts / (form >= 50 ? 260 : 600))) * (form >= 50 ? 6 : 2));
    const x = Math.round(128 - (p.w * sc) / 2), y = Math.round(140 - p.h * sc - bob);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(128, 141, p.w * 1.2, 4, 0, 0, Math.PI * 2); ctx.fill();
    drawCubun(ctx, cub.sp, stage, x, y, sc, { silhouette: sil });
    if (sleeping) {
      ctx.fillStyle = "rgba(10,12,40,0.35)"; ctx.fillRect(0, 0, ROOM_W, ROOM_H);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
      const k = (ts / 600) % 3; ["z", "Z", "Z"].forEach((z, i) => ctx.fillText(z, x + p.w * sc + i * 7, y + 10 - ((k + i) % 3) * 8));
    } else {
      const m = moodOf(cub, now);
      ctx.font = "16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(m.emoji, x + p.w * sc + 6, y + 8);
    }
    // uçan yazılar
    floats = floats.filter(f => ts - f.t0 < 1600);
    floats.forEach(f => {
      const el = (ts - f.t0) / 1600;
      ctx.globalAlpha = 1 - el; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillStyle = "#141010"; ctx.fillText(f.txt, 129, 60 - el * 30 + 1);
      ctx.fillStyle = "#ffffff"; ctx.fillText(f.txt, 128, 60 - el * 30);
      ctx.globalAlpha = 1;
    });
  }
  function loop(ts) {
    raf = 0;
    const sec = document.getElementById("tab-cubun");
    if (!sec || sec.classList.contains("hidden")) return;
    if (ts - lastFrame > 60) { drawRoom(ts); lastFrame = ts; }
    raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (!raf) raf = requestAnimationFrame(loop); }

  function onRoomClick(e) {
    const cv = e.currentTarget; const r = cv.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (ROOM_W / r.width), my = (e.clientY - r.top) * (ROOM_H / r.height);
    const id = activeId(); if (!id) return;
    const cub = tick(myCubuns()[id], Date.now());
    for (let i = 0; i < (cub.poops || 0); i++) {
      const [px0, py0] = POOP_SPOTS[i];
      if (mx >= px0 - 4 && mx <= px0 + 20 && my >= py0 - 6 && my <= py0 + 18) { actions.cleanPoop(); return; }
    }
    if (!(cub.sleepUntil > Date.now())) floatText(["♥", "♪", "!", "♥♥"][Math.floor(Math.random() * 4)]);
  }

  // ---------------------------------------------------------------- arayüz
  const esc = (s) => (api?.escapeHtml ? api.escapeHtml(String(s)) : String(s));
  const bar = (label, v, color) => `<div class="flex items-center gap-2 text-[11px]"><span class="w-[92px] shrink-0 font-bold whitespace-nowrap">${label}</span>
    <div class="flex-1 h-3 bg-white border-2 border-black relative"><div style="width:${Math.round(v)}%;background:${color}" class="h-full"></div></div>
    <span class="w-7 text-right font-vt text-base leading-none">${Math.round(v)}</span></div>`;
  const fmtLeft = (ms) => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`; };
  const elTag = (el) => `<span class="px-1 text-[9px] font-bold text-white" style="background:${ELEMENTS[el].color}">${ELEMENTS[el].emoji} ${el.toLocaleUpperCase("tr")}</span>`;

  function renderCare() {
    const box = document.getElementById("cubunCare"); if (!box) return;
    const id = activeId(); const now = Date.now();
    if (!api.user) { box.innerHTML = `<div class="text-xs p-2 bg-[#fff3cd] border border-[#d9a400]">Cubun'a bakmak için giriş yap.</div>`; return; }
    if (!id) { box.innerHTML = `<div class="text-xs p-2 bg-[#fff3cd] border border-[#d9a400]">Yanında bir Cubun yok. Sağdan bir yumurta al ya da koleksiyonundan birini seç.</div>`; return; }
    const cub = tick(myCubuns()[id], now); const s = SP[cub.sp];
    const L = levelOf(cub.xp || 0), st = stageForLevel(L, cub.sp), form = formOf(cub), mood = moodOf(cub, now);
    const curX = xpForLevel(L), nextX = xpForLevel(Math.min(MAX_LEVEL, L + 1));
    const xpPct = L >= MAX_LEVEL ? 100 : ((cub.xp - curX) / Math.max(1, nextX - curX)) * 100;
    const nextEvo = st < 2 ? `${evoLevels(cub.sp)[st]}. seviyede <strong>${s.names[st + 1]}</strong> olacak` : "Son evrimine ulaştı";
    const careNote = L >= CARE_XP_MAX_LEVEL ? "Bakım artık XP vermiyor, güçlenmek için savaşmalı." : `Bugünkü bakım XP'si: ${cub.cx && cub.cxDay === dayKey(now) ? cub.cx : 0}/${CARE_XP_DAY}`;
    const sleeping = (cub.sleepUntil || 0) > now;
    const playCd = HOUR - (now - (cub.lastPlay || 0)), washCd = 3 * HOUR - (now - (cub.lastWash || 0));
    const COLORS = { "feed:mama": ["#ff9500", "#000"], "feed:ziyafet": ["#ff5a1f", "#fff"], play: ["#ff00aa", "#fff"], wash: ["#00c8ff", "#000"], sleep: ["#7b5cff", "#fff"], poop: ["#aaff00", "#000"] };
    const btn = (act, label, sub, dis = false) => { const [bg, fg] = COLORS[act] || ["#c0c0c0", "#000"];
      return `<button type="button" data-cubun-act="${act}" class="win-btn px-2 py-2 text-[14px] font-bold leading-tight ${dis ? "cursor-not-allowed" : "hover:brightness-110"}"
        style="background:${dis ? "#8a8a8a" : bg};color:${dis ? "#e8e8e8" : fg};text-shadow:${fg === "#fff" && !dis ? "1px 1px 0 #000" : "none"}" ${dis ? "disabled" : ""}>${label}${sub ? `<div class="text-[11px] font-bold mt-0.5 opacity-90">${sub}</div>` : ""}</button>`; };
    const stats = statsOf(cub);
    box.innerHTML = `
      <div class="flex flex-wrap items-center gap-1.5 mb-2">
        <span class="font-pixel text-[11px] text-[#000080]">${esc(nameOf(cub))}</span>
        <button type="button" data-cubun-act="rename" class="win-btn px-1 text-[10px]" title="İsim ver">✏️</button>
        ${elTag(s.el)}<span class="px-1 text-[9px] font-bold text-white" style="background:${RARITY[s.rarity].color}">${RARITY[s.rarity].label}</span>
        <span class="ml-auto text-[11px] font-bold">Lv ${L}</span>
      </div>
      <div class="mb-2">
        <div class="h-2.5 bg-white border-2 border-black"><div class="h-full bg-[#aaff00]" style="width:${xpPct}%"></div></div>
        <div class="text-[10px] text-gray-700 mt-0.5 flex justify-between gap-2"><span>${nextEvo}</span><span>${careNote}</span></div>
      </div>
      <div class="space-y-1 mb-2">
        ${bar("🍖 Tokluk", cub.care.f, "#ff9500")}${bar("😊 Mutluluk", cub.care.h, "#ff00aa")}
        ${bar("🧼 Temizlik", cub.care.c, "#00c8ff")}${bar("⚡ Enerji", cub.care.e, "#aaff00")}
      </div>
      <div class="text-[11px] mb-2 p-1.5 bg-[#0b1030] text-white flex flex-wrap gap-x-3 gap-y-0.5">
        <span>${mood.emoji} ${mood.text}</span><span>💪 Form: <strong style="color:${form >= 80 ? "#aaff00" : form >= 50 ? "#ffe14d" : form >= 20 ? "#ff9500" : "#ff4d4d"}">%${form}</strong> (güç %${Math.round(powerOf(form) * 100)})</span>
        <span class="opacity-80">❤${stats.hp} ⚔${stats.atk} 🛡${stats.df} 💨${stats.spd}</span>
      </div>
      ${(() => { const sg = window.CubunSavas?.sigOf(cub.sp, Math.max(1, st)); if (!sg) return "";
        return `<div class="text-[11px] mb-2 px-1.5 py-1 border-2 border-black" style="background:${st >= 1 ? "#ffd23f" : "#e8e8e8"}">⭐ <strong>İmza yeteneği: ${esc(sg.name)}</strong> — güç ${sg.pow}, ${esc(sg.desc)}. ${st >= 1 ? (st < 2 ? "Son evrimde ★ olup güçlenir." : "") : "<em>İlk evrimde açılır.</em>"}</div>`; })()}
      <div class="grid grid-cols-3 gap-1.5">
        ${btn("feed:mama", `${FOODS.mama.emoji} Mama`, `🧻 ${FOODS.mama.price}`, sleeping)}
        ${btn("feed:ziyafet", `${FOODS.ziyafet.emoji} Ziyafet`, `🧻 ${FOODS.ziyafet.price}`, sleeping)}
        ${btn("play", "🎾 Oyna", playCd > 0 ? fmtLeft(playCd) : "+25 mutluluk", sleeping || playCd > 0)}
        ${btn("wash", "🧼 Yıka", washCd > 0 ? fmtLeft(washCd) : "temizlik dolar", sleeping || washCd > 0)}
        ${btn("sleep", sleeping ? "☀️ Uyandır" : "💤 Uyut", sleeping ? fmtLeft(cub.sleepUntil - now) + " kaldı" : "enerji dolar")}
        ${btn("poop", "🧻 Temizle", cub.poops ? `${cub.poops} kaka` : "temiz", !cub.poops)}
      </div>
      <div class="text-[10px] text-gray-600 mt-2 leading-snug">İpucu: Odadaki kakalara tıklayarak da temizleyebilirsin. Sadece yanındaki Cubun'un ihtiyaçları azalır, koleksiyondakiler dinlenir.</div>`;
  }

  function renderEggs() {
    const box = document.getElementById("cubunEggs"); if (!box) return;
    const p = profile(); const eggs = p?.eggs || []; const now = Date.now(); const rulo = Math.floor(p?.rulo || 0);
    const shop = EGGS.map(e => {
      const can = p && rulo >= e.price && eggs.length < MAX_EGGS;
      const odds = Object.entries(e.odds).filter(([, v]) => v > 0).map(([k, v]) => `<span style="color:${RARITY[k].color}">${RARITY[k].label[0]}${RARITY[k].label.slice(1).toLocaleLowerCase("tr")} %${v}</span>`).join(" · ");
      return `<div class="win-window p-1.5 text-center">
        <img src="${eggUrl(e.id)}" alt="" class="mx-auto h-[44px]" style="image-rendering:pixelated" />
        <div class="text-[10px] font-bold leading-tight mt-1">${e.name}</div>
        <div class="text-[9px] text-gray-600">${e.hours} saat</div>
        <div class="text-[8px] leading-tight mt-0.5">${odds}</div>
        <button type="button" data-egg-buy="${e.id}" class="${can ? "win-btn-primary" : "win-btn opacity-60"} w-full mt-1 px-1 py-1 text-[11px] font-bold" ${can ? "" : "disabled"}>🧻 ${e.price}</button>
      </div>`;
    }).join("");
    const slots = Array.from({ length: MAX_EGGS }, (_, i) => {
      const eg = eggs[i];
      if (!eg) return `<div class="win-inset p-2 h-[118px] flex items-center justify-center text-[10px] text-gray-500">boş</div>`;
      const left = eg.hatchAt - now, ready = left <= 0;
      const total = Math.max(1, eg.hatchAt - (eg.boughtAt || eg.hatchAt - (EGG_BY_ID[eg.type]?.hours || 12) * HOUR));
      const pct = Math.min(100, Math.max(0, 100 - (left / total) * 100));
      const at = new Date(eg.hatchAt);
      const when = (at.toDateString() === new Date(now).toDateString() ? "bugün " : at.toDateString() === new Date(now + 864e5).toDateString() ? "yarın " : at.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " ")
        + at.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
      return `<div class="win-inset p-1.5 text-center">
        <img src="${eggUrl(eg.type, 4, ready)}" alt="" class="mx-auto h-[40px] ${ready ? "animate-bounce" : ""}" style="image-rendering:pixelated" />
        ${ready ? `<button type="button" data-egg-hatch="${eg.id}" class="win-btn-primary w-full mt-1 px-1 py-1 text-[11px] font-bold">🐣 ÇATLAT</button>`
                : `<div class="mt-1 px-1 py-0.5 bg-[#000080] text-white text-[12px] font-bold leading-tight">⏳ ${fmtLeft(left)}</div>
                   <div class="h-2 mt-1 bg-white border border-black"><div class="h-full bg-[#ff00aa]" style="width:${pct}%"></div></div>
                   <div class="text-[10px] text-black mt-0.5">🐣 ${when}</div>`}
      </div>`;
    }).join("");
    box.innerHTML = `<div class="grid grid-cols-3 gap-1.5 mb-2">${shop}</div>
      <div class="font-pixel text-[9px] text-[#000080] mb-1">🪺 KULUÇKA (${eggs.length}/${MAX_EGGS})</div>
      <div class="grid grid-cols-3 gap-1.5">${slots}</div>
      <div class="text-[9px] text-gray-600 mt-1.5">Mitik Cubun'lar sadece Altın Yumurta'dan çıkar.</div>`;
  }

  function renderCollection() {
    const box = document.getElementById("cubunList"); if (!box) return;
    const cubs = Object.entries(myCubuns()); const act = activeId();
    document.getElementById("cubunListCount") && (document.getElementById("cubunListCount").textContent = cubs.length);
    if (!cubs.length) { box.innerHTML = `<div class="text-[11px] text-gray-500 italic col-span-full">Henüz Cubun'un yok.</div>`; return; }
    cubs.sort((a, b) => (b[0] === act) - (a[0] === act) || (b[1].xp || 0) - (a[1].xp || 0));
    box.innerHTML = cubs.map(([cid, c]) => {
      const s = SP[c.sp]; if (!s) return "";
      const st = stageOf(c); const on = cid === act;
      return `<button type="button" data-cubun-pick="${cid}" class="shop-card ${on ? "shop-selected" : ""} text-center" style="border-color:${RARITY[s.rarity].color};padding:4px" title="${on ? "Yanında" : "Yanına al"}">
        <div class="h-[56px] flex items-end justify-center"><img src="${cubunUrl(c.sp, st, 2)}" alt="" style="image-rendering:pixelated;max-height:56px" /></div>
        <div class="text-[10px] font-bold leading-tight truncate">${esc(nameOf(c))}</div>
        <div class="text-[9px] text-gray-600">${ELEMENTS[s.el].emoji} Lv ${levelOf(c.xp || 0)}</div>
        ${on ? `<div class="text-[8px] font-bold bg-[#000080] text-white mt-0.5">YANINDA</div>` : ""}
      </button>`;
    }).join("");
  }

  function renderDex() {
    const box = document.getElementById("cubunDex"); if (!box) return;
    const owned = {}; Object.values(myCubuns()).forEach(c => { owned[c.sp] = Math.max(owned[c.sp] ?? -1, stageOf(c)); });
    const n = Object.keys(owned).length;
    const cnt = document.getElementById("cubunDexCount"); if (cnt) cnt.textContent = `${n}/${SPECIES.length}`;
    const ORDER = ["yaygin", "nadir", "epik", "efsanevi", "mitik"];
    const sorted = SPECIES.slice().sort((a, b) => ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity));
    box.innerHTML = sorted.map((s, i) => {
      const have = owned[s.id] !== undefined;
      const st = have ? owned[s.id] : 0;
      const tip = have ? `${s.names.slice(0, st + 1).join(" → ")}${st < 2 ? " → ???" : ""} · ${s.el} · ${RARITY[s.rarity].label}` : `??? · ${s.el}`;
      return `<div class="win-inset p-1 text-center" title="${esc(tip)}" style="border-bottom:3px solid ${RARITY[s.rarity].color}">
        <div class="h-[40px] flex items-end justify-center"><img src="${cubunUrl(s.id, st, 2, have ? "" : "#3a3a4a")}" alt="" style="image-rendering:pixelated;max-height:40px;max-width:100%" /></div>
        <div class="text-[9px] font-bold truncate">#${String(i + 1).padStart(2, "0")} ${have ? esc(s.names[st]) : "???"}</div>
      </div>`;
    }).join("");
  }

  function render() {
    const sec = document.getElementById("tab-cubun");
    if (!sec || sec.classList.contains("hidden")) return;
    renderCare(); renderEggs(); renderCollection(); renderDex();
    startLoop();
  }

  let wired = false;
  function wire() {
    if (wired) return; wired = true;
    const sec = document.getElementById("tab-cubun"); if (!sec) return;
    sec.addEventListener("click", (e) => {
      const a = e.target.closest("[data-cubun-act]");
      if (a) {
        const v = a.dataset.cubunAct;
        if (v.startsWith("feed:")) actions.feed(v.slice(5));
        else if (v === "play") actions.play();
        else if (v === "wash") actions.wash();
        else if (v === "sleep") actions.sleep();
        else if (v === "poop") actions.cleanPoop();
        else if (v === "rename") rename();
        return;
      }
      const b = e.target.closest("[data-egg-buy]"); if (b) { buyEgg(b.dataset.eggBuy); return; }
      const h = e.target.closest("[data-egg-hatch]"); if (h) { hatchEgg(h.dataset.eggHatch); return; }
      const p = e.target.closest("[data-cubun-pick]"); if (p) { if (p.dataset.cubunPick !== activeId()) setActive(p.dataset.cubunPick); return; }
    });
    document.getElementById("cubunRoom")?.addEventListener("click", onRoomClick);
    setInterval(() => { const s = document.getElementById("tab-cubun"); if (s && !s.classList.contains("hidden")) { renderCare(); renderEggs(); } }, 20000);
  }

  // Rozetler için özet
  function badgeStats(u) {
    const cubs = Object.values(u?.cubuns || {});
    const species = new Set(cubs.map(c => c.sp).filter(id => SP[id]));
    const maxStage = cubs.reduce((m, c) => Math.max(m, stageOf(c)), 0);
    return { hatched: u?.cubunHatched || 0, species: species.size, maxStage: cubs.length ? maxStage + 1 : 0, care: u?.cubunCare || 0,
             legendFinal: cubs.some(c => SP[c.sp]?.rarity === "efsanevi" && stageOf(c) === 2) ? 1 : 0,
             caught: u?.macera?.caught || 0, usta: Object.keys(u?.macera?.flags || {}).filter(k => k.startsWith("usta") && u.macera.flags[k]).length, wins: u?.macera?.wins || 0,
             kule: u?.macera?.kat || 0, boss: u?.macera?.flags?.boss ? 1 : 0, pvpWins: u?.pvpAtk?.w || 0 };
  }

  window.Cubun = {
    SPECIES, SP, ELEMENTS, BEATS, RARITY, EGGS,
    init(a) { api = a; wire(); },
    onProfileChanged() { maybeMigrate(); render(); },
    show() { wire(); render(); },
    render, drawForm, drawFormAt, activePetOf, cubunUrl, parseForm, badgeStats,
    levelOf, stageOf, statsOf, formOf, tick, powerOf, newCub, xpForLevel, formKeyOf, nameOf, spritePixels, evoLevels,
    get api() { return api; },
  };
})();
