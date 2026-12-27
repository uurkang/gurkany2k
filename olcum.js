// YÖNETİCİ → Ölçüm: haftada bir bakılacak sayılar. Kişisel izleme yok; hepsi zaten herkese açık belgelerden hesaplanır (users.tablolar, boards, haritalar.at, acik).
// Yönetici paneli açılınca hesaplanır ve o haftanın özeti settings/olcum → h.{haftaNo} içine yazılır ki haftalar karşılaştırılabilsin.
(() => {
  "use strict";
  const GUN = 86400000, HAFTA = 7 * GUN;
  let api = null, son = 0, mesgul = false;
  const haftaNo = (t = Date.now()) => Math.floor((t + 270000000) / HAFTA);
  const yuzde = (a, b) => b ? Math.round(a / b * 100) : null;
  async function hesapla() {
    const D = (...y) => api.fs.doc(api.db, ...y), simdi = Date.now(), tablolar = Tablolar.liste, ids = Object.keys(tablolar), sonKutu = {};
    await Promise.all(ids.map(async (id) => { // son kutunun zamanı: bu sezon, yoksa önceki sezon
      for (const n of [Tablolar.sezonNo(id), Tablolar.sezonNo(id) - 1]) { if (n < 0) break; const h = await api.fs.getDoc(D("haritalar", n ? `${id}~${n}` : id)); const t = h.exists() && h.data().at?.toMillis?.(); if (t) { sonKutu[id] = t; break; } }
    }));
    const canli = (id) => simdi - (sonKutu[id] || 0) < HAFTA, eski = ids.filter(id => simdi - (tablolar[id].createdAt || 0) >= 28 * GUN);
    const kisiler = Object.entries(api.users), uyeler = ids.map(id => Tablolar.uyeleri(id).length);
    const katilan = kisiler.filter(([u, k]) => (Array.isArray(k.tablolar) ? k.tablolar : []).some(t => t !== "ana" && t !== u && tablolar[t])).map(([u]) => u);
    const a = await api.fs.getDoc(D("acik", "h" + haftaNo())), k = Object.values((a.exists() && a.data().k) || {});
    return { tablo: ids.length, canli: ids.filter(canli).length, eski: eski.length, eskiCanli: eski.filter(canli).length, uye: ids.length ? Math.round(uyeler.reduce((x, y) => x + y, 0) / ids.length * 10) / 10 : 0,
      katilan: katilan.length, kuran: katilan.filter(u => tablolar[u]).length, yeniUye: kisiler.filter(([, x]) => simdi - (x.createdAt || 0) < HAFTA).length, uyeToplam: kisiler.length, acikKutu: k.length, acikKisi: new Set(k.map(x => x.u)).size };
  }
  async function ciz(zorla) {
    const kok = document.getElementById("olcum");
    if (!api || !kok || !api.isAdmin() || document.getElementById("adminPanel").classList.contains("hidden") || mesgul || (!zorla && Date.now() - son < 300000)) return;
    mesgul = true; son = Date.now();
    try {
      const o = await hesapla(), ref = api.fs.doc(api.db, "settings", "olcum"), n = haftaNo(), eskiler = await api.fs.getDoc(ref).then(s => (s.exists() && s.data().h) || {}).catch(() => ({})), g = eskiler[n - 1];
      api.fs.setDoc(ref, { h: { [n]: o } }, { merge: true }).catch(() => {});
      const fark = (y, x) => g && x !== null && x !== undefined ? `<small>Geçen hafta: ${x}${y}</small>` : "";
      const kart = (sayi, ad, alt, f) => `<div class="ol-kart"><b>${sayi}</b><span>${ad}</span><small>${alt}</small>${f}</div>`;
      const p1 = yuzde(o.eskiCanli, o.eski), p3 = yuzde(o.kuran, o.katilan);
      kok.innerHTML = `<style>#olcum { font-size: 13px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 2px solid #6b7280; } #olcum h3 { font-size: 16px; font-weight: 700; color: #000080; margin-bottom: 8px; } .ol-izgara { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 8px; } .ol-kart { padding: 12px; background: #f5f5f5; border: 2px solid #808080; } .ol-kart b { display: block; font-size: 28px; line-height: 1.1; } .ol-kart span { display: block; margin: 4px 0; font-weight: 700; } .ol-kart small { display: block; font-size: 12px; color: #444; } .ol-alt { margin-top: 10px; line-height: 1.6; }</style>
        <h3>📊 Haftalık ölçüm</h3><div class="ol-izgara">
        ${kart(p1 === null ? "-" : `%${p1}`, "4 haftadır yaşayan tablolar", o.eski ? `28 günden eski ${o.eski} tablodan ${o.eskiCanli} tanesinde bu hafta kutu doldu` : "Henüz 28 günlük tablo yok", fark("%", g && yuzde(g.eskiCanli, g.eski)))}
        ${kart(o.uye, "Tablo başına üye", `${o.tablo} tablo, ${o.canli} tanesi bu hafta aktif`, fark("", g?.uye))}
        ${kart(p3 === null ? "-" : `%${p3}`, "Katılıp kendi tablosunu kuranlar", o.katilan ? `Başkasının tablosuna katılan ${o.katilan} kişiden ${o.kuran} tanesi` : "Henüz başkasının tablosuna katılan yok", fark("%", g && yuzde(g.kuran, g.katilan)))}
        </div><p class="ol-alt"><span>Son 7 günde yeni hesap: ${o.yeniUye}, toplam: ${o.uyeToplam}.</span> <span>Herkese açık tabloda bu hafta ${o.acikKisi} kişi, ${o.acikKutu} kutu.</span><br><span>Aktiflik 27 Aralık 2026 gecesinden sonra dolan kutulardan ölçülür, eski kutular sayılmaz.</span></p>`;
    } catch (e) { console.warn("Ölçüm:", e); kok.innerHTML = `<p>Ölçüm hesaplanamadı, paneli kapatıp aç.</p>`; son = 0; }
    finally { mesgul = false; }
  }
  window.Olcum = { init: (a) => { api = a; }, ciz };
})();
