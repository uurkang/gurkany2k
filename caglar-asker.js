// TAHT SAVAŞLARI — 24 askerin çizimi (6 çağ × 4). Ölçü: 1 oyun birimi = 2 piksel, orijin ayak ortası, sağa bakar. window.CaglarAsker.ciz(S, çağ, tür, taraf, poz)
// poz: {f: yürüyüş açısı (null = duruyor), k: saldırı 0..1 (-1 = yok), t: zaman (uçanların kanadı/pervanesi)}
(function () {
  "use strict";
  const TAKIM = ["#2f78f0", "#e23a3e"], KOYU = ["#1d4da8", "#9c2226"], ISIK = ["#5ff0ff", "#ff7a8c"], { sin, cos, PI, abs, max, min } = Math;
  const TEN = "#d99a6c", DERI = "#7a4a28", KOYUD = "#4c2d18", DEMIR = "#aeb7c6", KDEMIR = "#5c6474", ALTIN = "#e2a92e", AHSAP = "#8f5c30", KAR = "#ece4d2", SIYAH = "#2b2c38";

  // ---- insan ----
  const INSAN = [
    [{ ust: "#8f5a2a", alt: "#d29a68", bot: null, ten: "#d29a68", kafa: "yele", sac: "#3b2415", el: "sopa", post: 1 }, { ust: "#d9a24a", alt: "#d29a68", bot: null, ten: "#d29a68", kafa: "bant", sac: "#5a341a", el: "sapan", post: 1 }],
    [{ ust: "#c8912c", alt: "#efe6d0", bot: DERI, ten: TEN, kafa: "miğfer1", el: "mizrak", kalkan: "yuvarlak", etek: "takim" }, { ust: "#efe6d0", alt: "#efe6d0", bot: DERI, ten: TEN, kafa: "kukuleta", sac: "#3b2415", el: "yay", etek: "takim", sadak: 1 }],
    [{ ust: DEMIR, alt: KDEMIR, bot: KDEMIR, ten: TEN, kafa: "miğfer2", el: "kilic", kalkan: "damla", etek: "takim", zirh: 1 }, { ust: "#6d4a2c", alt: "#55503f", bot: KOYUD, ten: TEN, kafa: "kettle", el: "arbalet", etek: "takim" }],
    [{ ust: "takim", alt: KAR, bot: SIYAH, ten: TEN, kafa: "uckose", sac: "#efe9dc", el: "sungu", capraz: 1, kuyruk: 1 }, { ust: "takim", alt: KAR, bot: SIYAH, ten: TEN, kafa: "sako", sac: "#4a2c18", el: "tufek", capraz: 1 }],
    [{ ust: "#5e7040", alt: "#4b5a34", bot: "#2f2a24", ten: TEN, kafa: "bere", sac: "#33231a", el: "bicak", yelek: "#3d4730" }, { ust: "#5e7040", alt: "#4b5a34", bot: "#2f2a24", ten: TEN, kafa: "kask", el: "makineli", yelek: "#6f6848" }],
    [{ ust: "#dfe7f5", alt: "#8d9cba", bot: "#4c5a78", ten: TEN, kafa: "vizor", el: "plazma", zirh: 1, omuz: 1 }, { ust: "#dfe7f5", alt: "#8d9cba", bot: "#4c5a78", ten: TEN, kafa: "vizor", el: "lazer", zirh: 1, sirt: 1 }]
  ];
  function bacak(S, hx, hy, a, diz, o, geri) {
    const kx = hx + sin(a) * 12, ky = hy + cos(a) * 12, b = a - diz, fx = kx + sin(b) * 11, fy = ky + cos(b) * 11, t = geri ? { ton: -1 } : undefined, c = o.alt;
    S.kap(hx, hy, 4.6, kx, ky, 3.7, c, t); S.kap(kx, ky, 3.6, fx, fy, 2.7, o.bot || (o.alt === "#efe6d0" ? o.ten : c), t); if (o.bot === DERI) for (let i = 3; i < 10; i += 3) S.kap(kx + sin(b) * i - 2.4, ky + cos(b) * i, .7, kx + sin(b) * i + 2.4, ky + cos(b) * i - 1, .7, KOYUD, { ek: 1 });
    S.kap(fx - 1.5, fy + 1, 2.3, fx + 4.4, fy + 1.6, 1.8, o.bot || o.ten, t); return [fx, fy];
  }
  function kafa(S, o, s, x, y) {
    const T = TAKIM[s], sc = o.sac;
    if (o.kafa === "yele") S.el(x - 4, y + 1, 7, 8.5, sc); if (o.kafa === "uckose") S.kap(x - 7, y + 2, 2.4, x - 9, y + 7, 1.6, sc);
    S.kap(x - 1, y + 7, 3.4, x - 1.5, y + 11, 3.6, o.ten, { ton: -1 }); S.el(x, y, 7.4, 8, o.ten); S.el(x + 7, y + 1.4, 1.9, 1.6, o.ten); S.kap(x + 1.5, y + 6, 2.6, x + 4.6, y + 5.4, 2.2, o.ten, { ek: 1 });
    if (o.kafa !== "vizor" && o.kafa !== "miğfer2") { S.kutu(x + 3, y - 1.4, 2, 3, "#ffffff", { duz: 1, ek: 1 }); S.kutu(x + 4, y - 1.4, 1.4, 3, "#1b1620", { duz: 1, ton: -2, ek: 1 }); S.kap(x + 2, y - 3.4, .7, x + 6, y - 3, .7, "#3b2415", { ek: 1 }); S.kap(x + 3.4, y + 4.4, .5, x + 6, y + 4.2, .5, "#7a3a2a", { ek: 1 }); }
    switch (o.kafa) {
      case "yele": S.el(x - 1.5, y - 5, 8, 5, sc); for (const [a, b] of [[-8, -6], [-4, -11], [1, -11.5], [5, -8.5]]) S.kap(x + a * .6, y + b * .6, 2.4, x + a, y + b, .8, sc, { ek: 1 }); S.kap(x - 2, y + 7, 2.2, x + 4, y + 7.5, 2, sc); S.kap(x - 8, y - 7, 1.3, x + 1, y - 9, 1.3, KAR); break;
      case "bant": S.el(x - 2, y - 4.6, 7.4, 5, sc); S.kap(x - 6, y - 1, 2.6, x - 6, y + 7, 1.7, sc); S.kap(x - 6.4, y - 3, 1.3, x + 6.4, y - 4, 1.3, T); S.kap(x - 6, y - 5, 1, x - 11, y - 13, 1.6, KAR); S.kap(x - 6, y - 5, .9, x - 14, y - 9, 1.3, "#e07a3a"); break;
      case "miğfer1": S.kap(x - 9, y - 9, 2.6, x + 1, y - 13, 3.2, T); S.kap(x + 1, y - 13, 3.2, x + 6, y - 9, 1.6, T, { ek: 1 }); S.kap(x - 9, y - 9, 2.4, x - 11, y + 2, 1.6, T, { ek: 1 }); S.el(x - .8, y - 3, 8.4, 7.4, ALTIN); S.cok([x - 7, y - 1, x - 1, y - 1, x + 1, y + 6, x - 5, y + 6], ALTIN); S.kap(x + 2, y - 3.6, 1, x + 8, y - 3, 1, ALTIN); S.kap(x + 7, y - 3, .9, x + 7.4, y + 3, .8, ALTIN); break;
      case "kukuleta": S.el(x - 2, y - 3.6, 8, 6.4, T); S.kap(x - 6, y, 3, x - 5, y + 8, 3.4, T); S.kap(x + 4, y - 6, 1.6, x + 5, y - 4, 1.4, T, { ek: 1 }); break;
      case "miğfer2": S.el(x, y - .4, 8.4, 9, DEMIR); S.kutu(x - 7.4, y + 1, 14.6, 7, DEMIR, { ek: 1 }); S.kutu(x + 1, y - 2.4, 8, 2.2, "#15131c", { duz: 1, ton: -2, ek: 1 }); S.kutu(x + 5, y - 8, 2, 15, "#d8dee8", { ek: 1 }); for (const b of [2.5, 5]) S.kutu(x + 2, y + b, 1.4, 1.2, "#15131c", { duz: 1, ton: -2, ek: 1 }); S.kap(x - 1, y - 9, 2, x - 9, y - 12, 2.6, T); S.kap(x - 9, y - 12, 2.4, x - 12, y - 6, 1.2, T, { ek: 1 }); break;
      case "kettle": S.el(x - 1, y - 5, 7.6, 5.4, DEMIR); S.kap(x - 10, y - 2.6, 1.6, x + 10, y - 3.4, 1.6, DEMIR); break;
      case "uckose": S.cok([x - 11, y - 9, x - 2, y - 13, x + 9, y - 10, x + 11, y - 5, x - 9, y - 3.6], SIYAH); S.kap(x - 10, y - 8, .8, x + 10, y - 6.4, .8, ALTIN, { ek: 1 }); S.kap(x - 6, y - 10, 1.8, x - 8, y - 16, 1.2, T); S.kap(x - 5, y, 1.8, x - 6, y + 4, 1.6, sc); break;
      case "sako": S.cok([x - 7, y - 4, x - 8, y - 18, x + 7, y - 18, x + 6, y - 4], SIYAH); S.kutu(x - 7.4, y - 7, 14, 2.4, T); S.kap(x - 6, y - 3.4, 1.2, x + 9.4, y - 2.6, 1, SIYAH); S.el(x + 3, y - 12, 2.4, 2.8, ALTIN); S.kap(x, y - 19, 1.8, x, y - 24, 2, "#ffffff"); break;
      case "bere": S.el(x - 2, y - 5.4, 9, 4.6, T, { a: -.14 }); S.kap(x - 6.6, y - 2.6, 1.3, x + 6, y - 4, 1.3, KOYU[s]); S.el(x + 4, y - 6.4, 1.5, 1.5, ALTIN); break;
      case "kask": S.el(x - 1, y - 3.8, 9, 7, "#56663a"); S.kap(x - 9, y - .4, 1.3, x + 8.6, y - 2, 1.3, "#46542f"); S.kap(x - 6, y - 4, 1, x + 6, y - 6, 1, T, { ek: 1 }); S.kutu(x + 1, y - 9, 6, 3.6, SIYAH, { ek: 1 }); break;
      case "vizor": S.el(x - .6, y - .6, 8.8, 9.2, "#e6edf9"); S.cok([x + 1, y - 4.6, x + 9, y - 3.6, x + 9, y + 1.4, x + 1.6, y + 2.6], ISIK[s], { ton: 1 }); S.kap(x - 5, y - 9, 1.1, x - 1, y - 9.8, 1.1, T, { ek: 1 }); S.kap(x - 6, y - 5, .9, x - 9, y - 13, .7, KDEMIR); break;
    }
  }
  // elde tutulan silah; (0,0) = yumruk, +x silahın ucu
  function silah(S, el, s, k) {
    const I = ISIK[s];
    switch (el) {
      case "sopa": S.kap(-4, 0, 1.6, 15, 0, 2.2, AHSAP); S.kap(13, 0, 3.4, 23, 0, 4.8, "#6f4524"); for (const [a, b] of [[16, -4], [21, -5], [20, 4], [25, 1]]) S.kap(a, b, 1.3, a + 1.4, b * 1.5, .5, KAR); break;
      case "mizrak": S.kap(-22, 0, 1.3, 28, 0, 1.3, AHSAP); S.cok([27, -2.6, 38, 0, 27, 2.6], "#d6dce6", { pah: 1.4 }); S.kap(25, 0, 2, 27, 0, 2, ALTIN); break;
      case "kilic": S.cok([4, -2, 27, -1.8, 31, 0, 27, 1.8, 4, 2], "#dfe5ee", { pah: 1.5 }); S.kap(3.6, -5, 1.4, 3.6, 5, 1.4, ALTIN); S.kap(-4, 0, 1.5, 3, 0, 1.5, KOYUD); S.el(-5, 0, 2, 2, ALTIN); break;
      case "sungu": S.kap(-13, 2.4, 2.8, -4, .6, 2, AHSAP); S.kap(-5, 0, 1.7, 23, -1, 1.4, AHSAP); S.kap(-2, -1.8, .9, 26, -2.4, .9, KDEMIR, { ek: 1 }); S.cok([25, -3.4, 38, -2.6, 25, -1.2], "#e6ebf3", { pah: 1 }); break;
      case "bicak": S.cok([3, -1.8, 13, -1.6, 16, 1, 3, 1.8], "#dfe5ee", { pah: 1.2 }); S.kap(-3, 0, 1.6, 3, 0, 1.6, SIYAH); break;
      case "plazma": S.kap(4, 0, 3, 31, 0, 2.6, I, { ton: -1, ek: 1 }); S.kap(4, 0, 1.3, 31, 0, 1.2, "#ffffff", { ton: 2, ek: 1 }); S.kap(-4, 0, 1.8, 4, 0, 2.2, KDEMIR); break;
      case "tufek": S.kap(-12, 3, 2.8, -3, .8, 2, AHSAP); S.kap(-4, 0, 1.8, 20, -1.2, 1.5, AHSAP); S.kap(-2, -2, 1, 29, -3, 1, KDEMIR); break;
      case "arbalet": S.kap(-10, 1.6, 2.3, 16, -1, 1.8, AHSAP); S.kap(12, -9.5, 1.1, 17, -1.4, 1.7, KDEMIR); S.kap(17, -1.4, 1.7, 13, 7, 1.1, KDEMIR); if (k < .15) { S.kap(12, -9.5, .5, 2, -1.6, .5, KAR, { ek: 1 }); S.kap(13, 7, .5, 2, -1.6, .5, KAR, { ek: 1 }); S.kap(3, -2.6, .8, 22, -3, .8, "#d6dce6"); } else S.kap(12, -9.5, .5, 13, 7, .5, KAR, { ek: 1 }); break;
      case "makineli": S.cok([-12, -1, -4, -2, -4, 4, -11, 6], SIYAH); S.cok([-5, -4, 11, -4, 11, 3, -5, 3], KDEMIR); S.kap(11, -1.6, 1.4, 27, -2, 1.3, SIYAH); S.cok([1, 3, 7, 3, 9, 10, 3, 10], "#6f6848"); S.kap(-1, -5.4, 1, 6, -5.6, 1, SIYAH); break;
      case "lazer": S.cok([-12, -1, 14, -5, 17, -2, 14, 3, -10, 5], "#dfe7f5"); S.kap(-2, -.4, 1.2, 12, -1.4, 1.2, I, { ton: 1, ek: 1 }); S.kap(15, -1.6, 1.8, 24, -2.2, 1.5, KDEMIR); S.el(25, -2.2, 2, 2.2, I, { ton: 1 }); break;
    }
  }
  function kol(S, x, y, a1, a2, c, ten, eldiven, t) { const ex = x + cos(a1) * 9, ey = y + sin(a1) * 9, hx = ex + cos(a2) * 8.4, hy = ey + sin(a2) * 8.4; S.kap(x, y, 3.8, ex, ey, 3.1, c, t); S.kap(ex, ey, 3, hx, hy, 2.5, eldiven || c, t); S.el(hx, hy, 2.9, 2.8, eldiven || ten, t); return [hx, hy]; }
  function insan(S, o0, s, p, otur) {
    const o = { ...o0 }; for (const k of ["ust", "etek", "alt"]) if (o[k] === "takim") o[k] = TAKIM[s]; const T = TAKIM[s], yur = p.f != null, F = p.f || 0, k = p.k, sal = k >= 0 ? k : 0, ates = ["yay", "arbalet", "tufek", "makineli", "lazer", "sapan"].includes(o.el);
    const zip = yur ? abs(sin(F)) * 1.8 : 0, ileri = k >= 0 && !ates ? sin(k * PI) * 5 : ates && k >= 0 ? -sin(k * PI) * 2 : 0, H = otur ? -14 : -25 - zip, kc = o.post ? o.ten : o.ust, egik = .06 + (yur ? .05 : 0) + (k >= 0 && !ates ? sin(k * PI) * .16 : 0);
    const nx = ileri + sin(egik) * 18, ny = H - cos(egik) * 18, eld = o.zirh ? (o.ust === DEMIR ? KDEMIR : "#8d9cba") : null, t0 = yur ? sin(F) : 0;
    if (o.sadak) S.it(nx - 6, ny + 4, -.5).kap(0, 10, 3, 0, -4, 3, DERI).kap(-1, -6, .7, -1, -12, .7, KAR).kap(1.6, -6, .7, 1.6, -13, .7, KAR).geri();
    if (o.sirt) { S.kutu(nx - 13, ny + 1, 8, 17, "#8d9cba"); S.kap(nx - 9, ny + 5, 1.4, nx - 9, ny + 14, 1.4, ISIK[s], { ton: 1, ek: 1 }); }
    // arka kol
    if (o.kalkan) kol(S, nx + 1, ny + 5, .9, .3, kc, o.ten, eld, { ton: -1 }); else if (!ates) kol(S, nx + 1, ny + 4, 1.7 + t0 * .6, 1.2 + t0 * .5, kc, o.ten, eld, { ton: -1 });
    // bacaklar
    if (otur) { S.kap(1, H, 4.6, 10, H + 6, 4, o.alt); S.kap(10, H + 6, 3.8, 8, H + 17, 2.8, o.bot || o.ten); S.kap(7, H + 18, 2.4, 12, H + 18.4, 1.9, o.bot || o.ten); }
    else { const a = yur ? sin(F) * .62 : -.2 - sal * .25, b = yur ? sin(F + PI) * .62 : .26 + sal * .22; bacak(S, ileri * .5 + 1, H, b, yur ? max(0, cos(F + PI)) * .95 : .06, o, 1); bacak(S, ileri * .5 - 1, H, a, yur ? max(0, cos(F)) * .95 : .06, o); }
    // gövde
    if (o.kuyruk && !otur) S.cok([nx - 8, H - 4, nx - 1, H - 4, -3, H + 11, -9, H + 9], kc);
    S.cok([nx - 7.6, ny + 1, nx + 6, ny + .4, ileri * .5 + 6.4, H + 1, ileri * .5 - 6.6, H + 1], o.ust, { pah: 4.4 });
    if (o.post) { S.cok([nx - 8, ny + 1, nx - 1, ny, ileri * .5 + 7, H - 2, ileri * .5 + 5, H + 5, ileri * .5 + 1, H + 2, ileri * .5 - 3, H + 6, ileri * .5 - 7, H + 2], o.ust); for (const [a, b] of [[-3, 7], [2, 13], [-4, 15]]) S.el(nx + a, ny + b, 1.6, 1.2, KOYUD, { ek: 1 }); }
    if (o.etek) { S.cok([ileri * .5 - 7, H - 3, ileri * .5 + 7, H - 3, ileri * .5 + 8.4 - t0, H + 9, ileri * .5 - 8.4 - t0, H + 9], o.etek); for (const a of [-3.6, .4, 4]) S.kap(ileri * .5 + a, H - 1, .5, ileri * .5 + a * 1.2 - t0, H + 8, .5, KOYU[s], { ek: 1 }); }
    if (o.zirh && o.ust === DEMIR) S.cok([nx - 5, ny + 3, nx + 5, ny + 2.6, nx + 4, H - 4, nx - 5, H - 4], T, { pah: 1 });
    if (o.yelek) { S.cok([nx - 7, ny + 2, nx + 6, ny + 1.6, ileri * .5 + 6, H - 3, ileri * .5 - 6.4, H - 3], o.yelek); for (const a of [-4, 1]) S.kutu(nx + a, ny + 9, 4, 5, o.yelek, { ton: 1 }); }
    if (o.capraz) { S.kap(nx - 5, ny + 2, 1.1, nx + 4, H - 3, 1.1, "#ffffff", { ek: 1 }); S.kap(nx + 4, ny + 2, 1.1, nx - 5, H - 3, 1.1, "#ffffff", { ek: 1 }); }
    if (o.omuz || o.sirt) { S.cok([nx - 5, ny + 4, nx + 5, ny + 3, nx + 3, ny + 12, nx - 3, ny + 12], T, { pah: 1.4 }); S.el(nx + 1, ny + 7, 1.7, 1.7, ISIK[s], { ton: 1, ek: 1 }); }
    S.kap(ileri * .5 - 6, H - 2, 1.5, ileri * .5 + 6, H - 2, 1.5, o.post ? KOYUD : o.yelek ? SIYAH : DERI); S.el(ileri * .5 + 2, H - 2, 1.6, 1.6, ALTIN, { ek: 1 }); if (o.yelek) S.kutu(nx - 8, ny + 4, 3.4, 3.4, T, { ek: 1 });
    kafa(S, o, s, nx + 2, ny - 9);
    // silah kolu
    const omx = nx - 1.5, omy = ny + 4;
    if (o.el === "yay") { const c = k >= 0 ? (k < .5 ? k * 2 : 0) : .25; const [hx, hy] = kol(S, omx + 3, omy, -.05, -.05, kc, o.ten, null, { ton: -1 }); S.kap(hx + 4, hy, 1.7, hx, hy - 17, 1, AHSAP); S.kap(hx + 4, hy, 1.7, hx, hy + 17, 1, AHSAP); const g = hx - c * 13; S.kap(hx, hy - 17, .5, g, hy, .5, KAR, { ek: 1 }); S.kap(hx, hy + 17, .5, g, hy, .5, KAR, { ek: 1 }); if (k < .5) { S.kap(g, hy, .7, hx + 11, hy, .7, AHSAP); S.cok([hx + 10, hy - 2, hx + 15, hy, hx + 10, hy + 2], "#d6dce6", { pah: 0 }); } const e = [(omx + g) / 2 - 3, omy + 5]; S.kap(omx, omy, 3.8, e[0], e[1], 3, kc); S.kap(e[0], e[1], 2.8, g, hy, 2.4, o.ten); S.el(g, hy, 2.7, 2.6, o.ten); }
    else if (o.el === "sapan") { const d = (k >= 0 ? k : (p.f || p.t * 6) / (PI * 2)) * PI * 2, [hx, hy] = kol(S, omx, omy, -1.1, -1.4, kc, o.ten, null), a = k >= 0 ? -2.4 + min(1, k * 1.6) * 2.6 : -2.2 + sin(d) * .7; S.kap(hx, hy, .7, hx + cos(a) * 15, hy + sin(a) * 15, .7, KAR, { ek: 1 }); S.el(hx + cos(a) * 16, hy + sin(a) * 16, 3.2, 2.8, "#8d857c"); S.el(ileri - 7, H + 2, 3.6, 4.4, DERI); }
    else if (ates) { const g = k >= 0 ? -sin(min(1, k * 1.4) * PI) * 4 : 0, a = -.04; kol(S, omx + 5, omy + 1, .5, -.1, kc, o.ten, eld, { ton: -1 }); S.it(omx + 13 + g, omy + 2, a); silah(S, o.el, s, k); if (k >= 0 && k < .35 && o.el !== "arbalet" && o.el !== "lazer") { S.el(32, -2.4, 6, 3.4, "#ffb52e", { duz: 1, ek: 1 }); S.el(31, -2.4, 3.4, 2, "#fff6c8", { duz: 1, ton: 2, ek: 1 }); } S.geri(); kol(S, omx, omy, 1.1, -.25, kc, o.ten, eld); }
    else { let a = o.el === "mizrak" || o.el === "sungu" ? -.12 : -.9; let a1 = .9, a2 = -.2; if (k >= 0) { if (o.el === "mizrak" || o.el === "sungu") { const it = sin(k * PI); a1 = 1.5 - it * 1.4; a2 = .1 - it * .1; a = -.12 + it * .1; } else { const q = k < .35 ? k / .35 : 1 - (k - .35) / .65, d = k < .35 ? -2.5 * q : -2.5 + (1 - q) * 3.3; a1 = d + .5; a2 = d + .1; a = d - .1; } } else if (yur) { a1 += t0 * .18; a += t0 * .08; }
      const ex = omx + cos(a1) * 9 + cos(a2) * 8.4, ey = omy + sin(a1) * 9 + sin(a2) * 8.4; S.it(ex, ey, a); silah(S, o.el, s, k); S.geri(); kol(S, omx, omy, a1, a2, kc, o.ten, eld); if (o.el === "sungu") kol(S, omx + 5, omy + 1, .5, -.2, kc, o.ten, null); }
    if (o.omuz) { S.el(omx, omy - 1, 5.4, 4.6, "#e6edf9"); S.kap(omx - 3, omy + 1, .8, omx + 4, omy + 1, .8, T, { ek: 1 }); }
    if (o.kalkan === "yuvarlak") { S.el(nx + 11, ny + 12, 8, 11.5, ALTIN); S.el(nx + 11.6, ny + 12, 5.6, 8.8, T); S.el(nx + 12, ny + 12, 2.2, 3.2, ALTIN); }
    if (o.kalkan === "damla") { S.cok([nx + 3, ny + 1, nx + 18, ny + 1, nx + 18, ny + 13, nx + 10.6, ny + 25, nx + 3, ny + 13], DEMIR); S.cok([nx + 5, ny + 3, nx + 16, ny + 3, nx + 16, ny + 12, nx + 10.6, ny + 21, nx + 5, ny + 12], T, { pah: 1.6 }); S.kap(nx + 10.6, ny + 5, 1, nx + 10.6, ny + 18, 1, "#ffffff", { ek: 1 }); S.kap(nx + 6.4, ny + 9, 1, nx + 15, ny + 9, 1, "#ffffff", { ek: 1 }); }
  }

  // ---- dört ayaklılar ----
  function ayak(S, x, y, F, faz, u1, u2, r, c, toy, t) { const a = F == null ? .04 : sin(F + faz) * .42, d = F == null ? .05 : max(0, cos(F + faz)) * .7, kx = x + sin(a) * u1, ky = y + cos(a) * u1, b = a - d, fx = kx + sin(b) * u2, fy = ky + cos(b) * u2; S.kap(x, y, r * 1.35, kx, ky, r, c, t); S.kap(kx, ky, r, fx, fy, r * .82, c, t); S.kap(fx - 1, fy + .6, r * .92, fx + 2, fy + .8, r * .84, toy, t); }
  function at(S, s, p, c, yele, zirh) {
    const F = p.f, z = F == null ? 0 : sin(F * 2) * 1.4, T = TAKIM[s], y = -37 + z; const g = { ton: -1 };
    ayak(S, -17, y + 6, F, .5, 15, 14, 3, c, SIYAH, g); ayak(S, 17, y + 6, F, 3.6, 15, 14, 2.8, c, SIYAH, g);
    S.kap(-26, y - 6, 2.6, -33, y + 6 + z, 4, yele); S.kap(-33, y + 6 + z, 4, -34, y + 18, 1.4, yele, { ek: 1 });
    S.kap(-16, y, 11.5, 14, y, 10.5, c); S.el(-18, y - 1, 11, 11.6, c, { ek: 1 }); S.kap(16, y - 4, 9, 29, y - 21, 6, c, { ek: 1 });
    for (let i = 0; i < 5; i++) S.kap(15 + i * 3, y - 10 - i * 4, 2.4, 9 + i * 3, y - 9 - i * 4 + 4, 1.4, yele, { ek: 1 });
    S.kap(30, y - 23, 5.6, 43, y - 16, 3.8, c); S.kap(27, y - 28, 2, 28, y - 33, 1, c); S.el(42, y - 14.6, 3.4, 2.8, c, { ton: -1, ek: 1 }); S.el(33, y - 24, 1.3, 1.4, "#14121a", { duz: 1, ton: -3, ek: 1 }); S.kap(32, y - 28, 1, 38, y - 14, 1, DERI, { ek: 1 }); S.kap(38, y - 14, .8, 14, y - 14, .8, DERI, { ek: 1 });
    ayak(S, -15, y + 5, F, 3.6, 16, 14, 3.2, c, SIYAH); ayak(S, 15, y + 5, F, .5, 16, 14, 3, c, SIYAH);
    if (zirh === 1) { S.cok([-29, y - 8, 20, y - 9, 24, y + 9, 15, y + 17, 4, y + 12, -8, y + 17, -20, y + 12, -29, y + 15], T); S.kap(-28, y + 12, 1.1, -20, y + 10, 1.1, ALTIN, { ek: 1 }); S.kap(-20, y + 10, 1.1, -8, y + 14.6, 1.1, ALTIN, { ek: 1 }); S.kap(-8, y + 14.6, 1.1, 4, y + 10, 1.1, ALTIN, { ek: 1 }); S.kap(4, y + 10, 1.1, 15, y + 14, 1.1, ALTIN, { ek: 1 }); S.cok([28, y - 29, 38, y - 24, 44, y - 15, 38, y - 13], DEMIR); S.kap(16, y - 7, 8, 24, y - 18, 6, DEMIR); }
    else { S.cok([-13, y - 11, 8, y - 11, 10, y + 5, -14, y + 5], T); S.kap(-13, y + 3.6, 1, 9, y + 3.6, 1, ALTIN, { ek: 1 }); }
    S.kap(-9, y - 11, 3.4, 4, y - 12, 2.6, DERI); return y;
  }
  function mamut(S, s, p, fil) {
    const F = p.f, k = p.k, v = k >= 0 ? sin(k * PI) : 0, z = F == null ? 0 : sin(F * 2) * 1.2, c = fil ? "#8e94a2" : "#7c4b2a", c2 = fil ? "#a9afbc" : "#9a6238", T = TAKIM[s], y = -40 + z, g = { ton: -1 }, tir = fil ? "#e9dfc8" : "#5a3620";
    ayak(S, -20, y + 12, F, .4, 14, 12, 6.4, c, tir, g); ayak(S, 14, y + 12, F, 3.5, 14, 12, 6, c, tir, g); S.kap(-33, y - 8, 1.6, -38, y + 8, 1.3, c); S.el(-38, y + 10, 2, 3, fil ? SIYAH : KOYUD);
    S.kap(-16, y - 2, 19, 10, y - 5, 18, c); S.el(-18, y, 18, 18.6, c, { ek: 1 });
    if (!fil) { S.kap(-26, y - 17, 6, 6, y - 24, 7, c2); for (let i = 0; i < 12; i++) { const x = -32 + i * 4.6, b = y + 11 + (i % 3) * 3 - abs(i - 5) * .4; S.kap(x, y + 6, 2.8, x - 2, b + 5, .9, i % 2 ? c : "#643a1f", { ek: 1 }); } }
    ayak(S, -17, y + 11, F, 3.5, 15, 12, 6.8, c, tir); ayak(S, 17, y + 11, F, .4, 15, 12, 6.4, c, tir);
    // baş
    const hx = 30 + v * 5, hy = y - 13 - v * 3; S.kap(12, y - 8, 14, hx, hy, 12.5, c, { ek: 1 }); S.el(hx + 1, hy, 13, 13.6, c, { ek: 1 }); if (!fil) { S.el(hx - 2, hy - 11, 10, 7, c2); for (let i = 0; i < 5; i++) S.kap(hx - 8 + i * 3.4, hy - 10, 2.4, hx - 9 + i * 3.6, hy - 3 + i % 2 * 2, .8, "#643a1f", { ek: 1 }); }
    const u = v * 16; S.kap(hx + 11, hy + 3, 6, hx + 17 + u * .3, hy + 15 - u * .5, 4.6, c); S.kap(hx + 17 + u * .3, hy + 15 - u * .5, 4.6, hx + 16 + u * .8, hy + 27 - u, 3.4, c, { ek: 1 }); S.kap(hx + 16 + u * .8, hy + 27 - u, 3.3, hx + 20 + u, hy + 32 - u * 1.4, 2.6, c, { ek: 1 }); for (let i = 0; i < 4; i++) S.kap(hx + 12 + i * 1.4, hy + 9 + i * 4 - u * .2 * i, .5, hx + 19 + i * .6, hy + 8 + i * 4 - u * .2 * i, .5, KOYUD, { ek: 1, saydam: .5 });
    S.kap(hx + 7, hy + 11, 3, hx + 17, hy + 19 - v * 4, 2.6, "#f3ead6"); S.kap(hx + 17, hy + 19 - v * 4, 2.6, hx + 30, hy + 13 - v * 8, 1.1, "#f3ead6", { ek: 1 });
    S.el(hx + 7, hy - 2, 1.8, 2, "#14121a", { duz: 1, ton: -3, ek: 1 }); S.p(hx + 7.4, hy - 3, "#ffffff"); S.el(hx - 7, hy + 1, fil ? 9 : 7, fil ? 12 : 8.6, c2, { a: .2 }); if (fil) S.el(hx - 6, hy + 2, 5.6, 8.4, "#b98f8f", { a: .2, ek: 1, ton: -1 });
    if (fil) { S.cok([-30, y - 14, 10, y - 17, 14, y + 6, -31, y + 8], T); S.kap(-31, y + 6, 1.3, 14, y + 4, 1.3, ALTIN, { ek: 1 }); S.cok([-25, y - 40, 7, y - 41, 5, y - 17, -23, y - 16], AHSAP); for (const a of [-17, -9, -1]) S.kap(a, y - 39, .7, a + .4, y - 17, .7, KOYUD, { ek: 1 }); S.kap(-26, y - 40, 2, 8, y - 41, 2, "#6b4222"); S.cok([-24, y - 33, 6, y - 34, 6, y - 27, -23, y - 26], T); S.el(-9, y - 30, 2.6, 2.6, ALTIN); }
    else { S.cok([-26, y - 20, 4, y - 23, 10, y - 2, 4, y + 3, -8, y, -20, y + 4, -30, y - 1], T); S.kap(-29, y - 2, 1.2, -20, y + 1.6, 1.2, KAR, { ek: 1 }); S.kap(-20, y + 1.6, 1.2, 8, y - 2, 1.2, KAR, { ek: 1 }); for (const a of [-20, -10, 0]) S.cok([a - 3, y - 8, a, y - 14, a + 3, y - 8], KAR, { pah: 0 }); }
    return y;
  }
  function binici(S, o, s, p, x, y, sirtta) { S.it(x, y); insan(S, { ...o }, s, { f: null, k: p.k, t: p.t }, 1); S.geri(); }

  const BUYUK = {
    2: (S, s, p) => mamut(S, s, p, 0),
    3(S, s, p) { // dinozor + binici
      const F = p.f, v = p.k >= 0 ? sin(p.k * PI) : 0, z = F == null ? 0 : abs(sin(F)) * 2, c = "#4a9a3a", k = "#2e6b2a", b = "#cfe08a", y = -46 - z, T = TAKIM[s];
      S.kap(-20, y + 4, 9, -42, y - 2 + z, 5, c); S.kap(-42, y - 2 + z, 5, -60, y - 9 + z * 2, 1.4, c, { ek: 1 });
      ayak(S, 2, y + 12, F, 3.14, 17, 16, 5, c, k, { ton: -1 }); S.kap(-14, y + 2, 14, 12, y - 6, 13, c); S.kap(-10, y + 9, 8, 13, y + 2, 8, b, { ek: 1 }); for (let i = 0; i < 6; i++) S.kap(-46 + i * 9, y - 5 - i * 1.6, 1.4, -44 + i * 9, y + 2 - i, .9, k, { ek: 1 });
      ayak(S, -4, y + 11, F, 0, 18, 16, 6, c, k); const hx = 32 + v * 8, hy = y - 30 + v * 7; S.kap(16, y - 9, 11, hx - 6, hy + 4, 8.4, c, { ek: 1 }); S.kap(18, y - 2, 6, hx - 1, hy + 9, 4.6, b, { ek: 1 });
      const ag = v * 6; S.cok([hx - 2, hy + 5, hx + 22, hy + 6 + ag, hx + 20, hy + 11 + ag, hx - 2, hy + 12], k); S.cok([hx, hy + 4, hx + 21, hy + 4, hx + 20, hy + 7 + ag * .6, hx, hy + 8], "#7a2230", { ek: 1 }); S.cok([hx - 9, hy - 6, hx + 2, hy - 11, hx + 14, hy - 8, hx + 25, hy - 3, hx + 24, hy + 5, hx - 6, hy + 7], c); for (let i = 0; i < 5; i++) S.cok([hx + 6 + i * 4, hy + 4, hx + 9 + i * 4, hy + 4, hx + 7.6 + i * 4, hy + 8], "#ffffff", { pah: 0, ek: 1, ton: 1 });
      S.el(hx + 4, hy - 4, 3, 2.8, "#ffd23c", { ek: 1 }); S.kutu(hx + 4.4, hy - 6, 1.6, 4, "#14121a", { duz: 1, ton: -3, ek: 1 }); S.kap(hx, hy - 8.4, 1.5, hx + 8, hy - 7, 1.2, k, { ek: 1 }); S.p(hx + 22, hy - 1, "#14121a", 0); S.kap(14, y - 1, 2.6, 23, y + 6, 1.8, c); S.kap(23, y + 6, 1.6, 27, y + 3, 1, k);
      S.cok([-14, y - 11, 5, y - 17, 9, y - 3, -12, y + 5], T); S.kap(-12, y + 3, 1, 8, y - 4, 1, ALTIN, { ek: 1 }); binici(S, INSAN[0][0], s, p, -6, y - 1);
    },
    12: (S, s, p) => { const y = -40; S.it(-14, y - 24); insan(S, { ...INSAN[1][1], sadak: 0 }, s, { f: null, k: p.k, t: p.t }, 1); S.geri(); mamut(S, s, p, 1); },
    13(S, s, p) { // savaş arabası
      const F = p.f || 0, T = TAKIM[s]; S.it(28, 0, 0, .86, .86); at(S, s, { f: p.f, k: -1 }, "#8a5630", "#3b2415", 0); S.geri();
      S.kap(-20, -20, 1.6, 26, -28, 1.4, AHSAP); S.it(-32, -13); insan(S, { ...INSAN[1][0], kalkan: 0 }, s, { f: null, k: p.k, t: p.t }, 0); S.geri(); S.cok([-52, -36, -46, -39, -24, -38, -17, -26, -19, -14, -50, -14], ALTIN); S.cok([-48, -33, -26, -34, -21, -25, -23, -18, -47, -18], T, { pah: 1.6 }); S.el(-35, -26, 4, 4, ALTIN); S.kap(-53, -37, 1.8, -24, -39, 1.8, "#a87418");
      S.el(-35, -13, 13, 13, AHSAP); S.el(-35, -13, 10, 10, "#c79a5c", { ton: -2 }); for (let i = 0; i < 4; i++) { const a = F * .8 + i * PI / 4; S.kap(-35 + cos(a) * 10, -13 + sin(a) * 10, 1.2, -35 - cos(a) * 10, -13 - sin(a) * 10, 1.2, AHSAP, { ek: 1 }); } S.el(-35, -13, 3.2, 3.2, ALTIN);
    },
    22(S, s, p) { const y = at(S, s, p, "#e6e0d4", "#b9ae9c", 1), v = p.k >= 0 ? sin(p.k * PI) * 13 : 0; S.kap(-18 + v, y - 24, 1.7, 52 + v, y - 20, 1.6, KAR); for (let i = 0; i < 5; i++) S.kap(-6 + i * 11 + v, y - 24.6 + i * .6, 1.4, -2 + i * 11 + v, y - 21.8 + i * .6, 1.4, TAKIM[s], { ek: 1 }); S.cok([52 + v, y - 23.6, 64 + v, y - 19.4, 52 + v, y - 16.4], "#d6dce6"); S.it(-3, y + 1); insan(S, { ...INSAN[2][0], el: "yok" }, s, { f: null, k: -1 }, 1); S.geri(); S.kap(2, y - 27, 3.4, 10 + v * .5, y - 21, 2.8, DEMIR); S.el(12 + v * .7, y - 22, 3, 3, KDEMIR); S.cok([12 + v, y - 30, 17 + v, y - 22, 12 + v, y - 14], DEMIR); },
    23(S, s, p) { // ejderha
      const kn = sin(p.t * 7), v = p.k >= 0 ? sin(p.k * PI) : 0, c = "#c23134", k = "#7d1a24", b = "#f2b46a", T = TAKIM[s];
      const kanat = (dx, t) => { const u = kn * 20; S.cok([-4 + dx, -34, -26 + dx, -62 - u, -44 + dx, -52 - u * .9, -36 + dx, -44 - u * .4, -34 + dx, -36 - u * .2, -22 + dx, -34, -14 + dx, -27], k, t); S.kap(-4 + dx, -34, 2.6, -26 + dx, -62 - u, 1.8, c, t); S.kap(-26 + dx, -62 - u, 1.6, -44 + dx, -52 - u * .9, .9, c, { ...t, ek: 1 }); S.kap(-26 + dx, -60 - u, .9, -34 + dx, -37 - u * .2, .7, c, { ...t, ek: 1 }); S.kap(-25 + dx, -60 - u, .9, -21 + dx, -35, .7, c, { ...t, ek: 1 }); };
      kanat(12, { ton: -1 }); S.kap(-18, -25, 8, -38, -20 + kn * 2, 5, c); S.kap(-38, -20 + kn * 2, 5, -58, -28 + kn * 4, 1.8, c, { ek: 1 }); S.cok([-57, -30 + kn * 4, -70, -38 + kn * 4, -66, -27 + kn * 4, -70, -19 + kn * 4, -57, -25 + kn * 4], k);
      S.kap(-10, -17, 4, -14, -8, 2.6, c, { ton: -1 }); S.kap(10, -18, 3.6, 8, -9, 2.4, c, { ton: -1 }); S.kap(-12, -26, 13, 12, -29, 11, c); S.kap(-12, -19, 7, 13, -22, 7, b, { ek: 1 }); for (let i = 0; i < 5; i++) S.kap(-13 + i * 6, -22, .6, -12 + i * 6, -13 - i * .4, .6, "#b8743a", { ek: 1 });
      for (let i = 0; i < 6; i++) S.cok([-24 + i * 7, -36 - i * .8, -20 + i * 7, -44 - i * .6, -17 + i * 7, -36.6 - i * .8], b, { pah: 0 }); S.kap(14, -33, 8, 28, -48, 6, c, { ek: 1 }); S.kap(18, -28, 4.4, 31, -44, 3.6, b, { ek: 1 });
      const hx = 32, hy = -52, ag = v * 7; S.kap(hx - 4, hy - 6, 2, hx - 15, hy - 15, .8, b); S.kap(hx, hy - 7, 1.8, hx - 8, hy - 18, .7, b); S.cok([hx, hy + 3, hx + 21, hy + 4 + ag, hx + 19, hy + 9 + ag, hx, hy + 9], k); S.cok([hx - 7, hy - 5, hx + 3, hy - 9, hx + 13, hy - 6, hx + 25, hy - 3, hx + 25, hy + 3, hx - 3, hy + 7], c); for (let i = 0; i < 4; i++) S.cok([hx + 9 + i * 4, hy + 2.6, hx + 12 + i * 4, hy + 2.6, hx + 10.5 + i * 4, hy + 6], "#ffffff", { pah: 0, ek: 1, ton: 1 }); S.el(hx + 5, hy - 3, 2.6, 2.4, "#ffe04a", { ek: 1, ton: 1 }); S.kutu(hx + 5.4, hy - 5, 1.4, 4, "#14121a", { duz: 1, ton: -3, ek: 1 });
      S.cok([-12, -39, 6, -41, 9, -25, -11, -23], T); S.kap(-11, -24.6, 1, 8, -26.6, 1, ALTIN, { ek: 1 }); kanat(0); if (v) for (let i = 0; i < 4; i++) S.el(hx + 28 + i * 5, hy + 5 + i, 3 + i * 1.3, 2.6 + i, i % 2 ? "#ff7a1c" : "#ffcf3c", { duz: 1, ek: 1 });
    },
    32(S, s, p) { const y = at(S, s, p, "#4a3022", "#1f1512", 0); S.it(-3, y + 1); insan(S, { ust: DEMIR, alt: KAR, bot: SIYAH, ten: TEN, kafa: "miğfer1", el: "kilic", zirh: 1 }, s, { f: null, k: p.k }, 1); S.geri(); },
    33(S, s, p) { // sahra topu + topçu
      const F = p.f || 0, g = p.k >= 0 ? -sin(min(1, p.k * 1.5) * PI) * 7 : 0, T = TAKIM[s]; S.it(-36, 0); insan(S, { ...INSAN[3][1], el: "yok" }, s, { f: p.f, k: -1 }); S.geri(); S.cok([-34, -8, -8, -20, -2, -14, -30, -3], AHSAP); S.it(g, 0); S.el(-15, -26, 4, 4, "#8a5a1e"); S.kap(-10, -26, 8, 32, -34, 5.6, "#b9812c"); S.kap(-9, -26, 8.4, -6, -26.6, 8.4, "#d9a23c"); S.kap(10, -30, 7, 12, -30.4, 7, "#d9a23c"); S.kap(32, -34, 7, 34, -34.4, 7, "#d9a23c"); S.el(38, -35.4, 2.4, 4.6, SIYAH, { duz: 1, ton: -2, a: -.2 }); if (p.k >= 0 && p.k < .4) { S.el(50, -38, 10, 7, "#ffb52e", { duz: 1, ek: 1 }); S.el(47, -37, 6, 4, "#fff6c8", { duz: 1, ton: 2, ek: 1 }); } S.geri();
      S.cok([-12, -24, 8, -27, 12, -18, -10, -14], T); S.el(0, -15, 15, 15, AHSAP); S.el(0, -15, 11.6, 11.6, "#3a2a24", { ton: -1 }); for (let i = 0; i < 5; i++) { const a = F * .8 + i * PI / 5; S.kap(cos(a) * 12, -15 + sin(a) * 12, 1.5, -cos(a) * 12, -15 - sin(a) * 12, 1.5, AHSAP, { ek: 1 }); } S.el(0, -15, 3.8, 3.8, "#d9a23c");
    },
    42(S, s, p) { // tank
      const F = p.f || 0, g = p.k >= 0 ? -sin(min(1, p.k * 1.6) * PI) * 6 : 0, c = "#66793f", T = TAKIM[s]; S.kap(-36, -10, 10, 36, -10, 10, "#33332c"); for (let i = 0; i < 6; i++) { S.el(-32 + i * 12.8, -9.4, 6.6, 6.6, "#565a48"); S.el(-32 + i * 12.8, -9.4, 2.4, 2.4, "#8a8f74"); const a = F * 1.2 + i; S.p(-32 + i * 12.8 + cos(a) * 4.4, -9.4 + sin(a) * 4.4, "#1d1d18", 1); }
      for (let i = 0; i < 18; i++) S.kutu(-42 + (i * 5 + F * 4 % 5), -20.4, 2.4, 2.2, "#4a4a40", { ek: 1 }); S.cok([-46, -22, -40, -34, 32, -36, 47, -25, 44, -17, -44, -17], c); S.cok([-42, -20, 42, -20, 40, -14, -41, -14], c, { ton: -1 }); S.kutu(-36, -31, 13, 6, "#4f5f30"); S.kap(-34, -28, .7, -25, -28, .7, "#2e3820", { ek: 1 });
      S.it(g, 0); S.kap(16, -43, 3.2, 54, -46, 2.7, "#56673a"); S.kap(52, -46, 3.8, 57, -46.4, 3.8, "#4a5930"); if (p.k >= 0 && p.k < .35) { S.el(68, -47, 10, 6.4, "#ffb52e", { duz: 1, ek: 1 }); S.el(65, -47, 6, 3.6, "#fff6c8", { duz: 1, ton: 2, ek: 1 }); } S.geri();
      S.cok([-24, -36, -20, -50, 6, -53, 20, -46, 20, -36], c, { pah: 4 }); S.el(-8, -53, 7, 3.4, "#4f5f30"); S.kap(-20, -50, .7, -26, -74, .6, SIYAH); S.cok([-26, -74, -14, -71, -26, -67], T, { pah: 0 }); S.cok([-15, -47, -4, -48, -4, -40, -15, -40], T, { pah: 1.2 }); S.cok([-9.6, -47, -8, -44, -5, -44, -7.4, -42.4, -6.6, -40.4, -9.6, -41.6, -12.6, -40.4, -11.6, -42.4, -14, -44, -11, -44], "#ffffff", { pah: 0, ek: 1 }); S.el(39, -27, 2.6, 2.6, "#ffe9a0", { ton: 1 });
    },
    43(S, s, p) { // helikopter
      const c = "#5d7040", T = TAKIM[s], r = p.t * 26, v = p.k >= 0 ? 1 : 0; S.kap(-22, -30, 5, -58, -36, 2.6, c); S.cok([-54, -36, -64, -52, -57, -52, -47, -36], c); S.el(-60, -44, 9 * abs(cos(r)) + 1.4, 1.4, SIYAH, { a: r % 3, duz: 1, ton: -1 }); S.kap(-20, -8, 1.3, 26, -8, 1.3, SIYAH); S.kap(-8, -16, 1.1, -11, -8, 1.1, SIYAH); S.kap(14, -16, 1.1, 16, -8, 1.1, SIYAH);
      S.cok([-26, -38, -16, -46, 14, -46, 32, -34, 34, -24, 22, -16, -18, -16, -26, -24], c, { pah: 6 }); S.cok([12, -44, 30, -33, 31, -26, 14, -26], "#7fc4e8", { pah: 2, ton: 1 }); S.kap(20, -39, .8, 21, -26, .8, "#46542f", { ek: 1 }); S.cok([-26, -30, 12, -30, 14, -25, -25, -25], T, { pah: 1 }); S.kutu(-12, -42, 13, 11, "#46542f"); S.kutu(-10, -40, 9, 7, "#2b3322", { ek: 1 }); S.cok([-10, -46, -6, -53, 6, -53, 9, -46], "#4c5b34"); S.kap(-1, -53, 1.6, -1, -58, 1.6, SIYAH);
      const u = 46 * (0.35 + .65 * abs(cos(r))); S.kap(-1 - u, -59, 1.1, -1 + u, -59, 1.1, "#3a3c46", { duz: 1 }); S.kap(-1 - 48, -59.6, .6, -1 + 48, -59.6, .6, "#8a8f9c", { duz: 1, saydam: .4 }); S.kap(-2, -15, 4, 14, -15, 4, "#46542f"); for (const a of [-16.4, -13.4]) S.el(17, a, 1.4, 1.2, "#e2553a", { duz: 1, ek: 1 }); S.kap(24, -18, 1.2, 38, -17, 1.1, SIYAH); if (v && p.k < .4) S.el(22, -15, 6, 3.4, "#ffb52e", { duz: 1, ek: 1 });
    },
    52(S, s, p) { // mech
      const F = p.f, c = "#d3dcee", d = "#7d8cae", T = TAKIM[s], I = ISIK[s], z = F == null ? 0 : abs(sin(F)) * 2.4, y = -44 - z, g = p.k >= 0 ? -sin(min(1, p.k * 1.4) * PI) * 6 : 0;
      const bck = (x, faz, t) => { const a = F == null ? .1 : sin(F + faz) * .42, q = F == null ? .3 : .3 + max(0, cos(F + faz)) * .5, kx = x + sin(a) * 18, ky = y + 6 + cos(a) * 18, fx = kx - sin(q - a) * 18, fy = ky + cos(q - a) * 18; S.kap(x, y + 6, 6, kx, ky, 5, d, t); S.el(kx, ky, 5.6, 5.6, c, t); S.kap(kx, ky, 4.4, fx, fy, 5, c, t); S.cok([fx - 9, fy + 3, fx + 12, fy + 3, fx + 14, fy + 8, fx - 10, fy + 8], d, t); };
      S.kap(-14, y - 26, 5, -20, y - 6, 5, d, { ton: -1 }); bck(4, 3.14, { ton: -1 }); bck(-5, 0); S.kutu(-12, y - 2, 24, 9, d); S.cok([-20, y - 32, -12, y - 42, 12, y - 42, 22, y - 30, 17, y - 3, -16, y - 3], c, { pah: 6 }); S.cok([-3, y - 38, 13, y - 37, 19, y - 28, 15, y - 22, -2, y - 23], I, { ton: 1, pah: 2 }); S.kap(1, y - 34, .9, 8, y - 34, .9, "#ffffff", { ek: 1, ton: 2 });
      S.cok([-16, y - 19, 18, y - 19, 17, y - 12, -15, y - 12], T, { pah: 1.4 }); for (const a of [-10, -3, 4]) S.kap(a, y - 8.6, 1, a + 4, y - 8.6, 1, d, { ek: 1 }); S.kap(-12, y - 42, 1, -15, y - 56, .8, d); S.el(-15, y - 57, 2, 2, I, { ton: 1 });
      S.it(g, 0); S.kap(4, y - 24, 6, 14, y - 14, 5, d); S.cok([10, y - 22, 36, y - 23, 40, y - 17, 36, y - 9, 12, y - 9], c); S.kap(36, y - 16, 4, 50, y - 16, 3.2, d); S.kap(18, y - 16, 1.4, 34, y - 16.4, 1.4, I, { ton: 1, ek: 1 }); S.el(51, y - 16, 2.4, 3.2, I, { ton: 1 }); if (p.k >= 0 && p.k < .4) S.el(58, y - 16, 8, 6, I, { duz: 1, ton: 1, ek: 1 }); S.geri(); S.el(2, y - 27, 9, 8, c); S.kap(-3, y - 25, 1.2, 7, y - 25, 1.2, T, { ek: 1 });
    },
    53(S, s, p) { // uzay gemisi
      const T = TAKIM[s], I = ISIK[s], t = p.t; S.cok([-13, -16, 13, -16, 22, 6, -22, 6], I, { duz: 1, ek: 1, isin: 80 }); S.el(0, -42, 19, 17, I, { ton: 1 }); S.el(-6, -48, 5, 4, "#ffffff", { ek: 1, ton: 2, saydam: .7 }); S.el(3, -36, 5, 6, "#5fbf5a"); S.el(4, -42, 5.4, 5, "#5fbf5a"); for (const a of [2, 6.6]) S.el(a, -42, 1.5, 2, "#14121a", { duz: 1, ton: -3, ek: 1 });
      S.el(0, -24, 46, 11, "#c9d4ea"); S.el(0, -30, 34, 6.6, "#e8eefb"); S.kap(-36, -24, 1.8, 36, -24, 1.8, T, { ek: 1 }); for (let i = 0; i < 7; i++) { const a = -36 + i * 12, on = (Math.floor(t * 6) + i) % 3 === 0; S.el(a, -20 + abs(i - 3) * -1.1, 2.6, 2, on ? "#fff3a8" : I, { ton: on ? 2 : -1 }); } S.el(0, -14, 15, 4.6, "#7d8cae"); S.el(0, -11.6, 9, 3, I, { ton: 1 }); if (p.k >= 0 && p.k < .5) S.el(0, -8, 11, 6, "#ffffff", { duz: 1, ton: 2, ek: 1 });
    }
  };
  function ciz(S, cag, tur, s, p) { if (tur < 2) insan(S, INSAN[cag][tur], s, p); else BUYUK[cag * 10 + tur](S, s, p); }
  // tuval boyu: [genişlik, yükseklik, orijin x, orijin y]
  const BOY = (cag, tur) => tur < 2 ? [120, 100, 48, 92] : [176, 172, 84, 160];
  window.CaglarAsker = { ciz, BOY, TAKIM, KOYU, ISIK, INSAN, insan };
})();
