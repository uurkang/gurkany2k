// Kişiye özel tek seferlik rulo hediyeleri. Kişi siteye girince hesabına bir kez eklenir (users.hediyeler.{id} bayrağı).
// Yeni hediye: listeye satır ekle, id BENZERSİZ olsun. Eski satırların id'sini değiştirme, yoksa tekrar verilir.
(() => {
  const HEDIYELER = [
    { id: "uur_20261226", kime: "uur", rulo: 2000 } // kime: users.nameKey (küçük harf kullanıcı adı)
  ];
  // Tek seferlik pinball rekoru düzeltmesi: rulo vermez, son olaylara yazmaz, sonraki oyunlarda rekor normal işler
  const REKORLAR = [
    { id: "pinball_yeis_20261227", kime: "dVPPLBzSNtRPPaCHtblaVaFCnc93", best: 78321760 } // kime: uid (Yeis)
  ];
  let rekorCalisiyor = false, rekorDeneme = 0;
  async function rekorDuzelt(u) {
    const r = REKORLAR.find(x => x.kime === u.uid && api.profile && !api.profile.hediyeler?.[x.id]);
    if (!r || rekorCalisiyor || rekorDeneme >= 3) return;
    rekorCalisiyor = true; rekorDeneme++;
    try {
      await api.fs.runTransaction(api.db, async (tx) => {
        const ref = api.fs.doc(api.db, "users", u.uid), s = await tx.get(ref);
        if (!s.exists() || s.data().hediyeler?.[r.id]) return;
        tx.update(ref, { "pinball.best": r.best, ["hediyeler." + r.id]: Date.now() });
      });
    } catch (e) { console.warn("Rekor düzeltilemedi:", e); }
    finally { rekorCalisiyor = false; }
  }

  let api = null, calisiyor = false, deneme = 0;
  const bekleyen = (d) => HEDIYELER.filter(h => h.kime === d?.nameKey && !d.hediyeler?.[h.id]);

  async function onProfileChanged() {
    const u = api?.user;
    if (u) rekorDuzelt(u);
    if (!u || calisiyor || deneme >= 3 || !bekleyen(api.profile).length) return;
    calisiyor = true; deneme++;
    try {
      let toplam = 0;
      await api.fs.runTransaction(api.db, async (tx) => {
        toplam = 0;
        const ref = api.fs.doc(api.db, "users", u.uid), s = await tx.get(ref), d = s.exists() ? s.data() : null, b = bekleyen(d);
        if (!b.length) return;
        toplam = b.reduce((a, h) => a + h.rulo, 0);
        const upd = { rulo: Math.max(0, Math.floor(d.rulo || 0)) + toplam };
        b.forEach(h => { upd["hediyeler." + h.id] = Date.now(); });
        tx.update(ref, upd);
      });
      if (toplam) { deneme = 0; duyur(u.uid, toplam); }
    } catch (e) { console.warn("Hediye verilemedi:", e); }
    finally { calisiyor = false; }
  }

  // Başka bir pencere açıksa kapanmasını bekler
  function duyur(uid, n) {
    const t = setInterval(() => {
      if (api.user?.uid !== uid) return clearInterval(t);
      if (!document.getElementById("promptModal").classList.contains("hidden") || document.getElementById("noelPopup")) return;
      clearInterval(t); api.playSfx?.("win");
      api.showSystemDialog({ title: "HEDİYEN VAR", message: `Hesabına ${n.toLocaleString("tr-TR")} rulo hediye geldi! 🧻` });
    }, 700);
  }
  window.Hediye = { init: (a) => { api = a; }, onProfileChanged };
})();
