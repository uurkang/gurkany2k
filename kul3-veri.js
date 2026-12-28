// KÜL KRALLIĞI (nemo'nun tasarımı) — içerik: 6 sınıf, 12 alt sınıf, 78 yetenek, 3 ortak hareket, 113 tılsım, 4 ırk × 6 sınıf düşman, patronlar, 20 durak. DOM'suz. window.Kul3Veri
// Adlar "Türkçe/English". Yetenek ve tılsım kimlikleri kayıtlarda durur: kimlik DEĞİŞTİRME, yenisini sona ekle. Sayılar +3 (tam güç) değeridir, kademe çarpanı kul3-ayar.js'te.
(function (kok) {
  "use strict";
  const EN = {}, ad = (s) => { const i = s.indexOf("/"); if (i < 0) return s; const t = s.slice(0, i), e = s.slice(i + 1); EN[t] = e; return t; };

  // cap = +3 değerleri. res ve oranlar 0-1
  const SINIF = {
    knight: { ad: ad("Şövalye/Knight"), renk: "#e8743b", hp: 135, dmg: [10, 16], crit: .06, spd: 4, acc: 90, dodge: 8, prot: .15, disarm: .15, res: { bleed: .35, poison: .20, curse: .15, stun: .45, move: .45, debuff: .30 }, alt: ["warrior", "duelist"], yer: 1, ac: ad("Önde durur, darbeleri üstüne çeker, sersemletir./Holds the front, draws blows and stuns.") },
    mage: { ad: ad("Büyücü/Mage"), renk: "#b57aff", hp: 85, dmg: [12, 18], crit: .07, spd: 6, acc: 92, dodge: 12, prot: 0, disarm: .25, res: { bleed: .15, poison: .25, curse: .35, stun: .25, move: .20, debuff: .35 }, alt: ["sorcerer", "necromancer"], yer: 4, ac: ad("Arkadan her sıraya vurur, sersemletir./Strikes any slot from the back, can stun.") },
    rogue: { ad: ad("Düzenbaz/Rogue"), renk: "#6fbf4a", hp: 100, dmg: [9, 14], crit: .12, spd: 8, acc: 95, dodge: 18, prot: .05, disarm: .60, res: { bleed: .25, poison: .30, curse: .15, stun: .30, move: .30, debuff: .25 }, alt: ["trapper", "bowman"], yer: 3, ac: ad("Uzaktan vurur, hedefi işaretler, tuzakları bozar./Ranged hits, marks targets, disarms traps.") },
    healer: { ad: ad("Şifacı/Healer"), renk: "#ffe08a", hp: 105, dmg: [6, 10], crit: .05, spd: 5, acc: 88, dodge: 14, prot: .05, disarm: .25, res: { bleed: .25, poison: .25, curse: .40, stun: .35, move: .25, debuff: .40 }, alt: ["rahip", "kesis"], yer: 4, ac: ad("İyileştirir, kalkan verir, kötü etkileri siler./Heals, shields and cleanses.") },
    damned: { ad: ad("Lanetli/The Damned"), renk: "#4fc0a0", hp: 95, dmg: [8, 13], crit: .06, spd: 5, acc: 88, dodge: 12, prot: .05, disarm: .35, res: { bleed: .20, poison: .45, curse: .45, stun: .30, move: .25, debuff: .45 }, alt: ["occultist", "plague"], yer: 2, ac: ad("Lanetler, zayıflatır, sersemletir./Curses, weakens and stuns.") },
    assassin: { ad: ad("Suikastçı/Assassin"), renk: "#ff5a8a", hp: 90, dmg: [11, 18], crit: .15, spd: 9, acc: 96, dodge: 22, prot: 0, disarm: .50, res: { bleed: .20, poison: .15, curse: .10, stun: .25, move: .35, debuff: .20 }, alt: ["robber", "acrobat"], yer: 2, ac: ad("En hızlısı. Çok vurur, çok kaçınır, az dayanır./The fastest. Hits hard, dodges, breaks easily.") }
  };
  // stat_overrides hep boş: alt sınıf, ana sınıfın değerlerini aynen alır
  const ALT = {};
  for (const [id, c, a, ac] of [["warrior", "knight", "Savaşçı/Warrior", "Zırh kırar, dostunu korur./Breaks armor and protects allies."], ["duelist", "knight", "Düellocu/Duelist", "Karşılık verir, zırhı kırılana çok vurur./Counters, punishes broken armor."],
    ["sorcerer", "mage", "Efsuncu/Sorcerer", "Bütün düşmanlara birden vurur./Blasts every enemy at once."], ["necromancer", "mage", "Ölüçağıran/Necromancer", "Kemik nöbetçi çağırır, ruh emer./Raises a bone sentry and drains souls."],
    ["trapper", "rogue", "Tuzakçı/Trapper", "Kanatır, köklendirir, çeker./Bleeds, roots and pulls."], ["bowman", "rogue", "Okçu/Bowman", "En arkadan çok sert vurur./Hits very hard from the back row."],
    ["rahip", "healer", "Rahip/Priest", "Bütün partiyi iyileştirir, düşeni diriltir./Heals the whole party and revives the fallen."], ["kesis", "healer", "Keşiş/Monk", "Önde dövüşen şifacı./A healer who fights up front."],
    ["occultist", "damned", "Okültist/Occultist", "Kanatır, mühür kırar, kumarlı şifa verir./Bleeds, breaks seals, heals at a risk."], ["plague", "damned", "Veba Doktoru/Plague Doctor", "Zehri biriktirir, patlatır./Stacks poison, then detonates it."],
    ["robber", "assassin", "Mezar Soyguncusu/Grave Robber", "Uzaktan vurur, canı azalanı bitirir./Strikes from range, executes the weak."], ["acrobat", "assassin", "Akrobat/Acrobat", "Yer değiştirdikçe güçlenir./Grows stronger by moving."]]) ALT[id] = { sinif: c, ad: ad(a), ac: ad(ac), stat_overrides: {} };

  // ------------------------------------------------------------ yetenekler
  // S(id, sınıf, alt sınıf, ad, etiket, CD (null = savaşta 1 kez), nereden, hedef, çarpan, ek)
  // hedef: e:1-3 tek düşman · eF sabit çift · eR seçilen + yanındaki · eC seken · eA hepsi · self · ally · allies · self1 (kendin + 1. sıra) · downed · summon · both (dost ya da düşman)
  // ek: hits, acc, crit, pen (PROT delme), syn [koşul, oran], e = vurulan düşmana (ıskada iptal), s = kendine (ıskada da olur), a = dosta
  const YET = {}, ar = (s) => { const [a, b] = s.split("-").map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); };
  const S = (id, sinif, alt, a, tag, cd, from, to, mult, o = {}) => { if (YET[id]) throw Error("çakışan yetenek " + id); const [k, t] = to.split(":"); YET[id] = { id, sinif, alt, ad: ad(a), tag, cd, charge: cd === null ? 1 : null, from: ar(from), hedef: k, to: t ? ar(t) : null, mult, ...o }; };
  const M = "MELEE", R = "RANGED", B = "MAGIC", D = "SUPPORT", kalkan = (v, n) => ["shield", { v, n }], iyi = (v) => ["heal", { v }], guc = (st, n) => ["buff", { st, n }], zayif = (st, base = 1, n = 2) => ["debuff", { st, base, n }], sersem = (base) => ["stun", { base }], it = (d) => ["move", { d, base: 1 }], kan = (v, n, base) => ["dot", { k: "bleed", v, n, base }], zehir = (v, n, base) => ["dot", { k: "poison", v, n, base }];
  // Şövalye
  S("keskin_darbe", "knight", null, "Keskin Darbe/Sharp Blow", M, 0, "1-2", "e:1-2", 1);
  S("kalkan_duvari", "knight", null, "Kalkan Duvarı/Shield Wall", D, 0, "1-3", "self", 0, { s: [kalkan(12, 2), guc({ prot: .15 }, 2)] });
  S("ileri_atilim", "knight", null, "İleri Atılım/Charge", M, 1, "2-4", "e:1-3", .85, { s: [["step", { d: -2 }]] });
  S("savas_cigligi", "knight", null, "Savaş Çığlığı/War Cry", D, 2, "1-2", "self", 0, { s: [["taunt", { n: 2 }], guc({ prot: .10 }, 2)] });
  S("kabza_darbesi", "knight", null, "Kabza Darbesi/Pommel Strike", M, 3, "1-2", "e:1-2", .65, { e: [sersem(1)] });
  S("agir_yarma", "knight", "warrior", "Ağır Yarma/Heavy Cleave", M, 2, "1-2", "e:1-2", 1.30, { syn: [["human", .20]] });
  S("siper_kirma", "knight", "warrior", "Siper Kırma/Guard Break", M, 2, "1-2", "e:1-3", .90, { e: [["strip", { ne: "buffs" }], zayif({ prot: -.20 })] });
  S("demir_ezgi", "knight", "warrior", "Demir Ezgi/Iron Song", M, 3, "1-2", "eF:1-2", .75, { e: [zayif({ r_debuff: -.15 })] });
  S("son_yemin", "knight", "warrior", "Son Yemin/Last Oath", D, null, "1-4", "ally", 0, { a: [kalkan(30, 2), ["dr", { n: 2 }]] });
  S("karsi_durum", "knight", "duelist", "Karşı Durum/Riposte Stance", D, 2, "1-2", "self", 0, { s: [["riposte", { n: 2 }]] });
  S("cift_acilis", "knight", "duelist", "Çift Açılış/Double Opening", M, 2, "1-2", "e:1-2", .70, { hits: 2, acc: 8 });
  S("celik_celme", "knight", "duelist", "Çelik Çelme/Steel Trip", M, 2, "1-2", "e:1-3", .85, { e: [it(1)], s: [guc({ dodge: 10 }, 2)] });
  S("bosluk_hamlesi", "knight", "duelist", "Boşluk Hamlesi/Gap Thrust", M, 3, "1-2", "e:1-3", 1.25, { crit: .12, syn: [["marked_or_broken", .25]] });
  // Büyücü
  S("kivilcim_atisi", "mage", null, "Kıvılcım Atışı/Spark Shot", B, 0, "2-4", "e:1-4", .95, { pen: .25 });
  S("run_perdesi", "mage", null, "Rün Perdesi/Rune Veil", D, 0, "1-4", "self", 0, { s: [kalkan(10, 2), ["choose", { d: [0, 1] }]] });
  S("ayaz_zinciri", "mage", null, "Ayaz Zinciri/Frost Chain", B, 2, "2-4", "e:1-4", .75, { e: [zayif({ spd: -2, taken: .10 })] });
  S("cozen_muhur", "mage", null, "Çözen Mühür/Unbinding Seal", B, 2, "2-4", "e:1-4", .90, { acc: 12, syn: [["spirit", .20]] });
  S("arkana_soku", "mage", null, "Arkana Şoku/Arcane Shock", B, 3, "2-4", "e:1-4", .60, { e: [sersem(.95)] });
  S("kor_patlamasi", "mage", "sorcerer", "Kor Patlaması/Ember Burst", B, 2, "2-4", "eF:1-2", .85, { syn: [["undead", .20]] });
  S("zincir_kivilcim", "mage", "sorcerer", "Zincir Kıvılcım/Chain Spark", B, 2, "2-4", "eC:2-4", .80, { crit: .05 });
  S("kul_firtinasi", "mage", "sorcerer", "Kül Fırtınası/Ash Storm", B, 3, "3-4", "eA", .65, { e: [zayif({ acc: -8 })] });
  S("kataklizma", "mage", "sorcerer", "Kataklizma/Cataclysm", B, 4, "3-4", "eA", 1.15, { s: [guc({ spd: -1 }, 1)] });
  S("kemik_nobetcisi", "mage", "necromancer", "Kemik Nöbetçisi/Bone Sentry", D, 3, "2-4", "summon", 0);
  S("ruh_hasadi", "mage", "necromancer", "Ruh Hasadı/Soul Harvest", B, 2, "2-4", "e:1-4", 1.35, { harvest: 1, s: [iyi(16)] });
  S("kemik_siperi", "mage", "necromancer", "Kemik Siperi/Bone Bulwark", D, 2, "1-4", "ally", 0, { a: [kalkan(18, 2), guc({ r_bleed: .15, r_poison: .15 }, 2)] });
  S("mezar_yankisi", "mage", "necromancer", "Mezar Yankısı/Grave Echo", B, 3, "2-4", "e:1-4", .95, { syn: [["undead", .20], ["spirit", .20]], e: [zayif({ dmg: -.15, r_curse: -.15 })] });
  // Düzenbaz
  S("hizli_atis", "rogue", null, "Hızlı Atış/Quick Shot", R, 0, "2-4", "e:1-4", .95);
  S("geri_adim", "rogue", null, "Geri Adım/Step Back", D, 0, "1-3", "self", 0, { s: [["step", { d: 1 }], guc({ dodge: 12 }, 2)] });
  S("avci_isareti", "rogue", null, "Avcı İşareti/Hunter's Mark", R, 1, "2-4", "e:1-4", .30, { e: [["mark", { n: 2 }]] });
  S("kanca_cekisi", "rogue", null, "Kanca Çekişi/Hook Pull", R, 2, "1-3", "e:3-4", .75, { e: [it(-2)] });
  S("kiris_kesme", "rogue", null, "Kiriş Kesme/Tendon Cut", R, 3, "2-4", "e:1-3", .85, { e: [zayif({ spd: -3, dodge: -10 })] });
  S("dikenli_tuzak", "rogue", "trapper", "Dikenli Tuzak/Spike Trap", R, 2, "2-4", "e:1-3", .70, { e: [kan(6, 3, 1.10)] });
  S("yagli_sise", "rogue", "trapper", "Yağlı Şişe/Oil Flask", R, 2, "2-4", "e:1-4", .45, { e: [zayif({ prot: -.20, dodge: -12 }, 1.05)] });
  S("celik_kapan", "rogue", "trapper", "Çelik Kapan/Steel Snare", R, 3, "2-3", "e:1-2", .90, { e: [kan(7, 2, 1.10), ["root", { n: 2, base: 1 }]] });
  S("kanli_halat", "rogue", "trapper", "Kanlı Halat/Bloody Rope", R, 3, "1-3", "e:2-4", .85, { e: [it(-1), kan(6, 3, 1.10)] });
  S("arbalet_ignesi", "rogue", "bowman", "Arbalet İğnesi/Crossbow Needle", R, 2, "3-4", "e:1-4", 1.20, { crit: .10, pen: .30 });
  S("delici_yay", "rogue", "bowman", "Delici Yay/Piercing Bow", R, 2, "3-4", "eR:2-4", .80);
  S("gozcu_atisi", "rogue", "bowman", "Gözcü Atışı/Scout Shot", R, 1, "3-4", "e:1-4", .90, { acc: 15, seeStealth: 1, e: [["strip", { ne: "dodge" }]] });
  S("olumcul_salvo", "rogue", "bowman", "Ölümcül Salvo/Deadly Volley", R, 4, "3-4", "e:1-4", 1.55, { syn: [["marked", .25]] });
  // Şifacı
  S("kutsal_dokunus", "healer", null, "Kutsal Dokunuş/Holy Touch", B, 0, "1-4", "e:1-3", .90, { syn: [["undead", .15]], low: 6 });
  S("dua_kalkani", "healer", null, "Dua Kalkanı/Prayer Shield", D, 0, "1-4", "ally", 0, { a: [kalkan(10, 1), guc({ r_curse: .10 }, 1)] });
  S("arindirma", "healer", null, "Arındırma/Purify", D, 2, "1-4", "ally", 0, { a: [["cleanse", { k: ["bleed", "poison", "curse"] }], iyi(10)] });
  S("isik_muhru", "healer", null, "Işık Mührü/Seal of Light", B, 2, "2-4", "e:1-4", 1.10, { syn: [["undead", .25], ["spirit", .25]], e: [zayif({ dodge: -8 })] });
  S("kutsanmis_siginak", "healer", null, "Kutsanmış Sığınak/Blessed Refuge", D, 3, "1-4", "ally", 0, { a: [kalkan(24, 2), guc({ prot: .15 }, 2)] });
  S("sifa_dalgasi", "healer", "rahip", "Şifa Dalgası/Healing Wave", D, 2, "2-4", "allies", 0, { a: [iyi(14)] });
  S("tutsu_cemberi", "healer", "rahip", "Tütsü Çemberi/Incense Circle", D, 2, "2-4", "allies", 0, { a: [guc({ r_bleed: .15, r_poison: .15, r_curse: .15 }, 2), iyi(6)] });
  S("gunes_kalkani", "healer", "rahip", "Güneş Kalkanı/Sun Shield", D, 3, "2-4", "ally", 0, { a: [kalkan(28, 2), ["reflect", { v: 8, n: 2 }]] });
  S("mucizevi_dirilis", "healer", "rahip", "Mucizevi Diriliş/Miraculous Revival", D, null, "2-4", "downed", 0, { revive: .35, cost: .15 });
  S("kesis_yumrugu", "healer", "kesis", "Keşiş Yumruğu/Monk's Fist", M, 1, "1-2", "e:1-2", 1.35, { s: [["step", { d: -1 }]] });
  S("ic_huzur", "healer", "kesis", "İç Huzur/Inner Peace", D, 3, "1-3", "self1", 0, { a: [iyi(18), guc({ prot: .10 }, 2)] });
  S("ruh_darbesi", "healer", "kesis", "Ruh Darbesi/Soul Strike", M, 2, "1-2", "e:1-3", 1.25, { syn: [["spirit", .25], ["cursed", .25]], e: [zayif({ dmg: -.10 })] });
  S("demir_nefes", "healer", "kesis", "Demir Nefes/Iron Breath", D, 3, "1-3", "self", 0, { s: [iyi(22), guc({ prot: .20, r_stun: .20, r_move: .20 }, 2)] });
  // Lanetli
  S("kara_tirnak", "damned", null, "Kara Tırnak/Black Claw", M, 0, "1-3", "e:1-3", .95, { e: [zayif({ r_debuff: -.05 })] });
  S("curuk_ortu", "damned", null, "Çürük Örtü/Rotten Shroud", D, 0, "1-4", "self", 0, { s: [guc({ dodge: 10, r_curse: .10 }, 2)] });
  S("zayiflatici_fisilti", "damned", null, "Zayıflatıcı Fısıltı/Withering Whisper", B, 2, "1-4", "e:1-4", .40, { e: [["curse", { base: 1.05, n: 2 }]] });
  S("kul_buyusu", "damned", null, "Kül Büyüsü/Ash Hex", B, 2, "2-4", "e:1-4", .85, { e: [zayif({ prot: -.15, r_bleed: -.20, r_poison: -.20 }, 1.05)] });
  S("lanetli_cinlama", "damned", null, "Lanetli Çınlama/Cursed Toll", B, 3, "2-4", "e:1-4", .55, { e: [sersem(.90), zayif({ r_curse: -.10 })] });
  S("kan_sizintisi", "damned", "occultist", "Kan Sızıntısı/Blood Seep", B, 2, "1-4", "e:1-4", .75, { e: [kan(7, 3, 1.10)] });
  S("muhur_kirma", "damned", "occultist", "Mühür Kırma/Seal Break", B, 2, "2-4", "e:1-4", .95, { syn: [["spirit", .20]], e: [["strip", { ne: "all" }]] });
  S("karanlik_cekim", "damned", "occultist", "Karanlık Çekim/Dark Pull", B, 2, "2-4", "e:3-4", .70, { e: [it(-2), zayif({ dodge: -10 })] });
  S("ucurum_cagrisi", "damned", "occultist", "Uçurum Çağrısı/Call of the Abyss", B, 4, "2-4", "both:1-4", 1.40, { a: [["heal", { v: [10, 32] }], ["cost", { v: 4, n: 2, chance: .20 }]] });
  S("veba_sisesi", "damned", "plague", "Veba Şişesi/Plague Flask", R, 2, "2-4", "eR:2-4", .45, { e: [zehir(6, 3, 1.15)] });
  S("curume_yayilimi", "damned", "plague", "Çürüme Yayılımı/Spreading Rot", B, 3, "2-4", "e:1-4", .60, { e: [["detonate", { v: .60 }]] });
  S("bogucu_buhar", "damned", "plague", "Boğucu Buhar/Choking Fumes", R, 2, "3-4", "eF:1-2", .50, { e: [zehir(5, 2, 1.05), zayif({ acc: -10 })] });
  S("kizil_damla", "damned", "plague", "Kızıl Damla/Crimson Drop", D, 3, "2-4", "ally", 0, { a: [guc({ dmg: .20 }, 2), iyi(12), ["cost", { v: 3, n: 2, chance: 1 }]] });
  // Suikastçı
  S("cift_kesik", "assassin", null, "Çift Kesik/Twin Slash", M, 0, "1-2", "e:1-2", .55, { hits: 2 });
  S("golge_sicramasi", "assassin", null, "Gölge Sıçraması/Shadow Leap", D, 0, "1-4", "self", 0, { s: [["choose", { d: [-2, 2] }], guc({ dodge: 12 }, 1)] });
  S("toz_bombasi", "assassin", null, "Toz Bombası/Dust Bomb", R, 2, "1-3", "eR:1-3", .35, { e: [zayif({ acc: -18 }, 1.05)] });
  S("yan_sizma", "assassin", null, "Yan Sızma/Flank Slip", M, 2, "1-3", "e:2-4", 1, { e: [["swap", { base: 1 }]], s: [guc({ crit: .08 }, 1)] });
  S("sis_perdesi", "assassin", null, "Sis Perdesi/Fog Veil", D, 3, "1-4", "allies", 0, { a: [guc({ dodge: 12 }, 2)] });
  S("mezar_vurgunu", "assassin", "robber", "Mezar Vurgunu/Grave Shot", R, 2, "2-4", "e:1-4", 1.15, { crit: .10, syn: [["undead", .15]] });
  S("pasli_bicak", "assassin", "robber", "Paslı Bıçak/Rusty Knife", M, 2, "1-3", "e:1-3", .90, { e: [zehir(6, 2, 1.05), zayif({ prot: -.15 })] });
  S("kemik_aralayici", "assassin", "robber", "Kemik Aralayıcı/Bone Parter", M, 2, "1-2", "e:1-3", 1.10, { pen: .40 });
  S("infaz", "assassin", "robber", "İnfaz/Execution", M, 4, "1-3", "e:1-4", 1.50, { syn: [["low_hp", .30]] });
  S("kor_nokta", "assassin", "acrobat", "Kör Nokta/Blind Spot", M, 2, "2-4", "e:1-3", 1.20, { shiftCrit: .12, syn: [["shifted", .15]] });
  S("takla_kesimi", "assassin", "acrobat", "Takla Kesimi/Tumble Cut", M, 1, "1-3", "e:1-2", .95, { s: [["step", { d: 1 }], guc({ dodge: 8 }, 1)] });
  S("ruzgar_adimi", "assassin", "acrobat", "Rüzgâr Adımı/Wind Step", D, 2, "1-4", "self", 0, { s: [["choose", { d: [-1, 1] }], guc({ spd: 3, dodge: 15 }, 2)] });
  S("golgeler_arasi", "assassin", "acrobat", "Gölgeler Arası/Among Shadows", R, 3, "2-4", "e:2-4", 1.25, { s: [["stealth", { n: 1 }], guc({ crit: .10 }, 1)] });

  // Yeteneklerden ayrı ortak hareketler (78'e dahil değil)
  const ORTAK = [{ id: "konum_degistir", ad: ad("Konum Değiştir/Reposition"), cd: 0 }, { id: "pas_gec", ad: ad("Pas Geç/Pass"), cd: 0 }, { id: "yakin_durtme", ad: ad("Yakın Dürtme/Close Jab"), tag: M, cd: 0, from: [1, 2, 3, 4], hedef: "e", to: [1], mult: .55 }];
  // Kemik Nöbetçisi: can = sahibinin o anki en yüksek canının %45'i, hasar = sahibinin silah gücüyle %60'ı, hep 5. sırada
  const NOBETCI = { ad: ad("Kemik Nöbetçisi/Bone Sentry"), slot: 5, race: "undead", hp_pct: .45, dmg_pct: .60, tag: M, to: [1, 2], mult: 1, cd: 0, spd: 4, acc: 88, crit: .04, dodge: 8, prot: .15, res: { bleed: 1, poison: .60, curse: .25, stun: .30, move: .30, debuff: .25 } };

  // ------------------------------------------------------------ tılsımlar: [kimlik, ad, nadirlik 0-3, değerler, koşullu değerler]
  // koşul: pos = sıra, r1 1 = ilk el / 0 = sonraki eller, hp [alt, üst) (üçüncü 1 = alt sınır dahil değil)
  const TILSIM_HAM = [
    ["accuracy_stone", "Accuracy Stone", 0, {acc: 4, spd: -1}],
    ["bleed_charm", "Bleed Charm", 0, {r_bleed: .2, dodge: -2}],
    ["bleed_stone", "Bleed Stone", 0, {c_bleed: .15, spd: -1}],
    ["blight_charm", "Blight Charm", 0, {r_poison: .2, dodge: -2}],
    ["blight_stone", "Blight Stone", 0, {c_poison: .15, spd: -1}],
    ["critical_stone", "Critical Stone", 0, {crit: .03, spd: -1}],
    ["debuff_charm", "Debuff Charm", 0, {r_debuff: .2, dodge: -2}],
    ["debuff_stone", "Debuff Stone", 0, {c_debuff: .15, spd: -1}],
    ["dodge_stone", "Dodge Stone", 0, {dodge: 4, spd: -1}],
    ["health_stone", "Health Stone", 0, {hp: .1, spd: -1}],
    ["move_charm", "Move Charm", 0, {r_move: .2, spd: -1}],
    ["move_stone", "Move Stone", 0, {c_move: .15, spd: -1}],
    ["protection_stone", "Protection Stone", 0, {prot: .05, spd: -1}],
    ["stun_charm", "Stun Charm", 0, {r_stun: .2, dodge: -2}],
    ["stun_stone", "Stun Stone", 0, {c_stun: .1, spd: -1}],
    ["archers_ring", "Archer's Ring", 0, {acc_r: 5, spd: -1}],
    ["bloodied_fetish", "Bloodied Fetish", 0, {r_poison: .2, r_bleed: .2}],
    ["caution_cloak", "Caution Cloak", 0, {scout: .1}, [{r1: 1,spd: -10}]],
    ["damage_stone", "Damage Stone", 0, {dmg: .1, dodge: -4}],
    ["dazzling_charm", "Dazzling Charm", 0, {c_stun: .1}],
    ["deteriorating_bracer", "Deteriorating Bracer", 0, {}, [{hp: [.75,2,1],dodge: 10},{hp: [0,.5],dodge: -6}]],
    ["reckless_charm", "Reckless Charm", 0, {acc: 5, dodge: -2}],
    ["slippery_boots", "Slippery Boots", 0, {dodge: 4, r_move: -.2}],
    ["speed_stone", "Speed Stone", 0, {spd: 1}],
    ["survival_guide", "Survival Guide", 0, {scout: .1, disarm: .1, spd: -1}],
    ["warriors_bracer", "Warrior's Bracer", 0, {dmg_m: .1, dodge: -4}],
    ["warriors_cap", "Warrior's Cap", 0, {acc_m: 5}],
    ["bleed_amulet", "Bleed Amulet", 1, {c_bleed: .2, r_bleed: .2, r_poison: -.2}],
    ["blight_amulet", "Blight Amulet", 1, {c_poison: .2, r_poison: .2, r_bleed: -.2}],
    ["blood_charm", "Blood Charm", 1, {r_bleed: .3}],
    ["bloodthirst_ring", "Bloodthirst Ring", 1, {hp: .1, heald: -.25}],
    ["book_of_constitution", "Book of Constitution", 1, {r_poison: .3, spd: -1}],
    ["book_of_rage", "Book of Rage", 1, {r_bleed: -.1, r_poison: -.1}, [{hp: [0,.33],dmg: .2,crit: .08}]],
    ["book_of_relaxation", "Book of Relaxation", 1, {acc: 4, dodge: -4}],
    ["chirurgeons_charm", "Chirurgeon's Charm", 1, {heal: .15}],
    ["debuff_amulet", "Debuff Amulet", 1, {c_debuff: .3, r_debuff: .3, dodge: -4}],
    ["gamblers_charm", "Gambler's Charm", 1, {hp: .15}],
    ["heavy_boots", "Heavy Boots", 1, {r_move: .4, prot: .2, spd: -2}],
    ["life_crystal", "Life Crystal", 1, {hp: .2, spd: -1}],
    ["move_amulet", "Move Amulet", 1, {c_move: .2, r_move: .3, r_debuff: -.1}],
    ["seer_stone", "Seer Stone", 1, {scout: .15, spd: -1}],
    ["shimmering_cloak", "Shimmering Cloak", 1, {dodge: 8, heald: -.33}],
    ["steady_bracer", "Steady Bracer", 1, {acc_r: 10, dodge: -2}],
    ["stun_amulet", "Stun Amulet", 1, {c_stun: .1, r_stun: .2, dodge: -4}],
    ["surgical_gloves", "Surgical Gloves", 1, {crit_m: .08, acc_m: 5, r_move: -.2, r_debuff: -.1}],
    ["swift_cloak", "Swift Cloak", 1, {spd: 2, r_move: -.2}],
    ["tenacity_ring", "Tenacity Ring", 1, {dodge: 5, crit: -.05}],
    ["beast_slayers_ring", "Beast Slayer's Ring", 2, {vs_cursed: .25, dodge: -8}],
    ["berserk_charm", "Berserk Charm", 2, {spd: 3, dmg: .15, acc: -5}],
    ["brawlers_gloves", "Brawler's Gloves", 2, {crit: -.05, spd: -1}, [{pos: [1],dmg: .25}]],
    ["eldritch_slayers_ring", "Eldritch Slayer's Ring", 2, {vs_spirit: .25, dodge: -8}],
    ["fasting_seal", "Fasting Seal", 2, {dodge: 5}],
    ["feather_crystal", "Feather Crystal", 2, {spd: 2, dodge: 8, r_stun: -.2, r_move: -.2}],
    ["man_slayers_ring", "Man Slayer's Ring", 2, {vs_human: .25, dodge: -8}],
    ["quick_draw_charm", "Quick Draw Charm", 2, {}, [{r1: 1,spd: 8,crit: .12},{r1: 0,spd: -3}]],
    ["recovery_charm", "Recovery Charm", 2, {heald: .4}],
    ["snipers_ring", "Sniper's Ring", 2, {spd: -2}, [{pos: [4],acc: 15,crit: .04}]],
    ["unholy_slayers_ring", "Unholy Slayer's Ring", 2, {vs_undead: .25, dodge: -8}],
    ["cleansing_crystal", "Cleansing Crystal", 3, {r_poison: .4, r_bleed: .4, r_debuff: .4, c_poison: -.15, c_bleed: -.15, c_debuff: -.15}],
    ["ethereal_crucifix", "Ethereal Crucifix", 3, {vs_spirit: .25, r_bleed: .3, hp: -.2}],
    ["focus_ring", "Focus Ring", 3, {acc: 10, crit: .05, dodge: -8}],
    ["fortifying_garlic", "Fortifying Garlic", 3, {r_poison: .33, r_bleed: .33}],
    ["legendary_bracer", "Legendary Bracer", 3, {dmg: .2, spd: -1}],
    ["martyrs_seal", "Martyr's Seal", 3, {hp: .15}],
    ["tough_ring", "Tough Ring", 3, {prot: .1, hp: .15, dmg: -.15}],
    ["siper_kirici_muhru", "Siper Kırıcı Mührü", 2, {vs_undead: .2, c_stun: .1, spd: -1}],
    ["demir_yemin_yuzugu", "Demir Yemin Yüzüğü", 1, {prot: .15, hp: .1, dodge: -2}],
    ["kalkan_civisi", "Kalkan Çivisi", 0, {acc_m: 5, c_move: .15, spd: -1}],
    ["kirik_kabza_tilsimi", "Kırık Kabza Tılsımı", 3, {dmg: .2, r_debuff: -.15}],
    ["karsi_hamle_bandi", "Karşı Hamle Bandı", 2, {dodge: 8, crit_m: .06, spd: -1}],
    ["ince_esik_yuzugu", "İnce Eşik Yüzüğü", 1, {acc: 10, c_bleed: .15, dodge: -2}],
    ["celik_nefes_kolyesi", "Çelik Nefes Kolyesi", 0, {spd: 2, prot: -.1}],
    ["duellocunun_nisani", "Düellocu'nun Nişanı", 3, {acc: 5, r_move: -.2}, [{pos: [1,2],crit: .12}]],
    ["kor_odakli_yuzuk", "Kor Odaklı Yüzük", 2, {dmg: .15, crit: .05, dodge: -2}],
    ["alev_izi_tasi", "Alev İzi Taşı", 1, {c_poison: .15, spd: -1}],
    ["kivilcim_muhru", "Kıvılcım Mührü", 0, {acc: 6, dodge: -1}],
    ["goz_kamastiran_prizma", "Göz Kamaştıran Prizma", 3, {c_stun: .15, dmg: .1, dodge: -4}],
    ["kemik_kelepcesi", "Kemik Kelepçesi", 2, {hp: .2, r_debuff: .2, spd: -2}],
    ["soluk_muhur_yuzugu", "Soluk Mühür Yüzüğü", 1, {vs_undead: .25, dodge: -2}],
    ["taze_kul_feneri", "Taze Kül Feneri", 0, {scout: .1, spd: -1}],
    ["ruh_baglayici_kristal", "Ruh Bağlayıcı Kristal", 3, {hp: .15, r_poison: .2, heald: -.15}],
    ["cengelli_kapan_yuzugu", "Çengelli Kapan Yüzüğü", 2, {c_bleed: .2, c_move: .2, dodge: -2}],
    ["yagli_kordon", "Yağlı Kordon", 1, {c_debuff: .15, spd: -1}],
    ["kuru_celik_igne", "Kuru Çelik İğne", 0, {acc_r: 6, spd: -1}],
    ["tuzakcinin_sir_cantasi", "Tuzakçı'nın Sır Çantası", 3, {r_bleed: .2, disarm: .15, r_debuff: -.2}],
    ["kiris_germe_yuzugu", "Kiriş Germe Yüzüğü", 2, {acc_r: 10, crit: .08, spd: -2}],
    ["gozcu_mercegi", "Gözcü Merceği", 1, {spd: -1}, [{pos: [4],acc: 15}]],
    ["sertlestirilmis_ok_kilifi", "Sertleştirilmiş Ok Kılıfı", 0, {dmg_r: .1, dodge: -2}],
    ["keskin_goz_tilsimi", "Keskin Göz Tılsımı", 3, {vs_human: .25, crit: .06, dodge: -4}],
    ["kutsal_bugu_yuzugu", "Kutsal Buğu Yüzüğü", 2, {heal: .25, r_debuff: .2, dodge: -2}],
    ["aydinlik_kadeh", "Aydınlık Kadeh", 1, {hp: .1, spd: -1}],
    ["duali_iplik", "Dualı İplik", 0, {r_poison: .2, dodge: -1}],
    ["yuce_mucize_muhru", "Yüce Mucize Mührü", 3, {heald: .35, hp: .15, spd: -2}],
    ["sertlesmis_bogum_yuzugu", "Sertleşmiş Boğum Yüzüğü", 2, {dmg_m: .1, heal: .15, dodge: -2}],
    ["sessiz_adim_bandi", "Sessiz Adım Bandı", 1, {dodge: 6, acc_m: 5, spd: -1}],
    ["tespih_tasi", "Tespih Taşı", 0, {r_bleed: .2, spd: -1}],
    ["ic_denge_tilsimi", "İç Denge Tılsımı", 3, {prot: .1, heal: .2}],
    ["lanetli_can_yuzugu", "Lanetli Çan Yüzüğü", 2, {c_debuff: .2, c_stun: .1, dodge: -2}],
    ["karanlik_fisilti_tasi", "Karanlık Fısıltı Taşı", 1, {vs_spirit: .15, spd: -1}],
    ["catlak_ayna", "Çatlak Ayna", 0, {r_bleed: .2, dodge: -2}],
    ["ucurum_muhurlu_kolye", "Uçurum Mühürlü Kolye", 3, {dmg: .2, c_debuff: .2}],
    ["damitik_iksir_yuzugu", "Damıtık İksir Yüzüğü", 2, {c_poison: .25, r_poison: .2, dodge: -2}],
    ["cam_maske_filtresi", "Cam Maske Filtresi", 1, {r_poison: .3, spd: -1}],
    ["kul_kavanozu", "Kül Kavanozu", 0, {c_debuff: .15, dodge: -2}],
    ["salgin_koku_tilsimi", "Salgın Koku Tılsımı", 3, {c_poison: .2, vs_undead: .15, heald: -.2}],
    ["mezar_kazici_yuzugu", "Mezar Kazıcı Yüzüğü", 2, {vs_undead: .25, crit: .08, dodge: -2}],
    ["kor_fener", "Kör Fener", 1, {acc: 10, spd: -1}, [{pos: [3,4],crit: .05}]],
    ["pasli_kurek_sapi", "Paslı Kürek Sapı", 0, {c_bleed: .15, spd: -1}],
    ["kefen_kesik_tilsimi", "Kefen Kesik Tılsımı", 3, {dmg: .2, crit: .1, dodge: -4}],
    ["golge_ipi_yuzugu", "Gölge İpi Yüzüğü", 2, {dodge: 10, spd: 2, r_move: -.2}],
    ["cevik_bileklik", "Çevik Bileklik", 1, {acc: 6, dodge: 6, spd: -1}],
    ["esnek_taban", "Esnek Taban", 0, {r_move: .2, spd: -1}],
    ["akrobatin_perdesi", "Akrobat'ın Perdesi", 3, {dodge: 12, crit: .08, hp: -.15}]
  ];
  const TILSIM = {}; for (const [id, a, n, st, kos] of TILSIM_HAM) TILSIM[id] = { id, ad: a, n, st, kos: kos || [] };
  const NADIR = [{ ad: ad("Sıradan/Common"), renk: "#b8b0a8" }, { ad: ad("Sıra Dışı/Uncommon"), renk: "#6fcf6a" }, { ad: ad("Nadir/Rare"), renk: "#5aa8ff" }, { ad: ad("Çok Nadir/Very Rare"), renk: "#c88aff" }];

  // ------------------------------------------------------------ düşmanlar: ırk × sınıf, sadece ana sınıfın yetenekleri. yaratik = kul-yaratik.js'teki çizimin sırası
  const IRK = { undead: { ad: ad("Ölü/Undead"), renk: "#8fd0b0" }, human: { ad: ad("İnsan/Human"), renk: "#e0b080" }, spirit: { ad: ad("Ruh/Spirit"), renk: "#a8c0ff" }, cursed: { ad: ad("Lanetli Soy/Cursed"), renk: "#e07a9a" } };
  const DSINIF = { knight: ["keskin_darbe", ["savas_cigligi", "kabza_darbesi"]], mage: ["kivilcim_atisi", ["ayaz_zinciri", "arkana_soku"]], rogue: ["hizli_atis", ["avci_isareti", "kanca_cekisi"]], healer: ["kutsal_dokunus", ["arindirma", "kutsanmis_siginak"]], damned: ["kara_tirnak", ["zayiflatici_fisilti", "lanetli_cinlama"]], assassin: ["cift_kesik", ["toz_bombasi", "yan_sizma"]] };
  const DUSMAN = {}; for (const [r, l] of Object.entries({ undead: [35, 24, 36, 37, 17, 38], human: [3, 25, 52, 18, 19, 65], spirit: [47, 31, 8, 50, 66, 46], cursed: [63, 58, 64, 53, 67, 60] })) Object.keys(DSINIF).forEach((c, i) => { DUSMAN[r + "_" + c] = { race: r, cls: c, yaratik: l[i], normal: DSINIF[c][0], elit: DSINIF[c][1] }; });
  const PATRON = {
    miniboss: { ad: ad("Ölüm Lordu/Death Lord"), yaratik: 41, races: ["human", "undead"], cls: "knight", kits: [["keskin_darbe", "kabza_darbesi", "savas_cigligi"], ["kara_tirnak", "zayiflatici_fisilti"]] },
    final: { ad: ad("Kül Kralı/King of Ash"), yaratik: 69, cls: "knight", kits: [[["keskin_darbe", "kabza_darbesi", "kul_firtinasi"], ["kivilcim_atisi", "ayaz_zinciri"]], [["cift_kesik", "agir_yarma", "demir_ezgi"], ["hizli_atis", "avci_isareti"]], [["kara_tirnak", "kul_firtinasi", "lanetli_cinlama"], ["kan_sizintisi", "zayiflatici_fisilti", "kul_buyusu"]]] }
  };
  const ZOR = { kul: ad("Kül/Ash"), pas: ad("Pas/Rust"), kan: ad("Kan/Blood"), hiclik: ad("Hiçlik/Void") };
  // 20 durak. sahne = kul-cizim.js manzarası
  const DURAK = Array.from({ length: 20 }, (_, i) => { const n = i + 1; return n === 5 || n === 15 ? { n, tur: "rest" } : n === 10 ? { n, tur: "miniboss", race: "undead", sahne: 7 } : n === 20 ? { n, tur: "final", race: "undead", sahne: 9 } : { n, tur: "fight", race: n < 5 ? "undead" : n < 10 ? "human" : n < 15 ? "spirit" : "cursed", sahne: n < 5 ? 5 : n < 10 ? 0 : n < 15 ? 6 : 8 }; });
  const BLOK = [[1, 4], [6, 9], [11, 14], [16, 19]], SANDIK_YER = [[1, 9], [11, 19]];

  // ------------------------------------------------------------ açıklamalar veriden üretilir (Türkçe + İngilizce), elle yazılmaz ki sayı değişince yanlış kalmasın
  const ST = { acc: ["İsabet", "accuracy", 0], acc_m: ["Yakın vuruşta isabet", "melee accuracy", 0], acc_r: ["Uzak vuruşta isabet", "ranged accuracy", 0], dmg: ["Hasar", "damage", 1], dmg_m: ["Yakın vuruş hasarı", "melee damage", 1], dmg_r: ["Uzak vuruş hasarı", "ranged damage", 1], vs_undead: ["Ölülere hasar", "damage vs Undead", 1], vs_human: ["İnsanlara hasar", "damage vs Human", 1], vs_spirit: ["Ruhlara hasar", "damage vs Spirit", 1], vs_cursed: ["Lanetli soya hasar", "damage vs Cursed", 1], crit: ["Kritik", "crit", 1], crit_m: ["Yakın vuruşta kritik", "melee crit", 1], spd: ["Hız", "speed", 0], dodge: ["Kaçınma", "dodge", 0], prot: ["Zırh", "armor", 1], hp: ["En yüksek can", "max health", 1],
    r_bleed: ["Kanama direnci", "bleed resist", 1], r_poison: ["Zehir direnci", "poison resist", 1], r_curse: ["Lanet direnci", "curse resist", 1], r_stun: ["Sersemlik direnci", "stun resist", 1], r_move: ["İtilme direnci", "move resist", 1], r_debuff: ["Zayıflatma direnci", "debuff resist", 1], c_bleed: ["Kanatma şansı", "bleed chance", 1], c_poison: ["Zehirleme şansı", "poison chance", 1], c_stun: ["Sersemletme şansı", "stun chance", 1], c_move: ["İtme şansı", "move chance", 1], c_debuff: ["Zayıflatma şansı", "debuff chance", 1], heal: ["Verdiği şifa", "healing done", 1], heald: ["Aldığı şifa", "healing received", 1], scout: ["Tuzak görme", "trap scouting", 1], disarm: ["Tuzak bozma", "trap disarm", 1], taken: ["Aldığı hasar", "damage taken", 1] };
  const sayi = (k, v, en) => { const y = ST[k][2], n = Math.round(Math.abs(v) * (y ? 100 : 1)), i = v < 0 ? "-" : "+"; return y ? en ? `${i}${n}%` : `${i}%${n}` : i + n; };
  const stYaz = (st) => [Object.entries(st).map(([k, v]) => `${ST[k][0]} ${sayi(k, v)}`).join(", "), Object.entries(st).map(([k, v]) => `${sayi(k, v, 1)} ${ST[k][1]}`).join(", ")];
  const kosYaz = (k) => { const { pos, r1, hp, ...st } = k, [t, e] = stYaz(st); return pos ? [`${pos.join("-")}. sıradayken ${t}`, `In slot ${pos.join("-")}: ${e}`] : r1 !== undefined ? r1 ? [`İlk turda ${t}`, `First round: ${e}`] : [`İlk turdan sonra ${t}`, `After the first round: ${e}`] : hp[0] ? [`Can %${hp[0] * 100} üstündeyken ${t}`, `Above ${hp[0] * 100}% health: ${e}`] : [`Can %${Math.round(hp[1] * 100)} altındayken ${t}`, `Below ${Math.round(hp[1] * 100)}% health: ${e}`]; };
  const kaydet = ([t, e]) => { EN[t] = e; return t; };
  for (const t of Object.values(TILSIM)) t.ac = [...Object.keys(t.st).map(k => kaydet(stYaz({ [k]: t.st[k] }))), ...t.kos.map(k => kaydet(kosYaz(k)))];
  const KOS = { undead: ["ölülere", "vs Undead"], human: ["insanlara", "vs Human"], spirit: ["ruhlara", "vs Spirit"], cursed: ["lanetli soya", "vs Cursed"], marked: ["işaretliye", "vs marked"], marked_or_broken: ["işaretliye ya da zırhı kırılmışa", "vs marked or armor-broken"], low_hp: ["canı %35 altındakine", "below 35% health"], shifted: ["yeni yer değiştirdiysen", "if you just moved"] };
  const yz = (v) => Math.round(v * 100), sur = (n) => [`${n} tur`, `${n} turn${n > 1 ? "s" : ""}`], aralik = (l) => l.length > 1 ? `${l[0]}-${l[l.length - 1]}` : `${l[0]}`;
  function etkiYaz([k, o], c = 1, w = 1) { // c: şifa/kalkan çarpanı, w: silah çarpanı
    const s = o.n ? sur(o.n) : ["", ""], r = (v, m) => Math.max(1, Math.round(v * m)); switch (k) {
      case "shield": return [`${r(o.v, c)} kalkan (${s[0]})`, `${r(o.v, c)} shield (${s[1]})`]; case "heal": { const v = Array.isArray(o.v) ? o.v.map(x => r(x, c)).join("-") : r(o.v, c); return [`${v} can iyileştirir`, `heals ${v}`]; }
      case "buff": case "debuff": { const [t, e] = stYaz(o.st); return [`${t} (${s[0]})`, `${e} (${s[1]})`]; } case "stun": return ["Sersemletir (1 tur)", "stuns (1 turn)"]; case "dot": return o.k === "bleed" ? [`Kanama: ${o.n} tur boyunca ${r(o.v, w)}`, `bleed ${r(o.v, w)} for ${s[1]}`] : [`Zehir: ${o.n} tur boyunca ${r(o.v, w)}`, `poison ${r(o.v, w)} for ${s[1]}`];
      case "move": return o.d > 0 ? [`${o.d} sıra geri iter`, `pushes back ${o.d}`] : [`${-o.d} sıra öne çeker`, `pulls forward ${-o.d}`]; case "swap": return ["Hedefi önündekiyle yer değiştirir", "swaps the target with the one in front"]; case "step": return o.d > 0 ? [`${o.d} sıra geri çekilirsin`, `you retreat ${o.d}`] : [`${-o.d} sıra ilerlersin`, `you advance ${-o.d}`]; case "choose": return o.d[0] === 0 ? ["İstersen 1 sıra geri çekilirsin", "optionally retreat 1"] : [`${o.d[1]} sıra ileri ya da geri gidersin`, `move ${o.d[1]} forward or back`];
      case "mark": return [`İşaretler (${s[0]}): vuranlara +10 isabet, +%15 hasar, +%5 kritik`, `marks (${s[1]}): attackers get +10 accuracy, +15% damage, +5% crit`]; case "root": return [`Köklendirir (${s[0]}): yer değiştiremez, Hız -2`, `roots (${s[1]}): cannot move, -2 speed`]; case "curse": return [`Lanetler (${s[0]}): Hasar -%15, İsabet -10, Zırh -%10`, `curses (${s[1]}): -15% damage, -10 accuracy, -10% armor`];
      case "strip": return o.ne === "dodge" ? ["Kaçınma güçlendirmesini ve gizliliği siler", "removes dodge buffs and stealth"] : o.ne === "all" ? ["Kalkanı ve güçlendirmeleri siler", "removes shield and buffs"] : ["Güçlendirmeleri siler", "removes buffs"]; case "detonate": return ["Kalan kanama ve zehrin %60'ını patlatır, hepsini tüketir", "detonates 60% of remaining bleed and poison, consuming it"];
      case "taunt": return [`Düşmanları üstüne çeker (${s[0]})`, `taunts enemies (${s[1]})`]; case "riposte": return [`Sana vurana karşılık verirsin (${s[0]})`, `strike back when hit (${s[1]})`]; case "stealth": return ["Gizlenirsin (1 tur): tek hedefli saldırı alamazsın", "stealth (1 turn): cannot be single-targeted"]; case "dr": return [`Alınan hasar %40 azalır (${s[0]})`, `takes 40% less damage (${s[1]})`]; case "reflect": return [`Vuran ölülere ${r(o.v, w)} hasar yansıtır (${s[0]})`, `reflects ${r(o.v, w)} to Undead attackers (${s[1]})`]; case "cleanse": return ["Kanama, zehir ve laneti siler", "removes bleed, poison and curse"];
      case "cost": return o.chance < 1 ? [`%${yz(o.chance)} ihtimalle dostunu ${o.n} tur ${o.v} kanatır`, `${yz(o.chance)}% chance to bleed the ally ${o.v} for ${s[1]}`] : [`Dostunu ${o.n} tur ${o.v} kanatır`, `bleeds the ally ${o.v} for ${s[1]}`]; } return ["", ""];
  }
  function yetAc(y, c = 1, w = 1) { // yeteneğin satırları [tr, en]
    const l = []; if (y.mult) l.push(y.hits ? [`${y.hits} vuruş, her biri %${yz(y.mult)} hasar`, `${y.hits} hits, ${yz(y.mult)}% damage each`] : [`%${yz(y.mult)} hasar`, `${yz(y.mult)}% damage`]); if (y.acc) l.push([`İsabet +${y.acc}`, `+${y.acc} accuracy`]); if (y.crit) l.push([`Kritik +%${yz(y.crit)}`, `+${yz(y.crit)}% crit`]); if (y.pen) l.push([`Zırhın %${yz(y.pen)} kadarını deler`, `ignores ${yz(y.pen)}% of armor`]); if (y.shiftCrit) l.push([`Yeni yer değiştirdiysen kritik +%${yz(y.shiftCrit)}`, `+${yz(y.shiftCrit)}% crit if you just moved`]);
    if (y.syn) { const g = {}; y.syn.forEach(([k, v]) => (g[v] = g[v] || []).push(k)); for (const [v, ks] of Object.entries(g)) l.push([`${ks.map(k => KOS[k][0]).join(" ve ")} +%${yz(v)} hasar`.replace(/^./, m => m.toLocaleUpperCase("tr")), `+${yz(v)}% damage ${ks.map(k => KOS[k][1]).join(" and ")}`]); }
    if (y.low) l.push([`En yaralı dostu ${Math.max(1, Math.round(y.low * c))} iyileştirir`, `heals the most wounded ally for ${Math.max(1, Math.round(y.low * c))}`]); if (y.harvest) l.push(["Nöbetçini feda eder", "sacrifices your sentry"]); if (y.revive) l.push([`Düşen dostu %${yz(y.revive)} canla diriltir`, `revives a fallen ally with ${yz(y.revive)}% health`], [`Kendi canından %${yz(y.cost)} harcar`, `costs ${yz(y.cost)}% of your own health`]); if (y.hedef === "summon") l.push(["5. sıraya kemik nöbetçi çağırır, sonraki tur dövüşür", "raises a sentry in slot 5 that fights from the next round"]);
    for (const q of [...(y.e || []), ...(y.a || []), ...(y.s || [])]) l.push(etkiYaz(q, c, w)); if (y.hedef === "both") { l.forEach((q, i) => l[i] = i ? [`Dosta: ${q[0]}`, `ally: ${q[1]}`] : [`Düşmana: ${q[0]}`, `enemy: ${q[1]}`]); } l.forEach(([t, e]) => EN[t] = e.replace(/^./, m => m.toUpperCase())); return l.map(q => q[0]);
  }
  const NEREYE = (y) => kaydet(({ self: ["Kendin", "Self"], ally: ["Bir dost", "One ally"], allies: ["Bütün dostlar", "All allies"], self1: ["Kendin ve 1. sıra", "Self and slot 1"], downed: ["Düşen dost", "Fallen ally"], summon: ["Çağırma", "Summon"], eA: ["Bütün düşmanlar", "All enemies"] })[y.hedef] || (y.hedef === "both" ? ["Dost ya da düşman", "Ally or enemy"] : y.hedef === "eF" ? [`${y.to.join(" ve ")}. sıra birden`, `Slots ${y.to.join(" and ")} together`] : y.hedef === "e" ? [`${aralik(y.to)}. sıradan biri`, `One of slots ${aralik(y.to)}`] : [`${aralik(y.to)}. sıra, 2 hedef`, `Slots ${aralik(y.to)}, 2 targets`]));
  Object.values(YET).forEach(y => { for (const c of [.6, .73, .87, 1]) yetAc(y, c, c); NEREYE(y); });
  const temel = (c) => Object.values(YET).filter(y => y.sinif === c && !y.alt), altYet = (a) => Object.values(YET).filter(y => y.alt === a);

  const V = { EN, SINIF, ALT, YET, ORTAK, NOBETCI, TILSIM, NADIR, IRK, DSINIF, DUSMAN, PATRON, ZOR, DURAK, BLOK, SANDIK_YER, ST, stYaz, yetAc, etkiYaz, NEREYE, aralik, temel, altYet };
  if (typeof module !== "undefined") module.exports = V; else kok.Kul3Veri = V;
})(typeof window !== "undefined" ? window : globalThis);
