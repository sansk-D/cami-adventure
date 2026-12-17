const fs = require('fs');
const path = require('path');
const physics = require('./js/physics.js');
const LEVELS = require('./js/levels.js');

// Load custom-content.js in a minimal window mock
const customContentCode = fs.readFileSync(
  path.join(__dirname, 'custom-content.js'),
  'utf8'
);
const windowMock = {};
new Function('window', customContentCode)(windowMock);
const CUSTOM_CONTENT = windowMock.CUSTOM_CONTENT;

let totalErrors = 0;

function error(levelId, msg) {
  console.error(`[Nivel ${levelId}] ERROR: ${msg}`);
  totalErrors++;
}

function isSolidTile(ch) {
  return ch === '#';
}

function isOneWayTile(ch) {
  return ch === '=';
}

function isHazardTile(ch) {
  return ch === '^' || ch === '~';
}

// Check if a tile coordinate (tx, ty) has standable ground right below it (ty + 1)
function hasSupportBelow(level, tx, ty, activeTriggers) {
  const rows = level.grid;
  const h = rows.length;
  const w = rows[0].length;
  if (ty + 1 >= h) return false;
  if (tx < 0 || tx >= w) return false;

  const below = rows[ty + 1][tx];
  if (isSolidTile(below) || isOneWayTile(below)) return true;

  // Check active bridges at ty + 1
  for (const br of level.bridges) {
    if (ty + 1 === br.ty && tx >= br.tx && tx < br.tx + br.wTiles) {
      if (activeTriggers.has(br.triggerId) || (br.dualTriggerId && activeTriggers.has(br.dualTriggerId))) {
        return true;
      }
    }
  }
  return false;
}

// Check if tile (tx, ty) is blocked by solid block or closed gate or closed questionDoor
function isBlocked(level, tx, ty, activeTriggers, unlockedDoors) {
  const rows = level.grid;
  const h = rows.length;
  const w = rows[0].length;
  if (tx < 0 || tx >= w || ty < 0 || ty >= h) return true;
  if (isSolidTile(rows[ty][tx])) return true;

  for (const g of level.gates) {
    if (tx === g.tx && ty >= g.ty && ty < g.ty + g.hTiles) {
      const open = activeTriggers.has(g.triggerId) || (g.dualTriggerId && activeTriggers.has(g.dualTriggerId));
      if (!open) return true;
    }
  }

  for (const d of level.questionDoors) {
    if (tx === d.tx && ty >= d.ty && ty < d.ty + d.hTiles) {
      if (!unlockedDoors.has(d.id)) return true;
    }
  }
  return false;
}

