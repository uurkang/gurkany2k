// =========================================================================
// CUBUN — Haritada yürüyen chibi avatar üretici
// Sitedeki avatar ayarlarından (ten, saç, kıyafet...) 16x20 piksellik
// önden görünüm üretir. Her piksel bir renk (string) ya da null.
// =========================================================================
(function (root) {
  const W = 16, H = 20, Y0 = 3; // üstte 3 satır pay: topuz, tavşan kulağı, taç
  const OUTLINE = "#141010";

  function shadeHex(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    return "#" + ((1 << 24) | (c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).slice(1);
  }

  // Satır dizisini (karakter → renk) belirtilen satırdan itibaren boyar
  function paint(buf, rows, pal, y = 0) {
    rows.forEach((r, dy) => [...r].forEach((ch, x) => {
      if (ch === "." || !(ch in pal)) return;
      const yy = y + dy; if (yy < 0 || yy >= H || x >= W) return;
      buf[yy][x] = pal[ch];
    }));
  }

  // ---------- SAÇ: arka katman (yüzün ve gövdenin arkasında) ----------
  const HAIR_BACK = {
    uzun:      ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH.."],
    dalgali:   ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", ".HH.HHHHHHHH.HH.", "..H..........H.."],
    wolfcut:   ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", "..HHHHHHHHHHHH..", "..H.HHHHHHHH.H.."],
    mullet:    ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHH.", "..HHHHHHHHHHHH..", "...HHHHHHHHHH...", "....HHHHHHHH...."],
    afro:      [".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", ".HHHHHHHHHHHHHH.", "..HHHHHHHHHHHH.."],
    atkuyrugu: ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", ".HHHHHHHHHHHHHHH", "..............HH", "..............HH", "..............HH", "...............H"],
    ikiorgu:   ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", "HH............HH", "HH............HH", "HH............HH", "hh............hh", "HH............HH", ".H............H."],
  };

  // ---------- SAÇ: ön katman (yüzün üstünde) ----------
  const CAP = ["....HHHHHHHH....", "...HHHHHHHHHH...", "..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH."];
  const HAIR_FRONT = {
    kel:       [],
    kazinmis:  ["................", "....hhhhhhhh....", "...hhhhhhhhhh..."],
    kisa:      [...CAP, ".HH..........HH.", ".H............H."],
    yanayatik: [...CAP, ".HHHHHHH.....HH.", ".HHHH.........H."],
    ortadan:   [...CAP, ".HHHHHH..HHHHHH.", ".HHH........HHH.", ".HH..........HH."],
    diken:     ["...H..H..H..H...", "..HH.HH.HH.HH...", ...CAP.slice(1), ".HH..........HH."],
    wolfcut:   [...CAP, ".HHH.HHHHHH.HHH.", ".HH..H....H..HH.", ".HH..........HH."],
    mullet:    [...CAP, ".HHHHHHHHHHHHHH.", ".HH..........HH."],
    kakul:     [...CAP, ".HHHHHHHHHHHHHH.", ".HH..........HH.", ".H............H."],
    uzun:      [...CAP, ".HHHHHH..HHHHHH.", ".HHH........HHH.", ".HH..........HH.", ".HH..........HH."],
    dalgali:   [...CAP, ".HHHHHHH.HHHHHH.", ".HHH........HHH.", ".HH..........HH.", ".HH..........HH."],
    atkuyrugu: [...CAP, ".HHHHHHHH....HH.", ".HH...........H."],
    ikiorgu:   [...CAP, ".HHHHHH..HHHHHH.", ".HH..........HH."],
    topuz:     [...CAP, ".HHHHHHHHHHHHHH.", ".HH..........HH."],
    cifttopuz: [...CAP, ".HHHHHH..HHHHHH.", ".HH..........HH."],
    afro:      ["..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", "HHHHHHHHHHHHHHHH", "HHH..........HHH", "HH............HH"],
    mohikan:   ["......HHHH......", ".....HHHHHH.....", "....hHHHHHHh....", "...hhhHHHHhhh..."],
  };
  // Saçın kafanın üstüne taşan kısımları (Y0'ın üstüne çizilir)
  const HAIR_TOP = {
    topuz:     [".....HHHHHH.....", ".....HHhhHH.....", "......HHHH......"],
    cifttopuz: ["..HHH......HHH..", ".HHhHH....HHhHH.", "..HHH......HHH.."],
    mohikan:   ["......HHHH......", "......HHHH......", "......HHHH......"],
    afro:      ["................", "...HHHHHHHHHH...", ".HHHHHHHHHHHHHH."],
  };

  // ---------- YÜZ ----------
  const FACE = [
    "....SSSSSSSS....", "...SSSSSSSSSS...", "..SSSSSSSSSSSS..", ".SSSSSSSSSSSSSS.", ".SSSSSSSSSSSSSS.",
    ".SSSSSSSSSSSSSS.", ".SSSSSSSSSSSSSS.", "..SSSSSSSSSSSS..", "...sSSSSSSSSs...",
  ]; // Y0+0 .. Y0+8  (satır 3..11)
  const EYES = { // gözler Y0+4 ve Y0+5 satırlarında
    normal: ["....WE....WE....", "....EE....EE...."],
    iri:    ["....WE....WE....", "....EE....EE....", "....EE....EE...."],
    mutlu:  ["....E.E..E.E....", "................"],
    uykulu: ["................", "....EE....EE...."],
    saskin: ["....WE....WE....", "....EW....EW...."],
    kirp:   ["....WE..........", "....EE....EE...."],
  };
  const MOUTH = { // Y0+7
    gulumseme: ".......MM.......", sirit: "......MMMM......", duz: "......mmmm......",
    acik: ".......MM.......", dil: ".......MP.......", somurtkan: "......m..m......",
  };

  // ---------- GÖVDE ----------
  const SLEEVE_SKIN = new Set(["atlet", "crop", "askili"]);
  const DRESS = new Set(["elbise", "askili"]);

  function buildChibiPixels(av) {
    const buf = Array.from({ length: H }, () => Array(W).fill(null));
    const skin = av.skin || "#f9d0b9";
    const hair = av.hairColor || "#3b2a20";
    const top = av.topColor || "#00f0ff";
    const bot = av.bottomColor || "#000080";
    const shoe = av.shoes || "#ffffff";
    const hc = av.headColor || "#ff00aa";
    const pal = {
      S: skin, s: shadeHex(skin, -28), H: hair, h: shadeHex(hair, -30), E: "#1a1010", W: "#ffffff",
      M: shadeHex(skin, -95), m: shadeHex(skin, -80), P: "#ff6f91",
      T: top, t: shadeHex(top, -45), B: bot, b: shadeHex(bot, -40), F: shoe, f: shadeHex(shoe, -50),
      C: hc, c: shadeHex(hc, -45), G: "#ffd23f", g: "#c79100", R: "#e23b3b", K: "#1a1a1a",
    };
    const hs = av.hair || "kisa";

    // 1) Saçın arka katmanı
    if (HAIR_TOP[hs]) paint(buf, HAIR_TOP[hs], pal, 0);
    if (HAIR_BACK[hs]) paint(buf, HAIR_BACK[hs], pal, Y0 + 1);

    // 2) Kapüşon (boynun arkasında)
    if (av.top === "kapusonlu") paint(buf, ["...tTT....TTt..."], pal, Y0 + 8);

    // 3) Gövde
    const arm = SLEEVE_SKIN.has(av.top) ? "S" : "T";
    const body = [".....TTTTTT.....", `....${arm}TTTTTT${arm}....`, "....STTTTTTS...."];
    if (av.top === "cizgili") { body[0] = ".....tttttt....."; body[2] = "....SttttttS...."; }
    if (av.top === "takim" || av.top === "ceket") { body[0] = ".....TTWWTT....."; body[1] = `....TTtWWtTT....`; }
    if (av.top === "crop") body[2] = "....STSSSSTS....";
    if (av.top === "askili") body[0] = ".....STTTTS.....";
    if (av.top === "bluz") body[0] = ".....TWTTWT.....";
    paint(buf, body, pal, Y0 + 9);

    // 4) Alt kıyafet + bacak + ayakkabı
    let legs;
    if (DRESS.has(av.top)) legs = ["....TTTTTTTT....", ".....SS..SS....."];
    else switch (av.bottom) {
      case "sort": legs = [".....BBBBBB.....", ".....SS..SS....."]; break;
      case "etek": legs = ["....BBBBBBBB....", ".....SS..SS....."]; break;
      case "pileli": legs = ["....BbBbBbBb....", ".....SS..SS....."]; break;
      case "uzunetek": legs = ["....BBBBBBBB....", "....BBBBBBBB...."]; break;
      case "kot": legs = [".....BBBBBB.....", ".....Bb..bB....."]; break;
      case "esofman": legs = [".....BBBBBB.....", ".....BW..WB....."]; break;
      default: legs = [".....BBBBBB.....", ".....BB..BB....."];
    }
    paint(buf, legs, pal, Y0 + 12);
    const shoes = { bot: ".....FF..FF.....", topuklu: ".....fF..Ff.....", sandalet: ".....fS..Sf....." }[av.shoeStyle] || ".....FF..FF.....";
    if (av.shoeStyle === "bot") paint(buf, [".....FF..FF....."], pal, Y0 + 13);
    paint(buf, [shoes], pal, Y0 + 14);

    // 5) Yüz
    paint(buf, FACE, pal, Y0);
    paint(buf, EYES[av.eyes] || EYES.normal, pal, Y0 + (av.eyes === "iri" ? 3 : 4));
    const mk = av.makeup || "yok";
    if (mk === "allik" || mk === "ikisi" || mk === "yok") paint(buf, ["...P........P..."], pal, Y0 + 6);
    if (mk === "cil") paint(buf, ["...s.s....s.s..."], pal, Y0 + 6);
    let mouth = MOUTH[av.mouth] || MOUTH.gulumseme;
    if (mk === "ruj" || mk === "ikisi") mouth = mouth.replace(/[Mm]/g, "R");
    paint(buf, [mouth], pal, Y0 + 7);
    if (av.facial === "biyik") paint(buf, ["......HHHH......"], pal, Y0 + 6);
    if (av.facial === "keci") paint(buf, [".......HH......."], pal, Y0 + 8);
    if (av.facial === "sakal") paint(buf, [".HH..........HH.", "..HHH.MM...HHH..", "...HHHHHHHHHH..."], pal, Y0 + 5);

    // 6) Saçın ön katmanı
    paint(buf, HAIR_FRONT[hs] || HAIR_FRONT.kisa, pal, Y0 - 1 - (hs === "diken" ? 2 : 0));

    // 7) Gözlük
    const gl = av.glasses || "yok";
    if (gl === "gozluk") { paint(buf, ["...K..KKKK..K..."], pal, Y0 + 4); paint(buf, ["...KKKK..KKKK..."], pal, Y0 + 6); }
    if (gl === "altcerceve") paint(buf, ["...KKKK..KKKK..."], pal, Y0 + 6);
    if (gl === "yuvarlak") { paint(buf, ["...K..KKKK..K..."], pal, Y0 + 4); paint(buf, ["....KK....KK...."], pal, Y0 + 6); }
    if (gl === "gunes") paint(buf, ["...KWKKKKKWKK...", "...KKK....KKK..."], pal, Y0 + 4);
    if (gl === "kalp") paint(buf, ["...R.R....R.R...", "....RR....RR...."], pal, Y0 + 4);

    // 8) Başlık
    const hd = av.head || "yok";
    if (hd === "sapka") paint(buf, ["....CCCCCCCC....", "...CCCCCCCCCC...", "...CCCCCCCCCC...", ".cccccccccccccc."], pal, Y0 - 2);
    if (hd === "bere") paint(buf, [".......WW.......", "....CCCCCCCC....", "...CCCCCCCCCC...", "..CCCCCCCCCCCC..", ".cccccccccccccc."], pal, Y0 - 3);
    if (hd === "bandana") paint(buf, [".CCCCCCCCCCCCCCc", "..............cc"], pal, Y0 + 2);
    if (hd === "toka") paint(buf, ["...........CC...", "...........cC..."], pal, Y0 + 2);
    if (hd === "cicek") paint(buf, ["...........C.C..", "............G...", "...........C.C.."], pal, Y0);
    if (hd === "tac") paint(buf, ["....G..G..G.....", "....GG.GG.GG....", "....GGGGGGGG....", "....gGRGGRGg...."], pal, Y0 - 3);
    if (hd === "kedi") paint(buf, ["..CC........CC..", "..CPC......CPC..", ".CCCC......CCCC."], pal, Y0 - 2);
    if (hd === "tavsan") paint(buf, ["...CC......CC...", "...CP......PC...", "...CP......PC...", "...CC......CC..."], pal, Y0 - 3);

    // 9) Siyah kontur
    const out = buf.map(r => r.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (buf[y][x]) continue;
      if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dy, dx]) => buf[y + dy]?.[x + dx])) out[y][x] = OUTLINE;
    }
    return out;
  }

  root.CUBUN_CHIBI = { W, H, buildChibiPixels };
})(typeof window !== "undefined" ? window : globalThis);
