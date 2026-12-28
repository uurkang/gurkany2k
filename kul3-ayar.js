// KÜL KRALLIĞI (nemo'nun tasarımı, 28 Aralık 2026) — BÜTÜN AYARLAR. Denge değişikliği sadece burada yapılır, sonra: node araclar/kul3/test.js && node araclar/kul3/dene.js
// [AÇIK] = nemo'nun kararsız bıraktığı, Claude'un seçtiği değer. [TASLAK] = nemo'nun yazdığı ama kesinleşmemiş değer. window.Kul3Ayar
(function (kok) {
  "use strict";
  const A = {
    // ---- kamp ve kayıt
    starting_resources: { gold: 300, essence: 0, trinkets: [] },            // [TASLAK]
    campfire_levels: [{ slots: 7, essence: 0 }, { slots: 9, essence: 60 }, { slots: 11, essence: 120 }, { slots: 13, essence: 200 }], // [TASLAK] sadece kahraman yeri açar
    recruit_cost: 500,                                                       // [TASLAK]
    min_roster: 4, party_size: 4,
    run1_unlock_min_stops_on_retreat: 4,                                     // [TASLAK] geri çekilirken 5. kahraman için geçilmiş SAVAŞ sayısı
    upgrade_cost: [{ gold: 300, essence: 10 }, { gold: 600, essence: 25 }, { gold: 1000, essence: 50 }],
    respec_cost: { gold: 400, essence: 20 },
    trinket_slots: 3, unique_per_hero: true,                                 // [AÇIK]
    // ---- deneyim
    xp: { normal: 15, miniboss: 40, final: 80, clear: 50, trap: 10 },
    level_xp: [0, 100, 250, 500, 850], mastery_res: .05,
    keep_xp_on_wipe: true, keep_xp_on_retreat: true, downed_heroes_earn_xp: true, // [TASLAK]
    // ---- ekipman ve zorluk
    gear_mult: [.60, .73, .87, 1],
    difficulty_tiers: [
      { id: "kul", scale: .60, currency_mult: 1.00, rarity: [.62, .28, .08, .02] },  // rarity [AÇIK]: sıradan, sıra dışı, nadir, çok nadir
      { id: "pas", scale: .73, currency_mult: 1.25, rarity: [.48, .33, .14, .05] },
      { id: "kan", scale: .87, currency_mult: 1.55, rarity: [.34, .36, .21, .09] },
      { id: "hiclik", scale: 1.00, currency_mult: 2.00, rarity: [.20, .36, .29, .15] }
    ],
    friendly_bleed_cost_scales: false,                                       // [TASLAK]
    vs_race_in_synergy_cap: false,                                           // [AÇIK]
    // ---- savaş kuralları
    max_battle_turns: 50,                                                    // tur = herkesin bir kez oynadığı el
    damage_roll: "uniform",                                                  // [AÇIK] "uniform" | "midpoint"
    magic_mitigation: "prot",                                                // [AÇIK] büyü ve kutsal vuruş neyle azalır: "prot" | "curse_res"
    spd_tiebreak: ["side", "slot", "id"],                                    // [AÇIK] eşitlikte oyuncu > düşman, sonra ön sıra
    crit_mult: 1.5, crit_cap: .65, synergy_cap: 1.85, dmg_floor: .5,
    hit_min: 25, hit_max: 95, prot_cap: .70, res_cap: .90, disarm_cap: .95, spd_floor: 1, dodge_floor: 0,
    stun_diminish: [1, .5, .15], chance_min: .05, chance_max: .95,
    dot_max_stacks: 3, curse: { dmg: -.15, acc: -10, prot: -.10 }, mark: { acc: 10, syn: .15, crit: .05 },
    jab_mult: .55, riposte_mult: .80, sonyemin_dr: .40,
    second_slot_ticks: false,                                                // [AÇIK] patronun 2. sırası kanama/süre saymaz (yoksa hepsi iki kat hızlı işlerdi)
    ally_target_includes_self: true,                                         // [AÇIK]
    displaced_ally_counts_as_shifted: false,                                 // [AÇIK] başkası yer değiştirdi diye kayan kahraman "kaydı" sayılmaz
    retreat_chance: .75, retreat_keep: .50,
    // ---- düşmanlar
    enemy_dmg_mult: .62,                                                     // [AÇIK] dengeli .55-.65, sert .70+
    enemy_hp_mult: 1.0,                                                      // [AÇIK] 1 = nemo'nun can değerleri. Savaşlar uzun geliyorsa .7 dene (patronlar dahil)
    enemy_support_mult: 1.0,                                                 // [AÇIK]
    enemy_racial_passives: { undead: { dot: "poison", chance: .25, v: 3, n: 2 }, human: { dot: "bleed", chance: .25, v: 3, n: 2 }, cursed: { dot: "bleed", chance: .25, v: 3, n: 2 }, spirit: null }, // [AÇIK]
    racial_passive_resist: "multiply",                                       // [AÇIK] "multiply": %25 x (1 - direnç). "subtract" nemo'nun genel formülü ama %25 - %25 = 0 olup pasifi neredeyse yok ediyor
    // [AÇIK] ırk kartları: can ve hız aralığı nemo'dan, kaçınma / PROT / sersem / itme / zayıflatma direnci Claude'dan
    enemy_races: {
      undead: { hp: [65, 110], spd: [3, 5], dodge: 4, prot: .10, res: { bleed: 1, poison: .60, curse: .25, stun: .20, move: .25, debuff: .15 } },
      human: { hp: [110, 165], spd: [2, 4], dodge: 7, prot: .10, res: { bleed: .40, poison: .45, curse: .30, stun: .25, move: .30, debuff: .20 } },
      spirit: { hp: [75, 125], spd: [6, 8], dodge: 14, prot: 0, res: { bleed: .70, poison: .70, curse: .10, stun: .15, move: .20, debuff: .25 } },
      cursed: { hp: [100, 150], spd: [4, 6], dodge: 9, prot: .05, res: { bleed: .35, poison: .80, curse: .75, stun: .30, move: .35, debuff: .30 } }
    },
    enemy_class_place: { knight: 1, healer: .55, rogue: .45, damned: .4, assassin: .2, mage: 0 }, // [AÇIK] can aralığının neresinde (1 = en çok can)
    enemy_spd_place: { assassin: 1, rogue: .8, mage: .6, healer: .4, damned: .4, knight: 0 },    // [AÇIK]
    enemy_ai: { low_hp: 1.2, marked: .8, front: .35, skill_use: .7, heal_below: .7 },             // [AÇIK] hedef ağırlıkları
    enemy_groups: {                                                          // savaş başına [düşman sayısı en az, en çok, iki yetenekli olan en az, en çok]
      1: [2, 3, 0, 0], 2: [2, 3, 0, 1], 3: [2, 3, 0, 1], 4: [4, 4, 0, 1], 6: [3, 3, 1, 1], 7: [3, 3, 1, 1], 8: [3, 4, 1, 2], 9: [4, 4, 2, 2],
      11: [3, 3, 2, 2], 12: [3, 4, 2, 2], 13: [3, 4, 2, 2], 14: [4, 4, 2, 2], 16: [4, 4, 3, 3], 17: [4, 4, 3, 3], 18: [4, 4, 3, 3], 19: [4, 4, 3, 3]
    },
    boss_ignores_cast_slot: true,                                            // [AÇIK] patronlar her sıradan vurur
    miniboss: { hp: [240, 300], dmg: [11, 17], acc: 92, crit: .08, dodge: 6, prot: .15, res: { bleed: .70, poison: .60, curse: .50, stun: .60, move: 1, debuff: .35 }, slots: [5, 2], adds: [1, 2], respawn: false }, // stun = .35 + baştaki .25; respawn [AÇIK]
    final_boss: {                                                            // [AÇIK] vuruş sayısı, 3. aşama ve geçiş temizliği
      hp: [480, 620], dmg: [12, 18], acc: 94, crit: .10, dodge: 8, prot: .15, slots: [6, 3], phase_at: [.67, .34],
      phases: [
        { race: "undead", res: { bleed: 1, poison: .60, curse: .25, stun: .50, move: 1, debuff: .35 } },
        { race: "human", res: { bleed: .40, poison: .45, curse: .30, stun: .50, move: 1, debuff: .35 } },
        { race: "cursed", res: { bleed: .35, poison: .80, curse: .75, stun: .60, move: 1, debuff: .45 } }
      ],
      clear_dots_on_phase: true, clear_debuffs_on_phase: true, reset_stun_counter_on_phase: false
    },
    // ---- yol
    base_scouting: .40, scouting_cap: .90,                                   // taban [AÇIK]
    trap: { hp_pct: .12, bleed: 4, bleed_turns: 2, gold: 25, xp: 10 },
    chest: { gold: [350, 500], essence: [15, 25], item: .50, force_trap: .60, force_gold: [150, 250], force_essence: [7, 13], force_item: .15, force_hp_pct: .12 },
    drops: { normal: { gold: [35, 55], essence: [2, 4], item: .10 }, miniboss: { gold: [180, 180], essence: [15, 15], item: 1 }, final: { gold: [450, 450], essence: [40, 40], item: 1 } }, // item ihtimali [AÇIK]
    max_items: 2, overflow_mode: "keep_best",                                // [AÇIK] sığmayınca en nadir 2 eşya kalır, gerisi paraya döner
    overflow: [{ gold: 150, essence: 10 }, { gold: 250, essence: 20 }, { gold: 400, essence: 35 }, { gold: 650, essence: 55 }],
    rest_stop: { heal_pct: .35, scout_bonus: .30, loot_safety_keep: 1 },     // [AÇIK] üç seçenekten biri
    corridor_reorder: true,                                                  // [AÇIK] savaş aralarında sıra değiştirilebilir
    bag_slots: 5,
    supplies: { bandage: { cost: 100, stack: 3, heal_pct: .10 }, holy: { cost: 200, stack: 3, curse_res: .20, turns: 2 }, key: { cost: 300, stack: 2 } },
    // ---- yara ve dinlenme
    scar: { hp: .85, spd: -1 }, run_cd_max: 2, run_cd_free_roster: 4,
    burn_as: "poison"                                                        // [AÇIK] Alev İzi Taşı'nın "Burn"ü zehir sayılır
  };
  if (typeof module !== "undefined") module.exports = A; else kok.Kul3Ayar = A;
})(typeof window !== "undefined" ? window : globalThis);