// Find all standable positions reachable from a set of start tiles given activeTriggers and unlockedDoors
function findReachableStandTiles(level, startTiles, activeTriggers, unlockedDoors, allowHeadBoost) {
  const rows = level.grid;
  const h = rows.length;
  const w = rows[0].length;

  const visited = new Set();
  const queue = [];

  for (const s of startTiles) {
    const key = `${s.tx},${s.ty}`;
    if (!visited.has(key)) {
      visited.add(key);
      queue.push(s);
    }
  }

  const maxJumpUpTiles = Math.floor(physics.MAX_JUMP_HEIGHT_PX / physics.TILE); // 2 tiles
  const maxJumpUpWithBoost = Math.floor((physics.MAX_JUMP_HEIGHT_PX + physics.PLAYER_H) / physics.TILE); // 3 tiles
  const maxJumpHorizTiles = Math.floor(physics.MAX_JUMP_DIST_PX / physics.TILE); // 4 tiles (conservative: 3.5)

  while (queue.length > 0) {
    const cur = queue.shift();

    // Also include moving platforms as stepping stones
    const standNodes = [];
    for (let ny = 0; ny < h - 1; ny++) {
      for (let nx = 0; nx < w; nx++) {
        if (!isBlocked(level, nx, ny, activeTriggers, unlockedDoors) &&
            !isHazardTile(rows[ny][nx]) &&
            hasSupportBelow(level, nx, ny, activeTriggers)) {
          standNodes.push({ tx: nx, ty: ny, isSpring: level.springs.some(sp => sp.tx === nx && sp.ty === ny) });
        }
      }
    }

    // Check if cur is a spring
    const onSpring = level.springs.some(sp => sp.tx === cur.tx && sp.ty === cur.ty);
    const jumpUpLimit = onSpring ? 4 : (allowHeadBoost ? maxJumpUpWithBoost : maxJumpUpTiles);

    // Moving platforms can bridge gaps horizontally or vertically
    for (const mp of level.movingPlatforms) {
      const minX = Math.min(mp.tx1, mp.tx2);
      const maxX = Math.max(mp.tx1, mp.tx2) + mp.wTiles - 1;
      const minY = Math.min(mp.ty1, mp.ty2) - 1;
      const maxY = Math.max(mp.ty1, mp.ty2) - 1;

      // If cur can reach any point on moving platform's range
      const canReachMP =
        Math.abs(cur.tx - Math.max(minX, Math.min(cur.tx, maxX))) <= 3 &&
        cur.ty - minY <= jumpUpLimit &&
        maxY - cur.ty <= 8;

      if (canReachMP) {
        // From moving platform, can reach any standNode near its other end
        for (const node of standNodes) {
          const key = `${node.tx},${node.ty}`;
          if (visited.has(key)) continue;
          const dx = Math.abs(node.tx - Math.max(minX, Math.min(node.tx, maxX)));
          const dyUp = minY - node.ty;
          if (dx <= 3 && dyUp <= 2 && node.ty >= minY - 2) {
            visited.add(key);
            queue.push({ tx: node.tx, ty: node.ty });
          }
        }
      }
    }

    for (const node of standNodes) {
      const key = `${node.tx},${node.ty}`;
      if (visited.has(key)) continue;

      const dx = Math.abs(node.tx - cur.tx);
      const dy = cur.ty - node.ty; // positive = going UP

      // Walking left/right 1 tile on flat or dropping down
      if (dx === 1 && dy === 0) {
        visited.add(key);
        queue.push({ tx: node.tx, ty: node.ty });
        continue;
      }

      // Dropping down safely (avoiding hazards)
      if (dx <= 3 && dy < 0 && dy >= -8) {
        // Check horizontal path isn't blocked by a wall at cur.ty
        let clear = true;
        const step = node.tx > cur.tx ? 1 : -1;
        for (let x = cur.tx; x !== node.tx; x += step) {
          if (isBlocked(level, x, cur.ty, activeTriggers, unlockedDoors)) {
            clear = false;
            break;
          }
        }
        if (clear) {
          visited.add(key);
          queue.push({ tx: node.tx, ty: node.ty });
          continue;
        }
      }

      // Jumping up or across
      if (dy >= 0 && dy <= jumpUpLimit) {
        // Conservative horizontal reach based on height gained
        const maxDx = dy === 0 ? 3 : (dy <= 2 ? 3 : 2);
        if (dx <= maxDx) {
          // Ensure no ceiling/wall directly blocking between cur and node at target height
          let blocked = false;
          const step = node.tx >= cur.tx ? 1 : -1;
          for (let x = cur.tx; x !== node.tx; x += step) {
            if (isBlocked(level, x, node.ty, activeTriggers, unlockedDoors)) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            visited.add(key);
            queue.push({ tx: node.tx, ty: node.ty });
          }
        }
      }
    }
  }

  return visited;
}

