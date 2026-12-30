// SÜZGEÇ: isim, motto, tablo adı ve notlarda yasak içerik (Gürkan, 30 Aralık 2026). DOM'suz; node'da `require` edilir, değişince: node araclar/suzgec-test.js
// Küfür ve argo SERBEST. Yasak: nefret söylemi, Nazi övgüsü, çocuk istismarı, Atatürk'e / dine / korunan kişilere hakaret, bağlantı; herkesin gördüğü yerlerde telefon, IBAN, TC.
// Dönen değer: "" (temiz) ya da kişiye gösterilecek Türkçe neden. Bu bir ön elemedir; imayı anlamaz, kalanı şikâyet yakalar.
(() => {
  "use strict";
  const TR = { "ı": "i", "ğ": "g", "ü": "u", "ş": "s", "ö": "o", "ç": "c", "â": "a", "î": "i", "û": "u" };
  const RAKAM = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", "$": "s", "!": "i" };
  const kucuk = (s) => String(s || "").normalize("NFKC").toLocaleLowerCase("tr").replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, "").replace(/i̇/g, "i");
  const sade = (s) => kucuk(s).replace(/[ığüşöçâîû]/g, c => TR[c]).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const tek = (s) => s.replace(/(.)\1+/g, "$1"); // "ataaatürk" = "atatürk"; listeler de aynı işlemden geçer
  const coz = (s) => s.replace(/[013457@$!]/g, c => RAKAM[c]);
  const iz = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
  const L = (s) => s.split(" ").map(tek);

  const UZANTI = "(com|net|org|info|xyz|site|online|store|shop|link|app|gg|ru|io|tv)";
  const BAG = new RegExp(`https?:|www\\.|\\bt\\.me\\b|\\bbit\\.ly|youtu\\.be|[^\\s.,;:!?]+\\.${UZANTI}\\b|[^\\s]+\\s*[([](dot|nokta)[)\\]]\\s*${UZANTI}\\b`, "i");
  const kisisel = (s) => /tr\s?\d{2}(\s?\d){10,}/i.test(s) || /(\d[\s().\-_/]*){9,}/.test(s); // telefon, TC, IBAN, kart

  // --- isim gibi herkesin gördüğü kısa yazılar ---
  const HERYER = L("ataturk mustafakemal hitler himmler goebbels mengele neonazi siegheil heilhitler holokost holocaust pedofil pedophil paedophil subyanci subyancilik cocukporno childporn nigger peygamber hzmuhammed hzisa hzmusa hzibrahim");
  const KELIME = new Set(L("nazi naziler nazis fuhrer heil nigga faggot allah tanri"));
  const AYRILMIS = L("pispost adminis yonetici moderator"), TAM = new Set(L("admin yeis mod destek support sistem system"));
  function ad(yazi, { yonetici = false, isim = true } = {}) {
    if (BAG.test(yazi)) return "Bağlantı yazılamaz.";
    if (kisisel(yazi)) return "Telefon, IBAN ya da kimlik numarası yazılamaz.";
    const s = sade(yazi), p = tek(coz(s).replace(/[^a-z0-9]/g, "")), k = s.split(/[^a-z0-9@$!]+/).filter(Boolean).map(x => tek(coz(x)));
    if (/1488|8814/.test(s) || /(^|[^a-z])kkk([^a-z]|$)/.test(s)) return "Bu ifade kullanılamaz.";
    if (isim && /ataturk|mustafakemal/.test(p)) return "Bu ismi saygıdan dolayı kimse kullanamıyor.";
    if (HERYER.some(x => !(!isim && /^(ataturk|mustafakemal|peygamber|hz)/.test(x)) && p.includes(x)) || k.some(x => KELIME.has(x) && (isim || !/^(alah|tanri)$/.test(x)))) return isim ? "Bu isim kullanılamaz." : "Bu ifade kullanılamaz.";
    if (isim && !yonetici) {
      const harf = tek(s.replace(/[^a-z0-9]/g, "")).replace(/\d+$/, "");
      if (AYRILMIS.some(x => p.includes(x)) || TAM.has(p) || TAM.has(harf) || /^admin|admin$/.test(p)) return "Bu isim siteye ayrılmış, başka bir isim seç.";
    }
    if (k.some(x => MADDE.test(x))) return isim ? "Bu isim kullanılamaz." : "Uyuşturucu adı yazılamaz.";
    return metin(isim ? yazi.replace(/[_.\-\d]+/g, " ") : yazi) && isim ? "Bu isim kullanılamaz." : isim ? "" : metin(yazi);
  }

  // --- not gibi uzun yazılar ---
  const AGIR = /^(orospu|orosbu|serefsiz|pezeveng?k?|kahpe|gotveren|yavsak|siktir|sikey|sikeri|sikerler|siktig|sikik|sikim|sikme|sikis|amina|amcik|kaltak|surtuk|fahise|kevase|ibne|haysiyetsiz|namusuz|soysuz|fuck|bitch|whore|cunt|ashole)|^(oc|pic|pici|picin|picler|piclerin|picsin|pictir)$/;
  const HAFIF = /^(salak|aptal|gerizekal|gerzek|dangalak|embesil|beyinsiz|ezik|hain|kopeg?k?|deccal|ayyas|igrenc|geber|lanet|ahlaksiz|idiot|stupid|moron|loser)|^(mal|it|got|cirkin)$/;
  const ATA = /^ataturk/, DIN = /^(peygamber|muhamed|kuran|islam|alah)/, DINE = /^(alahi|dinini|dinine|kitabini|kitabina|imanini|peygamberi|kurani)/, SOV = /^(sikey|sikeri|siktig|sikim|sokay|sokar|sicay)/;
  // Korunan kişiler: kod herkese açık olduğu için adları YAZILMAZ, sade hallerinin izi durur (iz(tek(sade(ad))))
  const KISI = new Set([2527808537, 2930485404, 701981895, 3214077847]);
  const kisiMi = (w) => { for (let n = 4; n <= Math.min(w.length, 12); n++) if (KISI.has(iz(w.slice(0, n)))) return true; return false; };
  const KIMLIK = "(yahudi|ermeni|kurt|turk|arap|suriyeli|alevi|suni|musluman|hristiyan|rum|cingene|roman|zenci|siyahi|gay|escinsel|lezbiyen|trans|travesti|jew|muslim|black|kurd|armenian|arab)";
  const NEFRET = new RegExp(`\\b(sieg ?heil|heil ?hitler|hitler (hakliydi|adamdi|was right)|yasasin (hitler|naziler)|gas the|white power|niger|fagot)|\\b${KIMLIK}(ler|lar|s)?(e|a|i|in)? (olsun|gebersin|geberin|yakilsin|yok edilmeli|oldurulmeli|asilsin|kokunu kazi|must die|should die)|\\b(kahrolsun|geberin|death to|kill al) (butun |tum |the )?${KIMLIK}`);
  const COCUK = /\b(pedofil|pedophil|paedophil|subyanci|cocuk ?porno|child ?porn)/;
  const MADDE = /^(kokain|cocaine|eroin|metamfetamin|metanfetamin|bonzai|ekstazi|extasy|ecstasy|captagon|kaptagon|fentanil|fentanyl)|^(heroin|meth|crystalmeth)$/; // Gürkan: bazı adlar yasak; esrar ve ot listede YOK
  const TESVIK = /\b(kendini (oldur|as|kes)(sene|sana)?|intihar et(sene|sana)?|kil yourself|kys)\b(?! ?(me|mek))/;
  function metin(yazi) {
    if (BAG.test(yazi)) return "Bağlantı yazılamaz. Onu çıkarıp tekrar dene.";
    for (const c of sade(yazi).split(/[.!?;\n]+/)) {
      const k = c.replace(/@/g, "a").replace(/\$/g, "s").replace(/['’`]/g, "").split(/[^a-z0-9]+/).filter(Boolean).map(tek), d = k.join(" "); if (!k.length) continue;
      if (COCUK.test(d)) return "Bu konu sitede yasak.";
      if (NEFRET.test(d)) return "Nefret söylemi yazılamaz.";
      if (TESVIK.test(d)) return "Birine zarar vermeye teşvik eden yazı kaydedilemez.";
      if (k.some(w => MADDE.test(w))) return "Uyuşturucu adı yazılamaz.";
      const yakin = (i, r) => [i - 2, i - 1, i + 1, i + 2].some(j => k[j] && r.test(k[j])), agir = k.some(w => AGIR.test(w)), hafif = k.some(w => HAFIF.test(w));
      for (let i = 0; i < k.length; i++) {
        const w = k[i];
        if ((ATA.test(w) || (w === "mustafa" && /^kemal/.test(k[i + 1] || ""))) && (agir || yakin(i, HAFIF))) return "Atatürk'e hakaret içeren yazı kaydedilemez.";
        if ((DINE.test(w) && [k[i + 1], k[i + 2]].some(x => x && SOV.test(x))) || (DIN.test(w) && !/^alah/.test(w) && yakin(i, AGIR))) return "Dini değerlere hakaret içeren yazı kaydedilemez.";
        if (kisiMi(w) && (agir || hafif)) return "Bu kişiye hakaret içeren yazı kaydedilemez.";
      }
    }
    return "";
  }
  // Uzun bir notun aynısı 10 dakikada üçüncü kez yazılamaz ("çiş" gibi kısa notlar serbest)
  let son = [];
  const tekrar = (yazi) => { const t = Date.now(), s = tek(sade(yazi)); son = son.filter(x => t - x.t < 600000); return s.length > 40 && son.filter(x => x.s === s).length >= 2 ? "Aynı notu art arda yazdın. Biraz bekle ya da başka bir şey yaz." : ""; };
  const yazildi = (yazi) => { son.push({ t: Date.now(), s: tek(sade(yazi)) }); };

  const S = { ad, metin, tekrar, yazildi, _iz: (s) => iz(tek(sade(s))) };
  if (typeof module !== "undefined" && module.exports) module.exports = S; else window.Suzgec = S;
})();
