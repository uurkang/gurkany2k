// RULO RİTMİ (Oyunlar, kod adı ritim) — açılan tuvalet kâğıdında 4 şeritli ritim oyunu. Notalar ritim-nota.js. window.Ritim {init, mount, show, hide, onProfileChanged}
// Kayıt: users.ritim {oyun, turk0, turk1, gnos0, ..., bitti: {şarkı: true}} (şarkı + zorluk: 0 Normal, 1 Zor; bitti = bir kez sonuna kadar çalındı, "Arı Kovanı" rozeti bitti.ari); girişsizken localStorage masa:ritim. Rulo: her DESEN desende 1, oyun başına en çok EN_RULO.
// Hız: her şey bir kez resme çizilir (bake), karede sadece kopyalanır. Dokunmatikte cam düz (glassDraw), bilgisayarda oyun-cam.js'teki gibi bükülür (glassGL).
(function () {
"use strict";
if(!window.RitimNota||!window.RitimSes)return; // nota dosyası gelmediyse oyun kartı da görünmez (oyun-salonu.js)
const NOTA=window.RitimNota,DESEN=5,EN_RULO=150,tl=n=>Number(n).toLocaleString('tr-TR');
let api=null,root=null,oyun=null,acik=false;
const gorunur=()=>acik,girisli=()=>!!(api?.user&&api?.profile),yerel=()=>{try{return JSON.parse(localStorage.getItem('masa:ritim'))||{}}catch{return{}}};
const kayit=()=>girisli()?api.profile.ritim||{}:yerel();
async function kaydet(k,skor,rec,rulo){
  if(!girisli()){if(rec)try{localStorage.setItem('masa:ritim',JSON.stringify({...yerel(),[k]:skor}))}catch{}return}
  const u={'ritim.oyun':api.fs.increment(1)};if(rec)u['ritim.'+k]=skor;if(rulo)u.rulo=api.fs.increment(rulo);
  try{await api.fs.updateDoc(api.fs.doc(api.db,'users',api.user.uid),u);if(rec&&skor>=300)api.postActivity?.('rekor',`Rulo Ritmi'nde yeni rekor kırdı: ${tl(skor)} puan!`)}catch(e){console.warn('Rulo Ritmi',e)}}
/* şarkı ilk kez sonuna kadar çalındı */
async function bitirdi(k){const b=kayit().bitti||{};if(b[k])return;
  if(!girisli()){try{localStorage.setItem('masa:ritim',JSON.stringify({...yerel(),bitti:{...b,[k]:true}}))}catch{}return}
  try{await api.fs.updateDoc(api.fs.doc(api.db,'users',api.user.uid),{['ritim.bitti.'+k]:true})}catch(e){console.warn('Rulo Ritmi',e)}}
/* şarkı plağı: rulonun yandan görünüşü, ortasında şarkının işareti */
const ISARET={turk:'<path d="M20 31a4 3.4 0 1 1-3-3.3V15l13-3v14a4 3.4 0 1 1-3-3.3v-6.5l-7 1.600z"/>',gnos:'<path d="M28.5 29A11 11 0 0 1 21 12a11 11 0 1 0 10 15.5q-1.200 1-2.5 1.5z"/>',ari:'<g><ellipse cx="19" cy="15" rx="4" ry="6" transform="rotate(-25 19 15)" opacity=".75"/><ellipse cx="26" cy="15" rx="4" ry="6" transform="rotate(20 26 15)" opacity=".75"/><ellipse cx="22" cy="25" rx="10" ry="6.5"/><path d="M18 19.5v11M23 19v12M28 20.5v9" stroke="#3b1030" stroke-width="2.6"/></g>'};
const plak=k=>`<svg class="rt-plak" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="23" r="20.5" fill="#3b103033"/><circle cx="22" cy="21.5" r="20.5" fill="#fff" stroke="#3b1030" stroke-width="2"/><circle cx="22" cy="21.5" r="17.5" fill="none" stroke="#e6d8c2" stroke-width="1.5"/><circle cx="22" cy="21.5" r="15" fill="${NOTA[k].renk||'#e0314f'}"/><g fill="#fffaf0">${ISARET[k]||ISARET.turk}</g></svg>`;
const sure=(k,z)=>{const x=NOTA[k],n=Math.round(x.sira.reduce((a,b)=>a+x.bolum[b][0],0)*15/(x.bpm*(z?x.zor:1)));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
const seviye=(k,z)=>`<span class="rt-sev" role="img" aria-label="Zorluk ${(NOTA[k].sev||[3,4])[z]}/5">${[1,2,3,4,5].map(i=>`<i${i<=(NOTA[k].sev||[3,4])[z]?' class="d"':''}></i>`).join('')}</span>`;
function tablo(k){const b=root?.querySelector('#rt-tablo');if(!b)return;root.querySelector('#rt-hangi').innerHTML=`<b>${NOTA[k.slice(0,-1)].ad}</b> · <span>${k.endsWith('1')?'Zor':'Normal'}</span>`;
  const l=Object.entries(api.users||{}).filter(([,u])=>u.ritim?.[k]>0).sort((x,y)=>y[1].ritim[k]-x[1].ritim[k]).slice(0,10);
  b.innerHTML=l.length?l.map(([id,u],i)=>`<div class="rt-kayit win-inset${id===api.user?.uid?' ben':''}"><span class="truncate"><b>${i+1}.</b> <span data-ham>${api.escapeHtml(u.name||'?')}</span></span><b>${tl(u.ritim[k])}</b></div>`).join(''):'Henüz rekor yok, ilk sen kır.'}
const CSS=`@font-face{font-family:"Paytone One";src:url(fonts/PaytoneOne-latin.woff2) format("woff2");font-display:swap}@font-face{font-family:"Paytone One";src:url(fonts/PaytoneOne-latin-ext.woff2) format("woff2");font-display:swap;unicode-range:U+0100-02BA,U+1E00-1E9F}
  .rt{--ink:#3b1030;--case:#f5bd3a;--case2:#cf8a12;--hot:#e0314f;--paper:#fffaf0;color:var(--ink);font-family:'Space Mono',monospace}
  .rt [hidden]{display:none!important}#rt-mp:empty{display:none}.rt button{font:inherit;color:inherit;cursor:pointer;border:0;touch-action:manipulation}.rt button:focus-visible{outline:3px solid #000;outline-offset:2px}
  #rt-case{box-sizing:border-box;width:100%;max-width:500px;height:calc(100vh - 230px);min-height:560px;max-height:860px;margin:0 auto;display:flex;flex-direction:column;padding:9px 12px 13px;border-radius:20px;background:var(--case);box-shadow:inset 5px 0 #ffd96b,inset -7px 0 var(--case2),0 0 0 3px var(--ink);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  #rt-case{scroll-margin:76px 0 72px}@media(min-width:768px){#rt-case{height:calc(100vh - 100px);min-height:480px}}
  .dokunmatik #rt-case{max-width:680px;padding:5px 6px 7px;height:calc(100vh - 200px);height:calc(100dvh - 200px)}
  #rt-case.rt-tam{position:fixed;inset:0;z-index:70;max-width:none;width:auto;height:auto;min-height:0;max-height:none;border-radius:0;box-shadow:none;padding:max(5px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(7px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}
  .rt-ust{display:flex;align-items:center;gap:8px;padding:0 4px 6px}.rt-ust>div{flex:1;font-size:12px;line-height:1.1}.rt-ust b{display:block;font:400 22px/1.1 "Paytone One",sans-serif;font-variant-numeric:tabular-nums}
  .rt .rt-ic{flex:none;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--case);display:grid;place-items:center;padding:0}.rt-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
  #rt-screen{position:relative;flex:1;min-height:0;border-radius:22px;overflow:hidden;border:4px solid var(--ink);background:#d9738d}#rt-screen.gl{border:0;box-shadow:0 0 0 4px var(--ink)}
  #rt-screen canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block}#rt-c{touch-action:none}.gl #rt-c{opacity:0}#rt-cam,#rt-glass{pointer-events:none}#rt-glass{will-change:transform;border-radius:18px}
  #rt-menu{position:absolute;inset:auto 0 0;max-height:100%;overflow:auto;padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px;background:var(--paper);border-top:5px solid var(--ink)}#rt-mt{font:400 29px/1.1 "Paytone One",sans-serif;margin:0}#rt-mp{margin:0;font-size:14px;line-height:1.4}#rt-mp b{font-size:20px}
  .rt #rt-kart{display:flex;align-items:center;gap:11px;min-height:66px;padding:7px 12px 7px 9px;text-align:left;background:#fff;border:3px solid var(--ink);border-radius:15px;line-height:1.25}.rt-plak{flex:none;width:46px;height:46px}.rt-yz{flex:1;min-width:0}.rt-yz b{display:block;font:400 17px/1.2 "Paytone One",sans-serif}.rt-yz small{display:block;font-size:12px}#rt-kart em{flex:none;font-style:normal;font-weight:700;font-size:13px;text-decoration:underline;text-underline-offset:3px}
  #rt-liste{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--paper)}.rt-lbas{display:flex;align-items:center;gap:10px;padding:9px 12px;background:var(--case);border-bottom:4px solid var(--ink)}.rt-lbas h3{margin:0;font:400 23px/1.1 "Paytone One",sans-serif}
  #rt-songs{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px;display:flex;flex-direction:column;gap:8px}.rt #rt-songs button{flex:none;display:flex;align-items:center;gap:11px;min-height:68px;padding:8px 11px 8px 9px;text-align:left;background:#fff;border:3px solid #d9c3aa;border-radius:15px;line-height:1.25}.rt #rt-songs button[aria-pressed=true]{border-color:var(--ink);background:#ffe9a8}.rt-sag{flex:none;text-align:right;font-size:12px}.rt-sag b{display:block;font:400 17px/1.2 "Paytone One",sans-serif;font-variant-numeric:tabular-nums}
  .rt-sev{display:inline-flex;gap:3px;margin-top:4px}.rt-sev i{width:11px;height:7px;border-radius:2px;background:#3b103026}.rt-sev i.d{background:var(--hot)}.rt-tamam{color:#07665a;font-weight:700}.rt-lalt{display:flex;flex-direction:column;gap:9px;padding:10px 12px 15px;border-top:4px solid var(--ink);background:#fff3d6}.rt .rt-lalt .rt-go{flex:none}
  .rt-sec{display:grid;grid-template-columns:1fr 1fr;border:3px solid var(--ink);border-radius:13px;overflow:hidden}.rt .rt-sec button{min-height:44px;padding:4px 6px;background:none;font-weight:700;font-size:14px;line-height:1.25}.rt-sec small{display:block;font-size:12px;font-weight:400}.rt .rt-sec button[aria-pressed=true]{background:var(--ink);color:var(--paper)}.dokunmatik #rt-keys{display:none}
  .rt-alt{display:flex;gap:10px}.rt .rt-go{flex:2;min-height:52px;border-radius:14px;background:var(--hot);color:#fff;font:400 21px/1 "Paytone One",sans-serif;box-shadow:0 5px 0 #8e1230}.rt .rt-go.iki{flex:1;background:#fff;color:var(--ink);box-shadow:0 5px 0 #b9a288,inset 0 0 0 3px var(--ink)}.rt-go:active{transform:translateY(4px)}
  .rt-yan{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px;margin-top:14px;color:#000;font-size:13px}.rt-yan ul{list-style:disc;padding-left:18px;line-height:1.6}.rt-kayit{display:flex;justify-content:space-between;gap:8px;padding:5px 8px}.rt-kayit.ben{background:#ffffcc}`;
function mount(el){root=el;el.innerHTML=`<style>${CSS}</style><div class="rt"><div id="rt-case"><div class="rt-ust"><div>Skor<b id="rt-score">0</b></div><div>Rekor<b id="rt-best">0</b></div>
      <button type="button" class="rt-ic" id="rt-mute" aria-label="Sesi kapat"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="rt-wave" d="M17 9a4 4 0 0 1 0 6"/></svg></button><button type="button" class="rt-ic" id="rt-pause" aria-label="Duraklat"><svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg></button></div>
      <div id="rt-screen"><canvas id="rt-c" role="img" aria-label="Rulo Ritmi"></canvas><canvas id="rt-glass" aria-hidden="true"></canvas>
      <div id="rt-menu"><h3 id="rt-mt"></h3><p id="rt-mp"></p><button type="button" id="rt-kart"></button>
      <div class="rt-alt"><button type="button" class="rt-go" id="rt-go"></button><button type="button" class="rt-go iki" id="rt-cik">Çık</button></div></div>
      <div id="rt-liste" hidden><div class="rt-lbas"><button type="button" class="rt-ic" id="rt-geri" aria-label="Geri"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h3>Şarkı seç</h3></div>
      <div id="rt-songs"></div>
      <div class="rt-lalt"><div class="rt-sec" id="rt-diff"><button type="button" data-v="0"></button><button type="button" data-v="1"></button></div><div class="rt-sec" id="rt-keys"><button type="button" data-v="0" data-ham>D F J K</button><button type="button" data-v="1" data-ham>A S D F</button></div><button type="button" class="rt-go" id="rt-lgo">Oyna</button></div></div></div></div>
      <div class="rt-yan"><div class="win-window p-3"><div class="font-bold text-sm mb-1">Skor tablosu</div><div class="text-xs mb-1" id="rt-hangi"></div><div class="space-y-1" id="rt-tablo"></div></div><div class="win-window p-3"><div class="font-bold text-sm mb-1">Nasıl oynanır</div><ul>
      <li>Her desen melodinin bir parçası. Doğru basarsan şarkıyı sen çalarsın.</li><li><b>Telefon:</b> desenin üstüne dokunman yeter, sırayı bozma.</li><li><b>Bilgisayar:</b> D F J K ya da A S D F. P duraklatır, M sesi kapatır.</li><li>Desen kutuya değince basabilirsin. Çizgide tam vuruş 3, diğerleri 1 puan. Uzun deseni sonuna kadar tutarsan +5.</li><li>Her ${DESEN} desen 1 rulo, bir oyunda en çok ${EN_RULO}.</li><li>Şarkı bitince sifon çekilir, daha hızlı başa döner.</li><li>Arının Uçuşu'nu bir kez bitirene <b>Arı Kovanı</b> rozeti.</li></ul><p class="text-xs mt-2" data-ham>Notalar: Mutopia Project. Gnossienne No. 1: Knute Snortum, CC BY-SA 4.0. Arının Uçuşu: MuseScore / Nicolas, CC0.</p></div></div></div>`;oyun=kur()}
function kur(){
const $=i=>root.querySelector('#rt-'+i),cv=$('c'),g=cv.getContext('2d',{alpha:false}),T=window.DOKUNMATIK??matchMedia('(pointer:coarse)').matches;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('ritim-'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('ritim-'+k,JSON.stringify(v))}catch{}};

/* ---------- Şarkı ---------- */
let sarki=load('sarki','turk'),bilgi,mel,back,LEN;if(!NOTA[sarki])sarki='turk';
function sarkiKur(){bilgi=NOTA[sarki];mel=[];back=[];LEN=0;
  for(const k of bilgi.sira){const[u,m,e]=bilgi.bolum[k];
    for(const w of m.split(' ')){const[p,n,d,g,o]=w.split('.').map(Number);mel.push({p:LEN+p,n,d,g:g||0,oct:o})}
    for(const w of e.split(' ')){const[p,n,d]=w.split('.').map(Number);back.push({p:LEN+p,n,d,bass:n<53})}
    if(bilgi.davul.includes(k))for(let p=k==='F'?0:4;p<u-4;p+=2)back.push({p:LEN+p,drum:p%4?'s':'k'});
    LEN+=u}
  if(bilgi.kirik)for(let p=bilgi.kirik[0];p<bilgi.kirik[1];p+=2){const q=p%16;back.push({p,drum:'h'});if(q===0||q===10)back.push({p,drum:'k'});if(q===4||q===12)back.push({p,drum:'s'})}
  back.sort((a,b)=>a.p-b.p)}
/* melodiden kağıt desenleri: bir desen en çok grup kadar onaltılık taşır (varsayılan Normal 2, Zor 1) */
const grup=()=>(bilgi.grup||[2,1])[hard?1:0];
function chart(hard){const o=[],G=grup();
  for(const m of mel){const l=o.at(-1);if(G>1&&l&&m.p%G&&!l.hold&&m.d<4&&Math.floor(l.p/G)===Math.floor(m.p/G)&&m.p-l.ns.at(-1).p===1)l.ns.push(m);else o.push({p:m.p,ns:m.g?[{p:m.p,n:m.g,d:.6},{...m,p:m.p+.5}]:[m],hold:m.d>=4?Math.min(m.d,12):0})}
  let lane=1,prev=70;
  for(const t of o){const n=(t.ns[0].d<1?t.ns[1]:t.ns[0]).n,s=n-prev;let k=lane+(s<0?-1:1)*(Math.abs(s)>4?2:1);
    if(k<0||k>3)k=k<0?(lane+1):(lane-1);t.lane=lane=k;prev=n}
  return o}

/* ---------- Ses ---------- */
let ac,master,bus,melo,ses,noise,muted=load('mute',api.ses===false);
function audio(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  master=ac.createGain();master.gain.value=muted?0:.8;const cp=ac.createDynamicsCompressor();master.connect(cp).connect(ac.destination);
  ses=window.RitimSes(ac,master);bus=ses.yol(.22);melo=ses.yol(.2);ses.davullar();
  noise=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=noise.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%3===0)v=Math.random()*2-1;d[i]=v}}
function hiss(at,dur,vol,f,out=bus){const s=ac.createBufferSource(),e=ac.createGain(),q=ac.createBiquadFilter();at=Math.max(at,ac.currentTime);s.buffer=noise;s.loop=true;q.type='bandpass';q.frequency.value=f;q.Q.value=.6;
  e.gain.setValueAtTime(vol,at);e.gain.exponentialRampToValueAtTime(.001,at+dur);s.connect(q).connect(e).connect(out);s.start(at);s.stop(at+dur);return q}
function flush(at){const q=hiss(at,1.1,.35,1800,master);q.frequency.setValueAtTime(2200,at);q.frequency.exponentialRampToValueAtTime(260,at+1.1)}
function fart(){const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),e=ac.createGain();
  hiss(t,.18,.5,3200,master);o.type='sawtooth';o.frequency.setValueAtTime(125,t+.12);o.frequency.exponentialRampToValueAtTime(58,t+.75);
  l.type='square';l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(15,t+.8);lg.gain.value=26;l.connect(lg).connect(o.frequency);
  e.gain.setValueAtTime(0,t);e.gain.setValueAtTime(.4,t+.12);e.gain.linearRampToValueAtTime(0,t+.8);o.connect(e).connect(master);o.start(t);l.start(t);o.stop(t+.85);l.stop(t+.85)}