for (const level of LEVELS) {
  const rows = level.grid;
  const h = rows.length;
  const w = rows[0].length;

  // 1. Grid consistency
  for (let r = 0; r < h; r++) {
    if (rows[r].length !== w) {
      error(level.id, `Fila ${r} tiene longitud ${rows[r].length}, esperada ${w}`);
    }
  }

  // 2. Check custom-content references
  for (const s of level.signs) {
    if (!CUSTOM_CONTENT.signs[s.id]) {
      error(level.id, `Cartel "${s.id}" no existe en custom-content.js`);
    }
  }
  for (const d of level.questionDoors) {
    if (!CUSTOM_CONTENT.doors[d.id]) {
      error(level.id, `Puerta "${d.id}" no existe en custom-content.js`);
    }
  }

  // 3. Check trigger references
  const triggerIds = new Set([
    ...level.plates.map(p => p.id),
    ...level.levers.map(l => l.id)
  ]);

  for (const b of level.bridges) {
    if (!triggerIds.has(b.triggerId)) {
      error(level.id, `Puente "${b.id}" apunta a trigger inexistente "${b.triggerId}"`);
    }
    if (b.dualTriggerId && !triggerIds.has(b.dualTriggerId)) {
      error(level.id, `Puente "${b.id}" apunta a dualTriggerId inexistente "${b.dualTriggerId}"`);
    }
  }
  for (const g of level.gates) {
    if (!triggerIds.has(g.triggerId)) {
      error(level.id, `Reja "${g.id}" apunta a trigger inexistente "${g.triggerId}"`);
    }
    if (g.dualTriggerId && !triggerIds.has(g.dualTriggerId)) {
      error(level.id, `Reja "${g.id}" apunta a dualTriggerId inexistente "${g.dualTriggerId}"`);
    }
  }

  // 4. Simulate 2-player co-op progression
  const activeLevers = new Set();
  const unlockedDoors = new Set();
  const activePlates = new Set();

  let changed = true;
  let iterations = 0;
  let p1Reach = new Set();
  let p2Reach = new Set();

  while (changed && iterations < 20) {
    changed = false;
    iterations++;

    const currentTriggers = new Set([...activeLevers, ...activePlates]);
    p1Reach = findReachableStandTiles(level, [level.spawn1], currentTriggers, unlockedDoors, true);
    p2Reach = findReachableStandTiles(level, [level.spawn2], currentTriggers, unlockedDoors, true);

    // Either player can toggle any reachable lever
    for (const lv of level.levers) {
      const k = `${lv.tx},${lv.ty}`;
      if (!activeLevers.has(lv.id) && (p1Reach.has(k) || p2Reach.has(k))) {
        activeLevers.add(lv.id);
        changed = true;
      }
    }

    // Either player can unlock any reachable questionDoor (standing adjacent on left)
    for (const d of level.questionDoors) {
      const standLeft = `${d.tx - 1},${d.ty + d.hTiles - 1}`;
      const standRight = `${d.tx + 1},${d.ty + d.hTiles - 1}`;
      if (!unlockedDoors.has(d.id) && (p1Reach.has(standLeft) || p2Reach.has(standLeft) || p1Reach.has(standRight) || p2Reach.has(standRight))) {
        unlockedDoors.add(d.id);
        changed = true;
      }
    }

    // One player can stand on a plate while the other progresses
    for (const pl of level.plates) {
      const k = `${pl.tx},${pl.ty}`;
      if (!activePlates.has(pl.id) && (p1Reach.has(k) || p2Reach.has(k))) {
        activePlates.add(pl.id);
        changed = true;
      }
    }
  }

  // Check if BOTH players can reach the goal (and even if plates are released once levers/doors are open!)
  // Let's also verify that after levers are pulled and doors unlocked, BOTH players can reach goal even without someone permanently stuck on a plate!
  const finalNoPlateTriggers = new Set([...activeLevers]);
  const p1Final = findReachableStandTiles(level, [level.spawn1], finalNoPlateTriggers, unlockedDoors, true);
  const p2Final = findReachableStandTiles(level, [level.spawn2], finalNoPlateTriggers, unlockedDoors, true);

  const goalKey = `${level.goal.tx},${level.goal.ty}`;
  if (!p1Reach.has(goalKey) || !p2Reach.has(goalKey)) {
    error(level.id, `Meta (${goalKey}) no es alcanzable por ambos jugadores (P1: ${p1Reach.has(goalKey)}, P2: ${p2Reach.has(goalKey)})`);
  } else if (!p1Final.has(goalKey) || !p2Final.has(goalKey)) {
    error(level.id, `Posible bloqueo: un jugador queda atrapado sosteniendo un boton sin forma de avanzar a la meta (${goalKey})`);
  } else {
    console.log(`[Nivel ${level.id}] OK - "${level.name}" verificado (ambos jugadores llegan a la meta sin bloqueos)`);
  }
}

if (totalErrors > 0) {
  console.error(`\nFallaron ${totalErrors} verificaciones.`);
  process.exit(1);
} else {
  console.log('\nTodos los 10 niveles pasaron la verificacion 100%.');
}
