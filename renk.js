// Renk seçme penceresi. RenkSec.ac({baslik, aciklama, renkler, dolu: [{hex, ad}], secili}) → seçilen "#rrggbb" ya da null (vazgeçti).
// Renkler tabloya özeldir: aynı tabloda bir renk tek kişide olur (kaydı tablolar.js → renkAl yapar).
(() => {
  const YAKIN = 48; // bundan yakın renkler "çok benzer" sayılır
  const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const uzak = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  function cakisma(hex, dolu) {
    const t = dolu.find(d => d.hex === hex); if (t) return { ayni: true, ad: t.ad };
    const y = dolu.find(d => uzak(d.hex, hex) < YAKIN); return y ? { ad: y.ad } : null;
  }
  function ac({ baslik, aciklama, renkler, dolu, secili }) {
    return new Promise((bitir) => {
      const onceki = document.activeElement, w = document.createElement("div");
      renkler = renkler.map(h => h.toLowerCase());
      let hex = (secili || "").toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(hex) || cakisma(hex, dolu)) hex = renkler.find(h => !cakisma(h, dolu)) || "#3355aa";
      w.className = "rs"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "rsBaslik");
      w.innerHTML = `<form class="win-window rs-kutu"><div class="win-titlebar rs-ust"><b id="rsBaslik"></b><button type="button" data-kapat class="win-btn pr-kapat" aria-label="Kapat">×</button></div>
        <div class="rs-ic"><p id="rsAciklama"></p><div class="rs-izgara"></div>
        <label class="rs-ozel" for="rsOzel"><input id="rsOzel" type="color"> Başka bir renk seç</label>
        <p id="rsUyari" role="status"></p>
        <div class="rs-alt"><button type="button" data-kapat class="win-btn">Vazgeç</button><button type="submit" class="win-btn-primary"><i></i>Bu rengi al</button></div></div></form>`;
      const q = (s) => w.querySelector(s);
      q("#rsBaslik").textContent = baslik; q("#rsAciklama").textContent = aciklama;
      q(".rs-izgara").innerHTML = renkler.map(h => `<button type="button" data-hex="${h}" style="background-color:${h}" aria-label="${h}"></button>`).join("");
      const sec = (h) => {
        hex = h; const c = cakisma(h, dolu);
        w.querySelectorAll("[data-hex]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.hex === h); b.classList.toggle("dolu", !!cakisma(b.dataset.hex, dolu)); });
        q("#rsOzel").value = h; q("[type=submit] i").style.background = h; q("[type=submit]").disabled = !!c;
        q("#rsUyari").textContent = !c ? "" : c.ayni ? `Bu renk bu tabloda ${c.ad} adlı kişinin.` : `Bu renk ${c.ad} adlı kişinin rengine çok benziyor, biraz daha farklı seç.`;
      };
      const kapat = (sonuc) => { document.removeEventListener("keydown", tus, true); w.remove(); onceki?.focus?.({ preventScroll: true }); bitir(sonuc); };
      const tus = (e) => { if (e.key === "Escape") { e.stopPropagation(); kapat(null); } };
      w.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.hex) sec(b.dataset.hex); else if ("kapat" in b.dataset) kapat(null); });
      q("#rsOzel").addEventListener("input", (e) => sec(e.target.value.toLowerCase()));
      q("form").addEventListener("submit", (e) => { e.preventDefault(); if (!cakisma(hex, dolu)) kapat(hex); });
      document.addEventListener("keydown", tus, true);
      document.body.append(w); sec(hex); q('[aria-pressed="true"]')?.focus();
    });
  }
  window.RenkSec = { ac, cakisma };
})();
