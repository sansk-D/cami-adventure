(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GamePhysics = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  const TILE = 40;
  const PLAYER_W = 30;
  const PLAYER_H = 34;
  const GRAVITY = 1500;
  const MOVE_SPEED = 240;
  const JUMP_VEL = -560;
  const SPRING_VEL = -760;
  const MAX_FALL = 720;
  const COYOTE_TIME = 0.11;
  const JUMP_BUFFER = 0.11;

  // Derived reachability limits (used by level verifier)
  // h_max = JUMP_VEL^2 / (2 * GRAVITY) = 104.53 px (~2.61 tiles)
  // t_air = 2 * |JUMP_VEL| / GRAVITY = 0.7467 s
  // d_max = MOVE_SPEED * t_air = 179.2 px (~4.48 tiles)
  const MAX_JUMP_HEIGHT_PX = (JUMP_VEL * JUMP_VEL) / (2 * GRAVITY);
  const MAX_JUMP_DIST_PX = MOVE_SPEED * ((2 * Math.abs(JUMP_VEL)) / GRAVITY);

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function normalizeText(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  return {
    TILE,
    PLAYER_W,
    PLAYER_H,
    GRAVITY,
    MOVE_SPEED,
    JUMP_VEL,
    SPRING_VEL,
    MAX_FALL,
    COYOTE_TIME,
    JUMP_BUFFER,
    MAX_JUMP_HEIGHT_PX,
    MAX_JUMP_DIST_PX,
    rectsOverlap,
    normalizeText
  };
}));
