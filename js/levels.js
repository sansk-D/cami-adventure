(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GameLevels = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  // Grid legend:
  // '.' = empty, '#' = solid block, '=' = one-way platform, '^' = spikes, '~' = water hazard
  // All coordinates tx, ty are 0-indexed tile coordinates from top-left.
  // Note: row index = ty, col index = tx.

  const LEVELS = [
    // =========================================================================
    // NIVEL 1: Pradera Suave (Tutorial de salto, carteles, boton+puente, puerta)
    // =========================================================================
    {
      id: 1,
      name: 'Pradera Suave',
      theme: 'meadow',
      grid: [
        '............................................',
        '............................................',
        '............................................',
        '............................................',
        '............................................',
        '............................................',
        '...................................###......',
        '..........................===...............',
        '..........###.......###................###..',
        '.......##.....##............................',
        '################~~~###########..############',
        '################~~~###########..############'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 3, ty: 9 },
      checkpoints: [{ tx: 20, ty: 9 }],
      signs: [
        { id: 'n1_c1', tx: 4, ty: 9 },
        { id: 'n1_c2', tx: 14, ty: 9 },
        { id: 'n1_c3', tx: 32, ty: 9 }
      ],
      plates: [
        { id: 'n1_pl1', tx: 13, ty: 9, color: 'pink' }
      ],
      bridges: [
        { id: 'n1_br1', tx: 16, ty: 10, wTiles: 3, triggerType: 'plate', triggerId: 'n1_pl1', dualTriggerId: 'n1_lv1', color: 'pink' }
      ],
      levers: [
        // Player 2 crosses bridge, activates lever at (22, 9) so bridge stays open OR opens side step?
        // Actually, with a lever on the other side, Player 2 can keep the bridge open for Player 1!
        { id: 'n1_lv1', tx: 21, ty: 9, color: 'pink' }
      ],
      // Make bridge open if EITHER plate OR lever is active: handled via dualTriggerId!
      // Let's also make sure bridge 1 has dualTriggerId: 'n1_lv1' so P1 is never stuck.
      questionDoors: [
        { id: 'n1_p1', tx: 34, ty: 7, hTiles: 3 }
      ],
      gates: [],
      movingPlatforms: [],
      springs: [],
      stars: [
        { id: 'n1_s1', tx: 11, ty: 7 },
        { id: 'n1_s2', tx: 27, ty: 6 },
        { id: 'n1_s3', tx: 40, ty: 7 }
      ],
      goal: { tx: 41, ty: 9 }
    },

    // =========================================================================
    // NIVEL 2: Parque de Cerezos (Plataformas moviles + impulso en cabeza)
    // =========================================================================
    {
      id: 2,
      name: 'Parque de Cerezos',
      theme: 'blossom',
      grid: [
        '..............................................',
        '..............................................',
        '..............................................',
        '..............................................',
        '..............................................',
        '...............................###............',
        '...........................###.......###......',
        '.............===.....###......................',
        '......###.........................###.........',
        '..............................................',
        '############~~~~############~~~~##############',
        '############~~~~############~~~~##############'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 21, ty: 9 }],
      signs: [
        { id: 'n2_c1', tx: 4, ty: 9 },
        { id: 'n2_c2', tx: 20, ty: 9 },
        { id: 'n2_c3', tx: 37, ty: 9 }
      ],
      plates: [],
      bridges: [
        // Lever at top of head-boost ledge (22, 5) extends bridge over second water gap (28..31)
        { id: 'n2_br1', tx: 28, ty: 10, wTiles: 4, triggerType: 'lever', triggerId: 'n2_lv1', color: 'pink' }
      ],
      levers: [
        // Ledge at (21..23, 7) is 3 tiles above ground (9 -> 6). Needs head-boost!
        { id: 'n2_lv1', tx: 22, ty: 6, color: 'pink' }
      ],
      gates: [],
      questionDoors: [
        { id: 'n2_p1', tx: 39, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        // Crosses first water gap (12..15)
        { tx1: 11, ty1: 9, tx2: 15, ty2: 9, wTiles: 2, speed: 65 }
      ],
      springs: [],
      stars: [
        { id: 'n2_s1', tx: 7, ty: 7 },
        { id: 'n2_s2', tx: 32, ty: 3 },
        { id: 'n2_s3', tx: 43, ty: 8 }
      ],
      goal: { tx: 43, ty: 9 }
    },

    // =========================================================================
    // NIVEL 3: Bosque Acogedor (Palancas, rejas y camino dividido)
    // =========================================================================
    {
      id: 3,
      name: 'Bosque Acogedor',
      theme: 'forest',
      grid: [
        '................................................',
        '................................................',
        '................................................',
        '................................................',
        '.............#####..............................',
        '.........###.......###..........................',
        '.....###...............###..........###.........',
        '.............................###................',
        '..###.....................................###...',
        '................................................',
        '###########^^^^###########~~~###################',
        '###########^^^^###########~~~###################'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 21, ty: 9 }],
      signs: [
        { id: 'n3_c1', tx: 4, ty: 9 },
        { id: 'n3_c2', tx: 34, ty: 9 }
      ],
      plates: [
        { id: 'n3_pl1', tx: 23, ty: 9, color: 'blue' }
      ],
      levers: [
        // Upper path lever opens gate 1 for lower path
        { id: 'n3_lv1', tx: 15, ty: 3, color: 'gold' },
        // Second lever on the right side of water keeps bridge open for partner
        { id: 'n3_lv2', tx: 30, ty: 9, color: 'blue' }
      ],
      gates: [
        // Gate blocking ground path at tx=18 until upper lever is pulled
        { id: 'n3_g1', tx: 18, ty: 7, hTiles: 3, triggerType: 'lever', triggerId: 'n3_lv1', color: 'gold' }
      ],
      bridges: [
        // Bridge over water (26..28) opened by plate at 23 OR lever at 30
        { id: 'n3_br1', tx: 26, ty: 10, wTiles: 3, triggerType: 'plate', triggerId: 'n3_pl1', dualTriggerId: 'n3_lv2', color: 'blue' }
      ],
      questionDoors: [
        { id: 'n3_p1', tx: 37, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [],
      springs: [],
      stars: [
        { id: 'n3_s1', tx: 15, ty: 2 },
        { id: 'n3_s2', tx: 30, ty: 6 },
        { id: 'n3_s3', tx: 43, ty: 7 }
      ],
      goal: { tx: 45, ty: 9 }
    },

    // =========================================================================
    // NIVEL 4: Playa al Atardecer (Agua, plataformas moviles y doble boton)
    // =========================================================================
    {
      id: 4,
      name: 'Playa al Atardecer',
      theme: 'sunset',
      grid: [
        '..................................................',
        '..................................................',
        '..................................................',
        '..................................................',
        '..................................................',
        '...................####...........................',
        '..............###........###......................',
        '.......===......................===...............',
        '..###.....................................###.....',
        '..................................................',
        '##########~~~~~~##########~~~~~~##################',
        '##########~~~~~~##########~~~~~~##################'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 20, ty: 9 }],
      signs: [
        { id: 'n4_c1', tx: 4, ty: 9 },
        { id: 'n4_c2', tx: 18, ty: 9 },
        { id: 'n4_c3', tx: 40, ty: 9 }
      ],
      plates: [
        { id: 'n4_pl1', tx: 23, ty: 9, color: 'pink' }
      ],
      levers: [
        { id: 'n4_lv1', tx: 20, ty: 4, color: 'pink' }
      ],
      gates: [
        // Gate at tx=35 opens when plate OR lever is active, wait: if lever is at 20,4, pulling it keeps gate open permanently!
        { id: 'n4_g1', tx: 35, ty: 7, hTiles: 3, triggerType: 'lever', triggerId: 'n4_lv1', color: 'pink' }
      ],
      bridges: [
        // Second water gap (26..31) has moving platform, or plate at 23 extends half bridge
        { id: 'n4_br1', tx: 26, ty: 10, wTiles: 2, triggerType: 'plate', triggerId: 'n4_pl1', color: 'pink' }
      ],
      questionDoors: [
        { id: 'n4_p1', tx: 42, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 10, ty1: 9, tx2: 14, ty2: 9, wTiles: 2, speed: 75 },
        { tx1: 28, ty1: 9, tx2: 31, ty2: 9, wTiles: 2, speed: 75 }
      ],
      springs: [],
      stars: [
        { id: 'n4_s1', tx: 12, ty: 6 },
        { id: 'n4_s2', tx: 21, ty: 4 },
        { id: 'n4_s3', tx: 45, ty: 8 }
      ],
      goal: { tx: 47, ty: 9 }
    },

    // =========================================================================
    // NIVEL 5: Camino de Nubes (Trampolines rosas + cooperacion en alturas)
    // =========================================================================
    {
      id: 5,
      name: 'Camino de Nubes',
      theme: 'clouds',
      grid: [
        '..................................................',
        '..................................................',
        '..................................................',
        '..................................................',
        '........................###.......................',
        '..................................................',
        '...........#####........###........#####..........',
        '.......###..............................###.......',
        '..................................................',
        '..................................................',
        '###########~~~~~~~###########~~~~~~~##############',
        '###########~~~~~~~###########~~~~~~~##############'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 22, ty: 9 }],
      signs: [
        { id: 'n5_c1', tx: 4, ty: 9 },
        { id: 'n5_c2', tx: 21, ty: 9 }
      ],
      springs: [
        { tx: 9, ty: 9 },
        { tx: 26, ty: 9 }
      ],
      plates: [
        { id: 'n5_pl1', tx: 24, ty: 9, color: 'gold' }
      ],
      levers: [
        { id: 'n5_lv1', tx: 25, ty: 3, color: 'gold' }
      ],
      bridges: [
        // Spring at 9,9 launches to platform (13..17, 5) or (7..9, 7) -> crosses gap 11..17
        // Second gap (29..35) crossed via spring at 26,9 -> (33..37, 5) -> down to 36..49
        { id: 'n5_br1', tx: 29, ty: 10, wTiles: 7, triggerType: 'lever', triggerId: 'n5_lv1', color: 'gold' }
      ],
      gates: [
        { id: 'n5_g1', tx: 40, ty: 7, hTiles: 3, triggerType: 'plate', triggerId: 'n5_pl1', dualTriggerId: 'n5_lv1', color: 'gold' }
      ],
      questionDoors: [
        { id: 'n5_p1', tx: 44, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [],
      stars: [
        { id: 'n5_s1', tx: 15, ty: 4 },
        { id: 'n5_s2', tx: 25, ty: 1 },
        { id: 'n5_s3', tx: 35, ty: 4 }
      ],
      goal: { tx: 47, ty: 9 }
    },

    // =========================================================================
    // NIVEL 6: Colinas Estrelladas (Plataformas verticales + cabeza + puerta)
    // =========================================================================
    {
      id: 6,
      name: 'Colinas Estrelladas',
      theme: 'starry',
      grid: [
        '....................................................',
        '....................................................',
        '....................................................',
        '....................................................',
        '..................####..............................',
        '....................................................',
        '.............####.........###.......................',
        '.....................................===............',
        '......###........................###.......###......',
        '....................................................',
        '###########^^^^###########~~~~~~####################',
        '###########^^^^###########~~~~~~####################'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 20, ty: 9 }],
      signs: [
        { id: 'n6_c1', tx: 4, ty: 9 },
        { id: 'n6_c2', tx: 18, ty: 9 },
        { id: 'n6_c3', tx: 42, ty: 9 }
      ],
      springs: [
        { tx: 9, ty: 9 }
      ],
      plates: [
        { id: 'n6_pl1', tx: 23, ty: 9, color: 'blue' }
      ],
      levers: [
        { id: 'n6_lv1', tx: 20, ty: 3, color: 'blue' }
      ],
      bridges: [
        { id: 'n6_br1', tx: 26, ty: 10, wTiles: 6, triggerType: 'plate', triggerId: 'n6_pl1', dualTriggerId: 'n6_lv1', color: 'blue' }
      ],
      gates: [],
      questionDoors: [
        { id: 'n6_p1', tx: 44, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 11, ty1: 8, tx2: 11, ty2: 5, wTiles: 2, speed: 55 },
        { tx1: 35, ty1: 9, tx2: 39, ty2: 9, wTiles: 2, speed: 70 }
      ],
      stars: [
        { id: 'n6_s1', tx: 14, ty: 5 },
        { id: 'n6_s2', tx: 21, ty: 3 },
        { id: 'n6_s3', tx: 38, ty: 6 }
      ],
      goal: { tx: 49, ty: 9 }
    },

    // =========================================================================
    // NIVEL 7: Sendero Dulce (Pinchos, plataformas moviles y doble reja)
    // =========================================================================
    {
      id: 7,
      name: 'Sendero Dulce',
      theme: 'candy',
      grid: [
        '....................................................',
        '....................................................',
        '....................................................',
        '....................................................',
        '...........................####.....................',
        '....................................................',
        '......................###........###................',
        '........###.........................................',
        '..===..........===....................===...........',
        '.............................................###....',
        '#######^^^^###########^^^^###########^^^^###########',
        '#######^^^^###########^^^^###########^^^^###########'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 16, ty: 9 }, { tx: 33, ty: 9 }],
      signs: [
        { id: 'n7_c1', tx: 4, ty: 9 },
        { id: 'n7_c2', tx: 18, ty: 9 }
      ],
      springs: [
        { tx: 19, ty: 9 }
      ],
      plates: [
        { id: 'n7_pl1', tx: 15, ty: 9, color: 'pink' }
      ],
      levers: [
        { id: 'n7_lv1', tx: 28, ty: 3, color: 'pink' }
      ],
      gates: [
        { id: 'n7_g1', tx: 35, ty: 7, hTiles: 3, triggerType: 'lever', triggerId: 'n7_lv1', color: 'pink' }
      ],
      bridges: [
        { id: 'n7_br1', tx: 7, ty: 10, wTiles: 4, triggerType: 'plate', triggerId: 'n7_pl1', color: 'pink' }
      ],
      questionDoors: [
        { id: 'n7_p1', tx: 43, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 22, ty1: 9, tx2: 25, ty2: 9, wTiles: 2, speed: 65 },
        { tx1: 37, ty1: 8, tx2: 40, ty2: 8, wTiles: 2, speed: 70 }
      ],
      stars: [
        { id: 'n7_s1', tx: 9, ty: 5 },
        { id: 'n7_s2', tx: 29, ty: 3 },
        { id: 'n7_s3', tx: 46, ty: 7 }
      ],
      goal: { tx: 49, ty: 9 }
    },

    // =========================================================================
    // NIVEL 8: Jardin Nocturno (Botones de colores y puentes sincronizados)
    // =========================================================================
    {
      id: 8,
      name: 'Jardin Nocturno',
      theme: 'night',
      grid: [
        '....................................................',
        '....................................................',
        '....................................................',
        '....................................................',
        '................####................................',
        '...........###........###..........####.............',
        '..........................................###.......',
        '.....===.....................===....................',
        '....................................................',
        '....................................................',
        '#########~~~~~~##############~~~~~~#################',
        '#########~~~~~~##############~~~~~~#################'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 20, ty: 9 }],
      signs: [
        { id: 'n8_c1', tx: 4, ty: 9 },
        { id: 'n8_c2', tx: 39, ty: 9 }
      ],
      plates: [
        { id: 'n8_pl1', tx: 7, ty: 9, color: 'gold' },
        { id: 'n8_pl2', tx: 24, ty: 9, color: 'blue' }
      ],
      levers: [
        { id: 'n8_lv1', tx: 17, ty: 3, color: 'gold' },
        { id: 'n8_lv2', tx: 36, ty: 4, color: 'blue' }
      ],
      bridges: [
        { id: 'n8_br1', tx: 9, ty: 10, wTiles: 6, triggerType: 'plate', triggerId: 'n8_pl1', dualTriggerId: 'n8_lv1', color: 'gold' },
        { id: 'n8_br2', tx: 29, ty: 10, wTiles: 6, triggerType: 'plate', triggerId: 'n8_pl2', dualTriggerId: 'n8_lv2', color: 'blue' }
      ],
      gates: [],
      questionDoors: [
        { id: 'n8_p1', tx: 42, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 11, ty1: 8, tx2: 14, ty2: 8, wTiles: 2, speed: 60 },
        { tx1: 30, ty1: 8, tx2: 33, ty2: 8, wTiles: 2, speed: 60 }
      ],
      springs: [
        { tx: 26, ty: 9 }
      ],
      stars: [
        { id: 'n8_s1', tx: 18, ty: 3 },
        { id: 'n8_s2', tx: 37, ty: 4 },
        { id: 'n8_s3', tx: 45, ty: 8 }
      ],
      goal: { tx: 49, ty: 9 }
    },

    // =========================================================================
    // NIVEL 9: Torre del Cielo (Subida vertical en equipo + saltos de precision)
    // =========================================================================
    {
      id: 9,
      name: 'Torre del Cielo',
      theme: 'tower',
      grid: [
        '....................................................',
        '....................................................',
        '....................................................',
        '.........................####.......................',
        '....................###........###..................',
        '...............###..................###.............',
        '..........###............................###........',
        '.....###......................................###...',
        '....................................................',
        '....................................................',
        '############~~~~~~~##############~~~~~~~############',
        '############~~~~~~~##############~~~~~~~############'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 22, ty: 9 }],
      signs: [
        { id: 'n9_c1', tx: 4, ty: 9 },
        { id: 'n9_c2', tx: 40, ty: 9 }
      ],
      springs: [
        { tx: 10, ty: 9 },
        { tx: 28, ty: 9 }
      ],
      plates: [
        { id: 'n9_pl1', tx: 24, ty: 9, color: 'pink' }
      ],
      levers: [
        { id: 'n9_lv1', tx: 26, ty: 2, color: 'pink' }
      ],
      bridges: [
        { id: 'n9_br1', tx: 12, ty: 10, wTiles: 7, triggerType: 'lever', triggerId: 'n9_lv1', color: 'pink' },
        { id: 'n9_br2', tx: 33, ty: 10, wTiles: 7, triggerType: 'plate', triggerId: 'n9_pl1', dualTriggerId: 'n9_lv1', color: 'pink' }
      ],
      gates: [],
      questionDoors: [
        { id: 'n9_p1', tx: 43, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 14, ty1: 8, tx2: 17, ty2: 8, wTiles: 2, speed: 65 }
      ],
      stars: [
        { id: 'n9_s1', tx: 27, ty: 2 },
        { id: 'n9_s2', tx: 37, ty: 4 },
        { id: 'n9_s3', tx: 47, ty: 8 }
      ],
      goal: { tx: 49, ty: 9 }
    },

    // =========================================================================
    // NIVEL 10: Jardin Final (Gran final con todo lo aprendido)
    // =========================================================================
    {
      id: 10,
      name: 'Jardin Final',
      theme: 'garden',
      grid: [
        '........................................................',
        '........................................................',
        '........................................................',
        '........................................................',
        '......................####..............................',
        '.................###........###............####.........',
        '............###..................###....................',
        '......===.............................===...............',
        '........................................................',
        '........................................................',
        '############~~~~~~###########~~~~~~#####################',
        '############~~~~~~###########~~~~~~#####################'
      ],
      spawn1: { tx: 1, ty: 9 },
      spawn2: { tx: 2, ty: 9 },
      checkpoints: [{ tx: 20, ty: 9 }, { tx: 36, ty: 9 }],
      signs: [
        { id: 'n10_c1', tx: 4, ty: 9 },
        { id: 'n10_c2', tx: 22, ty: 9 },
        { id: 'n10_c3', tx: 43, ty: 9 }
      ],
      springs: [
        { tx: 10, ty: 9 },
        { tx: 27, ty: 9 }
      ],
      plates: [
        { id: 'n10_pl1', tx: 24, ty: 9, color: 'gold' }
      ],
      levers: [
        { id: 'n10_lv1', tx: 23, ty: 3, color: 'pink' },
        { id: 'n10_lv2', tx: 44, ty: 4, color: 'gold' }
      ],
      bridges: [
        { id: 'n10_br1', tx: 12, ty: 10, wTiles: 6, triggerType: 'lever', triggerId: 'n10_lv1', color: 'pink' },
        { id: 'n10_br2', tx: 29, ty: 10, wTiles: 6, triggerType: 'plate', triggerId: 'n10_pl1', dualTriggerId: 'n10_lv2', color: 'gold' }
      ],
      gates: [
        { id: 'n10_g1', tx: 39, ty: 7, hTiles: 3, triggerType: 'lever', triggerId: 'n10_lv1', color: 'pink' }
      ],
      questionDoors: [
        { id: 'n10_p1', tx: 46, ty: 7, hTiles: 3 }
      ],
      movingPlatforms: [
        { tx1: 13, ty1: 8, tx2: 16, ty2: 8, wTiles: 2, speed: 70 },
        { tx1: 30, ty1: 8, tx2: 33, ty2: 8, wTiles: 2, speed: 70 }
      ],
      stars: [
        { id: 'n10_s1', tx: 24, ty: 3 },
        { id: 'n10_s2', tx: 45, ty: 4 },
        { id: 'n10_s3', tx: 50, ty: 8 }
      ],
      goal: { tx: 53, ty: 9 }
    }
  ];

  return LEVELS;
}));
