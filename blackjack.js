// =========================================================================
// BLACKJACK — rulo ile oynanır. window.Blackjack.{init,mount,show,hide}
// Kurallar: 4 deste, krupiye yumuşak 17'de çeker, blackjack 3:2, bölme (en çok 4 el), katlama, sigorta, teslim.
// Bahis el başında rulodan düşer; yarım kalan el localStorage'dan sürer. İstatistik: users.bj {el, net, bj}
// =========================================================================
(function () {
  "use strict";
  const PUL = [5, 10, 25, 50, 100, 200], DESTE = 4, KES = 52;
  const RENK = { 5: "#e8e2d4", 10: "#3a8dff", 25: "#2fb35a", 50: "#ff8a1f", 100: "#2b2b38", 200: "#b04bff" };

  // ------------------------------------------------------------ kurallar (DOM'suz)
  const puan = (k) => Math.min(10, k.r);
  function deger(ks) { let t = 0, a = 0; for (const k of ks) { t += puan(k); if (k.r === 1) a++; } const y = a > 0 && t + 10 <= 21; return { t: y ? t + 10 : t, y }; }
  const bj = (ks) => ks.length === 2 && deger(ks).t === 21;
  function krupiyeCeker(ks) { const d = deger(ks); return d.t < 17 || (d.t === 17 && d.y); }
  function rast(n) { const m = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; }
  function desteYap() { const d = []; for (let n = 0; n < DESTE; n++) for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ r, s }); for (let i = d.length - 1; i > 0; i--) { const j = rast(i + 1); [d[i], d[j]] = [d[j], d[i]]; } return d; }
  // Elin geri ödemesi (bahis önceden düşülmüştür, bu yüzden kazanç = bahis dahil toplam)
  function odeme(el, kr, bolundu) {
    if (el.teslim) return { p: Math.floor(el.b / 2), s: "teslim" };
    const o = deger(el.k).t, k = deger(kr).t, obj = !bolundu && bj(el.k), kbj = bj(kr);
    if (o > 21) return { p: 0, s: "battı" };
    if (obj && !kbj) return { p: el.b + Math.floor(el.b * 1.5), s: "bj" };
    if (kbj && !obj) return { p: 0, s: "kayıp" };
    if (k > 21 || o > k) return { p: el.b * 2, s: "kazanç" };
    return o === k ? { p: el.b, s: "berabere" } : { p: 0, s: "kayıp" };
  }
  if (typeof module !== "undefined") { module.exports = { deger, bj, krupiyeCeker, desteYap, odeme, puan }; return; }

  // ------------------------------------------------------------ durum
  let api = null, root = null, g = null, deste = [], bahis = 0, sonBahis = 0, mesgul = false, gorunur = false, sakin = false;
  let gosterilen = null, raf = 0, parca = [], sarsinti = 0, cosku = 0, seri = 0;
  const $ = (id) => document.getElementById(id);
  const bekle = (ms) => new Promise(r => setTimeout(r, sakin ? Math.min(ms, 120) : ms));
  const bakiye = () => Math.max(0, Math.floor(api?.profile?.rulo || 0));
  const uid = () => api?.user?.uid;
  const tl = (n) => Math.round(n).toLocaleString("tr-TR");
  const kayit = {
    al() { try { return JSON.parse(localStorage.getItem("bjMasa:" + uid())); } catch (e) { return null; } },
    yaz() { try { localStorage.setItem("bjMasa:" + uid(), JSON.stringify({ g, deste, sonBahis })); } catch (e) { } }
  };

  // ------------------------------------------------------------ ses (sentez: kart hışırtısı, pul tıkırtısı, akorlar)
  let ac = null, gur = null;
  function sesAc() { if (!api?.ses) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); if (!gur) { gur = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; } catch (e) { return null; } }
  function hisir(f, d, v, q = 1) { const a = sesAc(); if (!a) return; const t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), n = a.createGain(); s.buffer = gur; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * .4, t + d); b.Q.value = q; n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(n).connect(a.destination); s.start(t, Math.random() * .1); s.stop(t + d); }
  function nota(f, d, v = .06, tip = "sine", g0 = 0) { const a = sesAc(); if (!a) return; const t = a.currentTime + g0, o = a.createOscillator(), n = a.createGain(); o.type = tip; o.frequency.value = f; n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(v, t + .008); n.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(n).connect(a.destination); o.start(t); o.stop(t + d + .02); }
  const S = {
    kart: () => hisir(3200, .13, .35, .8), cevir: () => { hisir(1800, .09, .3, 1.4); nota(180, .06, .05, "triangle"); },
    pul: () => { const f = 2300 + Math.random() * 500; nota(f, .09, .05); nota(f * 1.51, .07, .035, "sine", .012); nota(f * .98, .08, .035, "sine", .05); },
    say: (i) => { nota(330 * Math.pow(1.122, i), .16, .07, "triangle"); nota(660 * Math.pow(1.122, i), .1, .03); },
    kazan: () => [523, 659, 784, 1047].forEach((f, i) => { nota(f, .5, .06, "triangle", i * .07); nota(f * 2, .3, .02, "sine", i * .07); }),
    bj: () => [523, 659, 784, 988, 1175, 1568, 2093].forEach((f, i) => { nota(f, .7, .06, "triangle", i * .065); nota(f * 1.005, .7, .03, "sawtooth", i * .065); }),
    kaybet: () => { nota(196, .4, .08, "triangle"); nota(147, .6, .08, "triangle", .14); }, bere: () => { nota(392, .2, .05, "triangle"); nota(392, .2, .05, "triangle", .14); },
    yok: () => nota(120, .15, .08, "square")
  };

  // ------------------------------------------------------------ kart çizimi
  const SIM = ["♠", "♥", "♦", "♣"].map(s => s + "\uFE0E"), AD = { 1: "A", 11: "J", 12: "Q", 13: "K" };
  const KR = ["#2c3350", "#e0344a", "#f0812a", "#1f7f6a"]; // dört renkli deste: takımlar kolay ayrılsın
  const NOKTA = { 2: "b1 b7", 3: "b1 b4 b7", 4: "a1 c1 a7 c7", 5: "a1 c1 b4 a7 c7", 6: "a1 c1 a4 c4 a7 c7", 7: "a1 c1 b2 a4 c4 a7 c7", 8: "a1 c1 b2 a4 c4 b6 a7 c7", 9: "a1 c1 a3 c3 b4 a5 c5 a7 c7", 10: "a1 c1 b2 a3 c3 a5 c5 b6 a7 c7" };
  const RESIM = { // özgün: Pompa (J), Rulo Kraliçesi (Q), Altın Klozet (K)
    11: ["......yy......", "......yy......", "......bb......", "......bb......", "......bb......", "......bb......", "......bb......", "......bb......", "....rrrrrr....", "...rRrrrrrr...", "..rRrrrrrrrr..", "..rRrkrrkrrr..", "..rRrrrrrrrr..", "..rrrrkkrrrr..", ".dddddddddddd."],
    12: ["..y...yy...y..", "..yy.yyyy.yy..", "..yyyyyyyyyy..", "..yRyyRRyyRy..", "...wwwwwwww...", "..wwwbbbbwww..", "..wwwwwwwwwd..", "..wkkwwwkkwd..", "..wkwwwwkwwd..", "..wppwwwppwd..", "..wwwRRwwwwd..", "..wwwwwwwwwd..", "..wwwwwwwwdd..", "...wwwwwwwd...", "....ww.ww....."],
    13: ["...y..yy..y...", "...yy.yy.yy...", "...yyyyyyyy...", "..............", "...gggggggg...", "...gYggggGg...", "...gYggggGg...", "...gggggggg...", "..gggggggggg..", ".gYgwwwwwwgGg.", ".gggwkwwkwggg.", "..ggwwRRwwgg..", "...gggggggG...", "....ggggG.....", "...gggggggG..."]
  };
  const PAL = { y: "#ffcf3a", b: "#a8703a", r: "#e0344a", R: "#ff7b88", k: "#1d1d2b", d: "#c9c2b4", w: "#fffdf6", p: "#ffb3c4", g: "#ffc933", Y: "#fff0a8", G: "#c98a12" };
  const resimler = {};
  function resim(r) { if (resimler[r]) return resimler[r]; const c = document.createElement("canvas"); c.width = 14; c.height = 15; const x = c.getContext("2d"); RESIM[r].forEach((s, j) => [...s].forEach((h, i) => { if (PAL[h]) { x.fillStyle = PAL[h]; x.fillRect(i, j, 1, 1); } })); return resimler[r] = c.toDataURL(); }
  function kartEl(k, kapali) {
    const e = document.createElement("div"); e.className = "bjk" + (kapali ? " kapali" : "");
    e.style.setProperty("--g", (-Math.random() * 6).toFixed(2) + "s");
    const ad = AD[k.r] || k.r, s = SIM[k.s];
    const orta = k.r === 1 ? `<i class="as">${s}</i>` : k.r > 10 ? `<img alt="" src="${resim(k.r)}">` : NOKTA[k.r].split(" ").map(n => `<i class="${n[0]} y${n[1]}">${s}</i>`).join("");
    e.innerHTML = `<div class="ic"><div class="on" style="color:${KR[k.s]}"><b>${ad}<br><small>${s}</small></b><div class="orta">${orta}</div><b class="alt">${ad}<br><small>${s}</small></b></div><div class="ar"></div></div>`;
    e.setAttribute("aria-label", kapali ? "Kapalı kart" : `${["Maça", "Kupa", "Karo", "Sinek"][k.s]} ${ad}`);
    return e;
  }

  // ------------------------------------------------------------ sahne
  const CSS = `
  #bjSahne{position:relative;overflow:hidden;border:3px solid #10131f;border-radius:10px;background:#14463f;color:#fff;font-family:'Space Mono',monospace;user-select:none;-webkit-user-select:none;--kw:clamp(70px,20vw,96px);--kh:calc(var(--kw)*1.42)}
  #bjSahne canvas.zemin,#bjSahne canvas.efekt{position:absolute;inset:0;width:100%;height:100%}#bjSahne canvas.efekt{z-index:6;pointer-events:none}
  #bjIc{position:relative;z-index:2;display:flex;flex-direction:column;min-height:min(660px,92vh);padding:10px}
  .bjust{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;font-size:12px}
  .bjkutu{background:rgba(12,16,30,.82);border:2px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 10px}.bjkutu b{font-size:18px;color:#ffe07a;display:block;line-height:1.15;font-variant-numeric:tabular-nums}
  #bjDeste{position:relative;width:46px;height:62px;margin-right:4px}#bjDeste span{position:absolute;inset:0;border-radius:6px;border:2px solid #fffaf0;background:repeating-linear-gradient(45deg,#c22b45 0 5px,#e4475f 5px 10px);box-shadow:0 2px 0 rgba(0,0,0,.4)}
  .bjalan{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:calc(var(--kh) + 40px)}
  .bjdiz{display:flex;justify-content:center;perspective:900px;min-height:var(--kh)}
  .bjk{width:var(--kw);height:var(--kh);flex:none;position:relative;animation:bjsal 5s ease-in-out infinite;animation-delay:var(--g);filter:drop-shadow(0 7px 0 rgba(0,0,0,.28))}
  .bjk+.bjk{margin-left:calc(var(--kw)*-.5)}@keyframes bjsal{0%,100%{transform:translateY(0) rotate(-1.4deg)}50%{transform:translateY(-4px) rotate(1.4deg)}}
  .bjk .ic{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .38s cubic-bezier(.3,1.5,.5,1)}.bjk.kapali .ic{transform:rotateY(180deg)}
  .bjk .on,.bjk .ar{position:absolute;inset:0;border-radius:9px;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid #fff;overflow:hidden}
  .bjk .on{background:#fffaf0;box-shadow:inset 0 0 0 2px #e6dcc6}.bjk .ar{transform:rotateY(180deg);background:radial-gradient(circle at 50% 50%,#ffe07a 0 13%,#8e1430 13.5% 19%,transparent 19.5%),repeating-linear-gradient(45deg,#c22b45 0 7px,#e4475f 7px 14px)}
  .bjk b{position:absolute;left:5px;top:4px;font:700 calc(var(--kw)*.2)/.95 'Space Mono',monospace;text-align:center}.bjk b small{font-size:.85em}.bjk b.alt{left:auto;top:auto;right:5px;bottom:4px;transform:rotate(180deg)}
  .bjk .orta{position:absolute;inset:11% 24%}.bjk .orta i{position:absolute;font:normal calc(var(--kw)*.2)/1 sans-serif;transform:translate(-50%,-50%)}
  .orta .a{left:14%}.orta .b{left:50%}.orta .c{left:86%}.orta .y1{top:9%}.orta .y2{top:23%}.orta .y3{top:36%}.orta .y4{top:50%}.orta .y5{top:64%}.orta .y6{top:77%}.orta .y7{top:91%}
  .bjk .orta .as{left:50%;top:50%;font-size:calc(var(--kw)*.6)}.bjk .orta img{position:absolute;left:50%;top:50%;width:calc(var(--kw)*.66);transform:translate(-50%,-50%);image-rendering:pixelated}
  .bjtop{background:#0c101e;border:2px solid #fff;border-radius:999px;padding:1px 14px;font-weight:700;font-size:18px;min-width:52px;text-align:center;transition:background .2s}.bjtop.iyi{background:#1f9d55}.bjtop.kotu{background:#c22b45}
  #bjEller{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}.bjel{display:flex;flex-direction:column;align-items:center;gap:6px;transition:opacity .25s,transform .25s;border-radius:12px;padding:4px}
  #bjEller.cok{--kw:clamp(46px,12vw,72px);gap:6px}#bjEller.cok .bjel{opacity:.55}#bjEller.cok .bjel.ak{opacity:1;background:rgba(255,224,122,.2);box-shadow:0 0 0 2px #ffe07a}
  .bjyigin{position:relative;height:30px;min-width:60px;display:flex;align-items:center;justify-content:center;gap:6px;font-weight:700;font-size:14px}
  #bjMesaj{min-height:64px;display:grid;place-items:center;text-align:center;font-weight:700;font-size:15px;text-shadow:0 2px 0 rgba(0,0,0,.6);padding:4px}#bjMesaj.buyuk{font-size:clamp(24px,7vw,40px);line-height:1.1;color:#ffe07a;text-shadow:0 4px 0 #8e1430,0 0 24px rgba(255,190,60,.7);animation:bjpat .45s cubic-bezier(.2,2,.4,1)}@keyframes bjpat{from{transform:scale(.3) rotate(-6deg)}}
  .bjpul{width:52px;height:52px;border-radius:50%;border:5px dashed rgba(255,255,255,.92);background:var(--r);color:#fff;font:700 14px/1 'Space Mono',monospace;box-shadow:0 5px 0 rgba(0,0,0,.4),inset 0 0 0 4px rgba(0,0,0,.18);cursor:pointer;transition:transform .12s;padding:0;flex:none}.bjpul:hover{transform:translateY(-5px) rotate(8deg)}.bjpul:active{transform:translateY(3px)}.bjpul:disabled{opacity:.35;transform:none;cursor:default}.bjpul.mini{width:26px;height:26px;border-width:3px;font-size:0;box-shadow:0 2px 0 rgba(0,0,0,.45);cursor:default}
  .bjpul[data-p="5"]{color:#2b2b38;border-color:#3a8dff}
  #bjAlt{margin-top:auto;display:flex;flex-direction:column;gap:9px;align-items:center;min-height:128px;justify-content:flex-end}.bjsira{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  .bjb{border:0;border-radius:9px;min-height:48px;padding:8px 16px;font:700 14px 'Space Mono',monospace;color:#fff;background:#3a8dff;box-shadow:0 5px 0 rgba(0,0,0,.45);cursor:pointer;transition:transform .08s,box-shadow .08s}.bjb:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.45)}.bjb:disabled{opacity:.4;cursor:default}.bjb.k{background:#d8304b}.bjb.s{background:#e07a10}.bjb.y{background:#1f9d55}.bjb.g{background:#4a5170}
  .bjb:focus-visible,.bjpul:focus-visible{outline:3px solid #fff;outline-offset:2px}
  .bjpop{position:absolute;left:50%;top:-14px;transform:translateX(-50%);background:#3a8dff;border-radius:6px;padding:0 8px;font-weight:700;font-size:16px;z-index:5;pointer-events:none}
  @media(max-width:480px){.bjpul{width:43px;height:43px;border-width:4px;font-size:12px}.bjsira{gap:6px}.bjb{padding:8px 11px;font-size:13px}#bjEller{gap:8px}}
  @media(prefers-reduced-motion:reduce){.bjk,#bjMesaj.buyuk{animation:none}.bjk .ic{transition:none}}`;

  function mount(el) {
    root = el; sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.innerHTML = `<style>${CSS}</style>
      <div id="bjSahne"><canvas class="zemin"></canvas><canvas class="efekt"></canvas><div id="bjIc">
        <div class="bjust"><div class="bjkutu">Rulon<b id="bjBakiye">0</b></div><div style="display:flex;gap:8px;align-items:flex-start"><div class="bjkutu" style="text-align:right">Kalan kart<b id="bjKalan"></b></div><div id="bjDeste"><span></span><span style="transform:translate(-3px,-3px)"></span><span style="transform:translate(-6px,-6px)"></span></div></div></div>
        <div class="bjalan"><div class="bjdiz" id="bjKr"></div><div class="bjtop" id="bjKrT" style="visibility:hidden">0</div></div>
        <div id="bjMesaj" role="status"></div>
        <div class="bjalan"><div id="bjEller"></div></div>
        <div id="bjAlt"></div></div></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-black text-xs">
        <div class="win-window p-3"><div class="font-bold text-sm mb-1">Masanın kuralları</div><ul style="list-style:disc;padding-left:18px;line-height:1.6">
          <li>21'e krupiyeden daha çok yaklaş ama geçme. As 1 ya da 11, resimler 10 sayılır.</li><li>Krupiye 17'de durur ama elinde 11 sayılan as varsa bir kart daha çeker.</li><li>İlk iki kartta 21 blackjack'tir, bahsinin 1,5 katını kazandırır.</li><li><b>Katla:</b> bahsi iki katına çıkar, tek kart al. <b>Böl:</b> aynı değerde iki kartı iki ele ayır.</li><li><b>Teslim ol:</b> kötü eli bırak, bahsin yarısını kurtar.</li><li>4 deste var ve kartlar ele geçtikçe azalıyor. Çıkanları aklında tutarsan sıradaki kartı daha iyi tahmin edersin.</li></ul></div>
        <div class="win-window p-3"><div class="font-bold text-sm mb-1">En kârlı oyuncular</div><div id="bjTablo" class="space-y-1"></div></div></div>`;
    $("bjAlt").addEventListener("click", (e) => { const b = e.target.closest("[data-p],[data-a]"); if (!b || b.disabled || mesgul) return; if (b.dataset.p) pulKoy(+b.dataset.p, b); else eylem(b.dataset.a); });
    zeminKur(); document.addEventListener("keydown", tus);
  }
  function tus(e) {
    if (!gorunur || mesgul || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || e.ctrlKey || e.metaKey) return;
    const a = { h: "cek", s: "dur", d: "katla", p: "bol" }[e.key.toLowerCase()]; const b = a && $("bjAlt").querySelector(`[data-a=${a}]`);
    if (b && !b.disabled) { e.preventDefault(); eylem(a); }
  }

  // arka plan: dönen boya girdabı (WebGL, olmazsa düz renk)
  let zemin = null, ex = null, son = 0;
  const DOKUNMA = window.DOKUNMATIK ?? matchMedia("(pointer: coarse)").matches; // telefon/tablet: zemin çeyrek boyda ve saniyede ~15 kare (yavaş dönen bulanık desen, fark edilmez)
  function zeminYap(c, ilk) { // renkler: sakin A, coşkulu A, sakin B, coşkulu B, koyu (çizerken 5. değerle değiştirilebilir)
    try {
      const gl = c.getContext("webgl", { antialias: false }); if (!gl) return null;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r;uniform float t,c;uniform vec3 P[5];
        void main(){vec2 u=(floor(gl_FragCoord.xy/2.)*2.-.5*r)/min(r.x,r.y);float d=length(u);float a=atan(u.y,u.x)+2.2/(d+.55)-t*.09;vec2 q=vec2(cos(a),sin(a))*d*3.2;
        for(int i=0;i<4;i++){float f=float(i);q+=vec2(sin(q.y*1.3+t*.23+f),cos(q.x*1.1-t*.19+f*1.7))*.62;}
        float m=.5+.5*sin(q.x+q.y*.8),n=.5+.5*cos(q.x*.7-q.y);m=floor(m*7.)/7.;
        vec3 A=mix(P[0],P[1],c),B=mix(P[2],P[3],c);
        vec3 k=mix(mix(P[4],A,n),B,m*.6);k*=1.-.32*min(d,1.6);gl_FragColor=vec4(k,1.);}`));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      const R = gl.getUniformLocation(p, "r"), T = gl.getUniformLocation(p, "t"), K = gl.getUniformLocation(p, "c"), Q = gl.getUniformLocation(p, "P"); let sonra = 0; gl.uniform3fv(Q, ilk.flat());
      return (W, H, t, k, pal) => { if (t - sonra < (DOKUNMA ? .066 : .03) && t > sonra) return; sonra = t; const w = W >> (DOKUNMA ? 2 : 1), h = H >> (DOKUNMA ? 2 : 1); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); } if (pal) gl.uniform3fv(Q, pal.flat()); gl.uniform2f(R, w, h); gl.uniform1f(T, t); gl.uniform1f(K, Math.min(1, k)); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    } catch (e) { return null; }
  }
  function zeminKur() { ex = root.querySelector(".efekt").getContext("2d"); zemin = zeminYap(root.querySelector(".zemin"), [[.05, .26, .24], [.42, .08, .2], [.09, .42, .36], [.86, .35, .12], [.04, .12, .17]]); }
  function kare(now) {
    raf = requestAnimationFrame(kare); if (now - son < 10) return; const dt = Math.min(.05, (now - son) / 1000 || 0); son = now;
    const s = $("bjSahne"), W = s.clientWidth, H = s.clientHeight; if (!W) return;
    cosku = Math.max(0, cosku - dt * .28);
    zemin?.(W, H, sakin ? 8 : now / 1000, cosku);
    const c = ex.canvas; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } else ex.clearRect(0, 0, W, H);
    parca = parca.filter(p => (p.o -= dt) > 0);
    for (const p of parca) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; ex.save(); ex.translate(p.x, p.y); ex.rotate(p.a); ex.globalAlpha = Math.min(1, p.o * 2); ex.fillStyle = p.c; ex.fillRect(-p.b / 2, -p.b / 3, p.b, p.b * .66 * Math.abs(Math.cos(p.a * 1.7)) + 1); ex.restore(); }
    sarsinti = Math.max(0, sarsinti - dt * 26); $("bjIc").style.transform = sarsinti > .3 && !sakin ? `translate(${(Math.random() - .5) * sarsinti}px,${(Math.random() - .5) * sarsinti}px)` : "";
    const b = bakiye(); if (gosterilen === null) gosterilen = b; if (gosterilen !== b) { const f = b - gosterilen; gosterilen = Math.abs(f) < 1 ? b : gosterilen + f * Math.min(1, dt * 9); $("bjBakiye").textContent = tl(gosterilen); } else if ($("bjBakiye").textContent !== tl(b)) $("bjBakiye").textContent = tl(b);
  }
  function patlat(el, n, renkler) { if (sakin) return; const s = $("bjSahne").getBoundingClientRect(), r = el.getBoundingClientRect(); for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 160 + Math.random() * 460; parca.push({ x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - .5) * 14, o: .9 + Math.random() * .9, b: 5 + Math.random() * 8, c: renkler[i % renkler.length] }); } }
  function uc(el, kaynak, ms = 380, don = 200) { if (sakin || !gorunur) return Promise.resolve(); const a = kaynak.getBoundingClientRect(), b = el.getBoundingClientRect(); const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2; return el.animate([{ transform: `translate(${x}px,${y}px) rotate(${don}deg) scale(.7)` }, { transform: `translate(${x * .25}px,${y * .25 - 34}px) rotate(${don * .15}deg) scale(1.16)`, offset: .65 }, { transform: "translate(0,5px) rotate(-3deg) scale(.96)", offset: .88 }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.25,.7,.35,1)" }).finished.catch(() => { }); }
  function mesaj(t, buyuk) { const m = $("bjMesaj"); m.className = ""; m.textContent = t; if (buyuk) { void m.offsetWidth; m.className = "buyuk"; } }
  const yazT = (e, ks, gizli) => { const d = deger(ks); e.style.visibility = ks.length ? "" : "hidden"; e.className = "bjtop" + (d.t > 21 ? " kotu" : d.t === 21 ? " iyi" : ""); e.textContent = !ks.length ? "" : gizli ? puan(ks[0]) === 1 ? "A + ?" : `${puan(ks[0])} + ?` : d.y && d.t < 21 ? `${d.t - 10} / ${d.t}` : d.t; };

  // ------------------------------------------------------------ rulo
  async function dus(n) {
    if (!uid()) return false;
    try {
      let ok = false;
      await api.fs.runTransaction(api.db, async (tx) => { const r = api.fs.doc(api.db, "users", uid()), d = (await tx.get(r)).data() || {}, v = Math.max(0, Math.floor(d.rulo || 0)); ok = v >= n; if (ok) tx.update(r, { rulo: v - n }); });
      if (!ok) { S.yok(); mesaj("Bunun için rulon yetmiyor."); }
      return ok;
    } catch (e) { S.yok(); mesaj("Bağlantı sorunu oldu, tekrar dene."); return false; }
  }
  function ode(p, yatan, blackjack) {
    const u = { "bj.el": api.fs.increment(1), "bj.net": api.fs.increment(p - yatan) }; if (p) u.rulo = api.fs.increment(p); if (blackjack) u["bj.bj"] = api.fs.increment(1);
    api.fs.updateDoc(api.fs.doc(api.db, "users", uid()), u).catch(e => console.warn("Blackjack ödemesi yazılamadı:", e));
  }

  // ------------------------------------------------------------ alt düğmeler
  const pulBtn = (p, ek = "") => `<button type="button" class="bjpul" data-p="${p}" style="--r:${RENK[p]}" aria-label="${p} rulo koy" ${ek}>${p}</button>`;
  const dg = (a, y, s = "", kapali = false) => `<button type="button" class="bjb ${s}" data-a="${a}" ${kapali ? "disabled" : ""}>${y}</button>`;
  const miniPul = (n) => { let r = n, h = ""; for (const p of [...PUL].reverse()) while (r >= p && h.split("bjpul").length < 6) { h += `<span class="bjpul mini" data-p="${p}" style="--r:${RENK[p]};margin-left:${h ? "-16px" : 0}"></span>`; r -= p; } return h; };
  function altCiz() {
    const a = $("bjAlt"); $("bjKalan").textContent = deste.length;
    if (!uid() || !api.profile) { a.innerHTML = `<div class="bjsira">${dg("giris", "Oynamak için giriş yap", "y")}</div>`; return; }
    if (!g) {
      const kalan = bakiye() - bahis;
      a.innerHTML = `<div class="bjyigin" id="bjBahis">${bahis ? miniPul(bahis) + `<span>${tl(bahis)} rulo</span>` : `<span style="opacity:.85">Pullara dokun, aynı puldan istediğin kadar koy</span>`}</div>
        <div class="bjsira">${PUL.map(p => pulBtn(p, p > kalan ? "disabled" : "")).join("")}</div>
        <div class="bjsira">${dg("temizle", "Geri al", "g", !bahis)}${sonBahis && !bahis ? dg("ayni", `Aynısı (${tl(sonBahis)})`, "s", sonBahis > bakiye()) : ""}${dg("dagit", "DAĞIT", "y", !bahis)}</div>`;
      return;
    }
    if (g.evre === "sigorta") { const s = Math.floor(g.eller[0].b / 2); a.innerHTML = `<div class="bjsira">${dg("sig1", `Sigorta yap (${s})`, "s", s > bakiye())}${dg("sig0", "Sigortasız devam", "g")}</div>`; return; }
    if (g.evre === "oyun") {
      const e = g.eller[g.ak], iki = e.k.length === 2, p = bakiye() >= e.b;
      a.innerHTML = `<div class="bjsira">${dg("cek", "KART ÇEK", "")}${dg("dur", "DUR", "k")}</div><div class="bjsira">${dg("katla", `Katla (+${e.b})`, "s", !iki || !p)}${dg("bol", `Böl (+${e.b})`, "y", !iki || !p || puan(e.k[0]) !== puan(e.k[1]) || g.eller.length > 3)}${dg("teslim", "Teslim ol", "g", !iki || g.eller.length > 1)}</div>`;
      return;
    }
    a.innerHTML = "";
  }
  function pulKoy(p, btn) {
    if (g || p > bakiye() - bahis) return S.yok();
    if (!bahis) { masaTemiz(); mesaj(""); }
    const c = btn.cloneNode(true), s = $("bjSahne").getBoundingClientRect(), r = btn.getBoundingClientRect(); S.pul(); bahis += p; altCiz();
    if (!sakin) { const h = $("bjBahis").getBoundingClientRect(); c.removeAttribute("data-p"); c.disabled = false; Object.assign(c.style, { position: "absolute", left: r.left - s.left + "px", top: r.top - s.top + "px", zIndex: 5, pointerEvents: "none" }); $("bjSahne").append(c); c.animate([{ transform: "none" }, { transform: `translate(${(h.left + h.width / 2 - r.left - r.width / 2) * .6}px,-90px) rotate(200deg)`, offset: .5 }, { transform: `translate(${h.left + h.width / 2 - r.left - r.width / 2}px,${h.top - r.top - 10}px) rotate(360deg) scale(.5)` }], { duration: 320, easing: "ease-in" }).onfinish = () => c.remove(); }
  }

  // ------------------------------------------------------------ el akışı
  const krD = () => $("bjKr"), elD = (i) => $("bjEller").children[i];
  function masaTemiz() { krD().innerHTML = ""; $("bjEller").innerHTML = ""; $("bjEller").className = ""; $("bjKrT").style.visibility = "hidden"; }
  function elEkle(i) { const d = document.createElement("div"); d.className = "bjel"; d.innerHTML = `<div class="bjdiz"></div><div class="bjtop" style="visibility:hidden">0</div><div class="bjyigin"></div>`; const c = $("bjEller"); c.insertBefore(d, c.children[i] || null); return d; }
  function elCiz() { $("bjEller").className = g.eller.length > 1 ? "cok" : ""; g.eller.forEach((e, i) => { const d = elD(i); d.classList.toggle("ak", g.evre === "oyun" && i === g.ak); yazT(d.children[1], e.k); d.children[2].innerHTML = miniPul(e.b) + `<span>${e.b}</span>`; }); }
  const cekKart = () => { const k = deste.pop(); $("bjKalan").textContent = deste.length; return k; };
  async function ver(ks, diz, kapali) { const k = cekKart(); ks.push(k); if (g) kayit.yaz(); const e = kartEl(k, true); diz.append(e); S.kart(); await uc(e, $("bjDeste")); if (!kapali) { e.classList.remove("kapali"); e.setAttribute("aria-label", `${AD[k.r] || k.r}`); S.cevir(); await bekle(160); } return e; }
  function krYaz(gizli) { yazT($("bjKrT"), g.kr, gizli); }

  async function eylem(a) {
    if (mesgul) return;
    if (a === "giris") return api.openLogin?.("Rulo 21 oynamak için giriş yap.");
    if (a === "temizle") { bahis = 0; S.pul(); return altCiz(); }
    if (a === "ayni") { masaTemiz(); mesaj(""); bahis = Math.min(sonBahis, bakiye()); S.pul(); return altCiz(); }
    mesgul = true; [...$("bjAlt").querySelectorAll("button")].forEach(b => b.disabled = true);
    try {
      if (a === "dagit") await dagit();
      else if (a === "sig1" || a === "sig0") await sigorta(a === "sig1");
      else if (g?.evre === "oyun") await oyna(a);
    } catch (e) { console.error(e); } finally { mesgul = false; if (g) kayit.yaz(); altCiz(); }
  }
  async function dagit() {
    if (!bahis || !(await dus(bahis))) return;
    masaTemiz(); mesaj("");
    if (deste.length < KES) { mesaj("Deste karıştırılıyor..."); deste = desteYap(); for (let i = 0; i < 6; i++) { S.kart(); $("bjDeste").animate([{ transform: "none" }, { transform: `translateX(${i % 2 ? 9 : -9}px) rotate(${i % 2 ? 8 : -8}deg)` }, { transform: "none" }], 110); await bekle(110); } mesaj(""); }
    sonBahis = bahis; g = { eller: [{ k: [], b: bahis }], kr: [], ak: 0, evre: "dagit", sig: 0, yatan: bahis }; bahis = 0;
    kayit.yaz(); elEkle(0); await dagitim();
  }
  // Her kart çekilir çekilmez kaydedilir: sayfa yenilenince el tam kaldığı karttan sürer (sonucu görüp geri dönmek olmaz)
  async function dagitim() {
    const e = g.eller[0], o = elD(0).children[0];
    if (e.k.length < 1) await ver(e.k, o); if (g.kr.length < 1) await ver(g.kr, krD()); krYaz(true); if (e.k.length < 2) await ver(e.k, o); elCiz(); if (g.kr.length < 2) await ver(g.kr, krD(), true); krYaz(true); elCiz();
    if (g.kr[0].r === 1 && !bj(e.k)) { g.evre = "sigorta"; mesaj("Krupiyede as var. Sigorta ister misin?"); return; }
    await bak();
  }
  async function sigorta(al) { const s = Math.floor(g.eller[0].b / 2); if (al && s) { if (!(await dus(s))) return; g.sig = s; g.yatan += s; S.pul(); } await bak(); }
  async function bak() { // krupiye blackjack kontrolü
    if (puan(g.kr[0]) === 10 || g.kr[0].r === 1) { krD().children[1].animate([{ transform: "none" }, { transform: "rotateX(38deg) translateY(-8px)" }, { transform: "none" }], 520); await bekle(520); }
    if (bj(g.kr) || bj(g.eller[0].k)) return bitir();
    if (g.sig) mesaj("Krupiyede blackjack yok, sigorta yandı."); else mesaj("");
    g.evre = "oyun"; elCiz();
  }
  async function oyna(a) {
    const e = g.eller[g.ak], d = elD(g.ak);
    if (a === "cek") { mesaj(""); await ver(e.k, d.children[0]); elCiz(); const t = deger(e.k).t; if (t > 21) { S.kaybet(); sarsinti = 9; mesaj("Battı!"); await bekle(450); return sonraki(); } if (t === 21) return sonraki(); }
    else if (a === "dur") return sonraki();
    else if (a === "teslim") { e.teslim = 1; S.bere(); return bitir(); }
    else if (a === "katla") { if (!(await dus(e.b))) return; g.yatan += e.b; e.b *= 2; e.kat = 1; kayit.yaz(); S.pul(); elCiz(); await bekle(200); await ver(e.k, d.children[0]); elCiz(); if (deger(e.k).t > 21) { S.kaybet(); sarsinti = 9; mesaj("Battı!"); await bekle(400); } return sonraki(); }
    else if (a === "bol") {
      if (!(await dus(e.b))) return; g.yatan += e.b; S.pul(); const as = e.k[0].r === 1, y = { k: [e.k.pop()], b: e.b, as }; e.as = as; g.eller.splice(g.ak + 1, 0, y); kayit.yaz();
      const yd = elEkle(g.ak + 1), kart = d.children[0].lastElementChild; elCiz(); yd.children[0].append(kart); await uc(kart, d, 260, 0);
      await ver(e.k, d.children[0]); elCiz(); await ver(y.k, yd.children[0]); elCiz();
      if (as || deger(e.k).t === 21) return sonraki();
    }
  }
  async function sonraki() {
    while (++g.ak < g.eller.length) { kayit.yaz(); const e = g.eller[g.ak]; if (!e.as && deger(e.k).t < 21) { elCiz(); return; } }
    return bitir();
  }
  async function bitir() {
    g.evre = "krupiye"; kayit.yaz(); elCiz(); altCiz();
    const bolundu = g.eller.length > 1, k2 = krD().children[1];
    await bekle(260); k2.classList.remove("kapali"); S.cevir(); krYaz(); await bekle(420);
    if (!bj(g.kr) && g.eller.some(e => !e.teslim && deger(e.k).t <= 21 && (bolundu || !bj(e.k)))) while (krupiyeCeker(g.kr)) { await ver(g.kr, krD()); krYaz(); await bekle(260); }
    let top = 0, bjVar = false, son = [];
    for (let i = 0; i < g.eller.length; i++) {
      const e = g.eller[i], r = odeme(e, g.kr, bolundu); top += r.p; son.push(r.s); if (r.s === "bj") bjVar = true;
      const d = elD(i), t = d.children[1];
      if (r.s === "kazanç" || r.s === "bj") { // kartlar tek tek zıplayıp puanını sayar
        let v = 0; const ks = [...d.children[0].children];
        for (let j = 0; j < ks.length; j++) { v += puan(e.k[j]); const p = document.createElement("span"); p.className = "bjpop"; p.textContent = "+" + (e.k[j].r === 1 && deger(e.k).y && !e.k.slice(0, j).some(x => x.r === 1) ? 11 : puan(e.k[j])); ks[j].append(p); p.animate([{ opacity: 0, transform: "translate(-50%,14px) scale(.4)" }, { opacity: 1, transform: "translate(-50%,-10px) scale(1.2)", offset: .35 }, { opacity: 0, transform: "translate(-50%,-30px)" }], 700).onfinish = () => p.remove(); ks[j].firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-16px) rotate(6deg) scale(1.08)" }, { transform: "none" }], { duration: 230 }); S.say(j + Math.min(6, seri)); await bekle(150); }
        t.className = "bjtop iyi"; patlat(d, r.s === "bj" ? 90 : 34, r.s === "bj" ? ["#ffe07a", "#ff7b88", "#fff", "#3a8dff"] : ["#ffe07a", "#fff", "#2fb35a"]);
      } else if (r.p === 0) { t.className = "bjtop kotu"; d.style.opacity = .6; }
    }
    if (g.sig && bj(g.kr)) top += g.sig * 3;
    const net = top - g.yatan, yatan = g.yatan; g = null; kayit.yaz(); ode(top, yatan, bjVar);
    if (net > 0) { seri++; cosku = Math.min(1.5, .7 + seri * .15); if (bjVar) { S.bj(); sarsinti = 14; } else S.kazan(); mesaj(bjVar ? `BLACKJACK! +${net}` : seri > 2 ? `${seri}. ÜST ÜSTE! +${net}` : `KAZANDIN! +${net}`, true); }
    else if (net === 0) { S.bere(); mesaj("Berabere, bahsin geri döndü."); }
    else { seri = 0; S.kaybet(); mesaj(son[0] === "teslim" ? `Teslim oldun, ${-net} rulo gitti.` : `Krupiye aldı. ${net} rulo`); }
    setTimeout(tablo, 900);
  }

  async function devam() { // yarım kalan eli tamamla
    mesgul = true; altCiz();
    try {
      if (g.evre === "dagit") await dagitim();
      else if (g.evre === "krupiye") await bitir();
      else if (g.evre === "oyun") {
        for (let i = 0; i < g.eller.length; i++) { const e = g.eller[i]; if (e.k.length < 2 || (e.kat && e.k.length < 3)) { await ver(e.k, elD(i).children[0]); elCiz(); } }
        const e = g.eller[g.ak]; if (!e) await bitir(); else if (e.kat || e.as || deger(e.k).t >= 21) await sonraki();
      }
    } catch (e) { console.error(e); } finally { mesgul = false; if (g) kayit.yaz(); altCiz(); }
  }
  function tablo() {
    const b = $("bjTablo"); if (!b || !api) return;
    const l = Object.entries(api.users || {}).filter(([, u]) => u.bj?.el).sort((x, y) => (y[1].bj.net || 0) - (x[1].bj.net || 0)).slice(0, 8);
    b.innerHTML = l.length ? l.map(([id, u], i) => `<div class="flex justify-between gap-2 win-inset px-2 py-1"><span class="truncate"><b>${i + 1}.</b> ${api.escapeHtml(u.name || "?")} <span class="text-gray-700">(${tl(u.bj.el)} el)</span></span><b style="color:${(u.bj.net || 0) >= 0 ? "#0b6b34" : "#b00020"}">${(u.bj.net || 0) > 0 ? "+" : ""}${tl(u.bj.net || 0)}</b></div>`).join("") : "Henüz kimse oynamadı, ilk eli sen aç.";
  }
  let masaUid = null;
  function kur() { // hesaba göre masayı kur, yarım el varsa sürdür
    masaUid = uid() || null; g = null; bahis = 0; seri = 0; deste = []; gosterilen = null; masaTemiz(); mesaj("Bahsini koy, kartlar gelsin.");
    const k = masaUid && kayit.al();
    if (k) { deste = k.deste || []; sonBahis = k.sonBahis || 0; if (k.g) { g = k.g; g.kr.forEach((c, i) => krD().append(kartEl(c, i === 1))); g.eller.forEach((e, i) => { const d = elEkle(i); e.k.forEach(c => d.children[0].append(kartEl(c))); }); krYaz(true); elCiz(); mesaj(g.evre === "sigorta" ? "Krupiyede as var. Sigorta ister misin?" : "Yarım kalan elin duruyor, devam et."); if (g.evre !== "sigorta") { devam(); tablo(); return; } } }
    if (!deste.length) deste = desteYap();
    altCiz(); tablo();
  }
  function show() { gorunur = true; if (!mesgul && (masaUid !== (uid() || null) || !deste.length)) kur(); else if (!mesgul) altCiz(); tablo(); if (!raf) { son = performance.now(); raf = requestAnimationFrame(kare); } }
  function hide() { gorunur = false; cancelAnimationFrame(raf); raf = 0; }
  window.OyunOrtak = { zeminYap, hisir, nota, S, PUL, RENK, miniPul, rast, sesAc };
  window.Blackjack = { init: (a) => { api = a; }, mount, show, hide, onProfileChanged() { if (!root || !gorunur || mesgul) return; if (masaUid !== (uid() || null)) kur(); else altCiz(); }, _t: { get g() { return g; }, set deste(d) { deste = d; }, get mesgul() { return mesgul; } } };
})();
