// OYUN CAMI — Lağımdan Uzaya (turuncu) ve Rezervuar (yeşil) oyunlarının retro kasası ve bükülen camı.
// Oyunun kendi tuvali yerinde durur (dokunma, fare, klavye onda), görünmez olur; üstteki WebGL tuvali onun resmini TV gibi bükerek gösterir.
// TELEFON VE TABLETTE CAM YOK (28 Aralık 2026): her karede oyunun resmini ekran kartına yeniden yüklemek kastırıyordu; yerine CSS cam görüntüsü (.oc-duz), bükme olmaz.
// WebGL yoksa .oc-acik eklenmez, oyun düz görünür. Oyun ekranda değilken çizim döngüsü durur.
(() => {
  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  // B: ekran boyu, D: piksel oranı, R: kenar payı, Q: kasa rengi, T: oyun, I: oyunun küçük resmi (kenara vuran ışık)
  const FS = `precision highp float;uniform vec2 B;uniform float D,R;uniform vec3 Q;uniform sampler2D T,I;
float kutu(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 buk(vec2 p,float g){vec2 h=B*.5,n=p/h;float A=min(30.,min(B.x,B.y)*.052)*g;return p+vec2(n.x*n.y*n.y*A,n.y*n.x*n.x*A);}
vec3 oyun(vec2 p){vec2 u=p/B+.5;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec3(.02,.022,.03):texture2D(T,u).rgb;}
vec3 isik(vec2 p){return texture2D(I,clamp(p/B+.5,.04,.96)).rgb;}
void main(){
 vec2 f=vec2(gl_FragCoord.x,B.y*D-gl_FragCoord.y)/D,h=B*.5,p=f-h,n=p/h,e=h-R;float rr=R*3.2;
 vec2 w=buk(p,1.)*(1.+R*.9/min(h.x,h.y)),wk=buk(p,.55);float d=kutu(wk,e,rr);
 vec2 ep=vec2(1.,0.),nn=vec2(kutu(wk+ep.xy,e,rr)-d,kutu(wk+ep.yx,e,rr)-d);nn/=max(length(nn),.001);
 float kose=smoothstep(.45,1.45,dot(n*n,n*n))*smoothstep(.45,.9,min(abs(n.x),abs(n.y))*1.15);
 vec3 c;
 if(d<0.){
  float L=mix(9.,24.,kose),k=smoothstep(-L,0.,d);k*=k;
  vec2 s=w-nn*k*(2.+9.*kose),yon=normalize(p+.001)*(kose*1.6+k*(.4+2.5*kose));
  c=vec3(oyun(s+yon).r,oyun(s).g,oyun(s-yon).b);
  c+=isik(s)*.12*k;
  c*=.965+.035*cos(f.y*3.14159*.6667);
  c*=1.-.34*smoothstep(.45,1.95,dot(n,n));
  vec2 y=w/h;float pen=smoothstep(.02,.0,abs(length((y-vec2(-.1,1.5))*vec2(.72,1.))-2.2)-.12)*smoothstep(-.1,-.95,y.x)*smoothstep(.3,-.8,y.y);
  c+=vec3(.85,.92,1.)*pen*.1+vec3(.8,.9,1.)*.06*smoothstep(-.35,-1.05,y.y);
  c+=vec3(.9,.95,1.)*.24*exp(-pow((d+2.)/1.3,2.))*(n.y<0.?1.:.35);
 }else{
  float u=clamp(d/(R*1.4),0.,1.),yuz=dot(nn,vec2(-.35,.94));
  c=Q*mix(.34,1.12,clamp(.4+.5*yuz,0.,1.))*(.6+.5*u);
  c+=isik(w-nn*(d*2.+16.))*.3*pow(1.-u,1.6);
  c*=smoothstep(0.,2.4,d);
 }
 gl_FragColor=vec4(c,1.);
}`;
  function tak(id, bolum, renk) {
    const kaynak = document.getElementById(id), ekran = kaynak?.closest(".oc-ekran"); if (!ekran) return;
    if (window.DOKUNMATIK ?? matchMedia("(pointer: coarse)").matches) { ekran.classList.add("oc-duz"); return; }
    const cam = document.createElement("canvas"); cam.className = "oc-cam"; cam.setAttribute("aria-hidden", "true");
    const gl = cam.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!gl) return;
    const kucuk = document.createElement("canvas"); kucuk.width = 24; kucuk.height = 24; const kc = kucuk.getContext("2d");
    let U, doku, w = 0, h = 0, raf = 0, son = 0, sayac = 0;
    function kur() {
      const s = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, VS)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error("oyun camı"); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const u of "BDRQTI") U[u] = gl.getUniformLocation(p, u);
      doku = [0, 1].map(i => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; });
      gl.uniform1i(U.T, 0); gl.uniform1i(U.I, 1); gl.uniform3f(U.Q, ...renk);
    }
    try { kur(); } catch (e) { console.warn("Oyun camı açılamadı, düz ekran gösteriliyor:", e); return; }
    ekran.append(cam); ekran.classList.add("oc-acik");
    cam.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ekran.classList.remove("oc-acik"); });
    cam.addEventListener("webglcontextrestored", () => { try { kur(); w = 0; ekran.classList.add("oc-acik"); } catch { } });
    const yukle = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, doku[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); };
    function dongu(t) {
      raf = 0; if (bolum.classList.contains("hidden") || bolum.offsetParent === null) return;
      raf = requestAnimationFrame(dongu);
      if (t - son < 14 || gl.isContextLost()) return; son = t;
      const g = ekran.clientWidth, y = ekran.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!g || !y) return;
      if (g !== w || y !== h) { w = g; h = y; cam.width = Math.round(g * d); cam.height = Math.round(y * d); gl.viewport(0, 0, cam.width, cam.height); gl.uniform2f(U.B, g, y); gl.uniform1f(U.D, cam.width / g); gl.uniform1f(U.R, g < 480 ? 7 : 10); }
      if (sayac++ % 6 === 0) { kc.drawImage(kaynak, 0, 0, 24, 24); yukle(1, kucuk); }
      yukle(0, kaynak); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const uyan = () => { if (!raf) raf = requestAnimationFrame(dongu); };
    new IntersectionObserver((l) => l[0].isIntersecting && uyan()).observe(ekran);
    uyan();
  }
  tak("jumperCanvas", document.getElementById("tab-jumper"), [.80, .36, .09]);
  tak("fishCanvas", document.getElementById("tab-fishing"), [.24, .50, .27]);
})();
