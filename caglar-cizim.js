// =========================================================================
// ÇAĞLAR BOYU SAVAŞ — çizimler (arka plan, üs, kule, asker, mermi, efekt)
// Hepsi kodla çizilen piksel sanatı. window.CaglarCizim
// =========================================================================
(function () {
  const M = window.CaglarMotor;
  const { W, H, GY } = M;
  const TEAM = ["#2f7bff", "#ff3b3b"], TEAM_D = ["#1a4fb0", "#a81f1f"];
  let X; // aktif ctx
  const R = (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);

  // ------------------------------------------------------------ ARKA PLAN
  const bgCache = {};
  function background(ctx, age) {
    if (!bgCache[age]) {
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const p = X; X = c.getContext("2d"); drawBg(age); X = p; bgCache[age] = c;
    }
    ctx.drawImage(bgCache[age], 0, 0);
  }
  function grad(stops) { const g = X.createLinearGradient(0, 0, 0, GY); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); X.fillStyle = g; X.fillRect(0, 0, W, GY); }
  function hills(y, amp, freq, col, seed) {
    const r = rnd(seed); X.fillStyle = col; X.beginPath(); X.moveTo(0, GY);
    for (let x = 0; x <= W; x += 8) X.lineTo(x, y - Math.abs(Math.sin(x * freq + seed)) * amp - r() * 4);
    X.lineTo(W, GY); X.fill();
  }
  function ground(top, mid, dark, seed) {
    R(0, GY, W, H - GY, mid); R(0, GY, W, 3, top);
    const r = rnd(seed); for (let i = 0; i < 90; i++) R(r() * W, GY + 4 + r() * (H - GY - 4), 2 + r() * 3, 1, dark);
  }
  function drawBg(a) {
    const r = rnd(7 + a);
    if (a === 0) { // Taş Devri: gün batımı, volkanlar
      grad(["#ffb067", "#ff8a4c", "#ffcf8a"]);
      R(380, 40, 26, 26, "#fff2b0"); R(376, 44, 34, 18, "#fff2b0");
      X.fillStyle = "#8c4a3a"; X.beginPath(); X.moveTo(120, GY - 30); X.lineTo(190, 92); X.lineTo(214, 92); X.lineTo(290, GY - 30); X.fill();
      R(192, 86, 20, 6, "#ff5a1f"); R(196, 80, 6, 6, "#ffb020");
      for (let i = 0; i < 6; i++) R(190 + i * 6 + Math.sin(i) * 4, 40 + i * 7, 10 - i, 8 - i, "rgba(80,60,60,0.45)");
      hills(GY - 22, 26, 0.02, "#a86a3c", 3); hills(GY - 6, 16, 0.035, "#7b4e2b", 5);
      for (let i = 0; i < 7; i++) { const x = 30 + i * 80 + r() * 30; R(x, GY - 34, 3, 30, "#5b3a1e"); for (let k = -1; k <= 1; k += 2) { R(x + k * 2, GY - 38, k * 10, 3, "#3f7a2a"); R(x + k * 8, GY - 36, k * 4, 4, "#3f7a2a"); } }
      ground("#9a6b3d", "#7a5232", "#5f3f25", 11);
    } else if (a === 1) { // Antik: çöl, piramit, sütun
      grad(["#5fb7ff", "#9fd8ff", "#ffe9b5"]);
      R(80, 30, 22, 22, "#fff7c2");
      const pyr = (x, s, c1, c2) => { X.fillStyle = c1; X.beginPath(); X.moveTo(x - s, GY - 12); X.lineTo(x, GY - 12 - s); X.lineTo(x + s, GY - 12); X.fill(); X.fillStyle = c2; X.beginPath(); X.moveTo(x, GY - 12 - s); X.lineTo(x + s, GY - 12); X.lineTo(x + s * 0.3, GY - 12); X.fill(); };
      pyr(170, 60, "#e3b866", "#c08f45"); pyr(260, 42, "#e8c070", "#c4964d"); pyr(350, 74, "#dcb05f", "#b8873f");
      hills(GY - 8, 10, 0.03, "#e9c784", 9);
      for (let i = 0; i < 5; i++) { const x = 440 + i * 16; R(x, GY - 52, 6, 44, "#efe4cc"); R(x - 2, GY - 56, 10, 4, "#d8ccb0"); }
      R(436, GY - 60, 80, 4, "#d8ccb0");
      ground("#f0d08a", "#dfb96a", "#c79d50", 12);
    } else if (a === 2) { // Orta Çağ: yeşil tepeler, uzak kale
      grad(["#7fa8d8", "#b5cfe8", "#e8f0f5"]);
      for (let i = 0; i < 4; i++) { const x = 60 + i * 140 + r() * 40; R(x, 30 + r() * 30, 40, 8, "#ffffff"); R(x + 8, 24 + r() * 30, 24, 8, "#ffffff"); }
      hills(GY - 30, 30, 0.012, "#7fa36a", 4);
      R(240, 96, 70, 60, "#8a8f98"); for (let i = 0; i < 7; i++) R(240 + i * 10, 90, 6, 6, "#8a8f98");
      R(230, 78, 16, 78, "#7a7f88"); R(304, 78, 16, 78, "#7a7f88"); R(228, 72, 20, 6, "#6a6f78"); R(302, 72, 20, 6, "#6a6f78");
      R(236, 64, 4, 8, "#3d3d3d"); R(240, 64, 10, 6, "#d43c3c"); R(268, 136, 14, 20, "#3d2a1a");
      hills(GY - 10, 18, 0.03, "#5f8a45", 6);
      for (let i = 0; i < 9; i++) { const x = 20 + i * 64 + r() * 20; R(x + 3, GY - 18, 3, 10, "#5b3a1e"); R(x - 3, GY - 32, 15, 16, "#3f6e2e"); R(x, GY - 38, 9, 8, "#4c8236"); }
      ground("#6aa04a", "#58873c", "#47702f", 13);
    } else if (a === 3) { // Barut: deniz, gemi, yel değirmeni
      grad(["#5b8fa8", "#9cc2cc", "#e6e0c8"]);
      R(0, GY - 40, W, 20, "#3f7590"); for (let i = 0; i < 40; i++) R(r() * W, GY - 38 + r() * 16, 6, 1, "#7fb0c8");
      R(200, GY - 52, 46, 10, "#5b3a1e"); R(220, GY - 92, 3, 40, "#3d2a1a"); R(206, GY - 88, 30, 16, "#f2ead6"); R(208, GY - 70, 26, 14, "#f2ead6"); R(224, GY - 96, 10, 4, "#d43c3c");
      hills(GY - 18, 14, 0.02, "#8aa66a", 8);
      R(400, GY - 70, 14, 52, "#c9b28a"); X.fillStyle = "#6b4e30"; X.beginPath(); X.moveTo(396, GY - 70); X.lineTo(407, GY - 84); X.lineTo(418, GY - 70); X.fill();
      X.save(); X.translate(407, GY - 74); X.rotate(0.5); for (let i = 0; i < 4; i++) { X.rotate(Math.PI / 2); R(0, -2, 30, 4, "#efe6d0"); } X.restore();
      ground("#8ab05a", "#76964a", "#5f7a3a", 14);
    } else if (a === 4) { // Modern: şehir silüeti
      grad(["#3a2f5f", "#c4607a", "#ffb07a"]);
      for (let i = 0; i < 18; i++) {
        const w = 18 + r() * 22, h = 40 + r() * 90, x = i * 32 + r() * 10;
        R(x, GY - h, w, h, "#2a2440"); for (let y = GY - h + 6; y < GY - 8; y += 8) for (let k = 4; k < w - 4; k += 6) if (r() < 0.45) R(x + k, y, 3, 3, "#ffd36a");
      }
      R(0, GY - 6, W, 6, "#3a3448");
      ground("#55555f", "#44444c", "#5f5f6a", 15); for (let x = 0; x < W; x += 30) R(x, GY + 16, 14, 2, "#d8d070");
    } else { // Uzay: yıldızlar, gezegen, mor zemin
      R(0, 0, W, GY, "#0b0820"); for (let i = 0; i < 140; i++) R(r() * W, r() * GY, r() < 0.15 ? 2 : 1, r() < 0.15 ? 2 : 1, r() < 0.2 ? "#9fd8ff" : "#ffffff");
      X.fillStyle = "#c86cff"; X.beginPath(); X.arc(430, 70, 38, 0, 7); X.fill();
      X.fillStyle = "#8a3fd0"; X.beginPath(); X.arc(442, 78, 30, 0, 7); X.fill();
      X.strokeStyle = "#ffcf6a"; X.lineWidth = 3; X.beginPath(); X.ellipse(430, 70, 62, 12, -0.25, 0, 7); X.stroke();
      R(120, 40, 4, 4, "#6affd8"); hills(GY - 14, 22, 0.025, "#3a1f5f", 10);
      ground("#9a5fd8", "#5a3a8a", "#7a4fb8", 16);
      for (let i = 0; i < 8; i++) { const x = r() * W; X.fillStyle = "#4a2f78"; X.beginPath(); X.ellipse(x, GY + 12 + r() * 16, 8, 3, 0, 0, 7); X.fill(); }
    }
  }

  // ------------------------------------------------------------ ÜSLER
  function base(ctx, s, S, g) {
    X = ctx; ctx.save();
    if (s) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    const a = S.age, tc = TEAM[s], hit = S.hitT > 0;
    // kule sütunu (alınan katlar kadar)
    const colC = ["#7a5a3a", "#d8c8a0", "#8a8f98", "#9a8a70", "#6a6f74", "#b8c4d8"][a];
    for (let i = 1; i < S.slots; i++) { const y = M.turretPos(0, i).y + 8; R(21, y, 20, 24, colC); R(21, y + 6, 20, 2, shade(colC)); }
    if (a === 0) { // mağara
      X.fillStyle = "#6b5a4a"; X.beginPath(); X.moveTo(0, GY); X.lineTo(0, GY - 70); X.quadraticCurveTo(30, GY - 92, 64, GY - 40); X.lineTo(66, GY); X.fill();
      X.fillStyle = "#4a3e33"; X.beginPath(); X.ellipse(40, GY - 2, 14, 22, 0, Math.PI, 0); X.fill();
      R(10, GY - 60, 8, 4, "#857462"); R(28, GY - 74, 10, 4, "#857462"); R(50, GY - 10, 4, 10, "#ff8a2a"); R(51, GY - 14, 2, 4, "#ffd040");
    } else if (a === 1) { // tapınak
      R(0, GY - 58, 66, 58, "#e6dcc0"); R(-2, GY - 64, 70, 6, "#cbbf9e");
      X.fillStyle = "#cbbf9e"; X.beginPath(); X.moveTo(-2, GY - 64); X.lineTo(32, GY - 82); X.lineTo(68, GY - 64); X.fill();
      for (let i = 0; i < 4; i++) R(6 + i * 16, GY - 56, 6, 56, "#f5efdc"); R(40, GY - 28, 14, 28, "#5a4a30");
    } else if (a === 2) { // kale
      R(0, GY - 64, 62, 64, "#8a8f98"); for (let i = 0; i < 5; i++) R(i * 13, GY - 70, 8, 6, "#8a8f98");
      for (let y = GY - 60; y < GY; y += 8) for (let x = (y / 8) % 2 ? 0 : 6; x < 62; x += 12) R(x, y, 10, 1, "#767b84");
      R(38, GY - 26, 16, 26, "#4a3420"); R(38, GY - 28, 16, 2, "#2a2a2a"); R(10, GY - 46, 6, 10, "#2a2a3a");
    } else if (a === 3) { // tabya
      X.fillStyle = "#a8987a"; X.beginPath(); X.moveTo(0, GY); X.lineTo(0, GY - 56); X.lineTo(50, GY - 56); X.lineTo(68, GY); X.fill();
      R(0, GY - 60, 52, 4, "#8a7a5e"); R(14, GY - 44, 10, 6, "#2a2a2a"); R(34, GY - 44, 10, 6, "#2a2a2a"); R(40, GY - 22, 12, 22, "#4a3420");
      R(6, GY - 88, 2, 28, "#3d3d3d"); R(8, GY - 88, 14, 9, tc);
    } else if (a === 4) { // bunker
      R(0, GY - 52, 64, 52, "#6a6f6a"); R(0, GY - 52, 64, 6, "#555a55"); R(10, GY - 36, 30, 5, "#1e1e1e");
      for (let i = 0; i < 6; i++) R(i * 11, GY - 8, 9, 8, "#8a7a52"); R(46, GY - 30, 12, 30, "#3a3e3a");
      R(52, GY - 70, 2, 18, "#3d3d3d"); R(50, GY - 72, 6, 2, "#ff3030");
    } else { // uzay üssü
      X.fillStyle = "#c8d4e8"; X.beginPath(); X.ellipse(32, GY, 36, 54, 0, Math.PI, 0); X.fill();
      X.fillStyle = "#8ab0d8"; X.beginPath(); X.ellipse(32, GY, 24, 38, 0, Math.PI, 0); X.fill();
      R(30, GY - 78, 3, 26, "#9aa8c0"); R(26, GY - 82, 11, 4, "#6affd8");
      for (let i = 0; i < 4; i++) R(8 + i * 14, GY - 8, 8, 3, (Math.floor(g.t * 2) + i) % 2 ? "#6affd8" : "#2a6a6a");
    }
    // takım bayrağı/şerit
    R(0, GY - 3, 66, 3, tc);
    // kule platformları
    for (let i = 0; i < S.slots; i++) { const y = M.turretPos(0, i).y + 8; R(17, y, 28, 3, "#3a2a1a"); R(19, y + 3, 2, 2, "#3a2a1a"); R(41, y + 3, 2, 2, "#3a2a1a"); }
    if (hit) { X.fillStyle = "rgba(255,255,255,0.35)"; X.fillRect(0, GY - 90, 66, 90); }
    ctx.restore();
  }
  function shade(c) { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.floor(v * 0.78)); return "#" + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0"); }

  // ------------------------------------------------------------ KULE SİLAHLARI
  function turret(ctx, s, slot, t) {
    X = ctx; const p = M.turretPos(s, slot); ctx.save(); ctx.translate(p.x, p.y);
    if (s) ctx.scale(-1, 1);
    const kick = t.cd > M.TURRETS[t.age].rate - 0.15 ? -2 : 0;
    switch (t.age) {
      case 0: R(-8, -2, 16, 6, "#7a4a24"); R(-6, 4, 4, 4, "#3a2a1a"); R(4, 4, 4, 4, "#3a2a1a");
        X.save(); X.rotate(-0.6 + (kick ? 0.6 : 0)); R(-2, -14, 3, 14, "#9a6a3a"); R(-4, -17, 7, 4, "#5b3a1e"); X.restore(); break;
      case 1: R(-7, 0, 14, 4, "#6b4a2a"); R(-2, 4, 4, 4, "#4a3420"); R(-6 + kick, -4, 18, 3, "#8a5a30"); R(0, -10, 2, 14, "#5b3a1e"); R(10 + kick, -4, 3, 3, "#c0c0c0"); break;
      case 2: R(-9, 0, 18, 5, "#6b4a2a"); R(-8, 5, 5, 5, "#3a2a1a"); R(4, 5, 5, 5, "#3a2a1a"); R(-1, -12, 3, 12, "#5b3a1e");
        X.save(); X.translate(0, -12); X.rotate(kick ? 0.9 : -0.5); R(-12, -1, 20, 3, "#8a5a30"); R(-14, -3, 5, 5, "#7a7a7a"); X.restore(); break;
      case 3: R(-6, 2, 12, 5, "#5b3a1e"); R(-5, 6, 6, 6, "#3a2a1a"); X.save(); X.rotate(Math.max(-0.6, Math.min(0.4, s ? Math.atan2(Math.sin(t.aim), -Math.cos(t.aim)) : t.aim))); R(-4 + kick, -3, 18, 6, "#2a2a2e"); R(12 + kick, -4, 3, 8, "#3a3a40"); X.restore(); break;
      case 4: R(-6, 2, 12, 6, "#4f5a3a"); R(-2, -2, 4, 4, "#3a4430"); X.save(); X.rotate(-0.2); R(-4 + kick, -8, 16, 8, "#6b7a4f"); for (let i = 0; i < 3; i++) R(11 + kick, -7 + i * 3, 3, 2, "#ff5a2a"); X.restore(); break;
      default: R(-6, 2, 12, 6, "#c8d4e8"); R(-3, -4, 6, 6, "#8ab0d8"); X.save(); X.rotate(Math.max(-0.6, Math.min(0.4, s ? Math.atan2(Math.sin(t.aim), -Math.cos(t.aim)) : t.aim))); R(0, -2, 14, 4, "#e8f0ff"); R(13, -3, 3, 6, "#6affd8"); X.restore();
        R(-2, -3, 3, 3, "#6affd8");
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ ASKERLER
  // insan tipi asker: o = {skin, top, pants, hat, wpn, shield}
  const HUM = [
    [{ skin: "#c98b5a", top: "#8b5a2b", pants: "#6b4423", hat: "hair", wpn: "club" }, { skin: "#c98b5a", top: "#a0703a", pants: "#6b4423", hat: "hair2", wpn: "sling" }],
    [{ skin: "#d9a066", top: "#e8e0cc", pants: "#d9a066", hat: "plume", wpn: "spear", shield: "#c8902a" }, { skin: "#d9a066", top: "#e8e0cc", pants: "#d9a066", hat: "band", wpn: "bow" }],
    [{ skin: "#e8b48a", top: "#9aa0aa", pants: "#5a5f68", hat: "helm", wpn: "sword", shield: "team" }, { skin: "#e8b48a", top: "#7a5a3a", pants: "#5a5f68", hat: "kettle", wpn: "xbow" }],
    [{ skin: "#e8b48a", top: "team", pants: "#e8e0cc", hat: "tricorn", wpn: "bayonet" }, { skin: "#e8b48a", top: "team", pants: "#e8e0cc", hat: "shako", wpn: "musket" }],
    [{ skin: "#d9a066", top: "#5a6b3a", pants: "#4a5a30", hat: "beret", wpn: "knife" }, { skin: "#d9a066", top: "#5a6b3a", pants: "#4a5a30", hat: "mhelm", wpn: "mg" }],
    [{ skin: "#e8b48a", top: "#e8f0ff", pants: "#9ab0c8", hat: "visor", wpn: "psword" }, { skin: "#e8b48a", top: "#e8f0ff", pants: "#9ab0c8", hat: "visor", wpn: "lrifle" }],
  ];
  function human(o, s, walk, atk, moving) {
    const tc = TEAM[s], top = o.top === "team" ? tc : o.top;
    const st = moving ? Math.sin(walk * 11) : 0, l1 = Math.round(st * 2), l2 = -l1;
    R(-3 + l1, -6, 2, 6, o.pants); R(1 + l2, -6, 2, 6, o.pants); R(-3 + l1, -1, 3, 1, "#2a1a10"); R(1 + l2, -1, 3, 1, "#2a1a10");
    R(-3, -13, 6, 7, top); R(-3, -8, 6, 1, tc);
    R(-2, -18, 5, 5, o.skin); R(1, -16, 1, 1, "#1a1a1a");
    switch (o.hat) {
      case "hair": R(-3, -19, 6, 2, "#3a2414"); R(-3, -18, 2, 3, "#3a2414"); break;
      case "hair2": R(-3, -19, 6, 2, "#5a3a1e"); R(-3, -17, 1, 4, "#5a3a1e"); break;
      case "plume": R(-3, -19, 7, 3, "#c8902a"); R(-2, -22, 4, 3, "#d43c3c"); R(-3, -16, 1, 3, "#c8902a"); break;
      case "band": R(-2, -17, 5, 1, "#d43c3c"); R(-2, -19, 5, 1, "#3a2414"); break;
      case "helm": R(-3, -19, 7, 6, "#b8bcc4"); R(0, -16, 3, 1, "#1a1a1a"); break;
      case "kettle": R(-4, -19, 9, 2, "#9aa0aa"); R(-2, -21, 5, 2, "#9aa0aa"); break;
      case "tricorn": R(-4, -20, 9, 2, "#1e1e24"); R(-2, -22, 5, 2, "#1e1e24"); break;
      case "shako": R(-2, -23, 5, 5, "#1e1e24"); R(-2, -20, 5, 1, tc); break;
      case "beret": R(-3, -20, 6, 2, TEAM_D[s]); break;
      case "mhelm": R(-3, -20, 7, 3, "#4a5a30"); break;
      case "visor": R(-3, -19, 7, 6, "#e8f0ff"); R(0, -17, 4, 2, "#6affd8"); break;
    }
    if (o.shield) R(-5, -13, 3, 7, o.shield === "team" ? tc : o.shield);
    // kol + silah
    const sw = atk > 0 ? Math.sin((1 - atk / 0.28) * Math.PI) : 0;
    X.save(); X.translate(1, -12); X.rotate(-0.9 + sw * 1.6);
    R(0, -1, 4, 2, o.skin);
    const w = o.wpn;
    if (w === "club") { R(3, -2, 7, 3, "#7a4a24"); R(8, -3, 4, 5, "#5b3a1e"); }
    else if (w === "spear") { R(1, -1, 12, 1, "#7a5a3a"); R(12, -2, 3, 3, "#c0c0c0"); }
    else if (w === "sword") { R(3, -1, 9, 2, "#e0e4ea"); R(3, -2, 1, 4, "#6a4a20"); }
    else if (w === "bayonet") { R(1, -1, 12, 2, "#5b3a1e"); R(13, -1, 4, 1, "#e0e4ea"); }
    else if (w === "knife") { R(3, -1, 4, 2, "#c0c4ca"); }
    else if (w === "psword") { R(3, -1, 11, 2, s ? "#ff6a8a" : "#6affd8"); R(3, -2, 1, 4, "#9aa0aa"); }
    X.restore();
    if (w === "sling") { R(2, -13, 2, 2, o.skin); R(3, -15 - Math.round(sw * 3), 1, 4, "#5b3a1e"); }
    else if (w === "bow") { R(3, -17, 1, 10, "#7a4a24"); R(4, -18, 1, 2, "#7a4a24"); R(4, -8, 1, 2, "#7a4a24"); R(2, -12, 3, 1, o.skin); }
    else if (w === "xbow") { R(1, -12, 9, 2, "#6b4a2a"); R(8, -15, 1, 7, "#3a2a1a"); }
    else if (w === "musket") { R(-1, -12, 14, 2, "#5b3a1e"); R(12, -12, 3, 1, "#3a3a3a"); }
    else if (w === "mg") { R(-1, -12, 13, 3, "#2a2a2e"); R(4, -10, 3, 3, "#3a3a40"); }
    else if (w === "lrifle") { R(-1, -12, 13, 3, "#c8d4e8"); R(11, -12, 2, 2, s ? "#ff6a8a" : "#6affd8"); }
  }
  function legs4(x0, x1, y, h, walk, c) {
    const st = Math.round(Math.sin(walk * 9) * 2);
    R(x0 + st, y, 3, h, c); R(x0 + 5 - st, y, 3, h, c); R(x1 + st, y, 3, h, c); R(x1 + 5 - st, y, 3, h, c);
  }
  function rider(o, s, walk, atk, y) { X.save(); X.translate(0, y); human(o, s, 0, atk, false); X.restore(); }

  function big(age, type, s, walk, atk, moving, t) {
    const tc = TEAM[s], wk = moving ? walk : 0;
    const key = age * 10 + type;
    switch (key) {
      case 2: // mamut
        legs4(-11, 4, -8, 8, wk, "#5a3a22");
        R(-13, -24, 26, 17, "#7a4e2e"); R(-11, -26, 20, 3, "#8a5e3a"); R(-13, -14, 26, 2, tc);
        R(9, -26, 9, 12, "#7a4e2e"); R(16, -16, 3, 12, "#7a4e2e"); R(15, -6, 4, 2, "#7a4e2e");
        R(13, -14, 8, 2, "#f0ead8"); R(20, -16, 2, 3, "#f0ead8"); R(12, -22, 2, 2, "#1a1a1a");
        for (let i = 0; i < 5; i++) R(-12 + i * 5, -10, 2, 3, "#6a4228"); break;
      case 3: // dinozor + binici
        legs4(-6, 2, -9, 9, wk, "#2f6e2a");
        R(-20, -20, 10, 5, "#3f8a34"); R(-24, -18, 6, 3, "#3f8a34");
        R(-10, -26, 20, 16, "#3f8a34"); R(-8, -14, 16, 4, "#9ad06a");
        R(6, -36, 14, 11, "#3f8a34"); R(12, -27, 9, 3, "#3f8a34"); R(13, -27, 1, 2, "#fff"); R(16, -27, 1, 2, "#fff"); R(18, -27, 1, 2, "#fff");
        R(14, -34, 2, 2, "#ffe14a"); R(9, -20, 4, 2, "#2f6e2a"); R(-6, -28, 10, 2, tc);
        rider(HUM[0][0], s, 0, atk, -24); break;
      case 12: // savaş fili
        legs4(-11, 4, -9, 9, wk, "#6a6e76");
        R(-13, -26, 26, 18, "#8a8f98"); R(10, -26, 9, 13, "#8a8f98"); R(17, -15, 3, 12, "#8a8f98");
        R(13, -15, 7, 2, "#f0ead8"); R(12, -23, 2, 2, "#1a1a1a"); R(6, -24, 5, 9, "#a0a4ac");
        R(-11, -36, 18, 10, "#8a5a30"); R(-12, -37, 20, 2, "#5b3a1e"); R(-11, -30, 18, 4, tc);
        R(-6, -42, 4, 6, "#d9a066"); R(-1, -42, 4, 6, "#d9a066"); break;
      case 13: // savaş arabası
        legs4(4, 12, -8, 8, wk, "#6b4423");
        R(2, -20, 18, 10, "#8a5a30"); R(18, -26, 6, 9, "#8a5a30"); R(22, -24, 2, 2, "#1a1a1a"); R(17, -28, 3, 4, "#5b3a1e");
        R(-16, -16, 16, 8, "#c8902a"); R(-16, -18, 16, 2, tc); R(-2, -14, 6, 1, "#5b3a1e");
        X.strokeStyle = "#5b3a1e"; X.lineWidth = 2; X.beginPath(); X.arc(-8, -6, 6, 0, 7); X.stroke();
        X.save(); X.translate(-8, -6); X.rotate(wk * 6); R(-6, 0, 12, 1, "#5b3a1e"); R(0, -6, 1, 12, "#5b3a1e"); X.restore();
        rider(HUM[1][0], s, 0, atk, -15); break;
      case 22: // atlı şövalye
        legs4(-10, 4, -9, 9, wk, "#d8d4cc");
        R(-12, -22, 24, 14, "#e8e4dc"); R(10, -30, 7, 12, "#e8e4dc"); R(14, -32, 6, 6, "#e8e4dc"); R(17, -30, 1, 1, "#1a1a1a");
        R(-12, -16, 24, 8, tc); R(-12, -18, 24, 2, TEAM_D[s]); R(-14, -22, 3, 10, "#a8a4a0");
        rider({ skin: "#e8b48a", top: "#b8bcc4", pants: "#9aa0aa", hat: "helm", wpn: "none", shield: "team" }, s, 0, 0, -19);
        R(0, -34 + (atk > 0 ? 2 : 0), 22 + (atk > 0 ? 4 : 0), 2, "#8a5a30"); R(20 + (atk > 0 ? 4 : 0), -35, 4, 4, "#c0c0c0"); break;
      case 23: { // ejderha (uçar)
        const fl = Math.sin(t * 9) * 5;
        R(-16, -8, 10, 4, "#a8282a"); R(-22, -6, 7, 3, "#a8282a"); R(-24, -8, 3, 3, "#ffb040");
        R(-8, -14, 18, 10, "#c8302a"); R(-6, -6, 14, 3, "#ffb070");
        X.fillStyle = "#8a1f22"; X.beginPath(); X.moveTo(-6, -12); X.lineTo(-14, -28 - fl); X.lineTo(4, -12); X.fill();
        X.fillStyle = "#a8282a"; X.beginPath(); X.moveTo(-2, -12); X.lineTo(8, -30 - fl); X.lineTo(12, -12); X.fill();
        R(8, -20, 6, 8, "#c8302a"); R(12, -22, 10, 7, "#c8302a"); R(19, -17, 4, 2, "#ffe0a0"); R(16, -21, 2, 2, "#ffe14a"); R(13, -25, 2, 3, "#3a1010");
        R(-3, -4, 3, 4, "#8a1f22"); R(4, -4, 3, 4, "#8a1f22"); R(-6, -15, 12, 2, tc); break; }
      case 32: // zırhlı süvari
        legs4(-10, 4, -9, 9, wk, "#3a2a1e");
        R(-12, -22, 24, 13, "#4a3424"); R(10, -30, 7, 12, "#4a3424"); R(14, -32, 6, 6, "#4a3424"); R(17, -30, 1, 1, "#fff");
        R(-13, -24, 4, 10, "#2a1e14"); R(-10, -18, 20, 4, tc);
        rider({ skin: "#e8b48a", top: "#d8dce4", pants: "#e8e0cc", hat: "helm", wpn: "sword" }, s, 0, atk, -19); break;
      case 33: // sahra topu
        X.strokeStyle = "#5b3a1e"; X.lineWidth = 2; X.beginPath(); X.arc(-2, -7, 7, 0, 7); X.stroke();
        X.save(); X.translate(-2, -7); X.rotate(wk * 4); R(-7, 0, 14, 1, "#5b3a1e"); R(0, -7, 1, 14, "#5b3a1e"); X.restore();
        R(-14, -9, 14, 4, "#6b4a2a"); R(-6 + (atk > 0 ? -3 : 0), -16, 24, 6, "#2a2a2e"); R(16 + (atk > 0 ? -3 : 0), -17, 3, 8, "#3a3a40"); R(-6, -11, 10, 2, tc);
        X.save(); X.translate(-16, 0); human(HUM[3][1], s, wk, 0, moving); X.restore(); break;
      case 42: // tank
        R(-14, -7, 28, 7, "#2a2a22"); for (let i = 0; i < 6; i++) R(-12 + i * 5, -5, 3, 3, (Math.floor(wk * 8) + i) % 2 ? "#5a5a4a" : "#3a3a30");
        R(-13, -14, 26, 7, "#5a6b3a"); R(-6, -20, 14, 6, "#6b7a4f"); R(8 + (atk > 0 ? -3 : 0), -19, 14, 3, "#4a5a30"); R(-12, -12, 24, 1, tc);
        R(-2, -22, 4, 2, "#4a5a30"); break;
      case 43: { // helikopter (uçar)
        const rot = Math.sin(t * 40) * 14;
        R(-6, -14, 18, 10, "#4a5a30"); R(8, -12, 6, 6, "#8ab0d8"); R(-20, -12, 15, 3, "#4a5a30"); R(-22, -16, 3, 7, "#4a5a30");
        R(-1, -18, 3, 4, "#2a2a2a"); R(1 - rot, -19, rot * 2, 1, "#1a1a1a"); R(-6, -2, 18, 1, "#2a2a2a"); R(-4, -4, 1, 2, "#2a2a2a"); R(8, -4, 1, 2, "#2a2a2a");
        R(-6, -8, 18, 2, tc); R(10, -6, 4, 2, "#3a3a30"); break; }
      case 52: // mech
        { const st = moving ? Math.round(Math.sin(wk * 7) * 3) : 0;
          R(-7 + st, -12, 5, 12, "#7a8aa8"); R(3 - st, -12, 5, 12, "#7a8aa8"); R(-9 + st, -2, 8, 2, "#4a5a78"); R(1 - st, -2, 8, 2, "#4a5a78");
          R(-10, -30, 20, 18, "#c8d4e8"); R(-8, -28, 16, 4, "#6affd8"); R(-10, -18, 20, 2, tc);
          R(8, -26, 14, 5, "#8a9ab8"); R(20 + (atk > 0 ? -2 : 0), -25, 4, 3, "#6affd8"); R(-13, -26, 4, 10, "#8a9ab8"); }
        break;
      case 53: { // uzay gemisi (uçar)
        X.fillStyle = "#c8d4e8"; X.beginPath(); X.ellipse(0, -10, 22, 6, 0, 0, 7); X.fill();
        X.fillStyle = "#6affd8"; X.beginPath(); X.ellipse(0, -15, 9, 6, 0, Math.PI, 0); X.fill();
        for (let i = 0; i < 5; i++) R(-16 + i * 8, -10, 3, 2, (Math.floor(t * 6) + i) % 2 ? tc : "#ffffff");
        R(-6, -5, 12, 2, "#8a9ab8"); X.fillStyle = "rgba(106,255,216,0.25)"; X.beginPath(); X.moveTo(-6, -4); X.lineTo(6, -4); X.lineTo(10, 6); X.lineTo(-10, 6); X.fill(); break; }
    }
  }

  // asker çiz (sahada veya ikon). x,y: ayak noktası
  function unit(ctx, u, t, iconScale) {
    X = ctx; const d = M.def(u);
    ctx.save();
    const flyY = d.fly ? -52 + Math.sin(t * 3 + u.id) * 2 : 0;
    ctx.translate(Math.round(u.x), GY + flyY);
    const sc = iconScale ? 1 : 1.3;
    ctx.scale(u.side ? -sc : sc, sc);
    const moving = u.atk <= 0 && u.walk > 0 && !u.still;
    if (d.fly && !iconScale) { X.fillStyle = "rgba(0,0,0,0.18)"; X.beginPath(); X.ellipse(0, -flyY / 1.3, 12, 2, 0, 0, 7); X.fill(); }
    if (u.type < 2) human(HUM[u.age][u.type], u.side, u.walk, u.atk, moving);
    else big(u.age, u.type, u.side, u.walk, u.atk, moving, t);
    if (u.hitT > 0) { ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(-30, -50, 60, 52); ctx.globalCompositeOperation = "source-over"; }
    ctx.restore();
    if (!iconScale && u.hp < u.mx) {
      const w = d.type >= 2 ? 22 : 12, y = GY + flyY - (d.type >= 2 ? (d.fly ? 34 : 56) : 31);
      R(u.x - w / 2, y, w, 2, "#2a0a0a"); R(u.x - w / 2, y, w * Math.max(0, u.hp / u.mx), 2, u.side ? "#ff5050" : "#50e070");
    }
  }
  function unitIcon(cv, age, type, side) {
    const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
    const d = M.UNITS[age][type]; const sc = type >= 2 ? 1.25 : 1.9;
    c.save(); c.scale(sc, sc); c.translate(cv.width / sc / 2 - (type >= 2 ? 0 : 0), cv.height / sc - 2 - GY + (d.fly ? 52 - (type === 3 && age === 2 ? 4 : 0) : 0) - (type === 3 && age === 0 ? 6 : 0) + (type >= 2 && !d.fly ? 4 : 0));
    unit(c, { x: 0, side, age, type, walk: 0, atk: 0, hitT: 0, id: 1, hp: 1, mx: 1, still: 1 }, 0, sc);
    c.restore();
  }

  // ------------------------------------------------------------ MERMİLER & EFEKTLER
  function projs(ctx, g) {
    X = ctx;
    for (const p of g.projs) {
      const k = Math.min(1, p.t / p.dur), x = p.sx + (p.ex - p.sx) * k, dist = Math.abs(p.ex - p.sx);
      const y = p.sy + (p.ey - p.sy) * k - Math.sin(k * Math.PI) * dist * p.arc;
      const col = p.side ? "#ff6a8a" : "#6affd8";
      switch (p.kind) {
        case "rock": R(x - 1, y - 1, 3, 3, "#7a6a5a"); break;
        case "boulder": R(x - 2, y - 2, 5, 5, "#7a7068"); R(x - 1, y - 2, 2, 1, "#9a9088"); break;
        case "arrow": case "bolt": { const dir = p.ex > p.sx ? 1 : -1; R(x - (dir > 0 ? 6 : 0), y, 6, 1, "#5b3a1e"); R(x + (dir > 0 ? 0 : -1), y - 1, 2, 3, "#c0c0c0"); break; }
        case "bullet": R(x - 1, y, 3, 1, "#ffe14a"); break;
        case "shell": R(x - 2, y - 2, 4, 4, "#1e1e22"); break;
        case "rocket": R(x - 3, y - 1, 6, 2, "#c8c8c8"); R(x - (p.ex > p.sx ? 5 : -3), y - 1, 2, 2, "#ff8a2a"); break;
        case "fire": R(x - 3, y - 3, 6, 6, "#ff6a1f"); R(x - 2, y - 2, 4, 4, "#ffd040"); break;
        case "laser": case "beam": {
          ctx.strokeStyle = col; ctx.lineWidth = p.kind === "beam" ? 3 : 1.5; ctx.globalAlpha = 0.9;
          ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(p.ex, p.ey); ctx.stroke(); ctx.globalAlpha = 1; break; }
      }
    }
    // çağ gücü yağmuru
    for (const r of g.rain) {
      if (r.t < r.delay) continue;
      const k = Math.min(1, (r.t - r.delay) / 0.45), y = -10 + (GY - 4 + 10) * k, x = r.x - (1 - k) * 40 * (r.s ? -1 : 1);
      switch (r.age) {
        case 0: R(x - 4, y - 4, 8, 8, "#5a4030"); R(x - 3, y - 10, 6, 6, "rgba(255,140,40,0.8)"); break;
        case 1: R(x, y - 8, 1, 9, "#5b3a1e"); R(x - 1, y, 3, 2, "#c0c0c0"); break;
        case 2: R(x - 3, y - 3, 7, 7, "#ff6a1f"); R(x - 2, y - 2, 4, 4, "#ffd040"); break;
        case 3: R(x - 3, y - 3, 6, 6, "#1e1e22"); break;
        case 4: R(x - 2, y - 6, 4, 8, "#4a4a4a"); R(x - 3, y - 7, 6, 2, "#6a6a6a"); break;
        default: ctx.strokeStyle = r.s ? "#ff6a8a" : "#6affd8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r.x, 0); ctx.lineTo(r.x, y); ctx.stroke();
      }
    }
  }
  function fx(ctx, g) {
    X = ctx;
    for (const f of g.fx) {
      if (f.k === "boom") { const k = f.t / 0.35; ctx.globalAlpha = 1 - k; ctx.fillStyle = "#ffb040"; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + f.r * 0.6 * k, 0, 7); ctx.fill(); ctx.fillStyle = "#fff1a0"; ctx.beginPath(); ctx.arc(f.x, f.y, 2 + f.r * 0.3 * k, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (f.k === "spark") { const k = f.t / 0.35; ctx.globalAlpha = 1 - k; R(f.x - 2, f.y - 2, 4, 4, f.c === "laser" || f.c === "beam" ? "#ffffff" : "#ffe14a"); ctx.globalAlpha = 1; }
      else if (f.k === "die") { const k = f.t / 0.7; ctx.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) R(f.x + Math.cos(i) * k * 14, f.y - 8 - Math.sin(i * 2) * k * 10, 3, 3, i % 2 ? "#e8e8e8" : "#b0b0b0"); ctx.globalAlpha = 1; }
      else if (f.k === "txt") { ctx.globalAlpha = 1 - f.t / 0.9; ctx.fillStyle = "#ffe14a"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center"; ctx.fillText(f.s, f.x, f.y - f.t * 16); ctx.globalAlpha = 1; }
    }
  }

  window.CaglarCizim = { background, base, turret, unit, unitIcon, projs, fx, TEAM };
})();