/* ---------- Oyun durumu ---------- */
let hard=load('hard',0),keyset=load('keys',0),best=()=>kayit()[sarki+hard]||0;
const KEYS=[['KeyD','KeyF','KeyJ','KeyK'],['KeyA','KeyS','KeyD','KeyF']];
const S={mode:'demo'};
let seg,tiles,bk,ch,loops,t0,est,lastP,bits=[],pops=[],down=[0,0,0,0],face=0;
function reset(){S.bitti=false;S.son=null;S.oran=1;S.kuy=[];seg=[];tiles=[];bk=[];loops=0;sarkiKur();ch=chart(hard);addLoop();S.score=0;S.hits=0;S.head=0;S.bh=0;S.hold=[null,null,null,null];S.loop=0;S.tear=0;S.pend=[];bits=[];pops=[]}
function addLoop(){const k=loops++,s=15/(bilgi.bpm*(hard?bilgi.zor:1)*(1+bilgi.artis*k)),t=k?seg[k-1].t+LEN*seg[k-1].s:0;seg.push({t,s});
  for(const c of ch)tiles.push({p:k*LEN+c.p,t:t+c.p*s,s,lane:c.lane,ns:c.ns,hold:c.hold,end:t+(c.p+c.hold)*s});
  for(const b of back)bk.push({...b,t:t+b.p*s,s});if(k)bk.push({t,p:0,s,drum:'f'});bk.sort((a,b)=>a.t-b.t)}
