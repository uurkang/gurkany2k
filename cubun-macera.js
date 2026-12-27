// =========================================================================
// CUBUN MACERA — harita, chibi yürüyüş, takip eden Cubun, NPC + diyalog, hikaye
// Bölüm 1: Sifonköy + Çayırlık. Savaşlar cubun-savas.js'de.
// =========================================================================
(function () {
  const C = () => window.Cubun;
  const TS = 16, VW = 256, VH = 176;

  // ---------------------------------------------------------------- haritalar
  // T ağaç · . çim · , uzun ot · = yol · * çiçek · ~ su · F çit · R kaya · : kum · S tabela
  const ZONES = {
    koy: {
      name: "Sifonköy", bg: "koy",
      map: [
        "TTTTTTTTTT====TTTTTTTTTT",
        "T.........====.........T",
        "T......................T",
        "T......................T",
        "T......................T",
        "T......................T",
        "T*..=.....S.......=...*T",
        "T...=..............=...T",
        "T=======================",
        "T=======================",
        "T.........==...........T",
        "T..........=.....~~~~~.T",
        "T..........=....~~~~~~.T",
        "T*.........=....~~~~~~.T",
        "T..........=.....~~~~..T",
        "T.*....*...=.......*.S.T",
        "T......................T",
        "TTTTTTTTTTTTTTTTTTTTTTTT",
      ],
      buildings: [
        { x: 2, y: 2, w: 6, h: 4, roof: "#2f7cff", label: "LAB" },
        { x: 15, y: 2, w: 6, h: 4, roof: "#ff3b6f", label: "CUBUN MERKEZİ" },
        { x: 2, y: 11, w: 5, h: 3, roof: "#ffcc00", label: "TÜCCAR", stall: true },
      ],
      signs: { "10,6": ["SİFONKÖY", "Temiz su, temiz kalp. Lütfen sifonu çekiniz."], "21,15": ["GÖLET", "Balık tutmak için Oyunlar sekmesine bak!"] },
      gates: [10, 11, 12, 13].map(x => ({ x, y: 0, flag: "q1", open: "=", closed: "F" })),
      warps: [{ x: 23, y: 8, to: "cayir", tx: 1, ty: 8 }, { x: 23, y: 9, to: "cayir", tx: 1, ty: 9 }, ...[10, 11, 12, 13].map(x => ({ x, y: 0, to: "kule", tx: 5, ty: 8 }))],
      npcs: ["prof", "hemsire", "tuccar", "bekci", "nine", "efe"],
    },
    cayir: {
      name: "Çayırlık", bg: "cayir",
      map: [
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T,,,,,,......TTTT......,,,,,,,,,...T",
        "T,,,,,,......TTTT......,,,,,,,,,...T",
        "T,,,,,,..............,,,,,,,,,,,...T",
        "T......*...,,,,,,,...,,,,,,..TT....T",
        "T..........,,,,,,,..........TT....RT",
        "TT...TT....,,,,,,,.....*..........RT",
        "TT...TT.......S...................RT",
        "=====================.............SR",
        "=====================..............R",
        "T.......,,,,,.......=.....,,,,,...RT",
        "T......,,,,,,,......=....,,,,,,,..RT",
        "T......,,,,,,,......=....,,,,,,,...T",
        "T*.....,,,,,,,......====...,,,,....T",
        "T...........*..........=...........T",
        "T..TT.................==.....*.....T",
        "T..TT.....,,,,,,,,....=.......TT...T",
        "T.........,,,,,,,,....=.......TT...T",
        "T..*......,,,,,,,,.........*.......T",
        "T..........................,,,,,,..T",
        "T............*.............,,,,,,..T",
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      ],
      buildings: [],
      signs: { "14,7": ["ÇAYIRLIK", "Uzun otlarda vahşi Cubun'lar var. Rulo Topun yanında olsun!"], "34,8": ["GÖL YOLU", "Doğuya devam: Göl Kıyısı. (Çayır Ustası'nı yenip Profesör'e haber verince açılır.)"] },
      gates: [{ x: 35, y: 8, flag: "q1", open: "=", closed: "R" }, { x: 35, y: 9, flag: "q1", open: "=", closed: "R" }],
      warps: [{ x: 0, y: 8, to: "koy", tx: 22, ty: 8 }, { x: 0, y: 9, to: "koy", tx: 22, ty: 9 }, { x: 35, y: 8, to: "gol", tx: 1, ty: 8 }, { x: 35, y: 9, to: "gol", tx: 1, ty: 9 }],
      npcs: ["cem", "nur", "yonca"],
      encounters: { rate: 0.11, table: [["virak", 2, 5, 30], ["ruzgaga", 2, 5, 25], ["zipzap", 3, 5, 15], ["kivilcik", 3, 5, 10], ["yoncatik", 4, 6, 10], ["salyo", 3, 5, 8], ["kokgeyik", 6, 7, 2]] },
    },
    gol: {
      name: "Göl Kıyısı", bg: "gol",
      map: [
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T:::::~~~~~~~~~~~~~~~~~~::::,,,T",
        "T::::~~~~~~~~~~~~~~~~~~~~:::,,,T",
        "T,,:~~~~~~~~~~~~~~~~~~~~~~::,,,T",
        "T,,:~~~~~~~~~~~~~~~~~~~~~~::...T",
        "T,,,::~~~~~~~~~~~~~~~~~~~:::...T",
        "T....::::~~~~~~~~~~~~::::......T",
        "T.....S..::::::::::::::....,,,.T",
        "=========================..,,,.R",
        "=========================......R",
        "T.....,,,,,....=........,,,,..RT",
        "T....,,,,,,,...=.......,,,,,,.RT",
        "T....,,,,,,,...=.......,,,,,,..T",
        "T.....,,,,,....=...*...........T",
        "T..............======..........T",
        "T:::::::.............==........T",
        "T::~~~~:::....,,,,,....=.......T",
        "T:~~~~~~::...,,,,,,,...=..*....T",
        "T::~~~~:::....,,,,,............T",
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      ],
      buildings: [],
      signs: { "6,7": ["GÖL KIYISI", "Suya girmek yasaktır. Cubun'lar hariç."] },
      gates: [{ x: 31, y: 8, flag: "usta2", open: "=", closed: "R" }, { x: 31, y: 9, flag: "usta2", open: "=", closed: "R" }],
      warps: [{ x: 0, y: 8, to: "cayir", tx: 34, ty: 9 }, { x: 0, y: 9, to: "cayir", tx: 34, ty: 9 }, { x: 31, y: 8, to: "magara", tx: 1, ty: 8 }, { x: 31, y: 9, to: "magara", tx: 1, ty: 9 }],
      npcs: ["ali", "zeynep", "dalga"],
      encounters: { rate: 0.11, table: [["salyo", 9, 13, 30], ["buzgaga", 10, 13, 22], ["zipzap", 9, 12, 20], ["ruzgaga", 9, 12, 14], ["voltapot", 11, 14, 10], ["baloncuk", 13, 15, 2]] },
    },
    magara: {
      name: "Karanlık Mağara", bg: "magara", dark: true,
      map: [
        "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
        "WCCCCCWWWWWCCCCCCCWWWWWCCCCCCW",
        "WCccCCCCWWCCccccCCCWWWCCLLLCCW",
        "WCccCCCCCCCCccccCCCCCCCCLLLCCW",
        "WCCCCWWWCCCCCCCCWWWCCCCCCCCCCW",
        "WWCCCWWWCCcccCCCWWWCCccCCWWCCW",
        "WWCCCCCCCCcccCCCCCCCCccCCWWCCW",
        "WCCCCCCCCCCCCCCCCCCCCCCCCCCCCW",
        "CCCCCCCCCCCCWWWWCCCCCCCCCCCCCW",
        "CCCCCCCCCCCCWWWWCCCcccCCCCCCCW",
        "WCCccCCCCCCCWWWWCCCcccCCCCCCCW",
        "WCCccCCCCCCCCCCCCCCCCCCCCWWCCW",
        "WCCCCCCWWWWCCCCCCCWWWCCCCWWCCW",
        "WWWCCCCWWWWCCcccCCWWWCCCCCCCCW",
        "WLLCCCCCCCCCCcccCCCCCCCCCCCCCW",
        "WLLCCCCCCCCCCCCCCCCCWWWWWCCCCW",
        "WWWWCCCCccccCCCCCCCCWLLLWCCCCW",
        "WCCCCCCCccccCCCCCCCCWLLLWCCCCW",
        "WCCLLCCCCCCCCCCCCCCCWWWWWCCCCW",
        "WCCLLCCCCCCCCCCcccCCCCCCCCCCCW",
        "WCCCCCCCCCCCCCCcccCCCCCCCCCCCW",
        "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      ],
      buildings: [],
      signs: {},
      gates: [{ x: 29, y: 16, flag: "usta4", open: "C", closed: "W" }, { x: 29, y: 17, flag: "usta4", open: "C", closed: "W" }],
      warps: [{ x: 0, y: 8, to: "gol", tx: 30, ty: 8 }, { x: 0, y: 9, to: "gol", tx: 30, ty: 9 }, { x: 29, y: 16, to: "zirve", tx: 1, ty: 16 }, { x: 29, y: 17, to: "zirve", tx: 1, ty: 17 }],
      npcs: ["hasan", "lale", "kaya", "koz"],
      encounters: { rate: 0.12, table: [["havtas", 14, 18, 26], ["kostebek", 15, 18, 22], ["kivilcik", 14, 18, 18], ["kozcuk", 15, 19, 18], ["kertenkor", 17, 20, 8], ["altinzirh", 18, 20, 3]] },
    },
    zirve: {
      name: "Sifon Zirvesi", bg: "zirve",
      map: [
        "KKKKKKKKKKKKKKKKKKKKKKKKKKKK",
        "KKKKKKKKK__________KKKKKKKKK",
        "KKKKKKKK____________KKKKKKKK",
        "KKKKKKKK_____________KKKKKKK",
        "KKKKKKKKK___________KKKKKKKK",
        "KKKKKKKKKKKKK_KKKKKKKKKKKKKK",
        "KKKKKKMMMMMM===MMMMMMKKKKKKK",
        "KKKKMMMM,,,,===,,,MMMMMKKKKK",
        "KKKMMM,,,,,,=,,,,,,,MMMMKKKK",
        "KKMMMM,,,,,,=,,,,,,,,MMMKKKK",
        "KKMMMMMMMMM==MMMMMM,,MMMMKKK",
        "KMMMMKKKKM=MMMKKKMMMMMMMMKKK",
        "KMMMMKKKKM=MMMKKKMMM,,,MMMKK",
        "KMM,,,MMMM==MMMMMMMM,,,MMMKK",
        "KMM,,,MMMMM=MMMMMMMMMMMMMMKK",
        "KMMMMMMMMMM==MMMMMKKKKMMMMKK",
        "=====MMMMMMM=MMMMMKKKKMM,,MK",
        "======MMMMMM==MMMMMMMMMM,,MK",
        "KMMMMMMM,,,,,=,,,MMMMMMMMMMK",
        "KMMMMMMM,,,,,=,,,MMMMMMMMMMK",
        "KKMMMMMMMMMMM=MMMMMMMMMMMKKK",
        "KKKMMMMMMMMMMMMMMMMMMMMMKKKK",
        "KKKKKMMMMMMMMMMMMMMMMMKKKKKK",
        "KKKKKKKKKKKKKKKKKKKKKKKKKKKK",
      ],
      buildings: [],
      signs: {},
      warps: [{ x: 0, y: 16, to: "magara", tx: 28, ty: 16 }, { x: 0, y: 17, to: "magara", tx: 28, ty: 17 }],
      npcs: ["mert", "ece", "bora", "boss"],
      encounters: { rate: 0.12, table: [["ruzgaga", 22, 27, 28], ["pusyarasa", 22, 27, 24], ["havtas", 22, 26, 16], ["simsekkurt", 24, 28, 12], ["kartal", 25, 29, 8], ["kokgeyik", 24, 28, 12]] },
    },
    kule: {
      name: "Turnuva Kulesi", bg: "kule", indoor: true,
      map: [
        "XXXXXXXXXXXX",
        "XooooooooooX",
        "XoorrrrrrooX",
        "XoorrrrrrooX",
        "XoorrrrrrooX",
        "XoorrrrrrooX",
        "XoorrrrrrooX",
        "XoorrrrrrooX",
        "XoooorrooooX",
        "XXXXXrrXXXXX",
      ],
      buildings: [],
      signs: {},
      warps: [{ x: 5, y: 9, to: "koy", tx: 11, ty: 1 }, { x: 6, y: 9, to: "koy", tx: 11, ty: 1 }],
      npcs: ["kuleusta"],
    },
  };

  // ---------------------------------------------------------------- NPC'ler
  const AV = (o) => ({ skin: "#f9d0b9", eyes: "normal", eyeColor: "#4a2e1d", lashes: "yok", brows: "normal", mouth: "gulumseme", makeup: "yok", facial: "yok",
    hair: "kisa", hairColor: "#3b2a20", head: "yok", headColor: "#ff00aa", top: "tisort", topColor: "#00f0ff", bottom: "pantolon", bottomColor: "#000080",
    shoeStyle: "spor", shoes: "#ffffff", glasses: "yok", acc: "yok", ...o });
  const NPCS = {
    prof: { name: "Profesör Sifon", zone: "koy", x: 5, y: 6, dir: "down", av: AV({ hair: "kel", hairColor: "#f4f4f4", facial: "sakal", glasses: "yuvarlak", top: "takim", topColor: "#ffffff", bottom: "pantolon", bottomColor: "#2b2b33", skin: "#f2c1b0" }) },
    hemsire: { name: "Hemşire Rulo", zone: "koy", x: 18, y: 6, dir: "down", av: AV({ hair: "topuz", hairColor: "#ff6fae", top: "elbise", topColor: "#ffffff", head: "bandana", headColor: "#ff3b30", makeup: "allik", lashes: "var", shoeStyle: "topuklu", shoes: "#ffffff" }) },
    tuccar: { name: "Tüccar Kemal", zone: "koy", x: 7, y: 13, dir: "left", av: AV({ hair: "kisa", hairColor: "#141010", facial: "biyik", top: "ceket", topColor: "#a2845e", head: "sapka", headColor: "#682639", skin: "#e0a47e" }) },
    bekci: { name: "Kule Bekçisi", zone: "koy", x: 12, y: 1, dir: "down", moveIf: { flag: "q1", x: 14, y: 1 }, av: AV({ hair: "kazinmis", top: "kapusonlu", topColor: "#2b2b33", bottomColor: "#2b2b33", glasses: "gunes", mouth: "duz" }) },
    nine: { name: "Yaşlı Nine", zone: "koy", x: 9, y: 14, dir: "right", av: AV({ hair: "topuz", hairColor: "#c0c0c0", top: "kazak", topColor: "#af52de", bottom: "uzunetek", bottomColor: "#682639", glasses: "gozluk", skin: "#ffe5d2" }) },
    efe: { name: "Çocuk Efe", zone: "koy", x: 14, y: 11, dir: "left", wander: true, av: AV({ hair: "diken", hairColor: "#e6c35c", top: "cizgili", topColor: "#ff9500", bottom: "sort", bottomColor: "#007aff", mouth: "sirit" }) },
    cem: { name: "Böcekçi Cem", zone: "cayir", x: 13, y: 4, dir: "down", av: AV({ hair: "kisa", hairColor: "#6b4423", head: "sapka", headColor: "#34c759", top: "atlet", topColor: "#aaff00", bottom: "sort", bottomColor: "#a2845e" }) },
    nur: { name: "Kuşçu Nur", zone: "cayir", x: 24, y: 12, dir: "left", av: AV({ hair: "atkuyrugu", hairColor: "#a0522d", top: "crop", topColor: "#5ac8fa", bottom: "etek", bottomColor: "#2b2b33", lashes: "var", shoeStyle: "bot", shoes: "#3b2a20" }) },
    ali: { name: "Balıkçı Ali", zone: "gol", x: 8, y: 7, dir: "down", av: AV({ hair: "kisa", hairColor: "#9e9e9e", facial: "sakal", head: "bere", headColor: "#ff9500", top: "kazak", topColor: "#3b5ba5", skin: "#e0a47e" }) },
    zeynep: { name: "Elektrikçi Zeynep", zone: "gol", x: 20, y: 12, dir: "left", av: AV({ hair: "kakul", hairColor: "#7b5cff", top: "ceket", topColor: "#ffe600", bottomColor: "#2b2b33", glasses: "gozluk", lashes: "var" }) },
    dalga: { name: "Usta Dalga", zone: "gol", x: 29, y: 9, dir: "left", usta: "usta2", av: AV({ hair: "uzun", hairColor: "#00f0ff", top: "atlet", topColor: "#007aff", bottom: "sort", bottomColor: "#00f0ff", skin: "#c68642", mouth: "sirit" }) },
    hasan: { name: "Madenci Hasan", zone: "magara", x: 10, y: 7, dir: "down", av: AV({ hair: "kisa", head: "sapka", headColor: "#ffcc00", top: "tisort", topColor: "#ff9500", bottom: "kot", bottomColor: "#3b5ba5", facial: "biyik", skin: "#a8693b" }) },
    lale: { name: "Ateşbaz Lale", zone: "magara", x: 22, y: 11, dir: "left", av: AV({ hair: "cifttopuz", hairColor: "#ff3b30", top: "crop", topColor: "#ff9500", bottom: "tayt", bottomColor: "#2b2b33", lashes: "var", makeup: "ruj" }) },
    kaya: { name: "Usta Kaya", zone: "magara", x: 22, y: 3, dir: "down", usta: "usta3", av: AV({ hair: "kel", top: "takim", topColor: "#625a54", bottomColor: "#3b2a20", facial: "sakal", hairColor: "#3b2a20", skin: "#8d5524", brows: "kalin", mouth: "duz" }) },
    koz: { name: "Usta Köz", zone: "magara", x: 27, y: 15, dir: "left", usta: "usta4", av: AV({ hair: "mohikan", hairColor: "#ff3b30", top: "ceket", topColor: "#2b2b33", bottomColor: "#682639", glasses: "gunes", mouth: "sirit" }) },
    mert: { name: "Dağcı Mert", zone: "zirve", x: 8, y: 8, dir: "right", av: AV({ hair: "kisa", head: "bere", headColor: "#ff3b30", top: "kapusonlu", topColor: "#34c759", shoeStyle: "bot", shoes: "#3b2a20" }) },
    ece: { name: "Rüzgar Rahibesi Ece", zone: "zirve", x: 20, y: 12, dir: "left", av: AV({ hair: "dalgali", hairColor: "#f4f4f4", top: "elbise", topColor: "#c9b6ff", head: "tac", lashes: "var", eyes: "uykulu" }) },
    bora: { name: "Usta Bora", zone: "zirve", x: 13, y: 5, dir: "down", usta: "usta5", moveIf: { flag: "usta5", x: 15, y: 4 }, av: AV({ hair: "wolfcut", hairColor: "#c9b6ff", top: "kapusonlu", topColor: "#5aa6e0", bottomColor: "#2b2b33", facial: "keci", brows: "catik", mouth: "duz" }) },
    boss: { name: "TIKAYICI", zone: "zirve", x: 13, y: 2, dir: "down", boss: true, hideIf: "boss" },
    kuleusta: { name: "Kule Ustası", zone: "kule", x: 6, y: 2, dir: "down", kule: true },
    yonca: { name: "Yonca Abla", zone: "cayir", x: 31, y: 9, dir: "left", usta: "usta1", av: AV({ hair: "dalgali", hairColor: "#34c759", top: "askili", topColor: "#2fa84f", head: "cicek", headColor: "#ff6fae", lashes: "var", makeup: "ruj", shoeStyle: "sandalet", shoes: "#a2845e" }) },
  };

  // ---------------------------------------------------------------- Turnuva Kulesi
  const KULE = [
    { name: "Kat 1 · Usta Filiz", el: "Bitki", av: { hair: "kakul", hairColor: "#34c759", topColor: "#2fa84f", head: "cicek", headColor: "#ff6fae" }, team: [["virak", 12], ["yoncatik", 13]], reward: 150 },
    { name: "Kat 2 · Usta Damla", el: "Su", av: { hair: "atkuyrugu", hairColor: "#2f7cff", topColor: "#00c8ff", top: "elbise" }, team: [["salyo", 16], ["buzgaga", 17]], reward: 200 },
    { name: "Kat 3 · Usta Volt", el: "Elektrik", av: { hair: "diken", hairColor: "#ffe600", topColor: "#7b5cff", glasses: "gunes" }, team: [["zipzap", 20], ["voltapot", 21], ["simsekkurt", 22]], reward: 300 },
    { name: "Kat 4 · Usta Esen", el: "Hava", av: { hair: "uzun", hairColor: "#f4f4f4", topColor: "#9fd8ff", top: "askili" }, team: [["ruzgaga", 25], ["pusyarasa", 26], ["kartal", 27]], reward: 400 },
    { name: "Kat 5 · Usta Taşkın", el: "Toprak", av: { hair: "kazinmis", topColor: "#8a5a32", facial: "sakal", skin: "#a8693b" }, team: [["havtas", 30], ["kostebek", 31], ["altinzirh", 32]], reward: 500 },
    { name: "Kat 6 · Usta Alev", el: "Ateş", av: { hair: "mohikan", hairColor: "#ff9500", topColor: "#ff3b30", top: "ceket" }, team: [["kozcuk", 34], ["kivilcik", 35], ["kertenkor", 36]], reward: 600 },
    { name: "ŞAMPİYON Sifonbey", el: "Kozmik", av: { hair: "yanayatik", hairColor: "#141010", top: "takim", topColor: "#682639", head: "tac", glasses: "gunes", mouth: "sirit" }, team: [["baloncuk", 40], ["simsekkurt", 40], ["kertenkor", 41], ["kartal", 42]], reward: 1500 },
  ];
  const kuleKat = () => Math.max(0, api?.profile?.macera?.kat || 0);

  // ---------------------------------------------------------------- durum
  let api = null, wired = false;
  const P = { zone: "koy", x: 11, y: 9, dir: "down", px: 0, py: 0, moving: false, tx: 0, ty: 0, step: 0, prev: null };
  const PET = { x: 11, y: 8, px: 0, py: 0, tx: 11, ty: 8 };
  const keys = new Set();
  let busy = false;      // diyalog / savaş sırasında yürüme yok
  let frame = 0, raf = 0, lastSave = 0, dirty = false;
  const npcState = {};   // dolaşan NPC'lerin anlık konumu

  const flags = () => api?.profile?.macera?.flags || {};
  const items = () => api?.profile?.items || {};
  const ref = () => api.fs.doc(api.db, "users", api.user.uid);

  // ---------------------------------------------------------------- tile çizimleri
  const tileCache = {};
  function mkTile(key, fn) { const cv = document.createElement("canvas"); cv.width = TS; cv.height = TS; const g = cv.getContext("2d"); fn(g); tileCache[key] = cv; return cv; }
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function grass(g) { R(g, 0, 0, 16, 16, "#7ccf5a"); [[2, 3], [9, 1], [13, 9], [5, 12], [11, 14]].forEach(([x, y]) => { R(g, x, y, 1, 2, "#5fb848"); R(g, x + 1, y + 1, 1, 1, "#5fb848"); }); }
  function tile(ch, anim) {
    const key = ch + (anim ? 1 : 0);
    if (tileCache[key]) return tileCache[key];
    return mkTile(key, (g) => {
      if (ch === "=") { R(g, 0, 0, 16, 16, "#e8cf96"); [[3, 4], [11, 2], [7, 10], [13, 13], [2, 13]].forEach(([x, y]) => R(g, x, y, 2, 1, "#d4b67a")); return; }
      if (ch === ":") { R(g, 0, 0, 16, 16, "#f2dfa8"); [[3, 5], [10, 2], [12, 11], [5, 12]].forEach(([x, y]) => R(g, x, y, 1, 1, "#d9c084")); return; }
      if (ch === "C" || ch === "c") { R(g, 0, 0, 16, 16, "#4a3e4c"); [[2, 3], [11, 6], [6, 12], [13, 13]].forEach(([x, y]) => R(g, x, y, 2, 1, "#3a303c"));
        if (ch === "c") { for (let i = 0; i < 4; i++) { R(g, 1 + i * 4 + (anim ? 1 : 0), 4, 1, 4, "#6a8a5a"); R(g, 3 + i * 4, 9, 1, 5, "#55744a"); } } return; }
      if (ch === "W") { R(g, 0, 0, 16, 16, "#241c26"); R(g, 1, 1, 6, 5, "#3a2e3e"); R(g, 9, 4, 6, 6, "#33283a"); R(g, 3, 9, 5, 5, "#2e2432"); return; }
      if (ch === "L") { R(g, 0, 0, 16, 16, anim ? "#ff5a1f" : "#ff3b1f"); R(g, 2, 3, 5, 2, "#ffd23f"); R(g, 9, 9 + (anim ? 1 : 0), 5, 2, "#ffd23f"); R(g, 6, 12, 3, 1, "#fff2a8"); return; }
      if (ch === "M") { R(g, 0, 0, 16, 16, "#b8b0a6"); [[3, 4], [11, 3], [7, 11], [13, 12]].forEach(([x, y]) => R(g, x, y, 2, 1, "#9a9086")); return; }
      if (ch === "K") { R(g, 0, 0, 16, 16, "#6e6660"); R(g, 0, 0, 16, 3, "#8a827a"); R(g, 2, 6, 5, 4, "#5a524c"); R(g, 9, 9, 5, 5, "#5a524c"); R(g, 0, 15, 16, 1, "#3e3834"); return; }
      if (ch === "_") { R(g, 0, 0, 16, 16, "#eef4ff"); [[4, 5], [12, 9], [7, 13]].forEach(([x, y]) => R(g, x, y, 2, 1, "#cfdcf0")); return; }
      if (ch === "X") { R(g, 0, 0, 16, 16, "#3a1d8a"); R(g, 0, 12, 16, 4, "#1a0b4a"); R(g, 2, 2, 5, 8, "#5a3db0"); R(g, 9, 2, 5, 8, "#5a3db0"); return; }
      if (ch === "o") { R(g, 0, 0, 16, 16, "#d6a050"); R(g, 0, 0, 8, 8, "#c99040"); R(g, 8, 8, 8, 8, "#c99040"); return; }
      if (ch === "r") { R(g, 0, 0, 16, 16, "#c0103a"); R(g, 0, 0, 16, 1, "#ffd23f"); R(g, 0, 15, 16, 1, "#ffd23f"); R(g, 6, 6, 4, 4, "#e02050"); return; }
      if (ch === "~") { R(g, 0, 0, 16, 16, "#2a7fd0"); const o = anim ? 4 : 0; R(g, (2 + o) % 16, 4, 5, 1, "#8fd3ff"); R(g, (9 + o) % 16, 11, 5, 1, "#8fd3ff"); R(g, 0, 0, 16, 1, "#1d5fa8"); return; }
      grass(g);
      if (ch === ",") { R(g, 0, 0, 16, 16, "#5fb848"); const s = anim ? 1 : 0; for (let i = 0; i < 4; i++) { const x = 1 + i * 4; R(g, x + s, 3, 1, 5, "#3f8a2c"); R(g, x + 2, 2, 1, 6, "#3f8a2c"); R(g, x + 1 + s, 10, 1, 5, "#3f8a2c"); R(g, x + 3, 9, 1, 6, "#2e7d32"); } return; }
      if (ch === "*") { [[3, 4, "#ff3b6f"], [11, 6, "#ffe14d"], [6, 11, "#ffffff"], [12, 12, "#ff3b6f"]].forEach(([x, y, c]) => { R(g, x, y, 3, 3, c); R(g, x + 1, y + 1, 1, 1, "#ff9500"); }); return; }
      if (ch === "T") { R(g, 6, 11, 4, 5, "#7a4a22"); R(g, 1, 1, 14, 11, "#141010"); R(g, 2, 0, 12, 13, "#141010"); R(g, 2, 2, 12, 9, "#2f8f4a"); R(g, 3, 1, 10, 11, "#2f8f4a"); R(g, 4, 2, 5, 3, "#4cb35e"); R(g, 5, 3, 2, 1, "#7be08a"); return; }
      if (ch === "R") { R(g, 2, 4, 12, 10, "#141010"); R(g, 3, 5, 10, 8, "#9a8f86"); R(g, 4, 6, 4, 2, "#c4bab1"); R(g, 9, 10, 3, 2, "#625a54"); return; }
      if (ch === "F") { R(g, 0, 6, 16, 2, "#a0632b"); R(g, 0, 11, 16, 2, "#a0632b"); R(g, 2, 4, 2, 11, "#7a4a22"); R(g, 12, 4, 2, 11, "#7a4a22"); return; }
      if (ch === "S") { R(g, 7, 9, 2, 6, "#7a4a22"); R(g, 2, 3, 12, 7, "#141010"); R(g, 3, 4, 10, 5, "#d9a66b"); R(g, 4, 5, 8, 1, "#7a4a22"); R(g, 4, 7, 6, 1, "#7a4a22"); return; }
    });
  }
  const SOLID = new Set(["T", "~", "F", "R", "S", "W", "L", "K", "X"]);
  const ENCOUNTER = new Set([",", "c"]);

  // ---------------------------------------------------------------- chibi sprite önbelleği
  const chibiCache = new Map();
  function chibiCanvas(av, dir, key) {
    const k = key + "|" + dir;
    if (chibiCache.has(k)) return chibiCache.get(k);
    const CH = window.CUBUN_CHIBI; if (!CH) return null;
    let px = CH.buildChibiPixels(av).map(r => r.slice());
    if (dir === "up") { // arkadan: yüz yerine saç
      const hair = av.hair === "kel" ? av.skin : av.hairColor;
      for (let y = 4; y <= 10; y++) for (let x = 2; x <= 13; x++) { if (px[y][x] && px[y][x] !== "#141010") px[y][x] = hair; }
      for (let x = 3; x <= 12; x++) if (px[11][x] && px[11][x] !== "#141010") px[11][x] = av.skin;
    }
    const cv = document.createElement("canvas"); cv.width = 16; cv.height = 20;
    const g = cv.getContext("2d");
    px.forEach((row, y) => row.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(dir === "left" ? 15 - x : x, y, 1, 1); } }));
    chibiCache.set(k, cv); return cv;
  }
  function myAvatar() { return api?.avatarOf && api.user ? api.avatarOf(api.user.uid) : AV({}); }

  // ---------------------------------------------------------------- yardımcılar
  const Z = () => ZONES[P.zone];
  const tileAt = (x, y) => {
    const g = Z().gates?.find(g => g.x === x && g.y === y);
    if (g) return flags()[g.flag] ? g.open : g.closed;
    const row = Z().map[y]; return row ? row[x] || (Z().indoor ? "X" : "T") : (Z().indoor ? "X" : "T");
  };
  function buildingAt(x, y) { return Z().buildings.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); }
  function npcsHere() {
    const f = flags();
    return Z().npcs.map(id => {
      const base = NPCS[id];
      if (base.hideIf && f[base.hideIf]) return null;
      let n = { id, ...base };
      if (base.moveIf && f[base.moveIf.flag]) n = { ...n, x: base.moveIf.x, y: base.moveIf.y };
      if (base.kule) { const k = KULE[Math.min(kuleKat(), KULE.length - 1)]; n = { ...n, name: k.name, av: AV(k.av) }; }
      return { ...n, ...(npcState[id] || {}) };
    }).filter(Boolean);
  }
  function npcAt(x, y) { return npcsHere().find(n => n.x === x && n.y === y); }
  function blocked(x, y) {
    if (SOLID.has(tileAt(x, y))) return true;
    if (buildingAt(x, y)) return true;
    if (npcAt(x, y)) return true;
    return false;
  }
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  // ---------------------------------------------------------------- diyalog
  function dlgEl() { return document.getElementById("maceraDlg"); }
  function talkBox(who, text, choices) {
    text = window.ceviri(text); // harf harf yazıldığı için baştan çevrilir
    return new Promise((res) => {
      const box = dlgEl(); if (!box) return res(0);
      const npc = typeof who === "string" ? NPCS[who] : who;
      box.classList.remove("hidden");
      box.innerHTML = `<div class="flex gap-2 items-start">
          ${npc && npc.av ? `<canvas id="dlgFace" width="32" height="26" class="shrink-0 border-2 border-black bg-[#c9e8ff]" style="image-rendering:pixelated;width:56px;height:46px"></canvas>` : ""}
          <div class="flex-1 min-w-0"><div class="font-pixel text-[10px] text-[#ff00aa] mb-1">${npc ? npc.name : ""}</div>
          <div id="dlgText" data-ham class="text-[13px] sm:text-[15px] font-bold leading-snug min-h-[40px]"></div>
          <div id="dlgChoices" class="flex flex-wrap gap-1.5 mt-2"></div></div>
          <div id="dlgNext" class="self-end text-[#00f0ff] animate-pulse text-sm">▼</div></div>`;
      if (npc && npc.av) { const cv = document.getElementById("dlgFace"); const sp = chibiCanvas(npc.av, "down", npc.name); if (sp) cv.getContext("2d").drawImage(sp, 0, 0, 16, 13, 0, 0, 32, 26); }
      const tEl = document.getElementById("dlgText"); let i = 0, done = false;
      const typer = setInterval(() => { i += 1; tEl.textContent = text.slice(0, i); if (i % 3 === 0) api?.playSfx?.("tick"); if (i >= text.length) { clearInterval(typer); finishType(); } }, 22);
      function finishType() {
        if (done) return; done = true; clearInterval(typer); tEl.textContent = text;
        if (choices) {
          document.getElementById("dlgNext").classList.add("hidden");
          document.getElementById("dlgChoices").innerHTML = choices.map((c, k) => `<button type="button" data-k="${k}" class="win-btn px-2 py-1 text-[12px] font-bold">${c}</button>`).join("");
          document.getElementById("dlgChoices").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; api?.playSfx?.("click"); close(+b.dataset.k); };
        }
      }
      function close(v) { box.onclick = null; advance = null; box.classList.add("hidden"); res(v); }
      advance = () => { if (!done) finishType(); else if (!choices) close(0); };
      box.onclick = (e) => { if (e.target.closest("[data-k]")) return; advance?.(); };
    });
  }
  let advance = null;
  const say = (who, text) => talkBox(who, text, null);
  const choose = (who, text, opts) => talkBox(who, text, opts);

  async function setFlags(obj) {
    const upd = {}; Object.entries(obj).forEach(([k, v]) => { upd[`macera.flags.${k}`] = v; });
    try { await api.fs.updateDoc(ref(), upd); } catch (e) { console.warn(e); }
  }
  async function giveItems(add, rulo = 0) {
    await api.fs.runTransaction(api.db, async (tx) => {
      const d = (await tx.get(ref())).data() || {}; const it = { ...(d.items || {}) };
      Object.entries(add).forEach(([k, n]) => { it[k] = (it[k] || 0) + n; });
      const upd = { items: it }; if (rulo) upd.rulo = (d.rulo || 0) + rulo; tx.update(ref(), upd);
    });
  }

  // ---------------------------------------------------------------- savaş köprüsü
  async function battle(opts) {
    busy = true; save(true);
    const view = document.getElementById("maceraView"), host = document.getElementById("maceraBattle");
    view.classList.add("hidden"); host.classList.remove("hidden");
    document.getElementById("maceraPad")?.classList.add("hidden");
    let r = { result: "none" };
    try { r = await window.CubunSavas.start({ host, zoneBg: opts.foes?.[0]?.sp === "tikayici" ? "boss" : Z().bg, ...opts }); } catch (e) { console.error(e); }
    host.classList.add("hidden"); host.innerHTML = ""; view.classList.remove("hidden");
    document.getElementById("maceraPad")?.classList.remove("hidden");
    if (r.result === "lose") { // köye dön, Cubun'lar iyileşti
      P.zone = "koy"; P.x = 18; P.y = 7; P.dir = "up"; snapPet(); save(true);
      await say("hemsire", "Aman Tanrım, Cubun'ların bayılmış! Onları iyileştirdim. Bir dahaki sefere daha dikkatli ol, tamam mı?");
    }
    busy = false; renderInfo();
    return r;
  }
  const lv = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function rollEncounter() {
    const enc = Z().encounters; if (!enc || Math.random() > enc.rate) return null;
    const total = enc.table.reduce((s, e) => s + e[3], 0); let r = Math.random() * total;
    // Vahşi Cubun senin Cubun'unun seviyesini en fazla 1 geçer (bölgenin en düşük seviyesinin altına inmez)
    const lead = api.profile?.cubuns?.[api.profile?.activeCubun];
    const leadLv = lead ? C().levelOf(lead.xp || 0) : 1;
    for (const [sp, a, b, w] of enc.table) { if (r < w) return { sp, lv: Math.min(lv(a, b), Math.max(a, leadLv + 1)) }; r -= w; }
    return null;
  }

  // ---------------------------------------------------------------- hikaye / NPC konuşmaları
  const hasCubun = () => Object.keys(api.profile?.cubuns || {}).length > 0;
  async function chooseStarter() {
    const picks = [["kivilcik", "🔥 Kıvılcık"], ["salyo", "💧 Salyo"], ["virak", "🌿 Vırak"]];
    for (;;) {
      const k = await choose("prof", "Senin hiç Cubun'un yok! Al sana bir tane, hangisini istersin? Kıvılcık ateşli, Salyo sakin, Vırak inatçıdır.", picks.map(p => p[1]));
      const sp = picks[k][0];
      const ok = await choose("prof", `${C().SP[sp].names[0]} mi? Emin misin?`, ["Evet!", "Bir daha bakayım"]);
      if (ok !== 0) continue;
      const now = Date.now(); const cub = C().newCub(sp, now); cub.xp = C().xpForLevel(5);
      const id = now.toString(36) + "st";
      await api.fs.runTransaction(api.db, async (tx) => {
        const d = (await tx.get(ref())).data() || {};
        const upd = { [`cubuns.${id}`]: cub, "macera.flags.starter": true, cubunMigrated: true };
        if (!d.activeCubun || !d.cubuns?.[d.activeCubun]) { upd.activeCubun = id; upd.activePet = C().formKeyOf(cub); }
        tx.update(ref(), upd);
      });
      api.playSfx?.("win");
      await say(null, `🎉 ${C().SP[sp].names[0]} artık senin! Seni takip edecek.`);
      return;
    }
  }
  const tipalar = () => ["usta1", "usta2", "usta3", "usta4", "usta5"].filter(k => flags()[k]).length;
  function trainer(id, o) {
    return async () => {
      const f = flags();
      if (f[o.flag]) { await say(id, o.after); return; }
      if (o.needs && !f[o.needs]) { await say(id, o.needsMsg); return; }
      await say(id, o.hello);
      const r = await battle({ kind: "trainer", trainer: { name: NPCS[id].name, intro: `${NPCS[id].name} savaşmak istiyor!`, lose: o.lose }, foes: o.team.map(([sp, lv]) => ({ sp, lv })), reward: o.reward, winUpdates: { [`macera.flags.${o.flag}`]: true } });
      if (r.result === "win" && o.prize) { api.postActivity?.("badge", o.prize.feed); await say(null, o.prize.msg); }
    };
  }
  const TALK = {
    ali: trainer("ali", { flag: "t_ali", hello: "Şşş! Balıkları kaçırıyorsun! Madem geldin, bir savaş yapalım.", lose: "Balık da kaçtı, savaş da...", after: "Bu gölde dev bir Cubun yaşıyormuş. Ağzı kocaman diyorlar.", team: [["salyo", 10], ["buzgaga", 11]], reward: 150 }),
    zeynep: trainer("zeynep", { flag: "t_zeynep", hello: "Volt ölçerim çıldırıyor! Senin Cubun'ların ne kadar şarjlı, görelim!", lose: "Sigortam attı!", after: "Ampulpot'lar gece göl kenarında parlıyor, çok güzel.", team: [["zipzap", 11], ["voltapot", 12]], reward: 160 }),
    dalga: trainer("dalga", { flag: "usta2", hello: "Ben Dalga, gölün ustası. Su Tıpası bende. Seni bir dalgada silip süpürürüm!", lose: "Akıntıya karşı yüzdün ve kazandın. Su Tıpası senin!", after: "Doğudaki mağara karanlık. Kaybolma!", team: [["salyo", 13], ["buzgaga", 14], ["baloncuk", 15]], reward: 400,
      prize: { feed: "Göl Ustası Dalga'yı yenip Su Tıpası'nı aldı! 💧", msg: "💧 SU TIPASI'nı aldın! Doğudaki mağaranın yolu açıldı." } }),
    hasan: trainer("hasan", { flag: "t_hasan", hello: "Kazmamı gördün mü? Yok mu? O zaman savaşalım!", lose: "Altın bulamadım, zafer de bulamadım.", after: "Mağaranın dibinde lav var, sakın dokunma.", team: [["havtas", 15], ["kostebek", 16]], reward: 200 }),
    lale: trainer("lale", { flag: "t_lale", hello: "Burası sıcak, ama benim Cubun'larım daha sıcak!", lose: "Sönüp gittim...", after: "Usta Köz benim hocam. Çok serttir.", team: [["kivilcik", 16], ["kozcuk", 17]], reward: 210 }),
    kaya: trainer("kaya", { flag: "usta3", hello: "Ben Kaya. Sözüm taş gibidir: Toprak Tıpası'nı kolay vermem.", lose: "Taşı delen damladır derler. Sen o damlasın. Al tıpanı.", after: "Köz derinlerde bekliyor. Ateşine dikkat et.", team: [["havtas", 18], ["kostebek", 19], ["altinzirh", 20]], reward: 500,
      prize: { feed: "Mağara Ustası Kaya'yı yenip Toprak Tıpası'nı aldı! 🪨", msg: "🪨 TOPRAK TIPASI'nı aldın!" } }),
    koz: trainer("koz", { flag: "usta4", needs: "usta3", needsMsg: "Kaya'yı yenmeden karşıma çıkma. Önce o.", hello: "Köz derler bana. Söndürülemem. Ateş Tıpası'nı istiyorsan yan bakalım!", lose: "Közüm söndü... Al, Ateş Tıpası senin. Zirve yolu da açıldı.", after: "Zirvede rüzgar acımasızdır.", team: [["kivilcik", 21], ["kozcuk", 22], ["kertenkor", 23]], reward: 550,
      prize: { feed: "Usta Köz'ü yenip Ateş Tıpası'nı aldı! 🔥", msg: "🔥 ATEŞ TIPASI'nı aldın! Doğudaki çıkış zirveye açıldı." } }),
    mert: trainer("mert", { flag: "t_mert", hello: "Bu yükseklikte nefesin yetecek mi bakalım!", lose: "Hah... hah... nefesim kesildi.", after: "Yukarıda Usta Bora var. Ondan sonra... Tıkayıcı.", team: [["ruzgaga", 24], ["pusyarasa", 25]], reward: 260 }),
    ece: trainer("ece", { flag: "t_ece", hello: "Rüzgar senin geleceğini söyledi. Gücünü göster.", lose: "Rüzgar artık senin için esiyor.", after: "Tıkayıcı, insanların çektikleri her sifonun öfkesinden doğdu derler.", team: [["kartal", 26], ["simsekkurt", 26]], reward: 280 }),
    bora: trainer("bora", { flag: "usta5", hello: "Ben Bora. Bu geçitten Tıkayıcı'ya kimse geçmez. Hava Tıpası'nı alırsan geçersin!", lose: "Fırtınamı dindirdin. Hava Tıpası senin. Yolu açıyorum... dikkatli ol.", after: "Tıkayıcı'nın aurası müthiş. Ancak gerçek bir efsane dayanabilir.", team: [["pusyarasa", 27], ["ruzgaga", 28], ["kartal", 30]], reward: 600,
      prize: { feed: "Zirve Ustası Bora'yı yenip Hava Tıpası'nı aldı! 🌪️", msg: "🌪️ HAVA TIPASI'nı aldın! 5 tıpanın hepsi sende." } }),
    async boss() {
      const f = flags();
      if (tipalar() < 5) { await say(null, "Devasa bir tıkanıklık... İçinden homurtular geliyor. 5 Element Tıpası olmadan ona yaklaşamazsın."); return; }
      const cubs = Object.values(api.profile?.cubuns || {});
      const worthy = cubs.some(c => ["efsanevi", "mitik"].includes(C().SP[c.sp]?.rarity) && C().stageOf(c) === 2 && C().levelOf(c.xp || 0) >= 45);
      if (!worthy) { await say(null, "Tıkayıcı'nın aurası seni geri itiyor! Yaklaşmak için en az Lv45'lik, son evrimine ulaşmış efsanevi (ya da mitik) bir Cubun gerekiyor."); return; }
      await say({ name: "TIKAYICI", av: null }, "GLUB... GLUB... YILLARDIR ÇEKİLEN BÜTÜN SİFONLARIN ÖFKESİYİM!");
      await say({ name: "TIKAYICI", av: null }, "TIPALARI GERİ VER! YOKSA SENİ DE TIKARIM!");
      const k = await choose(null, "Tıkayıcı ile savaşmaya hazır mısın?", ["Savaş!", "Henüz değil"]);
      if (k !== 0) return;
      const r = await battle({ kind: "trainer", trainer: { name: "Tıkayıcı", intro: "TIKAYICI ÜSTÜNE ÇÖKÜYOR!", lose: "GLUUUB... AKIYORUUUM..." },
        foes: [{ sp: "tikayici", lv: 48, boost: 1.2, moves: [{ name: "Tıkanma", el: null, pow: 70, acc: 100 }, { name: "Kağıt Fırtınası", el: "Hava", pow: 80, acc: 95 }, { name: "Sifon Girdabı", el: "Su", pow: 95, acc: 85 }, { name: "Lağım Dalgası", el: "Toprak", pow: 90, acc: 90 }] }],
        reward: 1000, winUpdates: { "macera.flags.boss": true } });
      if (r.result !== "win") return;
      const pool = C().SPECIES.filter(s => s.rarity === "mitik");
      const sp = pool[Math.floor(Math.random() * pool.length)].id;
      await api.fs.runTransaction(api.db, async (tx) => {
        const d = (await tx.get(ref())).data() || {}; const now = Date.now();
        const cub = C().newCub(sp, now); cub.xp = C().xpForLevel(30);
        tx.update(ref(), { [`cubuns.${now.toString(36)}boss`]: cub, "macera.bossAt": now });
      });
      api.playSfx?.("win");
      api.postActivity?.("badge", `TIKAYICI'yı yendi ve Büyük Sifon'u açtı! Ödül: mitik ${C().SP[sp].names[2]}! 🚽✨`);
      await say(null, "🚽 Büyük Sifon yeniden akmaya başladı! Bütün bölge temizlendi!");
      await say(null, `✨ Tıkayıcı'nın içinden mitik bir Cubun çıktı: ${C().SP[sp].names[2]}! Artık senin.`);
      await say("prof", "Haberini aldım! Sen bir kahramansın. Profesör Sifon olarak seni kutluyorum!");
    },
    async kuleusta() {
      const kat = kuleKat();
      if (kat >= KULE.length) {
        await say({ name: "ŞAMPİYON Sifonbey", av: AV(KULE[6].av) }, "Kulenin şampiyonu artık sensin! Adın Şampiyonlar listesinde. İstersen tekrar kapışalım, ama ödül yok.");
        const k = await choose(null, "Rövanş?", ["Kapışalım!", "Sonra"]);
        if (k === 0) { const t = KULE[6]; await battle({ kind: "trainer", trainer: { name: t.name, lose: "Hâlâ çok iyisin!" }, foes: t.team.map(([sp, lv]) => ({ sp, lv })) }); }
        return;
      }
      const t = KULE[kat]; const who = { name: t.name, av: AV(t.av) };
      await say(who, kat === 6 ? "Demek buraya kadar geldin. Ben Sifonbey, kulenin şampiyonu. Hadi göster kendini!" : `Turnuva Kulesi'nin ${kat + 1}. katına hoş geldin! Ben ${C().ELEMENTS[t.el].emoji} ${t.el} ustasıyım. Hazır mısın?`);
      const k = await choose(null, `${t.name} ile savaş?`, ["Savaş!", "Sonra"]);
      if (k !== 0) return;
      const r = await battle({ kind: "trainer", trainer: { name: t.name, lose: kat === 6 ? "İnanılmaz... Yeni şampiyon sensin!" : "Tebrikler, bir üst kata çık!" }, foes: t.team.map(([sp, lv]) => ({ sp, lv })), reward: t.reward, winUpdates: { "macera.kat": kat + 1, ...(kat === 6 ? { "macera.championAt": Date.now() } : {}) } });
      if (r.result === "win") {
        if (kat === 6) { api.postActivity?.("badge", "Turnuva Kulesi'nin ŞAMPİYONU oldu! 🏆"); await say(null, "🏆 Turnuva Kulesi Şampiyonu oldun! Adın listeye yazıldı."); }
        else { showZoneName(); await say(null, `⬆️ ${kat + 2}. kata çıktın!`); }
      }
    },
    async prof() {
      const f = flags();
      if (!f.metProf) {
        await say("prof", "Ooo, sonunda geldin! Ben Profesör Sifon, Sifonköy'ün Cubun uzmanıyım.");
        await say("prof", "Kötü haber: Dünyanın Büyük Sifonu tıkandı! Elementler birbirine karıştı, Cubun'lar huysuzlandı.");
        await say("prof", "Her bölgenin ustası bir Element Tıpası koruyor. Tıpaları toplarsak sifonu açabiliriz.");
        if (!hasCubun()) await chooseStarter();
        await say("prof", "İlk durak doğudaki Çayırlık. Ustası Yonca Abla. Ama seni ciddiye alması için önce oradaki iki eğitmeni yenmelisin.");
        await giveItems({ top1: 5, iksir: 2 });
        await setFlags({ metProf: true });
        api.playSfx?.("win");
        await say(null, "🎁 5 Rulo Topu ve 2 İyileştirici aldın!");
        await say("prof", "Uzun otlarda vahşi Cubun'lar saklanır. Canları azalınca Rulo Topu fırlat. Hadi bakalım!");
        return;
      }
      if (!hasCubun()) { await chooseStarter(); return; }
      if (!f.usta1) { await say("prof", "Çayırlık doğuda, yolu takip et. Cubun'ların yorulursa Hemşire Rulo'ya uğra."); return; }
      if (!f.q1) {
        await say("prof", "Bu... Bitki Tıpası! İnanmıyorum, gerçekten başardın!");
        await giveItems({ top2: 3 }, 300);
        await setFlags({ q1: true });
        api.playSfx?.("win");
        await say(null, "🎁 300 rulo ve 3 Süper Rulo aldın!");
        await say("prof", "Müjde: mühendislerim kayaları temizledi! Çayırlık'ın doğusundan Göl Kıyısı'na gidebilirsin. Oranın ustası Dalga.");
        await say("prof", "Bir de: Turnuva Kulesi açıldı! Köyün kuzeyinde. 6 kat usta ve tepede Şampiyon seni bekliyor.");
        return;
      }
      const n = tipalar();
      if (f.boss) { await say("prof", "Büyük Sifon yeniden akıyor! Bütün bölge sana minnettar. Sen gerçek bir Sifon Kurtarıcısısın!"); return; }
      if (n >= 5) { await say("prof", "5 tıpa da sende! Zirvedeki Tıkayıcı'nın karşısına çıkma zamanı. Ama dikkat: en az Lv45'lik, son evrimine ulaşmış efsanevi bir Cubun olmadan yaklaşamazsın bile."); return; }
      const next = !f.usta2 ? "Göl Kıyısı'ndaki Usta Dalga" : !f.usta3 ? "Mağara'daki Usta Kaya" : !f.usta4 ? "Mağara'nın derinliğindeki Usta Köz" : "Zirve yolundaki Usta Bora";
      await say("prof", `${n} tıpa topladın, harika gidiyorsun! Sıradaki: ${next}.`);
    },
    async hemsire() {
      const k = await choose("hemsire", "Cubun Merkezi'ne hoş geldin! Cubun'larını dinlendireyim mi?", ["Evet, lütfen", "Gerek yok"]);
      if (k !== 0) { await say("hemsire", "Peki! Kendine iyi bak."); return; }
      await api.fs.runTransaction(api.db, async (tx) => {
        const d = (await tx.get(ref())).data() || {}; const upd = {};
        Object.keys(d.cubuns || {}).forEach(id => { upd[`cubuns.${id}.hp`] = null; });
        if (Object.keys(upd).length) tx.update(ref(), upd);
      });
      api.playSfx?.("win");
      await say("hemsire", "Tamamdır! Hepsi pırıl pırıl, mis kokulu ve savaşa hazır. ♥");
    },
    async tuccar() {
      const SHOP = [["top1", "🧻 Rulo Topu", 40], ["top2", "🧻✨ Süper Rulo", 120], ["top3", "🧻👑 Altın Rulo", 350], ["iksir", "💊 İyileştirici", 30]];
      await say("tuccar", "Hoş geldin! Kemal'in dükkanında her şey taze, rulolar çift katlı!");
      for (;;) {
        const it = items(); const bal = Math.floor(api.profile?.rulo || 0);
        const k = await choose("tuccar", `Ne alırsın? (Sende 🧻 ${bal} rulo var)`, [...SHOP.map(([key, n, p]) => `${n} · ${p} (${it[key] || 0})`), "Çık"]);
        if (k >= SHOP.length) { await say("tuccar", "Yine beklerim!"); return; }
        const [key, n, price] = SHOP[k];
        const q = await choose("tuccar", `${n} kaç tane?`, ["1", "5", "10", "Vazgeç"]);
        if (q === 3) continue;
        const cnt = [1, 5, 10][q];
        try {
          await api.fs.runTransaction(api.db, async (tx) => {
            const d = (await tx.get(ref())).data() || {};
            if ((d.rulo || 0) < price * cnt) throw new Error("poor");
            const its = { ...(d.items || {}) }; its[key] = (its[key] || 0) + cnt;
            tx.update(ref(), { rulo: d.rulo - price * cnt, items: its });
          });
          api.playSfx?.("win"); await say("tuccar", `Al bakalım, ${cnt} ${n.replace(/^\S+\s/, "")}! Güle güle kullan.`);
        } catch (e) { api.playSfx?.("error"); await say("tuccar", "Rulon yetmiyor dostum. Biraz kutu doldur, balık tut, öyle gel!"); }
      }
    },
    async bekci() { await say("bekci", "Turnuva Kulesi tadilatta. Ustalar kemerlerini parlatıyor. Yakında açılacak, sabret!"); },
    async nine() { await say("nine", "Benim zamanımda tuvalet kağıdı yoktu evladım, gazete vardı. Cubun'lar da gazeteden çıkardı!"); },
    async efe() { await say("efe", "Biliyor musun? Kakaları temizlemezsen Cubun'un surat asar. Benimki üç gündür bana küs."); },
    async cem() {
      if (flags().t_cem) { await say("cem", "Bir gün en büyük Volkanböcü benim olacak. Bekle sen!"); return; }
      await say("cem", "Hey! Uzun otlara izinsiz giremezsin! Böceklerim seni ısırmak istiyor!");
      await battle({ kind: "trainer", trainer: { name: "Böcekçi Cem", intro: "Böcekçi Cem savaşmak istiyor!", lose: "Böceklerim... uyuyakalmış olmalı." }, foes: [{ sp: "kozcuk", lv: 4 }, { sp: "zipzap", lv: 5 }], reward: 80, winUpdates: { "macera.flags.t_cem": true } });
    },
    async nur() {
      if (flags().t_nur) { await say("nur", "Rüzgar bugün senden yanaymış. Yonca Abla'ya git bakalım!"); return; }
      await say("nur", "Rüzgarın sesini duyuyor musun? Bana zafer fısıldıyor!");
      await battle({ kind: "trainer", trainer: { name: "Kuşçu Nur", intro: "Kuşçu Nur savaşmak istiyor!", lose: "Rüzgar döndü galiba..." }, foes: [{ sp: "ruzgaga", lv: 5 }, { sp: "ruzgaga", lv: 6 }], reward: 90, winUpdates: { "macera.flags.t_nur": true } });
    },
    async yonca() {
      const f = flags();
      if (f.usta1) { await say("yonca", "Profesör Sifon'a selamımı söyle tatlım. Köklerin sağlam olsun!"); return; }
      if (!f.t_cem || !f.t_nur) { await say("yonca", "Önce Cem'i ve Nur'u yen, sonra gel tatlım. Çayırın kuralları böyle."); return; }
      await say("yonca", "Ben Yonca, Çayırlık'ın ustasıyım. Bitki Tıpası bende. Hadi bakalım, köklerin sağlam mı?");
      const r = await battle({ kind: "trainer", trainer: { name: "Usta Yonca", intro: "Çayır Ustası Yonca savaşmak istiyor!", lose: "Köklerin sağlammış! Bu tıpa artık senin." },
        foes: [{ sp: "yoncatik", lv: 7 }, { sp: "virak", lv: 8 }, { sp: "kokgeyik", lv: 9 }], reward: 250, winUpdates: { "macera.flags.usta1": true } });
      if (r.result === "win") {
        api.postActivity?.("badge", "Çayır Ustası Yonca'yı yenip Bitki Tıpası'nı aldı! 🌿");
        await say(null, "🌿 BİTKİ TIPASI'nı aldın! Profesör Sifon'a götür.");
      }
    },
  };

  // ---------------------------------------------------------------- hareket
  function snapPet() { const [dx, dy] = DIRS[P.dir]; PET.x = PET.tx = P.x - dx; PET.y = PET.ty = P.y - dy; if (blocked(PET.x, PET.y) && !(PET.x === P.x && PET.y === P.y)) { PET.x = PET.tx = P.x; PET.y = PET.ty = P.y; } PET.px = PET.x * TS; PET.py = PET.y * TS; P.px = P.x * TS; P.py = P.y * TS; }
  function tryMove(dir) {
    P.dir = dir;
    const [dx, dy] = DIRS[dir]; const nx = P.x + dx, ny = P.y + dy;
    const warp = Z().warps.find(w => w.x === nx && w.y === ny) || (nx < 0 || ny < 0 || nx >= Z().map[0].length || ny >= Z().map.length ? Z().warps.find(w => w.x === P.x && w.y === P.y) : null);
    if (warp && (nx < 0 || nx >= Z().map[0].length)) { doWarp(warp); return; }
    if (blocked(nx, ny)) { if (frame % 12 === 0) api?.playSfx?.("tick"); return; }
    PET.tx = P.x; PET.ty = P.y;
    P.tx = nx; P.ty = ny; P.moving = true; P.step++;
  }
  function doWarp(w) {
    P.zone = w.to; P.x = w.tx; P.y = w.ty; snapPet(); dirty = true; save(true);
    showZoneName();
    renderInfo();
  }
  let zoneBanner = 0;
  function showZoneName() { zoneBanner = 90; }
  async function interact() {
    if (busy) { advance?.(); return; }
    const [dx, dy] = DIRS[P.dir]; const fx = P.x + dx, fy = P.y + dy;
    const n = npcAt(fx, fy);
    if (n) {
      busy = true;
      npcState[n.id] = { ...(npcState[n.id] || {}), dir: { up: "down", down: "up", left: "right", right: "left" }[P.dir] };
      try { await TALK[n.id]?.(); } catch (e) { console.error(e); api?.showSystemDialog?.({ title: "OLMADI", message: "Bir şeyler ters gitti, tekrar dene." }); }
      busy = false; renderInfo(); return;
    }
    const sg = Z().signs[`${fx},${fy}`];
    if (sg) { busy = true; await say({ name: "📜 " + sg[0], av: null }, sg[1]); busy = false; return; }
    const b = buildingAt(fx, fy);
    if (b) { busy = true; await say(null, b.stall ? "Tezgahın arkasında Tüccar Kemal duruyor. Onunla konuş!" : `${b.label}: Kapı kilitli. İçeri girmek için kapının önündeki kişiyle konuş.`); busy = false; }
  }

  function update() {
    frame++;
    if (P.moving) {
      const sp = 2;
      const gx = P.tx * TS, gy = P.ty * TS;
      P.px += Math.sign(gx - P.px) * Math.min(sp, Math.abs(gx - P.px));
      P.py += Math.sign(gy - P.py) * Math.min(sp, Math.abs(gy - P.py));
      PET.px += Math.sign(PET.tx * TS - PET.px) * Math.min(sp, Math.abs(PET.tx * TS - PET.px));
      PET.py += Math.sign(PET.ty * TS - PET.py) * Math.min(sp, Math.abs(PET.ty * TS - PET.py));
      if (P.px === gx && P.py === gy) {
        P.moving = false; P.x = P.tx; P.y = P.ty; PET.x = PET.tx; PET.y = PET.ty; dirty = true;
        const w = Z().warps.find(w => w.x === P.x && w.y === P.y);
        if (w) { doWarp(w); return; }
        if (ENCOUNTER.has(tileAt(P.x, P.y))) { const e = rollEncounter(); if (e) { battle({ kind: "wild", foes: [e] }); return; } }
      }
    }
    if (!P.moving && !busy) {
      const k = [...keys].pop();
      if (k) tryMove(k);
    }
    // dolaşan NPC
    npcsHere().filter(n => n.wander).forEach(n => {
      if (frame % 150 !== 0 || busy) return;
      const ds = Object.keys(DIRS); const d = ds[Math.floor(Math.random() * 4)]; const [dx, dy] = DIRS[d];
      const base = NPCS[n.id]; const nx = n.x + dx, ny = n.y + dy;
      if (Math.abs(nx - base.x) > 2 || Math.abs(ny - base.y) > 2 || blocked(nx, ny) || (nx === P.x && ny === P.y) || (nx === PET.x && ny === PET.y) || (nx === P.tx && ny === P.ty)) { npcState[n.id] = { ...(npcState[n.id] || {}), dir: d }; return; }
      npcState[n.id] = { x: nx, y: ny, dir: d };
    });
    if (dirty && Date.now() - lastSave > 15000) save();
  }

  // ---------------------------------------------------------------- çizim
  function render() {
    const cv = document.getElementById("mapCanvas"); if (!cv) return;
    const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    const zm = Z().map, W = zm[0].length * TS, H = zm.length * TS;
    const camX = W <= VW ? -Math.round((VW - W) / 2) : Math.round(Math.max(0, Math.min(W - VW, P.px + 8 - VW / 2)));
    const camY = H <= VH ? -Math.round((VH - H) / 2) : Math.round(Math.max(0, Math.min(H - VH, P.py + 8 - VH / 2)));
    const anim = Math.floor(frame / 30) % 2 === 1;
    g.fillStyle = Z().indoor ? "#0b1030" : "#2f8f4a"; g.fillRect(0, 0, VW, VH);
    const x0 = Math.max(0, Math.floor(camX / TS)), y0 = Math.max(0, Math.floor(camY / TS));
    for (let y = y0; y <= y0 + VH / TS + 1; y++) for (let x = x0; x <= x0 + VW / TS + 1; x++) {
      if (zm[y]?.[x] === undefined) continue;
      const tc = tileAt(x, y); g.drawImage(tile(tc, anim && "~,cL".includes(tc)), x * TS - camX, y * TS - camY);
    }
    // binalar
    Z().buildings.forEach(b => {
      const bx = b.x * TS - camX, by = b.y * TS - camY, bw = b.w * TS, bh = b.h * TS;
      R(g, bx, by + bh * 0.45, bw, bh * 0.55, "#141010"); R(g, bx + 1, by + bh * 0.45 + 1, bw - 2, bh * 0.55 - 2, b.stall ? "#c99a6b" : "#f6e7c8");
      for (let i = 0; i < 4; i++) R(g, bx - 3 + i, by + i * 4, bw + 6 - i * 2, 6, "#141010");
      R(g, bx - 1, by + 2, bw + 2, bh * 0.45 - 2, b.roof); R(g, bx + 2, by + 4, bw - 4, 2, "rgba(255,255,255,0.35)");
      for (let i = 0; i < b.w; i++) R(g, bx + i * TS, by + bh * 0.45 - 3, TS - 2, 3, "rgba(0,0,0,0.2)");
      if (!b.stall) { const dx = bx + Math.floor(b.w / 2) * TS - 4; R(g, dx, by + bh - 20, 14, 20, "#141010"); R(g, dx + 1, by + bh - 19, 12, 19, "#7a4a22"); R(g, dx + 9, by + bh - 10, 2, 2, "#ffd23f");
        R(g, bx + 6, by + bh - 22, 12, 10, "#141010"); R(g, bx + 7, by + bh - 21, 10, 8, "#8fd3ff"); R(g, bx + bw - 18, by + bh - 22, 12, 10, "#141010"); R(g, bx + bw - 17, by + bh - 21, 10, 8, "#8fd3ff"); }
      else { R(g, bx + 4, by + bh - 14, bw - 8, 4, "#ffffff"); for (let i = 0; i < 4; i++) R(g, bx + 6 + i * 16, by + bh - 20, 8, 6, ["#ff3b6f", "#ffffff", "#ffd23f", "#00f0ff"][i]); }
      g.font = "bold 7px monospace"; g.textAlign = "center"; g.fillStyle = "#141010"; g.fillText(b.label, bx + bw / 2 + 1, by + 13); g.fillStyle = "#ffffff"; g.fillText(b.label, bx + bw / 2, by + 12);
    });
    // varlıklar (y sırasına göre)
    const ents = [];
    npcsHere().forEach(n => ents.push({ y: n.y * TS, draw: () => {
      if (n.boss) { const bob = Math.round(Math.sin(frame / 20) * 2); C().drawFormAt(g, "tikayici:0", n.x * TS - camX + 8, n.y * TS - camY + 16 + bob, 1); return; }
      const sp = chibiCanvas(n.av, n.dir || "down", n.name); if (sp) g.drawImage(sp, n.x * TS - camX, n.y * TS - camY - 6); if ((n.usta && !flags()[n.usta]) || (n.kule && kuleKat() < KULE.length)) { g.fillStyle = "#ffd23f"; g.font = "bold 9px monospace"; g.textAlign = "center"; g.fillText("★", n.x * TS - camX + 8, n.y * TS - camY - 8); } } }));
    const pet = api?.user ? C()?.activePetOf(api.user.uid) : null;
    if (pet) ents.push({ y: PET.py - 1, draw: () => { const hop = P.moving ? (Math.floor(frame / 6) % 2) : (Math.floor(frame / 30) % 2); C().drawFormAt(g, pet, PET.px + 8 - camX, PET.py + 16 - camY - hop, 1, { flip: P.dir === "left" }); } });
    ents.push({ y: P.py, draw: () => {
      const sp = chibiCanvas(myAvatar(), P.dir, "me" + JSON.stringify(myAvatar()));
      const bob = P.moving && Math.floor(frame / 6) % 2 ? 1 : 0;
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(P.px - camX + 3, P.py - camY + 14, 10, 2);
      if (sp) g.drawImage(sp, Math.round(P.px - camX), Math.round(P.py - camY - 6 - bob));
    } });
    ents.sort((a, b) => a.y - b.y).forEach(e => e.draw());
    if (Z().dark) {
      const cx = P.px + 8 - camX, cy = P.py + 6 - camY;
      const gr = g.createRadialGradient(cx, cy, 18, cx, cy, 90);
      gr.addColorStop(0, "rgba(5,2,12,0)"); gr.addColorStop(1, "rgba(5,2,12,0.88)");
      g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    }
    // bölge adı
    if (zoneBanner > 0) { zoneBanner--; const a = Math.min(1, zoneBanner / 20); g.globalAlpha = a; R(g, 0, 8, 120, 18, "#0b1030"); R(g, 0, 26, 120, 2, "#ff00aa"); g.fillStyle = "#ffffff"; g.font = "bold 10px monospace"; g.textAlign = "left"; g.fillText(Z().kule || P.zone === "kule" ? `KULE · ${kuleKat() >= KULE.length ? "ZİRVE" : "KAT " + (kuleKat() + 1)}` : Z().name.toLocaleUpperCase("tr"), 8, 21); g.globalAlpha = 1; }
  }
  // Sabit 60 adım/sn: 120/144 Hz ekranlarda karakter hızlanmasın
  let lastTs = 0, acc = 0;
  function loop(ts) {
    raf = 0;
    const sec = document.getElementById("maceraPanel");
    if (!sec || sec.classList.contains("hidden") || document.getElementById("tab-cubun")?.classList.contains("hidden")) { save(); lastTs = 0; return; }
    if (!lastTs) lastTs = ts;
    acc += Math.min(100, ts - lastTs); lastTs = ts;
    if (!busy || !window.CubunSavas?.active) {
      let n = 0;
      while (acc >= 1000 / 60 && n < 6) { update(); acc -= 1000 / 60; n++; }
      if (n === 6) acc = 0;
      render();
    } else acc = 0;
    raf = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- kayıt
  async function save(force) {
    if (!api?.user || !api.db || (!dirty && !force)) return;
    dirty = false; lastSave = Date.now();
    try { await api.fs.updateDoc(ref(), { "macera.zone": P.zone, "macera.x": P.x, "macera.y": P.y, "macera.dir": P.dir }); } catch (e) { console.warn("macera kaydı:", e); }
  }
  function load() {
    const m = api?.profile?.macera;
    if (m && ZONES[m.zone] && Number.isFinite(m.x)) { P.zone = m.zone; P.x = m.x; P.y = m.y; P.dir = m.dir || "down"; }
    if (blocked(P.x, P.y)) { P.zone = "koy"; P.x = 11; P.y = 9; }
    P.moving = false; snapPet();
  }

  function renderInfo() {
    const box = document.getElementById("maceraInfo"); if (!box) return;
    const it = items(), f = flags();
    const goal = !f.metProf ? "Profesör Sifon ile konuş (Lab'ın önünde)." : !f.t_cem || !f.t_nur ? "Çayırlık'taki eğitmenleri yen: Böcekçi Cem, Kuşçu Nur." : !f.usta1 ? "Çayır Ustası Yonca'yı yen." : !f.q1 ? "Bitki Tıpası'nı Profesör Sifon'a götür." : !f.usta2 ? "Çayırlık'ın doğusundaki Göl Kıyısı'na git, Usta Dalga'yı yen." : !f.usta3 ? "Göl'ün doğusundaki Mağara'da Usta Kaya'yı yen." : !f.usta4 ? "Mağara'nın derinliğindeki Usta Köz'ü yen." : !f.usta5 ? "Zirve yolundaki Usta Bora'yı yen." : !f.boss ? "Zirvedeki TIKAYICI'yı yen! (Lv45+ son evrim efsanevi gerekir)" : "Hikaye bitti! Kulede şampiyon ol, Cubundex'i doldur.";
    box.innerHTML = `<div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-[12px]"><span>🎯 <strong>${goal}</strong></span></div>
      <div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] mt-1 opacity-90"><span>🧻 Rulo Topu ×${it.top1 || 0}</span><span>✨ Süper ×${it.top2 || 0}</span><span>👑 Altın ×${it.top3 || 0}</span><span>💊 İyileştirici ×${it.iksir || 0}</span>
      <span>🧩 Tıpa: ${tipalar()}/5</span><span>🏟️ Kule: ${Math.min(kuleKat(), 7)}/7</span></div>
      ${P.zone === "kule" ? `<div class="text-[11px] mt-1">🏆 Şampiyonlar: ${Object.values(api?.users || {}).filter(u => (u.macera?.kat || 0) >= 7).sort((a, b) => (a.macera.championAt || 0) - (b.macera.championAt || 0)).map(u => api.escapeHtml ? api.escapeHtml(u.name || "?") : u.name).join(", ") || "henüz yok"}</div>` : ""}`;
  }

  // ---------------------------------------------------------------- kontroller
  const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  function visible() { const p = document.getElementById("maceraPanel"); return p && !p.classList.contains("hidden") && !document.getElementById("tab-cubun")?.classList.contains("hidden"); }
  function wire() {
    if (wired) return; wired = true;
    document.addEventListener("keydown", (e) => {
      if (!visible() || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
      if (KEYMAP[e.key]) { e.preventDefault(); keys.delete(KEYMAP[e.key]); keys.add(KEYMAP[e.key]); }
      if (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); if (!e.repeat) interact(); }
    });
    document.addEventListener("keyup", (e) => { if (KEYMAP[e.key]) keys.delete(KEYMAP[e.key]); });
    window.addEventListener("blur", () => keys.clear());
    const pad = document.getElementById("maceraPad");
    pad?.querySelectorAll("[data-pad]").forEach(b => {
      const d = b.dataset.pad;
      const on = (e) => { e.preventDefault(); if (d === "a") interact(); else { keys.delete(d); keys.add(d); } };
      const off = (e) => { e.preventDefault(); if (d !== "a") keys.delete(d); };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
    });
    document.getElementById("mapCanvas")?.addEventListener("click", () => interact());
  }

  let loaded = false;
  window.CubunMacera = {
    ZONES, NPCS, _P: P, _talk: (id) => TALK[id](),
    init(a) { api = a; },
    show() { wire(); if (!loaded && api?.profile) { load(); loaded = true; showZoneName(); } renderInfo(); if (!raf) raf = requestAnimationFrame(loop); },
    onProfileChanged() { if (!loaded && api?.profile && visible()) { load(); loaded = true; } renderInfo(); },
    hide() { keys.clear(); save(true); },
  };
})();
