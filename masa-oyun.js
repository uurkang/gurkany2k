// MASA OYUNU ORTAK PARÇASI — Fayans Kıran ve Kâğıt Yılan aynı masada oynanır (rulet/blackjack ailesi: dönen zemin, ahşap ve altın çerçeve, siyah kutularda altın sayılar).
// MasaOyun.yap(ayar) → {init, mount, show, hide, onProfileChanged}. blackjack.js'teki OyunOrtak'ı kullanır.
(function () {
  "use strict";
  const O = window.OyunOrtak, tl = (n) => Math.round(n).toLocaleString("tr-TR"), TAU = Math.PI * 2;
  const CSS = `.mo-sahne{position:relative;overflow:hidden;overflow:clip;border:3px solid #10131f;border-radius:10px;background:#0c2b2e;color:#fff;font-family:'Space Mono',monospace;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.mo-zemin{position:absolute;inset:0;width:100%;height:100%}
  .mo-ic{position:relative;padding:10px 10px 12px;display:flex;flex-direction:column;align-items:center;gap:9px}.mo-ust{display:flex;gap:6px;width:var(--en);max-width:100%;font-size:12px}.mo-ust>div,.mo-dur{background:rgba(12,16,30,.86);border:2px solid rgba(255,255,255,.18);border-radius:8px;padding:5px 9px;min-width:0}.mo-ust>div:first-child{flex:1}.mo-ust b{display:block;font-size:18px;line-height:1.2;color:#ffe07a;font-variant-numeric:tabular-nums;white-space:nowrap}
  .mo-dur{flex:none;width:46px;color:#fff;font:700 15px 'Space Mono',monospace;cursor:pointer}.mo-cerceve{position:relative;box-sizing:border-box;width:var(--en);max-width:100%;padding:9px;border-radius:14px;box-shadow:0 0 0 2px #2a1208,0 8px 0 rgba(0,0,0,.35)}
  .mo-cerceve::before{content:"";position:absolute;inset:0;padding:9px;border-radius:14px;background:linear-gradient(100deg,#6b3416,#c07c3c 28%,#8a4a20 55%,#5a2b10);box-shadow:inset 0 2px 1px rgba(255,220,160,.55);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
  .mo-cam{position:relative;border-radius:6px;overflow:hidden;box-shadow:0 0 0 2px #e8c25a,0 0 0 3px #3b1a0c}.mo-tuval{display:block;width:100%;touch-action:none;outline:0}.mo-kapak{position:absolute;inset:0;overflow:auto;display:flex;background:rgba(8,10,22,.8);text-align:center;padding:10px}.mo-kapak[hidden]{display:none}.mo-kapak>div{margin:auto;width:100%;max-width:330px}
  .mo-buyuk{font-size:36px;font-weight:700;line-height:1.15;color:#ffe07a}.mo-rek{font-weight:700;color:#7dffb5;margin:4px 0}.mo-kapak h3{font-size:21px;font-weight:700;margin:0 0 8px}.mo-kapak p{font-size:14px;line-height:1.45;margin:6px 0 12px}
  .mo-b{border:0;border-radius:9px;min-height:48px;padding:8px 20px;font:700 15px 'Space Mono',monospace;color:#fff;background:#1f9d55;box-shadow:0 5px 0 rgba(0,0,0,.45);cursor:pointer}.mo-b.g{background:#4a5170}.mo-b:active{transform:translateY(4px);box-shadow:none}.mo-b:focus-visible,.mo-pul:focus-visible,.mo-dur:focus-visible{outline:3px solid #fff;outline-offset:2px}.mo-sira{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}
  .mo-ped{display:none;width:var(--en);max-width:100%;height:58px;border:2px dashed rgba(255,255,255,.4);border-radius:10px;background:rgba(12,16,30,.55);align-items:center;justify-content:center;font-size:13px;touch-action:none;text-align:center}@media(pointer:coarse){.mo-ped{display:flex}}@media(min-width:768px){.mo-sahne{--ek:216px}.mo-ust{scroll-margin-top:72px}}@media(max-width:360px){.mo-ust{gap:4px}.mo-ust>div{padding:5px 6px}.mo-ust b{font-size:14px}.mo-dur{width:42px}}
  .mo-pullar{display:grid;grid-template-columns:repeat(5,1fr);gap:8px 4px;justify-items:center;margin:0 0 14px}.mo-pul{width:42px;height:42px;border-radius:50%;border:4px dashed rgba(255,255,255,.92);background:var(--r);color:#fff;font:700 14px/1 'Space Mono',monospace;box-shadow:0 3px 0 rgba(0,0,0,.5);cursor:pointer;padding:0}.mo-pul:hover{filter:brightness(1.2)}.mo-pul:disabled{background:#2b2f42;border-color:#5a607c;color:#8f96b4;cursor:default;filter:none}
  .mo-yan{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px;margin-top:12px;color:#000;font-size:13px}.mo-yan ul{list-style:disc;padding-left:18px;line-height:1.6}.mo-kayit{display:flex;justify-content:space-between;gap:8px;padding:5px 8px}.mo-kayit.ben{background:#ffffcc}.mo-guc{display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:6px 10px}.mo-guc div{display:flex;align-items:center;gap:7px}.mo-guc canvas{flex:none;width:30px;height:30px}`;

  function yap(A) { // A: id, alan (users.{alan}), ad, W, H, palet(), ust: [[id, ad]], ciz(c, dt, t, e), guncelle(dt), kapak(durum), nasil, yanEk, yazUst(yaz), bas/oyna ...
    let api = null, root = null, cv = null, c = null, zemin = null, raf = 0, son = 0, gorunur = false, olcek = 1, dur = false, hafif = 0, ort = 16, agir = 0, sonuc = null, pal = null;
    const e = { par: [], yazi: [], halka: [], sars: 0, cosku: 0, parla: 0, sakin: false }, q = (s) => root.querySelector(s);
    const profil = () => api?.user && api?.profile, yerel = () => { try { return JSON.parse(localStorage.getItem("masa:" + A.alan)) || {}; } catch (x) { return {}; } };
    const kayit = () => profil() ? profil()[A.alan] || {} : yerel();
    e.konfeti = (x, y, n, renk, v = 260) => { if (e.sakin) return; for (let i = 0; i < n && e.par.length < 260; i++) { const a = Math.random() * TAU, h = v * (.25 + Math.random() * .75); e.par.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - v * .25, a: Math.random() * 6, va: (Math.random() - .5) * 14, o: .35 + Math.random() * .5, b: 3 + Math.random() * 4.5, c: renk[i % renk.length] }); } };
    e.yaz = (t, x, y, b = 15, f = "#fff", o = .75) => { e.yazi.push({ t, x, y, b, f, o, m: o }); if (e.yazi.length > 14) e.yazi.shift(); };
    e.dalga = (x, y, f, r = 8) => { if (!e.sakin) e.halka.push({ x, y, r, c: f, o: .4 }); };
    e.titre = (n) => { e.sars = Math.max(e.sars, n); };

    function boyut() { if (!cv) return; const w = cv.clientWidth; if (!w) return; const o = Math.min(2.4, w * Math.min(2, devicePixelRatio || 1) / A.W) * [1, .75, .55][hafif]; if (Math.abs(o - olcek) > .01 || cv.width !== Math.round(A.W * o)) { olcek = o; cv.width = Math.round(A.W * o); cv.height = Math.round(A.H * o); A.olcekDegisti?.(o); } }
    function kare(now) {
      raf = requestAnimationFrame(kare); const ms = now - son, dt = Math.min(.05, ms / 1000 || 0); son = now; const s = q(".mo-sahne"); if (!s.clientWidth) return;
      const oynuyor = A.canli() && !dur; if (oynuyor && ms < 200) { ort += (ms - ort) * .05; agir = ort > 22 ? agir + ms : 0; if (agir > 1500 && hafif < 2) { hafif++; agir = 0; ort = 16; boyut(); } } // yavaş cihazda çözünürlük düşer
      const hedef = A.palet(); pal = pal ? pal.map((r, i) => r.map((v, j) => v + (hedef[i][j] - v) * Math.min(1, dt * 1.6))) : hedef.map(r => [...r]); zemin?.(s.clientWidth, s.clientHeight, e.sakin ? 8 : now / 1000, e.cosku, pal); e.cosku = Math.max(0, e.cosku - dt * .35);
      if (oynuyor) A.guncelle(dt); A.olaylar(e);
      e.sars = Math.max(0, e.sars - dt * 24); e.parla = Math.max(0, e.parla - dt * 1.6); e.par = e.par.filter(p => { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; return (p.o -= dt) > 0; }); e.halka = e.halka.filter(h => { h.r += 150 * dt; return (h.o -= dt) > 0; }); e.yazi = e.yazi.filter(y => (y.o -= dt) > 0);
      c.setTransform(olcek, 0, 0, olcek, 0, 0); c.clearRect(0, 0, A.W, A.H); c.save(); if (e.sars > .3 && !e.sakin) c.translate((Math.random() - .5) * e.sars, (Math.random() - .5) * e.sars);
      A.ciz(c, dt, now / 1000, e, olcek);
      for (const h of e.halka) { c.globalAlpha = h.o * 2; c.strokeStyle = h.c; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.stroke(); }
      for (const p of e.par) { c.globalAlpha = Math.min(1, p.o * 3); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.b / 2, -p.b / 3, p.b, p.b * .66); c.restore(); } c.globalAlpha = 1;
      c.textAlign = "center"; c.lineJoin = "round"; for (const y of e.yazi) { const k = 1 - y.o / y.m, z = k < .12 ? .5 + k * 5 : 1; c.globalAlpha = Math.min(1, y.o * 4); c.font = `700 ${y.b * z}px 'Space Mono',monospace`; const g = c.measureText(y.t).width / 2 + 5, x = Math.max(g, Math.min(A.W - g, y.x)); c.lineWidth = Math.max(3, y.b * .22); c.strokeStyle = "#0a0f26"; c.strokeText(y.t, x, y.y - k * 26); c.fillStyle = y.f; c.fillText(y.t, x, y.y - k * 26); } c.globalAlpha = 1;
      if (e.parla > 0) { c.fillStyle = `rgba(255,240,190,${e.parla * .35})`; c.fillRect(0, 0, A.W, A.H); }
      c.restore(); A.ust((id, v) => { const b = q(`[data-ust="${id}"]`); if (b.textContent !== v) b.textContent = v; });
    }
    function kapak() {
      const o = q(".mo-kapak"), acik = !A.canli() || dur; if (o.hidden && acik) o.scrollTop = 0; o.hidden = !acik; q(".mo-dur").style.visibility = acik ? "hidden" : ""; if (!acik) return;
      o.innerHTML = `<div>${dur ? `<h3>Durakladı</h3><div class="mo-sira"><button type="button" class="mo-b" data-mo="devam">Devam et</button><button type="button" class="mo-b g" data-mo="cik">Oyunu bitir</button></div>` : (sonuc ? `<div style="font-size:14px">${sonuc.baslik}</div><div class="mo-buyuk">${tl(sonuc.skor)}</div>${sonuc.rekor ? `<div class="mo-rek">Yeni rekorun!</div>` : `<div style="font-size:14px">Rekorun ${tl(kayit().best || 0)}</div>`}${profil() ? "" : `<p>Skorun tabloya yazılsın istersen giriş yap.</p>`}<div style="height:12px"></div>` : "") + A.kapak(kayit(), sonuc)}</div>`;
    }
    function basla(x) { sonuc = null; dur = false; e.par = []; e.yazi = []; e.halka = []; A.basla(x); O.sesAc(); kapak(); const r = q(".mo-sahne").getBoundingClientRect(); if (r.top < (innerWidth > 767 ? 66 : 0) || r.bottom > innerHeight - 60) q(".mo-ust").scrollIntoView({ block: "start", behavior: e.sakin ? "auto" : "smooth" }); cv.focus({ preventScroll: true }); }
    // Oyun bitti: rekor hesaba, girişsizse bu cihaza yazılır
    async function bitti(skor, ek, baslik) {
      const eski = kayit(), rekor = skor > (eski.best || 0), p = A.alan + "."; sonuc = { skor, rekor, baslik }; setTimeout(() => { if (sonuc) kapak(); }, A.bitisBekle || 1100);
      const yeni = { ...(rekor ? { best: skor } : {}), ...Object.fromEntries(Object.entries(ek).filter(([k, v]) => v > (eski[k] || 0))) };
      if (!profil()) { try { localStorage.setItem("masa:" + A.alan, JSON.stringify({ ...eski, ...yeni })); } catch (x) { } return; }
      const u = { [p + "oyun"]: api.fs.increment(1) }; for (const k in yeni) u[p + k] = yeni[k];
      try { await api.fs.updateDoc(api.fs.doc(api.db, "users", api.user.uid), u); if (rekor && skor >= A.duyur) api.postActivity?.("rekor", A.duyuru(tl(skor))); } catch (x) { console.warn(A.ad, x); } setTimeout(tablo, 700);
    }
    const ara = (ek) => { const eski = kayit(), y = Object.entries(ek).filter(([k, v]) => v > (eski[k] || 0)); if (!y.length) return; if (!profil()) { try { localStorage.setItem("masa:" + A.alan, JSON.stringify({ ...eski, ...Object.fromEntries(y) })); } catch (x) { } return; } api.fs.updateDoc(api.fs.doc(api.db, "users", api.user.uid), Object.fromEntries(y.map(([k, v]) => [A.alan + "." + k, v]))).catch(() => { }); };
    function tablo() {
      const b = root?.querySelector(".mo-tablo"); if (!b || !api) return; const l = Object.entries(api.users || {}).filter(([, u]) => u[A.alan]?.best).sort((x, y) => y[1][A.alan].best - x[1][A.alan].best).slice(0, 10);
      b.innerHTML = l.length ? l.map(([id, u], i) => `<div class="mo-kayit win-inset${id === api.user?.uid ? " ben" : ""}"><span class="truncate"><b>${i + 1}.</b> <span data-ham>${api.escapeHtml(u.name || "?")}</span></span><span>${A.satirEk?.(u[A.alan]) || ""} <b>${tl(u[A.alan].best)}</b></span></div>`).join("") : "Henüz rekor yok, ilk sen kır.";
    }
    function duraklat() { if (A.canli() && !dur) { dur = true; A.birak?.(); kapak(); } }
    function mount(el) {
      root = el; e.sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.innerHTML = `<style>${CSS}</style><div class="mo-sahne" style="--en:min(100%,${A.enCok}px,calc((100vh - var(--ek,150px))*${A.W}/${A.H}))"><canvas class="mo-zemin"></canvas><div class="mo-ic">
        <div class="mo-ust">${A.ustler.map(([id, ad], i) => `<div${i ? ' style="text-align:right"' : ""}>${ad}<b data-ust="${id}">0</b></div>`).join("")}<button type="button" class="mo-dur" aria-label="Duraklat">II</button></div>
        <div class="mo-cerceve"><div class="mo-cam"><canvas class="mo-tuval" tabindex="-1" role="img" aria-label="${A.ad}" style="aspect-ratio:${A.W}/${A.H}"></canvas><div class="mo-kapak"></div></div></div><div class="mo-ped" aria-hidden="true">${A.pedYazi}</div></div></div>
        <div class="mo-yan"><div class="win-window p-3"><div class="font-bold text-sm mb-1">Skor tablosu</div><div class="mo-tablo space-y-1"></div></div><div class="win-window p-3"><div class="font-bold text-sm mb-1">Nasıl oynanır</div>${A.nasil}</div>${A.yanEk || ""}</div>`;
      cv = q(".mo-tuval"); c = cv.getContext("2d"); zemin = O.zeminYap(q(".mo-zemin"), A.palet()); A.kuruldu?.(root);
      const isaret = (ev, tur, ped) => { if (!A.canli() || dur) return; ev.preventDefault(); const r = cv.getBoundingClientRect(); A.isaret(tur, (ev.clientX - r.left) / r.width * A.W, (ev.clientY - r.top) / r.height * A.H, ev, ped); };
      for (const [k, ped] of [[cv, false], [q(".mo-ped"), true]]) { k.addEventListener("pointerdown", ev => { try { k.setPointerCapture(ev.pointerId); } catch (x) { } isaret(ev, "bas", ped); }); k.addEventListener("pointermove", ev => isaret(ev, "gez", ped)); for (const t of ["pointerup", "pointercancel"]) k.addEventListener(t, ev => isaret(ev, "birak", ped)); k.addEventListener("contextmenu", ev => ev.preventDefault()); }
      q(".mo-dur").addEventListener("click", duraklat);
      q(".mo-kapak").addEventListener("click", ev => { const b = ev.target.closest("[data-mo]"); if (!b || b.disabled) return; const a = b.dataset.mo; if (a === "devam") { dur = false; kapak(); O.sesAc(); cv.focus({ preventScroll: true }); } else if (a === "cik") { dur = false; A.vazgec(); } else basla(b.dataset.x); });
      const tus = (ev, a) => { if (!gorunur || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (a && !ev.repeat && (ev.code === "KeyP" || ev.code === "Escape") && A.canli()) { if (dur) { dur = false; kapak(); } else duraklat(); return; } if (!A.canli() || dur) return; if (A.tus(ev.code, a, ev.repeat)) ev.preventDefault(); };
      document.addEventListener("keydown", ev => tus(ev, 1)); document.addEventListener("keyup", ev => tus(ev, 0)); document.addEventListener("visibilitychange", () => { if (document.hidden && gorunur) duraklat(); }); new ResizeObserver(boyut).observe(cv);
    }
    return { e, bitti, ara, kayit, kapak: () => root && kapak(), api: { init: (a) => { api = a; }, mount, show() { gorunur = true; boyut(); kapak(); tablo(); if (!raf) { son = performance.now(); raf = requestAnimationFrame(kare); } }, hide() { if (gorunur) duraklat(); gorunur = false; cancelAnimationFrame(raf); raf = 0; }, onProfileChanged() { if (!gorunur) return; tablo(); if (!A.canli() && !sonuc) kapak(); } } };
  }
  window.MasaOyun = { yap, tl };
})();