function posAt(t){let k=seg.length-1;while(k&&seg[k].t>t)k--;return k*LEN+(t-seg[k].t)/seg[k].s}
const now=()=>est;
const at=t=>t0+t; /* oyun zamanı -> ses saati */
let lat=0,latT=0;
function clock(p){const d=Math.max(0,Math.min(.1,p-lastP));lastP=p;
  if(S.mode==='demo'){est+=d*.8;return}
  if(S.mode!=='play'||ac.state!=='running')return;
  if(p-latT>2){latT=p;lat=ac.outputLatency||0}
  est+=d;const e=ac.currentTime-t0-lat-est;est+=Math.abs(e)>.15?e:e*.015}
/* basış penceresi ekranda görünene uyar: desen kutuya değdiği andan (biraz öncesi dahil) kutudan çıkana kadar */
const degme=x=>(thick()/2+lw()*.3)/PPB()*x.s,erken=x=>Math.max(.14,Math.min(.28,degme(x)+.05)),gec=x=>Math.max(.12,Math.min(.2,degme(x)));

let lastPtr=T?'touch':'mouse';
addEventListener('pointerdown',e=>lastPtr=e.pointerType||lastPtr,true);
function start(){api.muzikDur?.();audio();ac.resume();{const c=bilgi.ses,h=[['marimba',69],['marimba',81]];for(const m of mel){h.push([c[0],m.n]);if(m.oct)h.push([c[0],m.n-12])}for(const b of back)if(!b.drum)h.push([b.bass?'bas':b.d>2?c[2]:c[1],b.n]);ses.hazirla(h)}tam(true);if(!T)yerles();S.touch=lastPtr==='touch';const g0=bus.gain;g0.cancelScheduledValues(0);g0.value=1;reset();S.mode='play';$('menu').hidden=$('liste').hidden=true;
  const s=seg[0].s;t0=ac.currentTime+s*16+.15;est=-(s*16+.15);lastP=performance.now()/1000;
  for(let i=0;i<4;i++)ses.cal('marimba',i===3?81:69,at(-s*4*(4-i)),.1,.4,melo);S.count=true;hud()}
