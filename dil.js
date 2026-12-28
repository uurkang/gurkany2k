// Dil katmanı: site Türkçe yazılır, İngilizce seçilince ekrandaki yazılar dil-en.js sözlüğünden çevrilir.
// Türkçe'de hiçbir şey yapmaz. Kullanıcının yazdıkları (data-ham, bilinen adlar) çevrilmez.
(function () {
  const oku = () => { try { return localStorage.getItem("dil"); } catch { return null; } };
  const yaz = (d) => { try { localStorage.setItem("dil", d); } catch { } };
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "tr") yaz(q);
  // İlk geliş: tarayıcı Türkçe değilse ve saat dilimi Türkiye değilse İngilizce
  const tahmin = () => {
    const trMi = (navigator.languages || [navigator.language || "tr"]).some(l => /^tr\b/i.test(l));
    let bolge = ""; try { bolge = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { }
    return trMi || /Istanbul|Turkey/.test(bolge) ? "tr" : "en";
  };
  const secili = q === "en" || q === "tr" ? q : oku(), dil = secili === "en" || secili === "tr" ? secili : tahmin();
  const adlar = new Set(), bellek = new Map(); // bellek: çevrilmiş yazılar
  window.Dil = { dil, adEkle: (l) => { const n = adlar.size; l.forEach(a => a && adlar.add(a)); if (adlar.size > n) bellek.clear(); }, asil: (el) => el.textContent, asilOz: (el, a) => el.getAttribute(a) || "" };
  window.ceviri = (s) => s;
  document.addEventListener("click", (e) => {
    if (!e.target.closest?.("#dilBtn")) return;
    yaz(dil === "en" ? "tr" : "en");
    const u = new URL(location.href); u.searchParams.delete("lang"); u.href === location.href ? location.reload() : location.replace(u.href);
  });
  if (dil !== "en") return;

  document.documentElement.lang = "en";
  document.write('<script src="dil-en.js?v=12"><\/script>');

  // ---- sözlük
  let tam = null, kalip = [];
  const bosluk = (s) => s.replace(/\s+/g, " ").trim();
  function kur() {
    const S = window.DIL_EN; if (!S) return false;
    tam = new Map();
    const ek = [];
    for (const k in S) {
      if (!k.includes("{}")) {
        tam.set(k, S[k]);
        if (k.length < 60) ek.push([k.toLocaleUpperCase("tr"), S[k].toUpperCase()], [k.toLocaleLowerCase("tr"), S[k].toLowerCase()]);
      } else {
        const p = k.split("{}"), son = p.length - 1;
        kalip.push({ n: p.join("").length, ilk: p[0], son: p[son], parca: p.filter(Boolean), y: S[k],
          re: new RegExp("^" + p.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).reduce((a, x, i) => a + (i === son ? "(.*)" : "(.*?)") + x) + "$", "s") });
      }
    }
    for (const [a, b] of ek) if (!tam.has(a)) tam.set(a, b);
    kalip.sort((a, b) => b.n - a.n);
    return true;
  }
  function cevir(ham) {
    if (typeof ham !== "string" || ham.length < 2 || !/[A-Za-zÇĞİÖŞÜçğıöşü%]/.test(ham)) return ham;
    if (!tam && !kur()) return ham;
    const s = bosluk(ham); if (adlar.has(s)) return ham;
    let r = bellek.get(ham); if (r !== undefined) return r;
    r = null;
    if (tam.has(s)) r = tam.get(s);
    else if (s.length < 700) {
      for (const k of kalip) {
        if (!s.startsWith(k.ilk) || !s.endsWith(k.son) || !k.parca.every(x => s.includes(x))) continue;
        const m = k.re.exec(s); if (!m) continue;
        let i = 0;
        const al = (n) => { const x = m[n] || "", c = x.trim() ? cevir(x) : x; return c; };
        r = k.y.replace(/\{(\d?)\}/g, (_, n) => al(n ? +n : ++i));
        break;
      }
      // Tam eşleşme yoksa parçala: baştaki ★ ▸ 🔒 işaretleri, sondaki iki nokta, "a · b", "a → b", art arda cümleler
      const o = r === null && /^([^\p{L}\p{N}%]+)([\p{L}\p{N}%].*)$/su.exec(s);
      if (o) { const c = cevir(o[2]); if (c !== o[2]) r = o[1] + c; }
      if (r === null && s.endsWith(" ·")) { const x = s.slice(0, -2), c = cevir(x); if (c !== x) r = c + " ·"; }
      if (r === null && s.endsWith(":")) { const c = cevir(s.slice(0, -1)); if (c !== s.slice(0, -1)) r = c + ":"; }
      for (const a of [" · ", " → ", / (?<=[.!?] )/]) if (r === null) {
        const l = s.split(a); if (l.length < 2) continue;
        const c = l.map(cevir); if (c.some((x, i) => x !== l[i])) r = c.join(typeof a === "string" ? a : " ");
      }
      if (r === null && /^\W*%\d[\d.,]*\W*$/.test(s)) r = s.replace(/%(\d+(?:[.,]\d+)?)/, "$1%");
    }
    r = r === null ? ham : ham.match(/^\s*/)[0] + r + ham.match(/\s*$/)[0];
    if (bellek.size > 6000) bellek.clear();
    bellek.set(ham, r);
    return r;
  }
  window.ceviri = cevir;
  Dil.ekle = (o) => { Object.assign(window.DIL_EN = window.DIL_EN || {}, o); tam = null; kalip = []; bellek.clear(); }; // büyük oyunların kendi sözlüğü (kul-en.js)

  // ---- sayfa
  const HAM = "[data-ham],script,style,textarea,[contenteditable]", OZ = ["title", "placeholder", "aria-label", "alt"];
  const yazi = new WeakMap(), oz = new WeakMap(); // düğüm -> {a: asıl Türkçe, c: çevrilmiş}
  function metin(n) {
    const v = n.data, o = yazi.get(n); if (o && o.c === v) return;
    const p = n.parentElement; if (!p || p.closest(HAM)) return;
    const c = cevir(v); if (c !== v) { yazi.set(n, { a: v, c }); n.data = c; } else if (o) yazi.delete(n);
  }
  function ozellik(el, a) {
    const v = el.getAttribute(a); if (!v) return;
    let o = oz.get(el); if (o && o[a] && o[a].c === v) return;
    if (el.closest("[data-ham]")) return;
    const c = cevir(v); if (c === v) return;
    if (!o) oz.set(el, o = {}); o[a] = { a: v, c }; el.setAttribute(a, c);
  }
  function gez(k) {
    if (k.nodeType === 3) return metin(k);
    if (k.nodeType !== 1) return;
    OZ.forEach(a => ozellik(k, a));
    const w = document.createTreeWalker(k, 5); let n;
    while ((n = w.nextNode())) n.nodeType === 3 ? metin(n) : OZ.forEach(a => n.hasAttribute(a) && ozellik(n, a));
  }
  const bak = new MutationObserver((l) => {
    if (!tam && !kur()) return;
    for (const m of l) {
      if (m.type === "characterData") metin(m.target);
      else if (m.type === "attributes") ozellik(m.target, m.attributeName);
      else m.addedNodes.forEach(gez);
    }
  });
  bak.observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: OZ });
  document.addEventListener("DOMContentLoaded", () => gez(document.documentElement));

  // Yönetici yazı düzenleme sistemi Türkçe asıl metinle çalışır (anahtarı ondan üretir)
  Dil.asil = (el) => { let s = ""; const w = document.createTreeWalker(el, 4); let n; while ((n = w.nextNode())) { const o = yazi.get(n); s += o && o.c === n.data ? o.a : n.data; } return s; };
  Dil.asilOz = (el, a) => { const v = el.getAttribute(a) || "", o = oz.get(el)?.[a]; return o && o.c === v ? o.a : v; };

  // ---- tuval yazıları, sayı ve tarih biçimi
  const C = CanvasRenderingContext2D.prototype;
  for (const f of ["fillText", "strokeText", "measureText"]) { const e = C[f]; C[f] = function (t, ...r) { return e.call(this, cevir(String(t)), ...r); }; }
  const bicim = (l) => l === "tr-TR" || l === "tr" ? "en-GB" : l;
  for (const [P, fs] of [[Number.prototype, ["toLocaleString"]], [Date.prototype, ["toLocaleString", "toLocaleDateString", "toLocaleTimeString"]]])
    for (const f of fs) { const e = P[f]; P[f] = function (l, o) { return e.call(this, bicim(l), o); }; }
})();
