// Tablonun tüplü TV hali: kasa, bükülen cam (WebGL) ve düğmeler. index.html window.Tv.init(api) ile başlatır.
// Gerçek kutular (#gridContainer) yerinde durur ama görünmez: kaydırma, klavye ve ekran okuyucu onlarla çalışır.
// Buradaki tuval onların rengini düz bir resme basar, cam o resmi bükerek gösterir. Kutu değişince (class/style) kendiliğinden yenilenir.
// WebGL yoksa .tv-acik eklenmez, eski düz tablo görünür. Boşta çizim döngüsü YOK: sadece kaydırınca, değişince, düğmeye basınca çizilir.
(() => {
  const BUKME = 1; // Gürkan "Orta"yı seçti (27 Aralık 2026). 0.55 az, 1.6 çok
  const $ = (id) => document.getElementById(id), sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let api, kasa, ekran, ic, cam, gl, U = {}, hazir = false, S = null, sira = 0, uzerinde = null;
  let guc = 1, acik = true, mod = 0, parazit = 0, tohum = 0;
  const tab = document.createElement("canvas"), isik = document.createElement("canvas"); isik.width = 256; isik.height = 112;
  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 B,E;uniform float D,K,G,R,M,P,N,Z;uniform vec4 H;uniform sampler2D T,I;
float rast(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float kutu(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 buk(vec2 p,float g){vec2 h=B*.5,n=p/h;float A=min(30.,B.x*.036)*g;return p+vec2(n.x*n.y*n.y*A,n.y*n.x*n.x*A);}
vec3 tablo(vec2 p){p=p+B*.5+vec2(K,0.);vec2 u=p/E;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(.012,.018,.04);vec3 c=texture2D(T,u).rgb;if(H.z>0.){vec2 q=abs(p-H.xy)-H.zw;float o=max(q.x,q.y);c=mix(c,vec3(1.),step(o,2.5)*step(0.,o));c+=.18*step(o,0.);}return c;}
vec3 isik(vec2 p){p=p+B*.5+vec2(K,0.);return texture2D(I,clamp(p/E,0.,1.)).rgb;}
void main(){
 vec2 f=vec2(gl_FragCoord.x,B.y*D-gl_FragCoord.y)/D,p=f-B*.5,h=B*.5,n=p/h;
 vec2 e=h-R;float rr=R*2.6;
 vec2 w=buk(p,G),wk=buk(p,G*.3);float d=kutu(wk,e,rr);  // kenar içerikten az bükülür: cam oyuğu doldurur
 vec2 ep=vec2(1.,0.);vec2 nn=vec2(kutu(wk+ep.xy,e,rr)-d,kutu(wk+ep.yx,e,rr)-d);nn/=max(length(nn),.001);
 float kose=smoothstep(.45,1.45,n.x*n.x*n.x*n.x+n.y*n.y*n.y*n.y)*smoothstep(.45,.9,min(abs(n.x)*1.15,abs(n.y)*1.15));                 // 0 orta, 1 köşe
 vec3 c;
 if(d<0.){
  float L=mix(min(12.,B.x*.026),min(46.,B.x*.09),kose);float k=smoothstep(-L,0.,d);k*=k;     // kalın camın kenar bükmesi
  vec2 s=w-nn*k*(3.+min(27.,B.x*.05)*kose)*G;
  float dar=max(P*P,.004);s.y/=dar;float ic=step(abs(wk.y),h.y*dar);
  vec2 yon=normalize(p+.001)*(kose*2.2+k*(.4+4.*kose))*G;       // renk kırılması
  c=vec3(tablo(s+yon).r,tablo(s).g,tablo(s-yon).b);
  vec3 g=vec3(isik(s+yon*2.).r,isik(s).g,isik(s-yon*2.).b);
  c+=g*(.34+.3*k);
  c=mix(c,vec3(rast(floor(f*.7)+Z)),N*.8);
  if(M>.5){float y=dot(c,vec3(.3,.59,.11));c=M<1.5?vec3(y):vec3(.16,1.,.38)*(y*1.05+.012);}
  c=(c+(1.-P)*vec3(.75,.85,1.)*step(.001,P))*ic*step(.001,P);
  float fos=.94+.06*cos(f.x*3.14159*D*.6667);c*=fos;             // fosfor çizgileri
  c*=1.-.42*smoothstep(.35,1.9,dot(n,n));
  // tüpün bombesi: üst solda pencere yansıması, köşelerde kırılan ışık yayı
  vec2 y=w/h;float pen=smoothstep(.02,.0,abs(length((y-vec2(-.1,1.5))*vec2(.72,1.))-2.2)-.12)*smoothstep(-.1,-.95,y.x)*smoothstep(.3,-.8,y.y);
  c+=vec3(.62,.8,1.)*pen*.085;
  c+=vec3(.7,.85,1.)*.07*smoothstep(-.35,-1.05,y.y);
  float yay=exp(-pow((d+7.)/2.6,2.))*kose;float yay2=exp(-pow((d+12.)/2.4,2.))*kose;float yay3=exp(-pow((d+17.)/3.,2.))*kose;
  c+=(vec3(1.,.25,.5)*yay+vec3(.6,1.,.35)*yay2+vec3(.25,.6,1.)*yay3)*(.16+.9*P*dot(g,vec3(.33)))*(n.y<0.?1.:.65);
  c+=vec3(.75,.88,1.)*.22*exp(-pow((d+2.)/1.3,2.))*(n.y<0.?1.:.35);
 }else{
  // ekranın çevresindeki eğimli plastik: tablo ışığı buraya yansır
  float u=clamp(d/(R*1.3),0.,1.);
  float yuz=dot(nn,vec2(-.35,.94));                               // alt kenar ışık alır, üst gölgede
  c=mix(vec3(.028,.03,.036),vec3(.15,.155,.175),clamp(.38+.5*yuz,0.,1.))*(.55+.6*u);
  vec3 g=isik(w-nn*(d*2.+14.))+isik(w-nn*(d*2.+26.));
  if(M>.5){float y=dot(g,vec3(.3,.59,.11));g=M<1.5?vec3(y):vec3(.16,1.,.38)*y;}
  c+=g*P*.34*pow(1.-u,1.6);
  c*=smoothstep(0.,2.2,d);
 }
 gl_FragColor=vec4(c,1.);
}`;

  function kur() {
    const s = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, s(gl.VERTEX_SHADER, VS)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error("tv link");
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const u of "BEDKGRMPNZHTI") U[u] = gl.getUniformLocation(p, u);
    U.t = [0, 1].map(i => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; });
    hazir = true;
  }

  // Ölçüler gerçek kutulardan alınır (kaydırmadan bağımsız, düz koordinat)
  function olc() {
    const w = ekran.clientWidth; if (!w) return S = null;
    const r = ic.getBoundingClientRect(), sat = $("gridContainer").children, g0 = sat[0].lastElementChild.getBoundingClientRect(), g1 = sat[23].lastElementChild.getBoundingClientRect();
    const h = ic.clientHeight, en = ic.scrollWidth, sol = g0.left - r.left + ic.scrollLeft, ust = g0.top - r.top;
    S = { w, h, en, sol, ust, ax: (g0.width + 2) / 60, ay: (g1.top - g0.top) / 23, by: g0.height, dar: w < 700 };
    camBoy();
  }
  // Telefon/tablet: yana kaydırırken cam daha az pikselle çizilir, durunca netleşir (kaydırma kasmasın)
  const DOKUNMA = window.DOKUNMATIK ?? matchMedia("(pointer: coarse)").matches; let kayiyor = 0;
  function camBoy() {
    const d = Math.min(kayiyor ? 1 : 2, devicePixelRatio || 1), w = Math.round(S.w * d), h = Math.round(S.h * d);
    if (cam.width !== w || cam.height !== h) { cam.width = w; cam.height = h; }
  }
  function kaydi() {
    if (DOKUNMA && S) { if (!kayiyor) { kayiyor = 1; camBoy(); } clearTimeout(kaydi.t); kaydi.t = setTimeout(() => { kayiyor = 0; if (S) { camBoy(); ciz(); } }, 160); }
    ciz();
  }

  function resim() {
    const k = Math.min(2, 4096 / S.en); tab.width = Math.round(S.en * k); tab.height = Math.round(S.h * k);
    const c = tab.getContext("2d"), bx = S.ax - 2, by = S.by; c.scale(k, k);
    c.fillStyle = "#04060e"; c.fillRect(0, 0, S.en, S.h);
    c.font = `${S.dar ? 15 : 17}px VT323, monospace`; c.fillStyle = "#00f0ff"; c.textBaseline = "middle"; c.textAlign = "right";
    for (let h = 0; h < 24; h++) c.fillText(String(h).padStart(2, "0") + ":00", S.sol - 8, S.ust + h * S.ay + by / 2);
    c.textAlign = "center"; for (let m = 0; m < 60; m += 5) c.fillText(String(m).padStart(2, "0"), S.sol + m * S.ax + bx / 2, S.ust - 11);
    const n = isik.getContext("2d", { willReadFrequently: true }), W = isik.width, H = isik.height; n.globalAlpha = 1; n.fillStyle = "#000"; n.fillRect(0, 0, W, H);
    let vurgu = null;
    for (const key in api.cells) {
      const e = api.cells[key], l = e.classList, i = +key.slice(0, 2), j = +key.slice(3), x = S.sol + j * S.ax, y = S.ust + i * S.ay, o = +(e.style.opacity || 1);
      c.globalAlpha = o;
      if (l.contains("filled")) {
        const renk = e.style.backgroundColor; c.fillStyle = renk; c.fillRect(x, y, bx, by);
        c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x, y, bx, 1); c.fillRect(x, y, 1, by); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(x, y + by - 1, bx, 1); c.fillRect(x + bx - 1, y, 1, by);
        n.globalAlpha = o; n.fillStyle = renk; n.fillRect(x / S.en * W, y / S.h * H, S.ax / S.en * W, (S.by + 2) / S.h * H);
      } else {
        const ac = l.contains("tb-acik");
        c.fillStyle = ac ? "rgba(170,255,0,.28)" : "rgba(255,255,255,.045)"; c.fillRect(x, y, bx, by);
        c.strokeStyle = ac ? "#aaff00" : "rgba(255,255,255,.15)"; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, bx - 1, by - 1);
        if (l.contains("tb-kapali")) { c.strokeStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(x + 2, y + by - 2); c.lineTo(x + bx - 2, y + 2); c.stroke(); }
      }
      if (l.contains("highlighted")) vurgu = [x, y];
    }
    c.globalAlpha = 1;
    if (vurgu) { c.strokeStyle = "#aaff00"; c.lineWidth = 3; c.strokeRect(vurgu[0] - 3, vurgu[1] - 3, bx + 6, by + 6); }
    // Işık: küçük resim, bir kere bulanıklaştırılır
    const im = n.getImageData(0, 0, W, H); let p = Float32Array.from(im.data), q = new Float32Array(p.length);
    for (let s = 0; s < 3; s++) for (const [st, N, M, at] of [[1, W, H, W], [W, H, W, 1]]) {
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) for (let z = 0; z < 3; z++) { let v = 0; for (let e = -2; e <= 2; e++) v += p[(j * at + Math.min(N - 1, Math.max(0, i + e)) * st) * 4 + z]; q[(j * at + i * st) * 4 + z] = v / 5; }
      [p, q] = [q, p];
    }
    for (let i = 0; i < p.length; i += 4) { im.data[i] = p[i]; im.data[i + 1] = p[i + 1]; im.data[i + 2] = p[i + 2]; im.data[i + 3] = 255; }
    n.putImageData(im, 0, 0);
    [tab, isik].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, U.t[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); });
  }

  function ciz() {
    if (sira) return;
    sira = requestAnimationFrame(() => {
      sira = 0; if (!hazir || !S) return;
      gl.viewport(0, 0, cam.width, cam.height);
      gl.uniform2f(U.B, S.w, S.h); gl.uniform2f(U.E, S.en, S.h); gl.uniform1f(U.D, cam.width / S.w); gl.uniform1f(U.K, ic.scrollLeft); gl.uniform1f(U.G, BUKME);
      gl.uniform1f(U.R, S.dar ? 5 : 7); gl.uniform1f(U.M, mod); gl.uniform1f(U.P, guc); gl.uniform1f(U.N, parazit); gl.uniform1f(U.Z, tohum);
      const k = uzerinde; if (k) gl.uniform4f(U.H, S.sol + +k.slice(3) * S.ax + (S.ax - 2) / 2, S.ust + +k.slice(0, 2) * S.ay + S.by / 2, (S.ax - 2) / 2, S.by / 2); else gl.uniform4f(U.H, 0, 0, 0, 0);
      gl.uniform1i(U.T, 0); gl.uniform1i(U.I, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }
  let resimSira = 0;
  function yenile() { // kutular değişti ya da boyut değişti
    if (!resimSira) resimSira = requestAnimationFrame(() => { resimSira = 0; if (!hazir) return; olc(); if (S) { resim(); ciz(); } });
  }
  function canlandir(ms, f, bitti) {
    if (sakin) { f(1); ciz(); bitti?.(); return; }
    const t0 = performance.now(), ad = (t) => { const x = Math.min(1, (t - t0) / ms); f(x); ciz(); if (x < 1) requestAnimationFrame(ad); else bitti?.(); };
    requestAnimationFrame(ad);
  }

  // Camın büktüğü noktanın altındaki gerçek kutu
  function kutuBul(e) {
    if (!S || !acik) return null;
    const r = ekran.getBoundingClientRect(), hx = S.w / 2, hy = S.h / 2, px = e.clientX - r.left - hx, py = e.clientY - r.top - hy, nx = px / hx, ny = py / hy, A = Math.min(30, S.w * .036) * BUKME;
    const m = Math.floor((px + nx * ny * ny * A + hx + ic.scrollLeft - S.sol) / S.ax), h = Math.floor((py + ny * nx * nx * A + hy - S.ust) / S.ay);
    return m < 0 || m > 59 || h < 0 || h > 23 ? null : String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }
  function ustune(k) { if (k !== uzerinde) { uzerinde = k; ciz(); } }

  // ---- Ekran yazısı (KANAL 2, SES...) ----
  let osdT = 0;
  function osd(yazi) { const o = $("tvOsd"); o.textContent = yazi; o.hidden = false; clearTimeout(osdT); osdT = setTimeout(() => { o.hidden = true; }, 2000); }

  // ---- Düğmeler ----
  function gucBas() {
    acik = !acik; $("tvGuc").setAttribute("aria-pressed", acik); kasa.classList.toggle("tv-kapali", !acik); ustune(null); api.gizle();
    $("tvOsd").hidden = true; const b = guc, h = acik ? 1 : 0;
    canlandir(acik ? 380 : 260, x => { guc = b + (h - b) * (acik ? 1 - (1 - x) ** 3 : x); });
  }
  const MODLAR = ["Renkli", "Siyah beyaz", "Yeşil ekran"];
  function ac() { if (!acik) { gucBas(); return true; } return false; }
  const kutularYaz = (i) => $("tvKutular").style.setProperty("--r", (i - 1) * 50 + "deg");
  function sesYaz() { const s = api.ses(); $("tvSes").style.setProperty("--r", (s.kademe / s.en * 270 - 135) + "deg"); }

  // ---- Kasaya elle kazınmış "yeis" yazıları ----
  let t = 77; const rs = () => (t = t * 16807 % 2147483647) / 2147483647;
  const HARF={y:[[[0,3],[2.2,6.6]],[[4.6,2.8],[1.2,10.4]]],e:[[[.3,5.1],[3.6,4.7],[3.1,3.1],[1.6,2.9],[.2,4.6],[.6,6.6],[2.2,7.1],[3.8,6.3]]],i:[[[.4,3.1],[.6,7]],[[.5,.7],[.7,1.3]]],s:[[[3.3,3.1],[1.3,2.8],[.4,3.9],[3,5.2],[3,6.6],[1.2,7.2],[.1,6.4]]]},EN={y:5.6,e:5,i:2,s:4.4};
  function kazi(x,y,b,aci,g){let X=0,d='';for(const h of 'yeis'){for(const c of HARF[h])d+='M'+c.map(([a,o])=>[(X+a+(rs()-.5)*.5).toFixed(2),(o+(rs()-.5)*.5).toFixed(2)].join(' ')).join('L');X+=EN[h]+(rs()-.3)*.6}
    const k=b/10,s=o=>`<path d="${d}" transform="translate(${x+o} ${y+o}) rotate(${aci}) scale(${k})" stroke-width="${g/k}"`;
    return `${s(.9)} stroke="#8d919c" opacity=".6"/>${s(0)} stroke="#050506"/>`}
  function kaziCiz() {
    const W = kasa.clientWidth, H = kasa.clientHeight, dar = W < 740; t = 77;
    const l = dar ? [[W * .17, .5, 9, -3, 1.1], [W * .68, 1, 8.5, 2, 1], [10, H * .4, 9, 92, 1], [W - 2, H * .55, 10, 88, 1.1], [W * .3, H - 87, 9, -4, 1]]
      : [[W * .11, 4, 14, -4, 1.4], [W * .47, 5, 11, 3, 1.1], [W * .83, 3, 15, 3, 1.5], [18, H * .4, 13, 94, 1.3], [W - 5, H * .5, 17, 85, 1.5], [W * .27, H - 52, 21, -7, 1.8], [W * .62, H - 36, 13, 5, 1.2]];
    $("tvKazi").innerHTML = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + l.map(a => kazi(...a)).join("") + "</g>";
  }
  function doku() {
    const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"), d = x.createImageData(96, 96);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = rs() * 255; d.data[i + 3] = 38; }
    x.putImageData(d, 0, 0); kasa.style.setProperty("--pl", `url(${c.toDataURL()})`);
  }

  function init(a) {
    api = a; kasa = document.querySelector(".cam-kasa"); ekran = kasa.querySelector(".cam-ekran"); ic = kasa.querySelector(".cam-ic"); cam = $("tvCam");
    doku(); sesYaz(); kutularYaz(0);
    try { gl = cam.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) throw Error("webgl yok"); kur(); kasa.classList.add("tv-acik"); }
    catch (e) { console.warn("TV camı açılamadı, düz tablo gösteriliyor:", e); hazir = false; }
    cam.addEventListener("webglcontextlost", (e) => { e.preventDefault(); hazir = false; kasa.classList.remove("tv-acik"); api.duz(); });
    cam.addEventListener("webglcontextrestored", () => { try { kur(); kasa.classList.add("tv-acik"); yenile(); } catch (e) {} });
    new MutationObserver(yenile).observe($("gridContainer"), { subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    new ResizeObserver(() => { kaziCiz(); yenile(); }).observe(kasa);
    document.fonts?.load("16px VT323").then(yenile).catch(() => {});

    ic.addEventListener("scroll", kaydi, { passive: true });
    // Kutular doğrudan dokunma almaz (.tv-acik): önce camın bükmesi hesaplanır, sonra doğru kutuya basılır
    let bas = null, surukledi = false;
    ic.addEventListener("click", (e) => {
      if (!hazir || e.target.closest(".minute-cell")) return; // kutunun kendi tıklaması (klavye ya da aşağıdaki .click())
      if (surukledi) { surukledi = false; return; }
      if (ac()) return;
      const k = kutuBul(e); if (k) api.cells[k].click();
    });
    if (matchMedia("(hover: hover)").matches) {
      ic.addEventListener("mousemove", (e) => { if (!hazir || bas) return; const k = kutuBul(e); ustune(k); ic.style.cursor = k ? "pointer" : ""; if (k) api.goster(e, k); else api.gizle(); });
      ic.addEventListener("mouseleave", () => { if (hazir) { ustune(null); api.gizle(); } });
      // Dar pencerede fareyle tutup sürükleme
      ic.addEventListener("mousedown", (e) => { surukledi = false; if (hazir && e.button === 0 && ic.scrollWidth > ic.clientWidth) bas = { x: e.clientX, s: ic.scrollLeft }; });
      addEventListener("mousemove", (e) => { if (!bas) return; const f = e.clientX - bas.x; if (Math.abs(f) > 5) { surukledi = true; api.gizle(); ic.scrollLeft = bas.s - f; } });
      addEventListener("mouseup", () => { bas = null; });
    }
    ic.addEventListener("focusin", (e) => { const c = e.target.closest(".minute-cell"); if (c && c.matches(":focus-visible")) ustune(c.dataset.time); });
    ic.addEventListener("focusout", () => ustune(null));

    $("tvGuc").addEventListener("click", () => { api.playSfx("click"); gucBas(); });
    $("tvMod").addEventListener("click", () => { api.playSfx("click"); if (ac()) return; mod = (mod + 1) % 3; osd(MODLAR[mod]); ciz(); });
    $("tvKutular").addEventListener("click", () => { api.playSfx("tick"); if (ac()) return; const k = api.kutular(); kutularYaz(k.i); osd(k.ad); });
    kasa.querySelector(".tv-gosterge").addEventListener("click", (e) => { if (!acik && e.target.closest("button")) gucBas(); });
    let kanalAci = -40;
    $("tvKanal").addEventListener("click", () => {
      api.playSfx("tick"); if (ac()) return;
      const k = api.kanal(); kanalAci += 45; $("tvKanal").style.setProperty("--r", kanalAci + "deg");
      osd(k.tek ? "Başka kanal yok" : `KANAL ${k.no}  ${k.ad}`);
      canlandir(k.tek ? 180 : 420, x => { parazit = 1 - x; tohum = Math.floor(x * 24) * 7.3; });
    });
    $("tvSes").addEventListener("click", () => { if (ac()) return; const s = api.sesDegis(); sesYaz(); osd(s.kademe ? "SES " + "▮".repeat(s.kademe) + "▯".repeat(s.en - s.kademe) : "SES KAPALI"); });
  }
  window.Tv = { init, kutularYaz: (i) => { kutularYaz(i); $("tvOsd").hidden = true; }, sesYaz: () => api && sesYaz(), get calisiyor() { return hazir; } };
})();