function demo(){reset();S.mode='demo';est=0;lastP=performance.now()/1000}
function hud(){$('score').textContent=S.score;$('best').textContent=best()}

function press(l){down[l]=1;if(S.mode!=='play'||ac.state!=='running')return;
  const t=now();let near=false;
  for(let i=S.head;i<tiles.length;i++){const x=tiles[i];if(x.t-t>.3)break;if(x.hit)continue;near=true;
    if(x.lane===l){if(x.t-t<=erken(x)&&t-x.t<=gec(x))hit(x,t);else if(x.t>t)pops.push({l,a:1,s:'Erken!'});return}}
  if(!near){const x=tiles.find((x,i)=>i>=S.head&&!x.hit);if(x&&x.lane===l&&x.t-t<.7)pops.push({l,a:1,s:'Erken!'})}
  if(near)die(l)}
/* dokunmatik: desenin kendisine basmak yeter, sıra bozulmaz; eşlik oyuncunun temposunu izler */
function tap(l,mx,my){down[l]=1;if(S.mode!=='play'||ac.state!=='running')return;
  const t=now(),pos=posAt(t),ppb=PPB(),th=thick();
  while(tiles[S.head].hit)S.head++;
  const on=x=>{const y=ly()-(x.p-pos)*ppb,c=px()+(x.lane+.5)*lw(),top=x.hold?y-(x.hold-1.2)*ppb:y-th/2;
    return y+th/2>ry()&&Math.abs(mx-c)<lw()*.62&&my>top-th*.45&&my<y+th*1.1};
  const a=tiles[S.head],b=tiles[S.head+1];
  if(on(a)){a.fy=my;hit(a,t);if(b.q)hit(b,t);return a.lane}
  if(on(b)){b.q=true;b.fy=my;return b.lane}
  if(S.hits&&l!==a.lane&&l!==b.lane&&!S.hold[l])die(l)}
function follow(x){S.pend.length=0;const i=tiles.indexOf(x,S.head),end=tiles[i+1].t-.002;
  while(S.bh<bk.length&&bk[S.bh].t<end){const b=bk[S.bh++];if(b.t>x.t-.002)S.pend.push({w:ac.currentTime+b.t-x.t,b})}}
function backing(b,w){const c=bilgi.ses;if(b.drum==='f')flush(w);else if(b.drum)ses.vur(b.drum,w,{k:.5,s:.3,h:.1}[b.drum],bus);else if(b.bass)ses.cal('bas',b.n,w,Math.max(.12,b.d*b.s*(b.d>2?.95:1.5)),.42,bus);
  else if(b.d>2)ses.cal(c[2],b.n,w,b.d*b.s*.95,.11,bus);else ses.cal(c[1],b.n,w,Math.max(.12,b.d*b.s*1.6),.2,bus)}
function hit(x,t){const base=S.touch?t:x.t;
  /* dokunmatikte desenin içindeki notalar oyuncunun basış hızına uyar: yavaş basınca aceleyle dökülmez, hızlı basınca kesilmez */
  let h=x.s;if(S.touch){if(S.son&&x.p>S.son.p){const o=(t-S.son.t)/(x.p-S.son.p);S.oran=Math.max(.6,Math.min(1.4,(S.oran||1)*.4+o/x.s*.6))}S.son={p:x.p,t};h=x.s*(S.oran||1)}
  if(S.touch){const c=ac.currentTime;for(const k of S.kuy)if(k.w>c+.02)try{k.v.o.stop(c)}catch{}S.kuy.length=0;/* erken basınca önceki desenin kalan notaları üst üste binmesin */follow(x);x.end=t+x.hold*x.s}x.hit=true;S.hits++;const good=Math.abs(x.t-t)<.065;S.score+=good?3:1;
  x.ns.forEach((n,i)=>{const w=i?Math.max(ac.currentTime+.03,at(base+(n.p-x.ns[0].p)*h)):ac.currentTime;
    const v=ses.cal(bilgi.ses[0],n.n,w,Math.max(.1,n.d*h*1.05),.5,melo);if(S.touch&&i)S.kuy.push({w,v});if(n.oct)ses.cal(bilgi.ses[0],n.n-12,w,Math.max(.1,n.d*x.s),.26,melo);if(x.hold)x.v=v});
  if(x.hold)S.hold[x.lane]=x;
  face=good?1:0;burst(x.lane,good?12:6,x.fy);if(good||!S.touch)pops.push({l:x.lane,a:1,s:good?'Tam!':'İyi'});hud()}
function release(l){down[l]=0;const x=S.hold[l];if(!x)return;S.hold[l]=null;
  if(now()<x.end-.14){x.cut=true;if(x.v){const e=x.v.e.gain,c=ac.currentTime;e.cancelScheduledValues(c);e.setTargetAtTime(0,c,.02)}}else bonus(x)}
function bonus(x){x.done=true;S.score+=5;pops.push({l:x.lane,a:1,s:'+5'});burst(x.lane,10,x.fy);hud()}
function die(l){S.mode='dead';S.tear=.001;S.bad=l;S.tp=posAt(now());bus.gain.value=0;fart();S.hold.fill(null);
  hud();burst(l,26);const sonuc=bitir();
  setTimeout(()=>{if(S.mode==='dead')menu('son',sonuc)},950)}
