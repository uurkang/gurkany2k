// RULO RİTMİ sesleri (DOM'suz): 1997 konsol oyunu havası. Çalgılar bir kez düşük kalitede (22 kHz, 12 bit) örnek olarak üretilir,
// notalar o örneğin perdesi kaydırılarak çalınır (o dönemin yöntemi), üstüne kısa yankı biner. Hazır ses dosyası kullanılmaz.
// RitimSes(ac, cikis) → {hazirla([[ad, nota]]), cal(ad, nota, an, süre, ses, yol), vur(tür, an, ses, yol), yol(yankı)}
window.RitimSes = function (ac, cikis) {
  "use strict";
  const SR = 22050, TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12), sin = Math.sin, exp = Math.exp;
  let tohum = 7; const rast = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 1073741824 - 1; };
  function ornek(sn, fn, tepe = .9) {
    const N = Math.round(SR * sn), b = ac.createBuffer(1, N, SR), d = b.getChannelData(0); fn(d, N);
    let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(d[i])); const k = tepe / (m || 1);
    for (let i = 0; i < N; i++) d[i] = Math.round(d[i] * k * 2048) / 2048; return b;
  }
  // sönen sinüs: her örnekte sin/exp hesaplamak yerine döndürerek ilerler (telefonda çok daha hızlı)
  function ekle(d, N, w, a, faz, son) { let x = a * Math.cos(faz), y = a * sin(faz); const c = Math.cos(w) * son, s = sin(w) * son; for (let i = 0; i < N; i++) { d[i] += y; const t = x * c - y * s; y = x * s + y * c; x = t; } }
  const kismi = (d, N, f, L, vur = 0) => { // L: [kat, ses, sönme]
    for (const [k, a, s] of L) { const w = TAU * f * k / SR; if (f * k > SR * .46) continue; ekle(d, N, w, a, 0, exp(-s / SR)); }
    if (vur) for (let i = 0; i < SR * .02; i++) d[i] += vur * rast() * exp(-i / SR * 260);
    for (let i = 0; i < 30; i++) d[i] *= i / 30;
  };
  // [süre, üretici, bırakma, döngü]
  const CALGI = {
    piyano: [2.2, (d, N, f) => { const L = [], h = Math.sqrt(f / 260); for (let k = 1; k <= 14; k++) { const t = k * Math.sqrt(1 + .0004 * k * k), a = k ** -1.15 * (k % 7 ? 1 : .35); L.push([t, a, (1.1 + .55 * k) * h], [t * 1.0018, a * .6, (1 + .5 * k) * h]); } kismi(d, N, f, L, .35); }, .12],
    elektro: [3.6, (d, N, f) => { for (let i = 0; i < N; i++) { const t = i / SR, w = TAU * f * t; d[i] = sin(w + 1.5 * exp(-2.2 * t) * sin(w * 1.0009)) * exp(-.55 * t) + .55 * sin(w * 1.003) * exp(-.7 * t) + (f * 14 < 9500 ? .16 * sin(w * 14) * exp(-11 * t) : 0); } for (let i = 0; i < 40; i++) d[i] *= i / 40; }, .3],
    marimba: [.9, (d, N, f) => kismi(d, N, f, [[1, 1, 5.5], [2, .22, 9], [3.93, .5, 17], [9.2, .22, 40]], .3), .09],
    gitar: [1.3, (d, N, f) => { const P = SR / f, n = Math.floor(P), kes = P - n, h = new Float32Array(n + 1); let on = 0; for (let i = 0; i <= n; i++) h[i] = on = on * .45 + rast() * .55; let j = 0, y = 0; for (let i = 0; i < N; i++) { const a = h[j], b = h[(j + 1) % (n + 1)], v = a * (1 - kes) + b * kes; d[i] = v; y = (v + y) * .4985; h[j] = y; j = (j + 1) % (n + 1); } }, .1],
    bas: [1.6, (d, N, f) => { for (let i = 0; i < N; i++) { const t = i / SR, w = TAU * f * t; d[i] = (sin(w + 1.9 * exp(-7 * t) * sin(w)) + .3 * sin(2 * w) * exp(-3 * t)) * exp(-1.3 * t); } for (let i = 0; i < 30; i++) d[i] *= i / 30; }, .06],
    yayli: [1, (d, N, f) => { const F = Math.round(f); for (const [e, a] of [[0, 1], [-1, .8], [1, .8], [2, .5], [-2, .5]]) { const o = rast() * 3; for (let k = 1; k * F < 6500 && k < 24; k++) { const w = TAU * k * (F + e) / SR, g = a / k / (1 + (k * F / 2600) ** 2); ekle(d, N, w, g, o * k, 1); } } }, .28, true]
  };
  const BOLGE = [40, 52, 64, 76, 88], depo = {}, davul = {};
  const al = (ad, b) => { const [sn, fn] = CALGI[ad], f = CALGI[ad][3] ? Math.round(hz(b)) : hz(b); return depo[ad + b] ||= { b: ornek(sn, (d, N) => fn(d, N, f)), f }; };
  const bolge = n => BOLGE.reduce((a, x) => Math.abs(x - n) < Math.abs(a - n) ? x : a);
  const hazirla = L => { for (const [ad, n] of L) al(ad, bolge(n)); }; // [[çalgı, nota]]: sadece şarkının kullandığı bölgeler
  // davul örnekleri
  const D = {
    k: () => ornek(.3, (d, N) => { let w = 0; for (let i = 0; i < N; i++) { const t = i / SR; w += TAU * (48 + 130 * exp(-32 * t)) / SR; d[i] = sin(w) * exp(-11 * t) + rast() * .25 * exp(-300 * t); } }),
    s: () => ornek(.26, (d, N) => { let y = 0; for (let i = 0; i < N; i++) { const t = i / SR, r = rast(); y = y * .35 + r * .65; d[i] = (r - y * .4) * .8 * exp(-17 * t) + .6 * sin(TAU * 188 * t) * exp(-26 * t) + .3 * sin(TAU * 331 * t) * exp(-34 * t); } }),
    h: () => ornek(.07, (d, N) => { let o = 0; for (let i = 0; i < N; i++) { const r = rast(); d[i] = (r - o) * exp(-75 * i / SR); o = r; } })
  };
  // yankı: birbirini besleyen iki gecikme (o dönemin konsollarındaki gibi)
  const giris = ac.createGain(), L = ac.createDelay(.5), R = ac.createDelay(.5), gl = ac.createGain(), gr = ac.createGain(), sz = ac.createBiquadFilter(), bir = ac.createChannelMerger(2), don = ac.createGain();
  L.delayTime.value = .083; R.delayTime.value = .131; gl.gain.value = gr.gain.value = .46; sz.type = "lowpass"; sz.frequency.value = 3400; don.gain.value = .75;
  giris.connect(sz); sz.connect(L); L.connect(gl); gl.connect(R); R.connect(gr); gr.connect(sz); L.connect(bir, 0, 0); R.connect(bir, 0, 1); bir.connect(don); don.connect(cikis);
  function yol(yanki) { const g = ac.createGain(), y = ac.createGain(); y.gain.value = yanki; g.connect(cikis); g.connect(y); y.connect(giris); return g; }
  function cal(ad, n, an, sure, ses, y) {
    const s = al(ad, bolge(n)), [, , birak, dongu] = CALGI[ad], o = ac.createBufferSource(), e = ac.createGain(); an = Math.max(an, ac.currentTime);
    o.buffer = s.b; o.playbackRate.value = hz(n) / s.f; o.loop = !!dongu;
    if (dongu) { e.gain.setValueAtTime(0, an); e.gain.linearRampToValueAtTime(ses, an + Math.min(.07, sure * .4)); e.gain.setValueAtTime(ses, an + Math.max(.07, sure)); } else e.gain.setValueAtTime(ses, an);
    e.gain.setTargetAtTime(0, an + Math.max(.07, sure), birak / 3); o.connect(e); e.connect(y); o.start(an); o.stop(an + Math.max(.07, sure) + birak * 1.6); return { o, e };
  }
  function vur(t, an, ses, y) { const o = ac.createBufferSource(), e = ac.createGain(); o.buffer = davul[t] ||= D[t](); e.gain.value = ses; o.connect(e); e.connect(y); o.start(Math.max(an, ac.currentTime)); }
  return { hazirla, cal, vur, yol, davullar() { for (const t in D) davul[t] ||= D[t](); } };
};
