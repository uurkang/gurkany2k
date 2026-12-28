// TAHT SAVAŞLARI — arayüz, kamera ve oyun döngüsü. window.CaglarOyun.{mount,show,hide}
// Altın sadece bu oyunun içinde; rulo kazandırmaz. Kayıt: localStorage (caglarSave1; eski kısa alan kayıtları M.yukle ile taşınır).
// Kamera: "takip" açıkken cepheyi izler; sahne sürüklenince, ok tuşuyla ya da küçük haritadan gezilir, "Cepheye dön" takibi geri açar.
(function () {
  "use strict";
  const M = window.CaglarMotor, C = window.CaglarCizim, SAVE = "caglarSave1", STATS = "caglarStats1", TUR = ["Yakın", "Uzak", "Tank", "Özel"], DOKUNMA = window.DOKUNMATIK ?? matchMedia("(pointer: coarse)").matches;
  let root, cv, x, hr, hx, g = null, gorunur = false, dur = false, hiz = 1, raf = 0, son = 0, birikim = 0, saveT = 0, uiT = 0, pankart = null, resimAge = -1, sessiz = false;
  let vw = 900, olcek = 1, kam = 0, kv = 0, takip = true, tut = null, tusYon = 0, saldiri = 0, satOnay = -1, satT = 0, sonUyari = "";
  const $ = (id) => document.getElementById(id), kis = (v, a, b) => Math.max(a, Math.min(b, v)), enK = () => C.GW - vw;
  const ls = { al(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, sil(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const EN = () => document.documentElement.lang === "en", fmt = (n) => { if (n < 10000) return String(Math.floor(n)); const k = n >= 100000 ? Math.floor(n / 1000) : Math.floor(n / 100) / 10; return EN() ? k + "K" : String(k).replace(".", ",") + "B"; }, sure = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const tr = (t) => window.ceviri ? window.ceviri(t) : t;
  const kayitli = () => M.yukle(ls.al(SAVE));

  // ------------------------------------------------------------ ses
  let ac = null;
  function bip(f, d, tip = "square", v = .05, kay = 0) { if (sessiz) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const o = ac.createOscillator(), n = ac.createGain(), t = ac.currentTime; o.type = tip; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + kay), t + d); n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(n).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  const ses = { al: () => bip(660, .06), yok: () => bip(160, .12, "sawtooth", .04), cag: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => bip(f, .18), i * 110)), guc: () => bip(220, .5, "sawtooth", .05, -160), kazan: () => [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => bip(f, .25), i * 150)), kaybet: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => bip(f, .3, "triangle", .06), i * 180)) };

  // ------------------------------------------------------------ simgeler (24x24)
  const svg = (d, e = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${e}>${d}</svg>`;
  const IK = {
    dur: svg('<path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/>'), oynat: svg('<path fill="currentColor" d="M7 4l13 8-13 8z"/>'), hoparlor: svg('<path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14"/>'), sessiz: svg('<path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3z"/><path stroke="currentColor" stroke-width="2.4" d="M16 9l6 6M22 9l-6 6"/>'),
    kilit: svg('<path fill="#8f9ac4" d="M5 11h14v10H5z"/><path fill="none" stroke="#8f9ac4" stroke-width="3" d="M8 11V8a4 4 0 018 0v3"/>'), yukari: svg('<path fill="currentColor" d="M12 3l9 9h-5v9H8v-9H3z"/>'), kas: svg('<path fill="#ffd34a" d="M12 2l2.6 6.4L21 9l-5 4.4L17.6 20 12 16.4 6.4 20 8 13.4 3 9l6.4-.600z"/>'),
    guc: [svg('<path fill="#ff7a2a" d="M14 2l7 7-6 1-4 6-3-3 5-5z"/><circle cx="8" cy="16" r="6" fill="#8a5a44"/><circle cx="6.5" cy="14.5" r="1.8" fill="#5a3426"/>'), svg('<g stroke="#e6ebf3" stroke-width="2"><path d="M6 2v14M12 5v15M18 2v14"/></g><g fill="#ffd34a"><path d="M3 14h6l-3 6zM9 17h6l-3 6zM15 14h6l-3 6z"/></g>'), svg('<path fill="#ff7a1c" d="M12 2c5 5 7 8 7 12a7 7 0 01-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-3 1-5 1-8z"/><path fill="#ffe07a" d="M12 12c2 2 3 3 3 5a3 3 0 01-6 0c0-2 2-3 3-5z"/>'), svg('<circle cx="11" cy="14" r="8" fill="#2b2c38"/><circle cx="8.5" cy="11.5" r="2" fill="#8f9ac4"/><path stroke="#d9a24a" stroke-width="2" fill="none" d="M16 8l3-3"/><path fill="#ffb02e" d="M19 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>'), svg('<path fill="#c3c8d2" d="M12 2c3 2 4 5 4 9l4 5h-5l-1 4h-4l-1-4H4l4-5c0-4 1-7 4-9z"/><path fill="#e2553a" d="M10 19h4l-2 4z"/>'), svg('<path fill="#8affea" opacity=".5" d="M8 2h8v17H8z"/><path fill="#fff" d="M11 2h2v17h-2z"/><ellipse cx="12" cy="20" rx="9" ry="2.5" fill="#5ff0ff"/>')]
  };

  const CSS = `.ts{font-family:'Space Mono',monospace;color:#f2f0ff;background:linear-gradient(#2b2540,#1a1830);border-radius:14px;padding:8px;box-shadow:0 0 0 3px #14101f,0 0 0 6px #b9853c,0 0 0 8px #4a2f16;margin:8px;user-select:none;-webkit-user-select:none}.ts button{font-family:inherit;color:inherit;cursor:pointer;touch-action:manipulation}.ts button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  .ts-sahne{position:relative;border-radius:9px;overflow:hidden;box-shadow:0 0 0 2px #0c0a18;background:#0c0a18}.ts-sahne canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}.ts-sahne canvas.tut{cursor:grabbing}
  .ts-ust{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}.ts-can{flex:0 1 230px;min-width:0;font-size:12px;font-weight:700;text-shadow:0 1px 0 #000,0 0 4px #000}.ts-can>div{height:16px;margin-top:3px;border-radius:5px;background:#1a0d18;box-shadow:0 0 0 2px #0c0a18;overflow:hidden;position:relative}.ts-can i{display:block;height:100%;background:linear-gradient(#8ab8ff,#2f78f0 45%,#1d4da8);transition:width .2s}.ts-can u{text-decoration:none;font-weight:400}.ts-can.r{text-align:right}.ts-can.r i{margin-left:auto;background:linear-gradient(#ff9a9a,#e23a3e 45%,#9c2226)}.ts-can em{position:absolute;inset:0;font:700 11px/16px 'Space Mono',monospace;text-align:center}.ts-can span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ts-orta{flex:none;display:flex;gap:5px;align-items:flex-start;pointer-events:auto}.ts-kucuk{min-width:38px;height:38px;border:0;border-radius:9px;background:rgba(16,12,30,.78);box-shadow:inset 0 0 0 2px rgba(255,255,255,.2);display:grid;place-items:center;font-size:13px;font-weight:700;padding:0 6px}.ts-kucuk svg{width:18px;height:18px}.ts-kucuk:hover{background:#3b3560}
  .ts-guc{position:absolute;right:10px;bottom:10px;width:68px;height:68px;border-radius:50%;border:0;background:radial-gradient(circle at 35% 28%,#6a5cff,#33208a);box-shadow:0 0 0 3px #ffd34a,0 4px 0 3px rgba(0,0,0,.45);display:grid;place-items:center;overflow:hidden}.ts-guc svg{width:38px;height:38px}.ts-guc b{position:absolute;inset:0;display:none;place-items:center;font-size:20px;text-shadow:0 2px 0 #000;background:conic-gradient(transparent var(--d),rgba(10,8,24,.8) 0)}.ts-guc.bekle{box-shadow:0 0 0 3px #6d6a86,0 4px 0 3px rgba(0,0,0,.45)}.ts-guc.bekle b{display:grid}.ts-guc.bekle svg{opacity:.3}.ts-guc:not(.bekle):hover{filter:brightness(1.15)}.ts-guc:not(.bekle){animation:tsParla 1.6s ease-in-out infinite alternate}@keyframes tsParla{to{box-shadow:0 0 0 3px #fff2b0,0 0 18px 4px #ffd34a,0 4px 0 3px rgba(0,0,0,.45)}}
  .ts-git{position:absolute;left:10px;bottom:10px;min-height:42px;padding:0 14px;border:0;border-radius:21px;font-size:13px;font-weight:700;background:#ffd34a;color:#241a08!important;box-shadow:0 4px 0 rgba(0,0,0,.45)}.ts-git.uyari{background:#e23a3e;color:#fff!important;animation:tsUyari .5s steps(2) infinite}@keyframes tsUyari{50%{filter:brightness(1.35)}}.ts-git[hidden]{display:none}
  .ts-harita{display:block;width:100%;height:30px;margin:7px 0;border-radius:7px;box-shadow:0 0 0 2px #0c0a18;touch-action:none;cursor:pointer}
  .ts-durum{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;margin-bottom:8px}.ts-altin{display:flex;align-items:center;gap:8px;height:46px;padding:0 12px;border-radius:10px;background:#0f0d1e;box-shadow:inset 0 0 0 2px #b9853c;font-size:20px;font-weight:700;color:#ffd34a;min-width:104px}.ts-p{display:inline-block;flex:none;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2b0,#f0b62a 55%,#a86f0c);box-shadow:0 0 0 1.5px #6b4508}
  .ts-xp{font-size:13px;min-width:0}.ts-xp>b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ts-xp .cb{position:relative;height:19px;margin-top:3px;border-radius:6px;background:#0f0d1e;box-shadow:inset 0 0 0 2px #453f6b;overflow:hidden}.ts-xp i{display:block;height:100%;background:linear-gradient(#4fd3f5,#1f8fc8 55%,#166a99);transition:width .25s}.ts-xp em{position:absolute;inset:0;font:700 12px/19px 'Space Mono',monospace;text-align:center;white-space:nowrap;text-shadow:0 1px 0 #000,0 0 3px #000}
  .ts-cag{height:46px;padding:0 14px;border:0;border-radius:10px;display:flex;align-items:center;gap:7px;font-size:14px;font-weight:700;background:#3a3558;color:#a9a3cc!important;box-shadow:0 4px 0 #14101f}.ts-cag svg{width:18px;height:18px}.ts-cag.hazir{background:linear-gradient(#ffe48a,#f0a92a);color:#2a1a04!important;box-shadow:0 4px 0 #7a4a08;animation:tsParla2 .8s ease-in-out infinite alternate}@keyframes tsParla2{to{filter:brightness(1.18)}}.ts-cag:disabled{cursor:default}
  .ts-kartlar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.ts-bas{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:11px 2px 6px;font-size:14px;font-weight:700}
  .ts-kart{position:relative;display:flex;flex-direction:column;align-items:center;border:0;border-radius:11px;padding:6px 4px 7px;min-width:0;background:linear-gradient(#4b4678,#2e2a50);box-shadow:inset 0 0 0 2px #7d74b8,0 4px 0 #14101f;overflow:hidden;transition:transform .06s}.ts-kart canvas{width:100%;max-width:120px;height:74px;object-fit:contain;image-rendering:auto}.ts-kart>b{max-width:100%;font-size:13px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ts-kart .fy{display:flex;align-items:center;gap:5px;margin-top:4px;padding:2px 9px;border-radius:12px;font-size:14px;font-weight:700;background:#ffd34a;color:#2a1a04;white-space:nowrap}.ts-kart:active:not(:disabled){transform:translateY(3px)}.ts-kart:hover{filter:brightness(1.12)}.ts-kart .tr{position:absolute;left:5px;top:5px;padding:1px 6px;border-radius:7px;font-size:11px;font-weight:700;background:rgba(12,10,24,.75);z-index:1}
  .ts-kart.az{background:linear-gradient(#35324f,#24213a);box-shadow:inset 0 0 0 2px #4c4870,0 4px 0 #14101f}.ts-kart.az canvas{opacity:.55}.ts-kart.az .fy{background:#4c4870;color:#d6d2ea}.ts-kart .dl{position:absolute;left:0;bottom:0;height:4px;background:#ffd34a;transition:width .2s}.ts-kart .no{position:absolute;right:6px;top:5px;font-size:11px;opacity:.75}@media(pointer:coarse){.ts-kart .no{display:none}}
  .ts-kart.sat .fy{background:#3a3558;color:#ffd34a}.ts-kart.sat.emin .fy{background:#e23a3e;color:#fff}.ts-kart.kilitli{cursor:default}.ts-kart .ik{height:74px;display:grid;place-items:center}.ts-kart .ik svg{width:40px;height:40px}.ts-kart.yok{animation:tsYok .25s}@keyframes tsYok{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  .ts-sira{display:flex;align-items:center;gap:6px}.ts-sira button{position:relative;width:44px;height:38px;border:0;border-radius:8px;padding:0;background:#0f0d1e;box-shadow:inset 0 0 0 2px #453f6b;overflow:hidden}.ts-sira canvas{width:100%;height:100%;object-fit:contain}.ts-sira i{position:absolute;left:0;bottom:0;height:4px;background:#5fe07a}.ts-sira .bos{opacity:.45}.ts-nufus{font-size:13px;font-weight:700;white-space:nowrap}
  .ts-kapak{position:absolute;inset:0;overflow:auto;display:flex;padding:10px;background:rgba(12,8,28,.76);text-align:center;z-index:3}.ts-kapak[hidden]{display:none}.ts-kapak>div{margin:auto;max-width:460px}.ts-kapak h2{font-size:clamp(23px,6vw,36px);font-weight:700;line-height:1.1;color:#ffd34a;text-shadow:0 3px 0 #6b2a1c}.ts-kapak p{font-size:14px;line-height:1.45;margin:8px 0 12px}
  .ts-b{min-height:46px;margin:4px;padding:7px 18px;border:0;border-radius:10px;font-size:15px;font-weight:700;background:#3f62d8;box-shadow:0 4px 0 #1c2c6b}.ts-b.a{background:linear-gradient(#ffe48a,#f0a92a);color:#2a1a04!important;box-shadow:0 4px 0 #7a4a08}.ts-b.g{background:#3a3558;box-shadow:0 4px 0 #14101f}.ts-b small{display:block;font-size:12px;font-weight:400}.ts-b:active{transform:translateY(3px);box-shadow:none}
  .ts-nasil{margin:10px 8px 0;font-size:13px;line-height:1.6;color:#111}.ts-nasil summary{cursor:pointer;font-weight:700;padding:6px 0}.ts-nasil ul{list-style:disc;padding-left:18px}
  @media(max-width:560px){.ts{padding:6px;margin:4px 6px}.ts-can{font-size:12px}.ts-can u{display:none}.ts-ust{left:6px;right:6px;top:6px;gap:5px}.ts-kucuk{min-width:34px;height:36px;padding:0 4px}.ts-guc{width:60px;height:60px}.ts-durum{gap:6px;margin-bottom:6px}.ts-altin{font-size:17px;padding:0 9px;min-width:84px}.ts-cag{padding:0 10px;font-size:13px}.ts-kartlar{gap:5px}.ts-kart canvas,.ts-kart .ik{height:54px}.ts-kart>b{font-size:11.5px;letter-spacing:-.05em}.ts-kart .fy{font-size:13px;padding:1px 7px}.ts-kart .tr{font-size:10.5px;padding:0 5px;left:4px;top:4px}.ts-bas{margin:8px 2px 5px}.ts-harita{height:26px;margin:6px 0}.ts-sira button{width:36px;height:34px}.ts-sira{gap:4px}}
  @media(max-width:359px){.ts-altin{min-width:72px;font-size:15px}.ts-kart>b{font-size:10.5px;letter-spacing:-.07em}.ts-xp em{font-size:10.5px;letter-spacing:-.08em}.ts-kart .fy{font-size:12px;gap:3px;padding:1px 5px}.ts-sira button{width:30px}.ts-cag{padding:0 8px;font-size:12px;gap:4px}.ts-kapak h2{font-size:21px}.ts-kapak .kp{display:none}.ts-kapak p{font-size:13px;margin:4px 0 8px}.ts-b{min-height:42px;padding:5px 12px;margin:3px;font-size:14px}}
  @media(prefers-reduced-motion:reduce){.ts-guc,.ts-cag,.ts-git{animation:none!important}}`;

  function mount(el) {
    root = el; el.innerHTML = `<style>${CSS}</style><div class="ts"><div class="ts-sahne" id="tsSahne"><canvas id="tsTuval" role="img" aria-label="Savaş alanı. Sağa sola sürükleyerek gez."></canvas>
        <div class="ts-ust"><div class="ts-can"><span><b>Sen</b> <u id="tsAd0"></u></span><div><i id="tsCan0"></i><em id="tsCy0"></em></div></div><div class="ts-orta"><button type="button" class="ts-kucuk" data-ts="dur" id="tsDur" aria-label="Duraklat">${IK.dur}</button><button type="button" class="ts-kucuk" data-ts="hiz" id="tsHiz" aria-label="Oyun hızı">1x</button><button type="button" class="ts-kucuk" data-ts="ses" id="tsSes" aria-label="Ses"></button></div><div class="ts-can r"><span><u id="tsAd1"></u> <b>Rakip</b></span><div><i id="tsCan1"></i><em id="tsCy1"></em></div></div></div>
        <button type="button" class="ts-git" id="tsGit" data-ts="git" hidden>Cepheye dön</button><button type="button" class="ts-guc" id="tsGuc" data-ts="guc"><span id="tsGucIk"></span><b id="tsGucT"></b></button><div class="ts-kapak" id="tsKapak"></div></div>
      <canvas class="ts-harita" id="tsHarita" aria-hidden="true"></canvas>
      <div class="ts-durum"><div class="ts-altin" title="Altın"><span class="ts-p"></span><span id="tsAltin">0</span></div><div class="ts-xp"><b id="tsCag"></b><div class="cb"><i id="tsXp"></i><em id="tsXpY"></em></div></div><button type="button" class="ts-cag" id="tsCagB" data-ts="cag"></button></div>
      <div class="ts-kartlar" id="tsAsker">${[0, 1, 2, 3].map(t => `<button type="button" class="ts-kart" data-ts="asker" data-i="${t}"><span class="tr">${TUR[t]}</span><span class="no">${t + 1}</span><canvas width="240" height="148"></canvas><b></b><span class="fy"><span class="ts-p"></span><span></span></span><span class="dl"></span></button>`).join("")}</div>
      <div class="ts-bas"><div class="ts-sira" id="tsSira"></div><span class="ts-nufus" id="tsNufus"></span></div>
      <div class="ts-kartlar" id="tsKule"></div></div>
      <details class="ts-nasil"><summary>Nasıl oynanır</summary><ul><li>Altınla asker yolla, rakibin üssünü yık. Altın kendiliğinden birikir, düşman öldürünce de gelir.</li><li>Savaş alanını parmağınla ya da farenle sürükle, küçük haritaya dokun ya da ← → tuşlarını kullan.</li><li>Mavi çubuk dolunca çağ atla: askerlerin, kulelerin ve üssün yenilenir. 6 çağ var.</li><li>Kuleler üssünü korur. Kat açtıkça en çok 3 kule kurulur, eskiyen kuleyi tek dokunuşla yenilersin.</li><li>Yuvarlak düğme çağ gücüdür, düşmanın üstüne yağar ve 80 saniyede dolar.</li><li>Sıradaki askere dokunursan iptal olur, altını geri gelir.</li><li>Kısayollar: 1-4 asker, Q güç. Oyun kendiliğinden kaydedilir.</li></ul></details>`;
    cv = $("tsTuval"); x = cv.getContext("2d", { alpha: false }); hr = $("tsHarita"); hx = hr.getContext("2d");
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-ts]"); if (b && el.contains(b)) bas(b.dataset.ts, b.dataset.i, b); });
    // sahneyi sürükle
    cv.addEventListener("pointerdown", (e) => { if (!g || !$("tsKapak").hidden) return; tut = { id: e.pointerId, x: e.clientX, k: kam, sx: e.clientX, st: performance.now() }; kv = 0; try { cv.setPointerCapture(e.pointerId); } catch (h) { } cv.classList.add("tut"); });
    cv.addEventListener("pointermove", (e) => { if (!tut || tut.id !== e.pointerId) return; const o = vw / cv.clientWidth, f = (e.clientX - tut.x) * o; if (takip && Math.abs(f) < 8) return; takip = false; const t = performance.now(), d = Math.max(1, t - tut.st); kv = kv * .5 + -(e.clientX - tut.sx) * o / d * 1000 * .5; tut.sx = e.clientX; tut.st = t; kam = kis(tut.k - f, 0, enK()); });
    for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, (e) => { if (tut?.id === e.pointerId) { if (performance.now() - tut.st > 80) kv = 0; tut = null; cv.classList.remove("tut"); } });
    cv.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); takip = false; kam = kis(kam + e.deltaX * 1.5, 0, enK()); } }, { passive: false });
    // küçük harita
    const hGit = (e) => { if (!g) return; const r = hr.getBoundingClientRect(); takip = false; kv = 0; kam = kis((e.clientX - r.left) / r.width * C.GW - vw / 2, 0, enK()); }; let hT = false; hr.addEventListener("pointerdown", (e) => { hT = true; try { hr.setPointerCapture(e.pointerId); } catch (h) { } hGit(e); }); hr.addEventListener("pointermove", (e) => hT && hGit(e)); for (const t of ["pointerup", "pointercancel"]) hr.addEventListener(t, () => { hT = false; });
    const tus = (e, a) => {
      if (!gorunur || !g || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const y = e.code === "ArrowLeft" || e.code === "KeyA" ? -1 : e.code === "ArrowRight" || e.code === "KeyD" ? 1 : 0; if (y) { if (a) { tusYon = y; takip = false; } else if (tusYon === y) tusYon = 0; e.preventDefault(); return; } if (!a || e.repeat) return;
      if (e.key >= "1" && e.key <= "4") { bas("asker", +e.key - 1, $("tsAsker").children[+e.key - 1]); e.preventDefault(); } else if (e.code === "KeyQ") bas("guc"); else if (e.code === "KeyP" || e.code === "Escape") bas("dur");
    };
    addEventListener("keydown", (e) => tus(e, 1)); addEventListener("keyup", (e) => tus(e, 0));
    const sakla = () => { if (g && !g.over) ls.yaz(SAVE, g); }; document.addEventListener("visibilitychange", () => { if (document.hidden) { sakla(); if (gorunur && g && !g.over && !dur) duraklat(); } }); addEventListener("pagehide", sakla);
    sessiz = !!ls.al("caglarMute"); $("tsSes").innerHTML = sessiz ? IK.sessiz : IK.hoparlor; new ResizeObserver(boyut).observe(el); addEventListener("resize", boyut); document.fonts?.ready.then(boyut); boyut(); menu("bas");
  }
  // Sahne, düğmeler ekrana sığacak kadar büyür. 1 birim = 2 piksel; görünen genişlik ekrana göre değişir
  let sonB = "";
  function boyut() {
    if (!root || !root.clientWidth) return; const s = $("tsSahne"), p = root.querySelector(".ts"), w = s.clientWidth, dar = innerWidth < 768, diger = p.offsetHeight - s.offsetHeight, h = Math.round(kis(innerHeight - diger - (dar ? 64 + 14 : 66 + 26), dar ? 210 : 250, Math.min(480, w * .82))), dp = Math.min(DOKUNMA ? 2.5 : 3, devicePixelRatio || 1), iz = `${w}|${h}|${dp}`; if (iz === sonB) return; sonB = iz;
    s.style.height = h + "px"; const v = Math.round(kis(w / h * 480, 300, 1290)); kam = kis(kam + (vw - v) / 2, 0, C.GW - v); vw = v; olcek = !DOKUNMA && h * dp / 480 > 1.2 ? 2 : 1; /* telefonda tuval 1 kat: 2 kat ~2 kat yavaş */ cv.style.imageRendering = DOKUNMA && h * dp / 480 > 1.4 ? "pixelated" : ""; cv.width = vw * olcek; cv.height = 480 * olcek; const q = Math.min(2, dp); hr.width = Math.round(hr.clientWidth * q); hr.height = Math.round(hr.clientHeight * q);
  }

  // ------------------------------------------------------------ menüler
  const d = (o, y, k = "") => `<button type="button" class="ts-b ${k}" data-ts="m" data-i="${o}">${y}</button>`;
  function kapak(h) { const k = $("tsKapak"); k.hidden = false; k.innerHTML = `<div>${h}</div>`; $("tsGuc").style.visibility = $("tsGit").style.visibility = "hidden"; $("tsDur").innerHTML = IK.oynat; }
  function kapat() { $("tsKapak").hidden = true; $("tsGuc").style.visibility = $("tsGit").style.visibility = ""; $("tsDur").innerHTML = IK.dur; dur = false; }
  function karne() { const s = ls.al(STATS) || {}, w = s.wins || {}; return `<p style="font-size:13px;margin:10px 0 0">Zaferlerin: Kolay ${w.kolay || 0}, Normal ${w.normal || 0}, Zor ${w.zor || 0}${s.best ? `. En hızlısı ${sure(s.best)}` : ""}</p>`; }
  function menu(k) {
    if (k === "bas") { const s = kayitli(); kapak(`<h2>Taht Savaşları</h2><p class="kp">Taş devrinden uzay çağına 6 çağ. Üssünü koru, rakibinkini yık.</p>${s ? d("devam", `Devam et<small>${tr(M.DIFF[s.diff].name)}, ${tr(M.AGES[s.sides[0].age].name)}, ${sure(s.t)}</small>`, "a") : ""}${d("yeni", "Yeni oyun", s ? "" : "a")}${karne()}`); }
    else if (k === "zorluk") kapak(`<h2>Zorluk seç</h2><p>Zorda rakip daha hızlı çağ atlar ve daha çok altın kazanır.${kayitli() ? " Yeni oyun, kayıtlı oyununun üstüne yazar." : ""}</p>${d("z:kolay", "Kolay")}${d("z:normal", "Normal", "a")}${d("z:zor", "Zor")}<br>${d("geri", "Geri", "g")}`);
    else if (k === "dur") kapak(`<h2>Durakladı</h2><p>Oyunun kaydedildi.</p>${d("surdur", "Devam et", "a")}${d("cik", "Ana menü", "g")}`);
    else if (k === "son") { const y = g.over > 0; kapak(`<h2 style="color:${y ? "#7dffb5" : "#ff8a8a"}">${y ? "Kazandın!" : "Üssün yıkıldı"}</h2><p>${tr(M.DIFF[g.diff].name)}, ${sure(g.t)}, ${tr(M.AGES[g.sides[0].age].name)}<br>Öldürdüğün ${g.sides[0].kills}, kaybettiğin ${g.sides[1].kills}</p>${d("yeni", "Yeni oyun", "a")}${karne()}`); }
  }
  function duraklat() { dur = true; ls.yaz(SAVE, g); menu("dur"); }
  function basla(o) { g = o; resimAge = -1; birikim = 0; takip = true; kam = 0; kv = 0; satOnay = -1; pankart = null; kapat(); uiT = 0; ortala(); }
  // oyun başlayınca savaş alanı ve düğmeler ekrana tam otursun
  function ortala() { const r = root.getBoundingClientRect(), y = r.top + scrollY - (innerWidth < 768 ? 2 : 62); if (Math.abs(y - scrollY) > 12) scrollTo({ top: y, behavior: "smooth" }); }

  function bas(a, i, b) {
    if (a === "m") { ses.al(); if (i === "yeni") menu("zorluk"); else if (i === "geri") menu("bas"); else if (i === "devam") { const s = kayitli(); s ? basla(s) : menu("bas"); } else if (i === "surdur") kapat(); else if (i === "cik") { g = null; dur = false; menu("bas"); } else if (i.startsWith("z:")) { basla(M.newGame(i.slice(2))); ls.yaz(SAVE, g); pankart = { s: M.AGES[0].name, t: 2.2 }; } return; }
    if (a === "ses") { sessiz = !sessiz; $("tsSes").innerHTML = sessiz ? IK.sessiz : IK.hoparlor; ls.yaz("caglarMute", sessiz); return; }
    if (a === "hiz") { hiz = hiz === 1 ? 2 : 1; $("tsHiz").textContent = hiz + "x"; return; }
    if (!g || g.over) return; if (a === "dur") { if (dur) kapat(); else duraklat(); return; } if (dur) return;
    if (a === "git") { if (saldiri > 0) { takip = false; hedefe(0); } else takip = true; return; }
    i = +i; const S = g.sides[0]; let ok = false;
    if (a === "asker") ok = M.train(g, 0, i); else if (a === "iptal") ok = M.cancelAt(g, 0, i); else if (a === "cag") ok = M.canAge(g, 0) && M.ageUp(g, 0); else if (a === "guc") ok = M.usePower(g, 0); else if (a === "gelis") ok = M.buyUpg(g, 0); else if (a === "kat") ok = M.buySlot(g, 0); else if (a === "kur") ok = M.buyTurret(g, 0, i, S.age);
    else if (a === "yenile") { const f = M.TURRETS[S.age].cost - Math.floor(M.TURRETS[S.turrets[i].age].cost * .5); if (S.gold >= f) { M.sellTurret(g, 0, i); ok = M.buyTurret(g, 0, i, S.age); } }
    else if (a === "sat") { if (satOnay !== i) { satOnay = i; satT = 2.5; uiT = 0; return; } satOnay = -1; ok = M.sellTurret(g, 0, i); }
    if (a !== "cag" && a !== "guc") (ok ? ses.al : ses.yok)(); else if (!ok) ses.yok(); if (!ok && b) { b.classList.remove("yok"); void b.offsetWidth; b.classList.add("yok"); } uiT = 0;
  }
  let gidis = null; const hedefe = (k) => { gidis = kis(k, 0, enK()); };

  // ------------------------------------------------------------ arayüz (sadece değişen yazılır; düğmeler yeniden yaratılmaz ki dokunma kaçmasın)
  const yaz = (id, t) => { const e = typeof id === "string" ? $(id) : id; if (e.textContent !== t) e.textContent = t; };
  function arayuz() {
    const S = g.sides[0], R = M.UNITS[S.age]; yaz("tsAltin", fmt(S.gold));
    for (let s = 0; s < 2; s++) { const T = g.sides[s]; yaz("tsAd" + s, M.AGES[T.age].name); $("tsCan" + s).style.width = T.hp / T.maxHp * 100 + "%"; yaz("tsCy" + s, fmt(T.hp)); }
    yaz("tsCag", M.AGES[S.age].name); const cb = $("tsCagB"), son5 = S.age >= 5, gk = M.XP_NEED[S.age], h = !son5 && S.xp >= gk; $("tsXp").style.width = son5 ? "100%" : Math.min(100, S.xp / gk * 100) + "%"; yaz("tsXpY", son5 ? "Son çağ" : `${fmt(S.xp)} / ${fmt(gk)}`); cb.classList.toggle("hazir", h); cb.disabled = !h; const cy = son5 ? "Son çağ" : "Çağ atla"; if (cb.dataset.y !== cy) { cb.dataset.y = cy; cb.innerHTML = `${son5 ? "" : IK.yukari}<span>${cy}</span>`; }
    [...$("tsAsker").children].forEach((b, t) => { const u = R[t]; if (resimAge !== S.age) { C.resim(b.querySelector("canvas"), S.age, t); yaz(b.querySelector("b"), u.name); yaz(b.querySelector(".fy").lastChild, fmt(u.cost)); b.title = `${u.name}: can ${fmt(u.hp)}, hasar ${fmt(u.dmg)}`; } const o = S.gold >= u.cost, dolu = S.queue.length >= M.QMAX; b.classList.toggle("az", !o || dolu); b.querySelector(".dl").style.width = o ? "0" : S.gold / u.cost * 100 + "%"; });
    // eğitim sırası
    const sr = $("tsSira"), iz = S.queue.map(q => q.age * 10 + q.type).join() + "/" + S.age; if (sr.dataset.iz !== iz) { sr.dataset.iz = iz; sr.innerHTML = Array.from({ length: M.QMAX }, (_, i) => S.queue[i] ? `<button type="button" data-ts="iptal" data-i="${i}" aria-label="${M.UNITS[S.queue[i].age][S.queue[i].type].name}, iptal et"><canvas width="88" height="76"></canvas><i></i></button>` : `<button type="button" class="bos" disabled aria-label="Boş sıra"></button>`).join(""); S.queue.forEach((q, i) => C.resim(sr.children[i].querySelector("canvas"), q.age, q.type)); }
    if (S.queue.length) sr.children[0].querySelector("i").style.width = Math.min(100, S.qt / M.UNITS[S.queue[0].age][S.queue[0].type].train * 100) + "%"; yaz("tsNufus", `Asker ${g.units.filter(u => !u.side).length}/${M.CAP}`);
    // güç
    const gb = $("tsGuc"), bk = S.pcd > 0; gb.classList.toggle("bekle", bk); if (bk) { yaz("tsGucT", String(Math.ceil(S.pcd))); $("tsGucT").style.setProperty("--d", (1 - S.pcd / M.POWER_CD) * 360 + "deg"); } if (gb.dataset.a !== String(S.age)) { gb.dataset.a = S.age; $("tsGucIk").innerHTML = IK.guc[S.age]; gb.title = M.POWERS[S.age]; gb.setAttribute("aria-label", M.POWERS[S.age]); }
    // kuleler + asker gücü
    const T = M.TURRETS[S.age], K = []; for (let i = 0; i < 3; i++) { const t = S.turrets[i]; if (i >= S.slots) K.push(i === S.slots ? ["kat", i, IK.kilit, `${i + 1}. kat`, M.SLOT_COST[i], "Aç"] : ["", i, IK.kilit, `${i + 1}. kat`, 0, "Kilitli"]); else if (!t) K.push(["kur", i, S.age, T.name, T.cost, "Kule kur"]); else if (t.age < S.age) K.push(["yenile", i, t.age, M.TURRETS[t.age].name, T.cost - Math.floor(M.TURRETS[t.age].cost * .5), "Yenile"]); else K.push(["sat", i, t.age, M.TURRETS[t.age].name, 0, satOnay === i ? "Emin misin?" : `Sat +${fmt(M.TURRETS[t.age].cost * .5)}`]); }
    const mx = S.upg >= M.UPG_MAX; K.push([mx ? "" : "gelis", 3, IK.kas, "Asker gücü", mx ? 0 : M.upgCost(S), mx ? "En üst" : `${S.upg}/${M.UPG_MAX}`]);
    const kk = $("tsKule"); K.forEach((q, i) => { const z = q.slice(0, 5).join("|") + (q[4] ? "" : q[5]) + (i === 3 ? q[5] : ""); let b = kk.children[i]; if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "ts-kart"; kk.append(b); }
      if (b.dataset.z !== z) { b.dataset.z = z; b.dataset.ts = q[0]; b.dataset.i = q[1]; b.innerHTML = `<span class="tr">${q[4] || i === 3 ? q[5] : "Kule " + (i + 1)}</span>${typeof q[2] === "number" ? `<canvas width="168" height="124"></canvas>` : `<span class="ik">${q[2]}</span>`}<b>${q[3]}</b><span class="fy">${q[4] ? `<span class="ts-p"></span><span>${fmt(q[4])}</span>` : `<span>${q[5]}</span>`}</span><span class="dl"></span>`; if (typeof q[2] === "number") C.kuleResim(b.querySelector("canvas"), q[2]); }
      const o = q[4] ? S.gold >= q[4] : q[0] === "sat"; b.disabled = !q[0]; b.classList.toggle("az", !o); b.classList.toggle("kilitli", !q[0]); b.classList.toggle("sat", q[0] === "sat"); b.classList.toggle("emin", satOnay === i); b.querySelector(".dl").style.width = o || !q[4] ? "0" : S.gold / q[4] * 100 + "%"; });
    resimAge = S.age;
    const gt = $("tsGit"), uy = saldiri > 0 && kam > 150 ? "u" : takip ? "" : "c"; if (uy !== sonUyari) { sonUyari = uy; gt.hidden = !uy; gt.classList.toggle("uyari", uy === "u"); gt.textContent = uy === "u" ? "Üssün saldırı altında!" : "Cepheye dön"; }
  }

  // ------------------------------------------------------------ kamera
  function kamera(dt) {
    if (tusYon) { kam += tusYon * 1100 * dt; gidis = null; } else if (tut) { gidis = null; return; }
    else if (gidis !== null) { kam += (gidis - kam) * Math.min(1, dt * 6); if (Math.abs(gidis - kam) < 2) gidis = null; }
    else if (takip && g) { let a = M.PBX, b = 1e9; for (const u of g.units) if (u.side) b = Math.min(b, u.x); else a = Math.max(a, u.x); const o = (g.units.length ? (b < 1e9 ? Math.min((a + b) / 2, a + vw * .17) : a + 20) : 0) * 2, h = kis(o - vw / 2, 0, enK()); kam += (h - kam) * Math.min(1, dt * 1.7); }
    else if (Math.abs(kv) > 8) { kam += kv * dt; kv *= Math.exp(-3.4 * dt); }
    kam = kis(kam, 0, enK());
  }
  function harita() {
    const W = hr.width, H = hr.height, o = W / C.GW; hx.fillStyle = "#17142b"; hx.fillRect(0, 0, W, H); hx.fillStyle = "#3a3558"; hx.fillRect(0, H * .72, W, H * .28); const q = g || vitrin;
    for (let s = 0; s < 2; s++) { hx.fillStyle = s ? "#e23a3e" : "#2f78f0"; const b = M.PBX * 2 * o * .8; hx.fillRect(s ? W - b : 0, H * .28, b, H * .5); hx.fillRect(s ? W - b * .6 : b * .3, H * .1, b * .3, H * .2); }
    for (const u of q.units) { const b = (u.type > 1 ? .3 : .2) * H; hx.fillStyle = u.side ? "#ff8a8a" : "#8ab8ff"; hx.fillRect(u.x * 2 * o - b / 2, (M.def(u).fly ? H * .3 : H * .72 - b), b, b); }
    if (!g) return; hx.fillStyle = "rgba(255,255,255,.13)"; hx.fillRect(kam * o, 0, vw * o, H); hx.strokeStyle = "#ffd34a"; hx.lineWidth = Math.max(2, H * .07); hx.strokeRect(kam * o + hx.lineWidth / 2, hx.lineWidth / 2, vw * o - hx.lineWidth, H - hx.lineWidth);
  }

  // ------------------------------------------------------------ çizim
  const vitrin = { sides: [{ age: 2, hp: 1, maxHp: 1, slots: 2, turrets: [{ age: 2, cd: .3, aim: 0 }, { age: 1, cd: .3, aim: 0 }] }, { age: 2, hp: 1, maxHp: 1, slots: 2, turrets: [{ age: 2, cd: .3, aim: 0 }, { age: 1, cd: .3, aim: 0 }] }], units: [[0, 0, 190], [1, 0, 165], [2, 0, 235], [0, 0, 270], [3, 0, 330]].map(([type, side, X], i) => ({ id: i, type, side, age: 2, x: X, hp: 1, mx: 1, atk: 0, walk: 0, hitT: 0, yur: 1 })), projs: [], rain: [], fx: [] };
  function ciz(t, f) {
    x.setTransform(olcek, 0, 0, olcek, 0, 0); x.imageSmoothingEnabled = false; const q = g || vitrin, k = Math.round(g ? kam : 0), S = q.sides; if (!g) for (const u of q.units) { u.walk = t; u.x += .16; if (u.x > 560) u.x = 60; }
    C.arka(x, S[0].age, k, vw); for (let s = 0; s < 2; s++) { if (s ? k + vw > C.GW - 230 : k < 230) C.us(x, s, S[s], k, t); for (let i = 0; i < S[s].slots; i++) if (S[s].turrets[i]) C.kule(x, s, i, S[s].turrets[i], k); }
    const l = q.units.slice().sort((a, b) => (M.def(a).fly - M.def(b).fly) || (a.side - b.side) || a.id - b.id); for (const u of l) { const X = u.x; if (u.ox !== undefined && g) u.x = u.ox + (X - u.ox) * f; C.asker(x, u, t, k, vw); u.x = X; }
    if (g) { const e = f / 30; for (const p of g.projs) p.t += e; C.mermi(x, g, k); for (const p of g.projs) p.t -= e; C.efekt(x, g, k, vw); }
    if (pankart && g) { const a = Math.min(1, pankart.t * 1.6), b = vw < 700 ? 30 : 40; x.globalAlpha = a; x.fillStyle = "rgba(16,10,34,.62)"; x.fillRect(0, 128, vw, 66); x.textAlign = "center"; x.font = `700 ${b}px 'Space Mono',monospace`; const w = x.measureText(pankart.s).width; if (w > vw - 30) x.font = `700 ${Math.floor(b * (vw - 30) / w)}px 'Space Mono',monospace`; x.lineJoin = "round"; x.lineWidth = 7; x.strokeStyle = "#1a1030"; x.strokeText(pankart.s, vw / 2, 174); x.fillStyle = pankart.c || "#ffd34a"; x.fillText(pankart.s, vw / 2, 174); x.globalAlpha = 1; }
  }

  // ------------------------------------------------------------ döngü
  function kare(now) {
    raf = requestAnimationFrame(kare); if (now - son < 10) return; const dt = Math.min(.1, (now - son) / 1000 || 0); son = now; if (!root.clientWidth) return;
    if (g && !dur && !g.over) { birikim += dt * hiz; let n = 0; while (birikim >= 1 / 30 && n < 8) { for (const u of g.units) u.ox = u.x; M.update(g, 1 / 30); for (const u of g.units) u.yur = u.ox !== undefined && Math.abs(u.x - u.ox) > .01 ? 1 : 0; birikim -= 1 / 30; n++; } if (n === 8) birikim = 0; if ((saveT += dt) > 5) { saveT = 0; ls.yaz(SAVE, g); } }
    else if (g && g.over) M.update(g, dt);
    if (g) for (const e of g.events.splice(0)) {
      if (e.k === "age") { if (!e.s) { pankart = { s: M.AGES[e.age].name + "!", t: 2.2 }; ses.cag(); } else pankart = { s: `Rakip çağ atladı: ${M.AGES[e.age].name}`, t: 2.2, c: "#ff9a9a" }; }
      else if (e.k === "power") { ses.guc(); if (e.s) pankart = { s: `Rakip: ${M.POWERS[g.sides[1].age]}`, t: 1.6, c: "#ff9a9a" }; }
      else if (e.k === "over") { ls.sil(SAVE); const s = ls.al(STATS) || {}; s.wins = s.wins || {}; if (e.win) { s.wins[g.diff] = (s.wins[g.diff] || 0) + 1; if (!s.best || g.t < s.best) s.best = g.t; ses.kazan(); } else ses.kaybet(); ls.yaz(STATS, s); takip = false; hedefe(e.win ? C.GW : 0); setTimeout(() => g?.over && menu("son"), 1500); }
    }
    if (g && g.sides[0].hitT > 0) saldiri = 1.5; else saldiri = Math.max(0, saldiri - dt); if (pankart && (pankart.t -= dt) <= 0) pankart = null; if (satOnay >= 0 && (satT -= dt) <= 0) satOnay = -1;
    kamera(dt); ciz(now / 1000, dur || !g || g.over ? 1 : Math.min(1, birikim * 30)); if ((uiT -= dt) <= 0) { uiT = .15; harita(); if (g) arayuz(); } else if (tut || tusYon || gidis !== null) harita();
  }
  function show() { if (!root) return; gorunur = true; $("tsAsker").children[0].dataset.h || ilkKartlar(); boyut(); if (!raf) { son = performance.now(); raf = requestAnimationFrame(kare); } }
  function ilkKartlar() { // oyun başlamadan kartlar boş durmasın
    const t = g; g = g || M.newGame("normal"); resimAge = -1; arayuz(); g = t; resimAge = -1; $("tsAsker").children[0].dataset.h = 1; sonB = "";
  }
  function hide() { if (gorunur && g && !g.over && !dur) duraklat(); gorunur = false; tusYon = 0; if (raf) cancelAnimationFrame(raf); raf = 0; if (g && !g.over) ls.yaz(SAVE, g); }
  window.CaglarOyun = { mount, show, hide, _g: () => g, _t: { get kam() { return kam; }, get vw() { return vw; }, get takip() { return takip; } } };
})();