/* oyun bitti: rekor ve rulo hesaba, girişsizse bu cihaza yazılır */
function bitir(){const rec=S.score>best(),rulo=Math.min(EN_RULO,Math.floor(S.hits/DESEN));if(S.hits)kaydet(sarki+hard,S.score,rec,rulo);hud();return{rec,rulo,skor:S.score,tur:S.loop+1}}
function menu(tur,x){const son=tur==='son',dur=tur==='dur';
  $('mt').textContent=son?(x.rec&&x.skor?'Yeni rekorun!':'Kağıt koptu!'):dur?'Durakladı':'Rulo Ritmi';
  $('mp').innerHTML=son?`<b>${tl(x.skor)}</b> <span>puan</span>${x.rulo?girisli()?` <span>· +${tl(x.rulo)} rulo kazandın</span>`:`<br><span>Giriş yapmış olsaydın ${tl(x.rulo)} rulo kazanırdın.</span>`:''}`:dur?'<span>Devam edince 3 saniye sayar.</span>':T?'<span>Gelen desenlere sırayla dokun, uzunlarda basılı tut. Tek hatada kağıt kopar.</span>':'<span>Desen çizgiye gelince o tuşa bas, uzunlarda basılı tut. Tek hatada kağıt kopar.</span>';
  $('go').textContent=son?'Tekrar oyna':dur?'Devam et':'Oyna';$('kart').hidden=dur;$('cik').hidden=tur==='ilk';$('liste').hidden=true;$('menu').hidden=false;segs()}
/* telefonda oynarken bütün ekranı kaplar */
function yerles(){$('case').scrollIntoView({block:T?'end':'start',behavior:'auto'})}
function tam(a){if(T)$('case').classList.toggle('rt-tam',a)}
function cik(){if(S.mode==='pause'&&S.score)bitir();tam(false);ac?.resume();demo();hud();menu('ilk')}
let cd=0;
function pause(){if(S.mode==='play'){for(let i=0;i<4;i++)release(i);S.mode='pause';ac.suspend();cd=0;menu('dur')}}
function resume(){$('menu').hidden=true;cd=performance.now()+3000;S.mode='wait'}
function go(){if(S.mode==='pause'){tam(true);resume()}else if(S.mode==='demo'||S.mode==='dead')start()}

/* ---------- Çizim ----------
   Akıcılık için her şey bir kez hazır resme (sprite) çizilir, oyun sırasında sadece kopyalanır. */
const INK=['#1f6fd6','#e0314f','#0e9a86','#8a3fd1'],DARK=['#124a96','#98162e','#07665a','#5b2592'];
let W=400,H=600,cap=T?1.5:2,D=1,sp=null;
const pw=()=>W-(T?10:Math.max(24,W*.09)),px=()=>(W-pw())/2,lw=()=>pw()/4,ly=()=>H*(T?.84:.78),ry=()=>H*(T?.06:.115),rh=()=>H*(T?.085:.1),by=()=>H*(T?.935:.9);
const PPB=()=>H*(bilgi.akis||[.108,.15,.09,.118])[(T?0:2)+(hard?1:0)],thick=()=>Math.min(lw()*(T?1.6:1),PPB()*.9*grup()),gap=()=>T?2:5;
const F=n=>'400 '+Math.round(n)+'px "Paytone One",sans-serif';
function rr(g,x,y,w,h,r){g.beginPath();if(!g.roundRect){g.rect(x,y,w,h);return}g.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function motif(g,l,x,y,s,c){g.fillStyle=c;g.beginPath();
  if(l===0){g.moveTo(x,y-s);g.bezierCurveTo(x+s*.3,y-s*.4,x+s*.75,y,x+s*.7,y+s*.35);g.arc(x,y+s*.3,s*.7,0,Math.PI);g.bezierCurveTo(x-s*.75,y,x-s*.3,y-s*.4,x,y-s)}
  else if(l===1){g.moveTo(x,y+s*.85);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.7,y-s*1.15,x,y-s*.35);g.bezierCurveTo(x+s*.7,y-s*1.15,x+s*1.5,y-s*.1,x,y+s*.85)}
  else if(l===2){for(let i=0;i<5;i++){const a=i*1.2566-1.57;g.moveTo(x,y);g.arc(x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55,s*.4,0,7)}}
  else for(let i=0;i<10;i++){const a=i*.6283-1.57,r=i%2?s*.45:s;g[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}
  g.fill();if(l===2){g.fillStyle=DARK[2];g.beginPath();g.arc(x,y,s*.24,0,7);g.fill()}}
function mk(w,h,fn){const c=document.createElement('canvas');c.width=Math.ceil(w*D);c.height=Math.ceil(h*D);const q=c.getContext('2d');q.scale(D,D);fn(q);return{c,w:c.width/D,h:c.height/D}}
const put=(s,x,y)=>g.drawImage(s.c,x,y,s.w,s.h);
function bake(){if(!W||!H)return;const w=pw(),x0=px(),L=lw(),h=rh(),th=thick(),tw=L-gap()*2,o={ne:sarki+hard};
  o.wall=mk(W,H,g=>{g.fillStyle='#d9738d';g.fillRect(0,0,W,H);const s=W/6;g.strokeStyle='#ea93a8';g.lineWidth=3;g.beginPath();for(let x=0;x<=W;x+=s){g.moveTo(x,0);g.lineTo(x,H)}for(let y=0;y<=H;y+=s){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()});
  o.paper=mk(w,H+32,g=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,H+32);g.strokeStyle='#efe3d2';g.lineWidth=1.6;g.beginPath();
    for(let y=0;y<H+32;y+=32)for(let x=0;x<w;x+=32){g.moveTo(x,y+16);g.quadraticCurveTo(x+10,y+10,x+16,y);g.quadraticCurveTo(x+22,y+10,x+32,y+16);g.quadraticCurveTo(x+22,y+22,x+16,y+32);g.quadraticCurveTo(x+10,y+22,x,y+16)}g.stroke();
    g.strokeStyle='#dccbb5';g.lineWidth=1.5;g.beginPath();for(let l=1;l<4;l++){g.moveTo(l*L,0);g.lineTo(l*L,H+32)}g.stroke()});
  o.perf=mk(w,3,g=>{g.fillStyle='#b9a288';for(let x=0;x<w;x+=16)g.fillRect(x,0,9,2.5)});
  o.tile=[0,1,2,3].map(l=>mk(tw,th+5,g=>{g.fillStyle=DARK[l];rr(g,0,5,tw,th,14);g.fill();g.fillStyle=INK[l];rr(g,0,0,tw,th,14);g.fill();g.fillStyle='#ffffff3a';rr(g,6,5,tw-12,Math.min(8,th*.1),4);g.fill();motif(g,l,tw/2,th/2,Math.min(tw,th)*.32,'#fffaf0')}));
  o.roll=mk(W,h+20,g=>{const x=x0-(T?3:6),w2=w+(T?6:12),y=h/2+2;g.fillStyle='#8d97a8';rr(g,0,y-9,W,18,9);g.fill();g.fillStyle='#e9eef5';g.fillRect(0,y-6,W,4);
    g.fillStyle='#3b103044';rr(g,x+5,y-h/2+9,w2-5,h,h*.34);g.fill();const q=g.createLinearGradient(0,y-h/2,0,y+h/2);q.addColorStop(0,'#fff');q.addColorStop(.55,'#fff3e0');q.addColorStop(1,'#d9bfa4');g.fillStyle=q;rr(g,x,y-h/2,w2,h,h*.34);g.fill()});
  o.bowl=mk(W,H-by()+6,g=>{const y=4,k=H-by(),bw=T?W:w+Math.min(20,x0*1.6),x=(W-bw)/2;g.fillStyle='#c9d6e4';rr(g,x+6,y,bw-12,k*2,40);g.fill();g.fillStyle='#fff';rr(g,x,y-4,bw,H*.055,H*.028);g.fill();g.fillStyle='#dfe8f1';rr(g,x+10,y+H*.028,bw-20,H*.014,6);g.fill();
    if(!T){g.fillStyle='#3b1030';g.font=F(H*.034);g.textAlign='center';g.textBaseline='middle';KEYS[keyset].forEach((c,l)=>g.fillText(c[3],x0+(l+.5)*L,y+H*.021))}});
  o.pop={};for(const t of['Tam!','İyi','+5','Erken!'])o.pop[t]=INK.map((_,l)=>mk(110,36,g=>{g.font=F(24);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#fffaf0';g.strokeText(t,55,19);g.fillStyle=DARK[l];g.fillText(t,55,19)}));
  sp=o}
function size(){D=Math.min(cap,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=Math.round(W*D);cv.height=Math.round(H*D);bake();glassDraw();uyan()}
let raf=0;function uyan(){if(!raf&&gorunur()&&sp){fp=performance.now();lastP=fp/1000;raf=requestAnimationFrame(frame)}}
const ro=new ResizeObserver(size);
document.fonts?.load?.('400 24px "Paytone One"','İTam').then(()=>sp&&bake()).catch(()=>{});
/* Telefon camı: tarama çizgisi, parlama ve köşe karartması tek sefer çizilir, ekran kartı üstte sabit tutar */
function glassDraw(){const c=$('glass');if(!T)return;const k=1.5;c.width=W*k;c.height=H*k;const q=c.getContext('2d');q.scale(k,k);
  q.fillStyle='#1a06180f';for(let y=0;y<H;y+=4)q.fillRect(0,y,W,1.6);
  const v=q.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.hypot(W,H)*.56);v.addColorStop(0,'#1a061800');v.addColorStop(1,'#1a061848');q.fillStyle=v;q.fillRect(0,0,W,H);
  const p=q.createLinearGradient(0,0,W*.9,H*.4);p.addColorStop(0,'#ffffff3d');p.addColorStop(.42,'#ffffff10');p.addColorStop(.425,'#fff0');p.addColorStop(.52,'#fff0');p.addColorStop(.525,'#ffffff14');p.addColorStop(.62,'#ffffff08');p.addColorStop(.625,'#fff0');q.fillStyle=p;q.fillRect(0,0,W,H);
  q.strokeStyle='#ffffff55';q.lineWidth=1.5;rr(q,1.5,1.5,W-3,H-3,20);q.stroke()}
/* Bilgisayar camı: sitedeki oyun-cam.js ile aynı bükülen WebGL cam */
let glass=null;
function glassGL(){if(T)return;const cam=document.createElement('canvas');cam.id='rt-cam';cam.setAttribute('aria-hidden','true');const gl=cam.getContext('webgl',{alpha:false,antialias:false});if(!gl)return;
  const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;uniform vec2 B;uniform float D,R;uniform vec3 Q;uniform sampler2D T,I;
float kutu(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 buk(vec2 p,float g){vec2 h=B*.5,n=p/h;float A=min(30.,min(B.x,B.y)*.052)*g;return p+vec2(n.x*n.y*n.y*A,n.y*n.x*n.x*A);}
vec3 oyun(vec2 p){vec2 u=p/B+.5;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec3(.02,.022,.03):texture2D(T,u).rgb;}
vec3 isik(vec2 p){return texture2D(I,clamp(p/B+.5,.04,.96)).rgb;}
void main(){
 vec2 f=vec2(gl_FragCoord.x,B.y*D-gl_FragCoord.y)/D,h=B*.5,p=f-h,n=p/h,e=h-R;float rr=R*3.2;
 vec2 w=buk(p,1.)*(1.+R*.9/min(h.x,h.y)),wk=buk(p,.55);float d=kutu(wk,e,rr);
 vec2 ep=vec2(1.,0.),nn=vec2(kutu(wk+ep.xy,e,rr)-d,kutu(wk+ep.yx,e,rr)-d);nn/=max(length(nn),.001);
 float kose=smoothstep(.45,1.45,dot(n*n,n*n))*smoothstep(.45,.9,min(abs(n.x),abs(n.y))*1.15);vec3 c;
 if(d<0.){float L=mix(9.,24.,kose),k=smoothstep(-L,0.,d);k*=k;
  vec2 s=w-nn*k*(2.+9.*kose);
  c=oyun(s);c+=isik(s)*.12*k;c*=.965+.035*cos(f.y*3.14159*.6667);c*=1.-.34*smoothstep(.45,1.95,dot(n,n));
  vec2 y=w/h;float pen=smoothstep(.02,.0,abs(length((y-vec2(-.1,1.5))*vec2(.72,1.))-2.2)-.12)*smoothstep(-.1,-.95,y.x)*smoothstep(.3,-.8,y.y);
  c+=vec3(.85,.92,1.)*pen*.1+vec3(.8,.9,1.)*.06*smoothstep(-.35,-1.05,y.y);c+=vec3(.9,.95,1.)*.24*exp(-pow((d+2.)/1.3,2.))*(n.y<0.?1.:.35);
 }else{float u=clamp(d/(R*1.4),0.,1.),yuz=dot(nn,vec2(-.35,.94));c=Q*mix(.34,1.12,clamp(.4+.5*yuz,0.,1.))*(.6+.5*u);c+=isik(w-nn*(d*2.+16.))*.3*pow(1.-u,1.6);c*=smoothstep(0.,2.4,d);}
 gl_FragColor=vec4(c,1.);}`;
  try{const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const U={};for(const u of'BDRQTI')U[u]=gl.getUniformLocation(p,u);
    const tx=[0,1].map(i=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x});
    gl.uniform1i(U.T,0);gl.uniform1i(U.I,1);gl.uniform3f(U.Q,.85,.6,.14);const mini=document.createElement('canvas');mini.width=mini.height=24;const mc=mini.getContext('2d');let n=0,w=0,h=0;
    const up=(i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,x)};
    $('glass').before(cam);$('screen').classList.add('gl');cam.addEventListener('webglcontextlost',()=>{glass=null;cam.remove();$('screen').classList.remove('gl')});
    glass=()=>{if(cam.width!==cv.width||cam.height!==cv.height||w!==W||h!==H){w=W;h=H;cam.width=cv.width;cam.height=cv.height;gl.viewport(0,0,cam.width,cam.height);gl.uniform2f(U.B,W,H);gl.uniform1f(U.D,cam.width/W);gl.uniform1f(U.R,9)}
      if(n++%6===0){mc.drawImage(cv,0,0,24,24);up(1,mini)}up(0,cv);gl.drawArrays(gl.TRIANGLES,0,3)}}catch{glass=null}}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function burst(l,n,y=ly()){if(calm)n=Math.min(n,3);const x=px()+(l+.5)*lw();for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.5)*340,vy:-Math.random()*380-60,r:Math.random()*6,s:5+Math.random()*7,c:Math.random()<.5?'#fffaf0':INK[l],a:1})}
function paper(pos,ppb){const x=px(),w=pw(),L=ly(),top=ry(),bot=by()+H*.02,th=thick(),q=gap(),tw=lw()-q*2;
  const off=((pos*ppb)%32+32)%32;put(sp.paper,x,off-32);
  for(let l=0;l<4;l++)if(down[l]){g.fillStyle=INK[l]+'22';g.fillRect(x+l*lw(),top,lw(),bot-top)}
  for(let m=Math.floor((pos-4-bilgi.cizgi[1])/bilgi.cizgi[0])*bilgi.cizgi[0]+bilgi.cizgi[1];;m+=bilgi.cizgi[0]){const y=L-(m-1-pos)*ppb;if(y<top)break;if(y<bot)put(sp.perf,x,y)}
  for(let i=Math.max(0,S.head-8);i<tiles.length;i++){const n=tiles[i],y=L-(n.p-pos)*ppb;if(y+th<top)break;if(n.hit&&(!n.hold||n.cut||n.done))continue;
    const l=n.lane,tx=x+l*lw()+q;
    if(n.hold){const yt=L-(n.p+n.hold-1.2-pos)*ppb,yb=n.hit?n.fy||L:y;if(yt>yb)continue;
      g.fillStyle=n.hit?INK[l]:INK[l]+'cc';rr(g,tx,yt,tw,yb-yt,14);g.fill();g.fillStyle='#fffaf066';for(let k=y-th*.75;k>yt+8;k-=22)if(k<yb-6)g.fillRect(tx+tw*.25,k,tw*.5,6);
      if(n.hit){g.fillStyle='#fff';g.globalAlpha=.4+.25*Math.sin(now()*40);rr(g,tx,yb-10,tw,20,10);g.fill();g.globalAlpha=1;continue}}
    put(sp.tile[l],tx,y-th/2)}}
function roll(pos,ppb){const x=px()-6,w=pw()+12,y=ry(),h=rh();put(sp.roll,0,y-h/2-2);
  g.strokeStyle='#d9c3aa';g.lineWidth=2;g.beginPath();for(let i=0;i<5;i++){const a=((pos*ppb/h*1.2+i*Math.PI/5)%Math.PI+Math.PI)%Math.PI,yy=y-Math.cos(a)*h/2*.92;g.moveTo(x+14,yy);g.lineTo(x+w-14,yy)}g.stroke();
  /* yüz: gözler sıradaki şeride bakar */
  const nx=tiles[S.head],look=nx?(nx.lane-1.5)*4:0,e=h*.24,dead=S.mode==='dead';
  for(const s of[-1,1]){const ex=W/2+s*h*.46;g.fillStyle='#fff';g.strokeStyle='#3b1030';g.lineWidth=3;g.beginPath();g.arc(ex,y-h*.05,e,0,7);g.fill();g.stroke();
    if(dead){g.beginPath();g.moveTo(ex-e*.5,y-h*.05-e*.5);g.lineTo(ex+e*.5,y-h*.05+e*.5);g.moveTo(ex+e*.5,y-h*.05-e*.5);g.lineTo(ex-e*.5,y-h*.05+e*.5);g.stroke()}
    else{g.fillStyle='#3b1030';g.beginPath();g.arc(ex+look*e/18,y-h*.05+e*.3,e*.52,0,7);g.fill()}}
  g.fillStyle='#3b1030';g.beginPath();if(dead)g.ellipse(W/2,y+h*.27,h*.09,h*.13,0,0,7);else g.arc(W/2,y+h*.17,h*.13,0,Math.PI);g.fill()}
function line(){const x=px(),L=ly();g.fillStyle='#3b1030';g.fillRect(x-4,L-3,pw()+8,6);if(S.touch)return;
  for(let l=0;l<4;l++){g.strokeStyle=down[l]?INK[l]:'#3b1030';g.lineWidth=down[l]?6:3;rr(g,x+l*lw()+4,L-lw()*.3,lw()-8,lw()*.6,13);g.stroke()}}
function big(s,y=H*.42){g.font=F(W*.2);g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.lineJoin='round';g.strokeStyle='#3b1030';g.strokeText(s,W/2,y);g.fillStyle='#f5bd3a';g.fillText(s,W/2,y)}

function step(){const t=now();
  while(seg[loops-1].t<t+8)addLoop();
  if(S.mode==='demo'){while(tiles[S.head].t<=t)tiles[S.head++].hit=true;for(let i=Math.max(0,S.head-6);i<S.head;i++)if(tiles[i].hold&&t>tiles[i].end-.1)tiles[i].done=true;return}
  if(S.mode!=='play')return;
  if(S.touch){while(S.pend.length&&S.pend[0].w<ac.currentTime+.05){const o=S.pend.shift();backing(o.b,o.w)}}
  else while(S.bh<bk.length&&bk[S.bh].t<t+.18){const b=bk[S.bh++];backing(b,at(b.t))}
  const L=Math.floor(posAt(t)/LEN);if(L>S.loop){S.loop=L;S.msg={s:'Hızlan!',a:1.4}}
  if(!S.bitti&&S.head>=ch.length){S.bitti=true;bitirdi(sarki)}
  for(let l=0;l<4;l++){const x=S.hold[l];if(x&&t>=x.end-.1){S.hold[l]=null;bonus(x)}}
  while(tiles[S.head].hit)S.head++;
  if(S.touch?ly()+(posAt(t)-tiles[S.head].p)*PPB()>by()+H*.02:t-tiles[S.head].t>gec(tiles[S.head]))die(tiles[S.head].lane)}
let fp=performance.now(),avg=16,slow=0;
function frame(p){raf=0;if(!gorunur())return;raf=requestAnimationFrame(frame);if(p-fp<10&&p>fp)return;const raw=p-fp,dt=Math.max(0,Math.min(.05,raw/1000));fp=p;clock(p/1000);
  if(raw<200)avg+=(raw-avg)*.05;
  /* telefon yetişemiyorsa çözünürlüğü kademeli düşür */
  if(S.mode==='play'&&avg>20){if(++slow>70&&D>1){cap=D>1.5?1.5:D>1.25?1.25:1;slow=0;avg=16;size()}}else slow=0;
  step();
  if(S.mode==='wait'&&p>cd){S.mode='play';lastP=p/1000;ac.resume()}
  if(!sp)return;if(sp.ne!==sarki+hard)bake();
  g.setTransform(D,0,0,D,0,0);put(sp.wall,0,0);
  const ppb=PPB(),pos=S.mode==='dead'?S.tp:posAt(now()),L=ly();
  if(S.mode==='dead'){S.tear=Math.min(1,S.tear+dt*1.3);const f=S.tear**2*H*.9,x=px(),n=18;
    const zig=()=>{for(let i=0;i<=n;i++)g.lineTo(x-14+(pw()+28)*i/n,L*.62+(i%2?11:-11))};
    g.save();g.beginPath();g.moveTo(-20,-20);g.lineTo(x-14,-20);zig();g.lineTo(W+20,-20);g.closePath();g.clip();paper(pos,ppb);g.restore();
    if(S.tear<1){g.save();g.translate(W/2,H/2+f);g.rotate(S.tear*(S.bad<2?-.16:.16));g.translate(-W/2,-H/2);g.beginPath();g.moveTo(-20,H*1.1);zig();g.lineTo(W+20,H*1.1);g.closePath();g.clip();paper(pos,ppb);g.restore()}line()}
  else{paper(pos,ppb);line()}
  put(sp.bowl,0,by()-4);{const q=sp.wall,h=Math.ceil(ry()*D);g.drawImage(q.c,0,0,q.c.width,h,0,0,q.w,h/D)}roll(pos,ppb);
  if(bits.length){bits=bits.filter(b=>(b.a-=dt*1.6)>0);for(const b of bits){b.vy+=1100*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=dt*8;const c=Math.cos(b.r)*D,s=Math.sin(b.r)*D;g.setTransform(c,s,-s,c,b.x*D,b.y*D);g.globalAlpha=Math.min(1,b.a*2);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/2,b.s,b.s*.7)}g.setTransform(D,0,0,D,0,0)}
  if(pops.length){pops=pops.filter(o=>(o.a-=dt*2.4)>0);for(const o of pops){g.globalAlpha=Math.min(1,o.a*2);put(sp.pop[o.s][o.l],px()+(o.l+.5)*lw()-55,Math.min(by()-34,L+(T?14:lw()*.35))-(1-o.a)*10)}}
  g.globalAlpha=1;
  if(S.mode==='play'&&now()<0){const n=Math.ceil(-now()/(seg[0].s*4));if(n<=3)big(n)}
  if(S.mode==='wait')big(Math.max(1,Math.ceil((cd-p)/1000)));
  if(S.msg&&(S.msg.a-=dt)>0){g.globalAlpha=Math.min(1,S.msg.a*2);big(S.msg.s,H*.3);g.globalAlpha=1}
  glass?.()}

/* ---------- Kontroller ---------- */
const ptr=new Map();
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),l=Math.max(0,Math.min(3,Math.floor((e.clientX-r.left-px())/lw())));try{cv.setPointerCapture(e.pointerId)}catch{}let k=l;if(S.touch)k=tap(l,e.clientX-r.left,e.clientY-r.top)??l;else press(l);ptr.set(e.pointerId,k)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{const l=ptr.get(e.pointerId);if(l!==undefined){ptr.delete(e.pointerId);release(l);down.fill(0);for(const k of ptr.values())down[k]=1}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const yazi=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
document.addEventListener('keydown',e=>{if(!gorunur()||yazi()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const l=KEYS[keyset].indexOf(e.code);
  if(l>=0){press(l);return}
  if(e.code==='Escape'&&!$('liste').hidden)liste(false);
  else if(e.code==='Escape'||e.code==='KeyP')S.mode==='pause'?resume():pause();
  else if(e.code==='KeyM')mute();
  else if((e.code==='Space'||e.code==='Enter')&&S.mode!=='demo'&&(S.mode==='play'||S.mode==='wait'||document.activeElement?.tagName!=='BUTTON')){e.preventDefault();/* sayfa kaymasın; kağıt yırtılırken de hemen baştan başlar */if($('liste').hidden&&(S.mode==='dead'||S.mode==='pause'))go()}});
document.addEventListener('keyup',e=>{if(!gorunur())return;const l=KEYS[keyset].indexOf(e.code);if(l>=0)release(l)});
cv.addEventListener('touchstart',e=>{if(S.mode!=='demo')e.preventDefault()},{passive:false});
const hide=()=>{if(S.mode==='wait'){S.mode='play'}pause()};
document.addEventListener('visibilitychange',()=>document.hidden&&hide());addEventListener('blur',()=>{if(S.mode==='play')hide()});
$('go').onclick=()=>{$('go').blur();go()};$('cik').onclick=cik;$('pause').onclick=e=>{e.currentTarget.blur();S.mode==='pause'?resume():pause()};
function mute(){muted=!muted;save('mute',muted);if(master)master.gain.value=muted?0:.8;showMute()}
function showMute(){$('mute').setAttribute('aria-pressed',muted);$('mute').setAttribute('aria-label',muted?'Sesi aç':'Sesi kapat');$('wave').setAttribute('d',muted?'M17 9l5 6M22 9l-5 6':'M17 9a4 4 0 0 1 0 6')}
$('mute').onclick=e=>{e.currentTarget.blur();mute()};
const rek=(k,z)=>kayit()[k+z]||0,ZOR=['Normal','Zor'];
function segs(){
  $('kart').innerHTML=`${plak(sarki)}<span class="rt-yz"><b>${NOTA[sarki].ad}</b><small>${ZOR[hard]}</small>${seviye(sarki,hard)}</span><em>Değiştir</em>`;
  const l=$('songs'),y=l.scrollTop;l.innerHTML=Object.entries(NOTA).map(([k,x])=>`<button type="button" data-v="${k}" aria-pressed="${k===sarki}">${plak(k)}<span class="rt-yz"><b>${x.ad}</b><small data-ham>${x.kim} · ${sure(k,hard)}</small>${seviye(k,hard)}</span><span class="rt-sag"><span>Rekor</span><b>${rek(k,hard)?tl(rek(k,hard)):'–'}</b>${kayit().bitti?.[k]?'<span class="rt-tamam">Bitirdin</span>':''}</span></button>`).join('');l.scrollTop=y;
  [...$('diff').children].forEach((b,z)=>{b.innerHTML=ZOR[z];b.setAttribute('aria-pressed',z===hard)});[...$('keys').children].forEach((b,z)=>b.setAttribute('aria-pressed',z===keyset));tablo(sarki+hard)}
function liste(a){$('liste').hidden=!a;$('menu').hidden=a;if(a){segs();$('songs').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})}else segs()}
/* listede başka şarkı ya da zorluk seçilince son oyunun sonucu kapanır */
function secildi(){demo();hud();$('mt').textContent='Rulo Ritmi';$('mp').innerHTML='';$('go').textContent='Oyna';segs()}
$('kart').onclick=()=>liste(true);$('geri').onclick=()=>liste(false);$('lgo').onclick=()=>{$('lgo').blur();start()};
$('diff').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v===undefined||+v===hard)return;hard=+v;save('hard',hard);secildi()};
$('songs').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(!v||v===sarki)return;sarki=v;save('sarki',sarki);secildi()};
$('keys').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v===undefined)return;keyset=+v;save('keys',keyset);segs();bake()};
segs();showMute();demo();hud();glassGL();menu('ilk');ro.observe(cv);
return{S,get tiles(){return tiles},now:()=>est,at:x=>[px()+(x.lane+.5)*lw(),ly()-(x.p-posAt(est))*PPB()],keys:()=>KEYS[keyset],goster(){uyan();if(S.mode==='demo')menu('ilk');hud();if(T)setTimeout(yerles,0)},gizle(){hide();if(S.mode==='pause')tam(false)},yenile(){hud();segs()}}
}
window.Ritim={init(a){api=a},mount,show(){acik=true;oyun?.goster()},hide(){if(!acik)return;oyun?.gizle();acik=false},onProfileChanged(){if(acik&&oyun?.S.mode!=='play')oyun?.yenile()},_t:{get o(){return oyun}}};
})();
