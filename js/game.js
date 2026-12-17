(function () {
  const P = window.GamePhysics;
  const LEVELS = window.GameLevels;
  const S = window.GameSprites;
  const CONTENT = window.CUSTOM_CONTENT;

  const PEER_PREFIX = 'cami-adv-';
  const PEER_CONFIG = {
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    }
  };

  let peer = null;
  let conn = null;
  let isHost = false;
  let roomCode = '';
  let advancingLevel = false;

  // DOM Elements
  const lobbyScreen = document.getElementById('lobby-screen');
  const gameScreen = document.getElementById('game-screen');
  const winScreen = document.getElementById('win-screen');

  const inputName = document.getElementById('player-name');
  const inputCode = document.getElementById('room-code-input');
  const btnCreate = document.getElementById('btn-create');
  const btnJoin = document.getElementById('btn-join');
  const lobbyError = document.getElementById('lobby-error');

  const roomPanel = document.getElementById('room-panel');
  const joinPanel = document.getElementById('join-panel');
  const displayCode = document.getElementById('display-room-code');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const playerListEl = document.getElementById('player-list');
  const btnSwapCat = document.getElementById('btn-swap-cat');
  const btnStartGame = document.getElementById('btn-start-game');
  const waitingText = document.getElementById('waiting-text');

  const hudLevel = document.getElementById('hud-level');
  const hudStars = document.getElementById('hud-stars');
  const hudPartner = document.getElementById('hud-partner');
  const btnRestart = document.getElementById('btn-restart');
  const btnMute = document.getElementById('btn-mute');
  const btnEmote = document.getElementById('btn-emote');

  const signModal = document.getElementById('sign-modal');
  const signText = document.getElementById('sign-text');
  const btnCloseSign = document.getElementById('btn-close-sign');

  const doorModal = document.getElementById('door-modal');
  const doorQuestion = document.getElementById('door-question');
  const doorHint = document.getElementById('door-hint');
  const doorAnswerInput = document.getElementById('door-answer-input');
  const doorFeedback = document.getElementById('door-feedback');
  const btnSubmitDoor = document.getElementById('btn-submit-door');
  const btnCloseDoor = document.getElementById('btn-close-door');

  const btnPlayAgain = document.getElementById('btn-play-again');

  const chatInput = document.getElementById('chat-input');
  const btnSendChat = document.getElementById('btn-send-chat');

  const levelWinModal = document.getElementById('level-win-modal');
  const levelWinTitle = document.getElementById('level-win-title');
  const levelWinSub = document.getElementById('level-win-sub');
  const btnNextLevel = document.getElementById('btn-next-level');
  const celCanvas = document.getElementById('celebration-canvas');
  const celCtx = celCanvas.getContext('2d');
  const celImg = document.getElementById('celebration-img');

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Audio (soft Web Audio pops)
  let audioCtx = null;
  let muted = false;
  function playSound(type) {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.11);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'spring') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === 'star') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === 'unlock') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554, now + 0.07);
        osc.frequency.setValueAtTime(659, now + 0.14);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch (_) {}
  }

  // Room & Game State
  let mySlot = 1;
  let roomInfo = null;
  let currentLevelIdx = 0;
  let worldState = { unlockedDoors: {}, levers: {}, collectedStars: {} };
  let gameRunning = false;
  let activeModal = null; // 'sign' | 'door' | null
  let currentDoorId = null;

  const me = {
    x: 40,
    y: 300,
    w: P.PLAYER_W,
    h: P.PLAYER_H,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    cat: 'gray',
    name: 'Jugador 1',
    atGoal: false,
    emote: '',
    emoteTimer: 0,
    chatText: '',
    chatTimer: 0,
    checkpoint: { x: 40, y: 300 }
  };

  const partner = {
    x: 80,
    y: 300,
    w: P.PLAYER_W,
    h: P.PLAYER_H,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    cat: 'pink',
    name: 'Cami',
    atGoal: false,
    emote: '',
    emoteTimer: 0,
    chatText: '',
    chatTimer: 0,
    targetX: 80,
    targetY: 300
  };

  const keys = {
    left: false,
    right: false,
    jump: false
  };
  let jumpPressedOnce = false;

  // Auto-fill room code from ?sala=XXXX
  const urlParams = new URLSearchParams(window.location.search);
  const prefillSala = urlParams.get('sala');
  if (prefillSala) {
    inputCode.value = prefillSala.trim().toUpperCase();
  }

  function generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return c;
  }

  function sendNet(msg) {
    if (conn && conn.open) {
      conn.send(msg);
    }
  }

  function setupConnection(connection) {
    conn = connection;
    conn.on('data', handleNetMessage);
    conn.on('close', () => {
      hudPartner.textContent = 'Companero desconectado';
      if (isHost && roomInfo) {
        roomInfo.players = roomInfo.players.slice(0, 1);
        updateLobbyUI(roomInfo);
      }
    });
  }

  function handleNetMessage(msg) {
    if (!msg || !msg.type) return;
    switch (msg.type) {
      case 'hello':
        if (isHost && roomInfo) {
          const guestCat = roomInfo.players[0].cat === 'gray' ? 'pink' : 'gray';
          roomInfo.players = [
            roomInfo.players[0],
            { slot: 2, name: (msg.name || 'Cami').slice(0, 18), cat: guestCat }
          ];
          updateLobbyUI(roomInfo);
          sendNet({ type: 'room-updated', room: roomInfo });
          if (gameRunning) {
            sendNet({ type: 'game-started', levelIndex: currentLevelIdx, world: worldState });
          }
        }
        break;
      case 'room-updated':
        updateLobbyUI(msg.room);
        break;
      case 'game-started':
        startGameClient(msg.levelIndex, msg.world);
        break;
      case 'next-level':
        closeModals();
        levelWinModal.classList.add('hidden');
        playSound('unlock');
        loadLevel(msg.levelIndex, msg.world);
        break;
      case 'level-celebrate':
        showCelebrationModal(msg.completedLevelId);
        break;
      case 'level-restarted':
        closeModals();
        loadLevel(msg.levelIndex, msg.world);
        break;
      case 'world-update':
        worldState = msg.world;
        break;
      case 'toggle-lever':
        worldState.levers[msg.leverId] = msg.active;
        break;
      case 'unlock-door':
        worldState.unlockedDoors[msg.doorId] = true;
        playSound('unlock');
        break;
      case 'collect-star':
        worldState.collectedStars[msg.starId] = true;
        playSound('star');
        break;
      case 'restart-level':
        worldState = { unlockedDoors: {}, levers: {}, collectedStars: {} };
        closeModals();
        loadLevel(currentLevelIdx, worldState);
        if (isHost) sendNet({ type: 'level-restarted', levelIndex: currentLevelIdx, world: worldState });
        break;
      case 'player-state':
        partner.targetX = msg.x;
        partner.targetY = msg.y;
        partner.vx = msg.vx;
        partner.vy = msg.vy;
        partner.facing = msg.facing;
        partner.onGround = msg.onGround;
        partner.atGoal = msg.atGoal;
        checkBothAtGoal();
        break;
      case 'partner-emote':
        partner.emote = msg.emote;
        partner.emoteTimer = 2.0;
        break;
      case 'chat-msg':
        partner.chatText = msg.text;
        partner.chatTimer = 5.0;
        break;
      case 'game-won':
        closeModals();
        levelWinModal.classList.add('hidden');
        gameScreen.classList.add('hidden');
        winScreen.classList.remove('hidden');
        break;
    }
  }

  function startGameClient(levelIndex, world) {
    closeModals();
    winScreen.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    advancingLevel = false;
    loadLevel(levelIndex, world);
    if (!gameRunning) {
      gameRunning = true;
      requestAnimationFrame(loop);
    }
  }

  let celebrationTimeout = null;

  function showCelebrationModal(completedId) {
    closeModals();
    // Try custom image: assets/win-1.png (or .gif/.jpg) or assets/celebracion.png
    celImg.classList.add('hidden');
    celCanvas.classList.remove('hidden');
    S.drawCelebrationScene(celCtx, celCanvas.width, celCanvas.height, completedId);

    const candidates = [
      `./assets/win-${completedId}.gif`,
      `./assets/win-${completedId}.png`,
      `./assets/win-${completedId}.jpg`,
      './assets/celebracion.gif',
      './assets/celebracion.png',
      './assets/celebracion.jpg'
    ];
    let tried = 0;
    function tryNextImg() {
      if (tried >= candidates.length) return;
      const probe = new Image();
      const src = candidates[tried++];
      probe.onload = () => {
        celImg.src = src;
        celImg.classList.remove('hidden');
        celCanvas.classList.add('hidden');
      };
      probe.onerror = tryNextImg;
      probe.src = src;
    }
    tryNextImg();

    levelWinTitle.textContent = `Nivel ${completedId} completado`;
    levelWinSub.textContent = completedId >= LEVELS.length
      ? 'Terminaron todos los niveles.'
      : 'Pasando al siguiente nivel...';
    if (isHost && completedId < LEVELS.length) {
      btnNextLevel.classList.remove('hidden');
    } else {
      btnNextLevel.classList.add('hidden');
    }
    levelWinModal.classList.remove('hidden');
    playSound('unlock');
  }

  function advanceFromCelebration() {
    if (!isHost) return;
    if (celebrationTimeout) {
      clearTimeout(celebrationTimeout);
      celebrationTimeout = null;
    }
    if (currentLevelIdx >= LEVELS.length - 1) {
      levelWinModal.classList.add('hidden');
      sendNet({ type: 'game-won' });
      closeModals();
      gameScreen.classList.add('hidden');
      winScreen.classList.remove('hidden');
    } else {
      const nextIdx = currentLevelIdx + 1;
      const freshWorld = { unlockedDoors: {}, levers: {}, collectedStars: {} };
      advancingLevel = false;
      levelWinModal.classList.add('hidden');
      sendNet({ type: 'next-level', levelIndex: nextIdx, world: freshWorld });
      closeModals();
      loadLevel(nextIdx, freshWorld);
    }
  }

  btnNextLevel.addEventListener('click', advanceFromCelebration);

  function checkBothAtGoal() {
    if (!isHost || !gameRunning || advancingLevel) return;
    if (me.atGoal && partner.atGoal) {
      advancingLevel = true;
      const completedId = level.id;
      sendNet({ type: 'level-celebrate', completedLevelId: completedId });
      showCelebrationModal(completedId);
      celebrationTimeout = setTimeout(advanceFromCelebration, 3200);
    }
  }

  function sendChatMessage() {
    const text = (chatInput.value || '').trim().slice(0, 45);
    if (!text) {
      chatInput.blur();
      return;
    }
    me.chatText = text;
    me.chatTimer = 5.0;
    sendNet({ type: 'chat-msg', text });
    chatInput.value = '';
    chatInput.blur();
  }

  btnSendChat.addEventListener('click', sendChatMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendChatMessage();
    } else if (e.key === 'Escape') {
      chatInput.blur();
    }
  });

  // Lobby Events
  btnCreate.addEventListener('click', () => {
    lobbyError.textContent = '';
    btnCreate.disabled = true;
    const name = inputName.value.trim() || 'Daniel';
    roomCode = generateCode();
    isHost = true;
    mySlot = 1;

    if (peer) peer.destroy();
    peer = new Peer(PEER_PREFIX + roomCode, PEER_CONFIG);

    peer.on('open', () => {
      btnCreate.disabled = false;
      roomInfo = {
        code: roomCode,
        players: [{ slot: 1, name, cat: 'gray' }]
      };
      updateLobbyUI(roomInfo);
    });

    peer.on('connection', (incoming) => {
      setupConnection(incoming);
    });

    peer.on('error', (err) => {
      btnCreate.disabled = false;
      lobbyError.textContent = 'No se pudo crear la sala (' + err.type + '). Intenta de nuevo.';
    });
  });

  btnJoin.addEventListener('click', () => {
    lobbyError.textContent = '';
    const code = inputCode.value.trim().toUpperCase();
    if (!code) {
      lobbyError.textContent = 'Escribe el codigo de la sala.';
      return;
    }
    btnJoin.disabled = true;
    const name = inputName.value.trim() || 'Cami';
    roomCode = code;
    isHost = false;
    mySlot = 2;

    if (peer) peer.destroy();
    peer = new Peer(undefined, PEER_CONFIG);

    peer.on('open', () => {
      const outgoing = peer.connect(PEER_PREFIX + code, { reliable: true });
      setupConnection(outgoing);
      outgoing.on('open', () => {
        btnJoin.disabled = false;
        sendNet({ type: 'hello', name });
      });
    });

    peer.on('error', (err) => {
      btnJoin.disabled = false;
      lobbyError.textContent = err.type === 'peer-unavailable'
        ? 'No se encontro esa sala. Revisa el codigo.'
        : 'Error de conexion (' + err.type + ').';
    });
  });

  btnCopyLink.addEventListener('click', () => {
    const url = `${window.location.origin}${window.location.pathname}?sala=${roomCode}`;
    navigator.clipboard.writeText(url).then(() => {
      btnCopyLink.textContent = 'Enlace copiado';
      setTimeout(() => { btnCopyLink.textContent = 'Copiar enlace de invitacion'; }, 2000);
    }).catch(() => {
      lobbyError.textContent = url;
    });
  });

  btnSwapCat.addEventListener('click', () => {
    if (!isHost || !roomInfo) return;
    if (roomInfo.players.length === 1) {
      roomInfo.players[0].cat = roomInfo.players[0].cat === 'gray' ? 'pink' : 'gray';
    } else if (roomInfo.players.length === 2) {
      const tmp = roomInfo.players[0].cat;
      roomInfo.players[0].cat = roomInfo.players[1].cat;
      roomInfo.players[1].cat = tmp;
    }
    updateLobbyUI(roomInfo);
    sendNet({ type: 'room-updated', room: roomInfo });
  });

  btnStartGame.addEventListener('click', () => {
    if (!isHost) return;
    const freshWorld = { unlockedDoors: {}, levers: {}, collectedStars: {} };
    sendNet({ type: 'game-started', levelIndex: 0, world: freshWorld });
    startGameClient(0, freshWorld);
  });

  btnRestart.addEventListener('click', () => {
    const freshWorld = { unlockedDoors: {}, levers: {}, collectedStars: {} };
    closeModals();
    loadLevel(currentLevelIdx, freshWorld);
    sendNet({ type: 'restart-level' });
  });

  btnMute.addEventListener('click', () => {
    muted = !muted;
    btnMute.textContent = muted ? 'Sonido: Off' : 'Sonido: On';
  });

  btnEmote.addEventListener('click', () => {
    triggerEmote('<3');
  });

  btnPlayAgain.addEventListener('click', () => {
    if (!isHost) return;
    const freshWorld = { unlockedDoors: {}, levers: {}, collectedStars: {} };
    sendNet({ type: 'game-started', levelIndex: 0, world: freshWorld });
    startGameClient(0, freshWorld);
  });

  // Modals
  btnCloseSign.addEventListener('click', closeModals);
  btnCloseDoor.addEventListener('click', closeModals);
  btnSubmitDoor.addEventListener('click', submitDoorAnswer);
  doorAnswerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitDoorAnswer();
    if (e.key === 'Escape') closeModals();
  });

  function closeModals() {
    activeModal = null;
    currentDoorId = null;
    signModal.classList.add('hidden');
    doorModal.classList.add('hidden');
    doorFeedback.textContent = '';
    doorAnswerInput.value = '';
  }

  function openSign(signId) {
    const text = (CONTENT.signs && CONTENT.signs[signId]) || 'Mensaje del cartel.';
    signText.textContent = text;
    activeModal = 'sign';
    signModal.classList.remove('hidden');
  }

  function openDoor(doorId) {
    const data = CONTENT.doors && CONTENT.doors[doorId];
    if (!data) return;
    currentDoorId = doorId;
    doorQuestion.textContent = data.question;
    doorHint.textContent = data.hint ? `Pista: ${data.hint}` : '';
    doorFeedback.textContent = '';
    doorAnswerInput.value = '';
    activeModal = 'door';
    doorModal.classList.remove('hidden');
    setTimeout(() => doorAnswerInput.focus(), 40);
  }

  function submitDoorAnswer() {
    if (!currentDoorId) return;
    const data = CONTENT.doors && CONTENT.doors[currentDoorId];
    if (!data) return;

    const given = P.normalizeText(doorAnswerInput.value);
    const valid = (data.answers || []).some((ans) => P.normalizeText(ans) === given);

    if (valid) {
      playSound('unlock');
      worldState.unlockedDoors[currentDoorId] = true;
      sendNet({ type: 'unlock-door', doorId: currentDoorId });
      closeModals();
    } else {
      doorFeedback.textContent = 'Esa no es la respuesta, intenta otra vez.';
      doorAnswerInput.select();
    }
  }

  function triggerEmote(symbol) {
    me.emote = symbol;
    me.emoteTimer = 2.0;
    sendNet({ type: 'partner-emote', emote: symbol });
  }

  function updateLobbyUI(room) {
    roomInfo = room;
    joinPanel.classList.add('hidden');
    roomPanel.classList.remove('hidden');
    displayCode.textContent = room.code;

    playerListEl.innerHTML = '';
    room.players.forEach((p) => {
      const div = document.createElement('div');
      div.className = 'player-pill';
      const catLabel = p.cat === 'pink' ? 'Gatita Rosa' : 'Gatito Gris';
      div.textContent = `${p.name} (${catLabel})`;
      playerListEl.appendChild(div);

      if (p.slot === mySlot) {
        me.cat = p.cat;
        me.name = p.name;
      } else {
        partner.cat = p.cat;
        partner.name = p.name;
      }
    });

    if (room.players.length === 2) {
      waitingText.classList.add('hidden');
      btnStartGame.disabled = false;
      hudPartner.textContent = `Con: ${partner.name}`;
    } else {
      waitingText.classList.remove('hidden');
      btnStartGame.disabled = true;
    }
  }

  // Level Loading
  let level = LEVELS[0];
  let movingPlatStates = [];
  let springTimers = {};
  let camX = 0;

  function loadLevel(idx, world) {
    currentLevelIdx = idx;
    level = LEVELS[idx];
    worldState = world || { unlockedDoors: {}, levers: {}, collectedStars: {} };

    const sp = mySlot === 1 ? level.spawn1 : level.spawn2;
    const pSp = mySlot === 1 ? level.spawn2 : level.spawn1;

    me.x = sp.tx * P.TILE + 5;
    me.y = sp.ty * P.TILE + (P.TILE - P.PLAYER_H);
    me.vx = 0;
    me.vy = 0;
    me.atGoal = false;
    me.checkpoint = { x: me.x, y: me.y };

    partner.x = pSp.tx * P.TILE + 5;
    partner.y = pSp.ty * P.TILE + (P.TILE - P.PLAYER_H);
    partner.targetX = partner.x;
    partner.targetY = partner.y;
    partner.atGoal = false;

    movingPlatStates = level.movingPlatforms.map((mp) => ({
      ...mp,
      x: mp.tx1 * P.TILE,
      y: mp.ty1 * P.TILE,
      dx: 0,
      dy: 0,
      dir: 1,
      t: 0
    }));
    springTimers = {};
    camX = 0;

    hudLevel.textContent = `Nivel ${level.id}/10: ${level.name}`;
    if (roomInfo && roomInfo.players.length === 2) {
      hudPartner.textContent = `Con: ${partner.name}`;
    }
  }

  // Input Handling
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === chatInput) return;
    if (activeModal === 'door') return;
    if (activeModal === 'sign') {
      if (e.key === 'e' || e.key === 'E' || e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        closeModals();
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      if (!keys.jump) jumpPressedOnce = true;
      keys.jump = true;
      if (e.key === ' ') e.preventDefault();
    }
    if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
      handleInteract();
    }
    if (e.key === 'q' || e.key === 'Q') {
      triggerEmote('<3');
    }
    if (e.key === 'r' || e.key === 'R') {
      respawnAtCheckpoint();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keys.jump = false;
  });

  // Mobile touch buttons
  function bindTouch(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); onDown(); });
    el.addEventListener('pointerup', (e) => { e.preventDefault(); onUp(); });
    el.addEventListener('pointerleave', (e) => { e.preventDefault(); onUp(); });
  }
  bindTouch('touch-left', () => { keys.left = true; }, () => { keys.left = false; });
  bindTouch('touch-right', () => { keys.right = true; }, () => { keys.right = false; });
  bindTouch('touch-jump', () => { jumpPressedOnce = true; keys.jump = true; }, () => { keys.jump = false; });
  const touchInteract = document.getElementById('touch-interact');
  if (touchInteract) {
    touchInteract.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (activeModal === 'sign') closeModals();
      else handleInteract();
    });
  }

  function isTriggerActive(triggerId, dualTriggerId) {
    if (worldState.levers[triggerId]) return true;
    if (dualTriggerId && worldState.levers[dualTriggerId]) return true;
    // Check pressure plates (either player standing on it)
    for (const pl of level.plates) {
      if (pl.id === triggerId || pl.id === dualTriggerId) {
        const rect = { x: pl.tx * P.TILE + 4, y: pl.ty * P.TILE + 20, w: P.TILE - 8, h: 20 };
        if (P.rectsOverlap(me, rect) || P.rectsOverlap(partner, rect)) return true;
      }
    }
    return false;
  }

  function isPlatePressed(plate) {
    const rect = { x: plate.tx * P.TILE + 4, y: plate.ty * P.TILE + 20, w: P.TILE - 8, h: 20 };
    return P.rectsOverlap(me, rect) || P.rectsOverlap(partner, rect);
  }

  function getNearbySign() {
    for (const s of level.signs) {
      const rect = { x: s.tx * P.TILE - 12, y: s.ty * P.TILE - 10, w: P.TILE + 24, h: P.TILE + 14 };
      if (P.rectsOverlap(me, rect)) return s;
    }
    return null;
  }

  function getNearbyDoor() {
    for (const d of level.questionDoors) {
      if (worldState.unlockedDoors[d.id]) continue;
      const rect = {
        x: d.tx * P.TILE - 24,
        y: d.ty * P.TILE,
        w: P.TILE + 48,
        h: d.hTiles * P.TILE
      };
      if (P.rectsOverlap(me, rect)) return d;
    }
    return null;
  }

  function getNearbyLever() {
    for (const lv of level.levers) {
      const rect = { x: lv.tx * P.TILE - 10, y: lv.ty * P.TILE - 8, w: P.TILE + 20, h: P.TILE + 12 };
      if (P.rectsOverlap(me, rect)) return lv;
    }
    return null;
  }

  function handleInteract() {
    if (activeModal) return;
    const door = getNearbyDoor();
    if (door) {
      openDoor(door.id);
      return;
    }
    const lever = getNearbyLever();
    if (lever) {
      const nextVal = !worldState.levers[lever.id];
      worldState.levers[lever.id] = nextVal;
      playSound('unlock');
      sendNet({ type: 'toggle-lever', leverId: lever.id, active: nextVal });
      return;
    }
    const sign = getNearbySign();
    if (sign) {
      openSign(sign.id);
    }
  }

  function respawnAtCheckpoint() {
    me.x = me.checkpoint.x;
    me.y = me.checkpoint.y;
    me.vx = 0;
    me.vy = 0;
    me.onGround = false;
  }

  function getSolidRects() {
    const rects = [];
    const rows = level.grid;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        if (rows[r][c] === '#') {
          rects.push({ x: c * P.TILE, y: r * P.TILE, w: P.TILE, h: P.TILE, type: 'solid' });
        } else if (rows[r][c] === '=') {
          rects.push({ x: c * P.TILE, y: r * P.TILE, w: P.TILE, h: 12, type: 'oneway' });
        }
      }
    }

    for (const br of level.bridges) {
      if (isTriggerActive(br.triggerId, br.dualTriggerId)) {
        rects.push({
          x: br.tx * P.TILE,
          y: br.ty * P.TILE,
          w: br.wTiles * P.TILE,
          h: 14,
          type: 'solid'
        });
      }
    }

    for (const g of level.gates) {
      if (!isTriggerActive(g.triggerId, g.dualTriggerId)) {
        rects.push({
          x: g.tx * P.TILE + 10,
          y: g.ty * P.TILE,
          w: P.TILE - 20,
          h: g.hTiles * P.TILE,
          type: 'solid'
        });
      }
    }

    for (const d of level.questionDoors) {
      if (!worldState.unlockedDoors[d.id]) {
        rects.push({
          x: d.tx * P.TILE + 4,
          y: d.ty * P.TILE,
          w: P.TILE - 8,
          h: d.hTiles * P.TILE,
          type: 'solid'
        });
      }
    }

    return rects;
  }

  // Main Physics & Render Loop
  let lastTime = performance.now();
  let accumulator = 0;
  let elapsedTime = 0;
  let netTimer = 0;
  const FIXED_DT = 1 / 60;

  function loop(now) {
    const frameDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsedTime += frameDt;
    accumulator += frameDt;

    while (accumulator >= FIXED_DT) {
      updatePhysics(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render();

    netTimer += frameDt;
    if (netTimer >= 0.033) {
      netTimer = 0;
      sendNet({
        type: 'player-state',
        x: Math.round(me.x * 10) / 10,
        y: Math.round(me.y * 10) / 10,
        vx: Math.round(me.vx),
        vy: Math.round(me.vy),
        facing: me.facing,
        onGround: me.onGround,
        atGoal: me.atGoal
      });
      checkBothAtGoal();
    }

    if (gameRunning) requestAnimationFrame(loop);
  }

  function updatePhysics(dt) {
    // Update moving platforms
    for (const mp of movingPlatStates) {
      const x1 = mp.tx1 * P.TILE;
      const y1 = mp.ty1 * P.TILE;
      const x2 = mp.tx2 * P.TILE;
      const y2 = mp.ty2 * P.TILE;
      const dist = Math.hypot(x2 - x1, y2 - y1) || 1;
      const prevX = mp.x;
      const prevY = mp.y;

      mp.t += (mp.speed / dist) * dt * mp.dir;
      if (mp.t >= 1) { mp.t = 1; mp.dir = -1; }
      if (mp.t <= 0) { mp.t = 0; mp.dir = 1; }

      mp.x = x1 + (x2 - x1) * mp.t;
      mp.y = y1 + (y2 - y1) * mp.t;
      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;
    }

    // Smooth partner interpolation
    partner.x += (partner.targetX - partner.x) * 0.35;
    partner.y += (partner.targetY - partner.y) * 0.35;

    if (me.emoteTimer > 0) me.emoteTimer -= dt;
    if (partner.emoteTimer > 0) partner.emoteTimer -= dt;
    if (me.chatTimer > 0) me.chatTimer -= dt;
    if (partner.chatTimer > 0) partner.chatTimer -= dt;
    for (const k of Object.keys(springTimers)) {
      if (springTimers[k] > 0) springTimers[k] -= dt;
    }

    // Freeze player input while modal is open
    if (activeModal) {
      me.vx = 0;
      return;
    }

    // Horizontal movement
    let moveDir = 0;
    if (keys.left) moveDir -= 1;
    if (keys.right) moveDir += 1;
    me.vx = moveDir * P.MOVE_SPEED;
    if (moveDir !== 0) me.facing = moveDir;

    // Coyote & jump buffer
    if (me.onGround) me.coyoteTimer = P.COYOTE_TIME;
    else me.coyoteTimer = Math.max(0, me.coyoteTimer - dt);

    if (jumpPressedOnce) {
      me.jumpBuffer = P.JUMP_BUFFER;
      jumpPressedOnce = false;
    } else {
      me.jumpBuffer = Math.max(0, me.jumpBuffer - dt);
    }

    if (me.jumpBuffer > 0 && me.coyoteTimer > 0) {
      me.vy = P.JUMP_VEL;
      me.onGround = false;
      me.coyoteTimer = 0;
      me.jumpBuffer = 0;
      playSound('jump');
    }

    // Gravity
    me.vy = Math.min(P.MAX_FALL, me.vy + P.GRAVITY * dt);

    const solids = getSolidRects();
    const levelW = level.grid[0].length * P.TILE;
    const levelH = level.grid.length * P.TILE;

    // Move X
    me.x += me.vx * dt;
    if (me.x < 0) me.x = 0;
    if (me.x + me.w > levelW) me.x = levelW - me.w;

    for (const s of solids) {
      if (s.type === 'solid' && P.rectsOverlap(me, s)) {
        if (me.vx > 0) me.x = s.x - me.w;
        else if (me.vx < 0) me.x = s.x + s.w;
      }
    }

    // Move Y
    const prevBottom = me.y + me.h;
    me.y += me.vy * dt;
    me.onGround = false;

    for (const s of solids) {
      if (!P.rectsOverlap(me, s)) continue;
      if (s.type === 'oneway') {
        if (me.vy >= 0 && prevBottom <= s.y + 8) {
          me.y = s.y - me.h;
          me.vy = 0;
          me.onGround = true;
        }
      } else {
        if (me.vy > 0) {
          me.y = s.y - me.h;
          me.vy = 0;
          me.onGround = true;
        } else if (me.vy < 0) {
          me.y = s.y + s.h;
          me.vy = 0;
        }
      }
    }

    // Moving platforms (one-way top riding)
    for (const mp of movingPlatStates) {
      const mpRect = { x: mp.x, y: mp.y, w: mp.wTiles * P.TILE, h: 16 };
      if (me.vy >= 0 && prevBottom <= mp.y + 10 && P.rectsOverlap(me, mpRect)) {
        me.y = mp.y - me.h;
        me.vy = 0;
        me.onGround = true;
        me.x += mp.dx;
      }
    }

    // Head-boost: standing on partner's head!
    const partnerHead = { x: partner.x + 2, y: partner.y, w: partner.w - 4, h: 12 };
    if (me.vy >= 0 && prevBottom <= partner.y + 12 && P.rectsOverlap(me, partnerHead)) {
      me.y = partner.y - me.h;
      me.vy = 0;
      me.onGround = true;
    }

    // Springs
    level.springs.forEach((sp, idx) => {
      const spRect = { x: sp.tx * P.TILE + 4, y: sp.ty * P.TILE + 20, w: P.TILE - 8, h: 20 };
      if (me.vy >= 0 && P.rectsOverlap(me, spRect)) {
        me.vy = P.SPRING_VEL;
        me.onGround = false;
        springTimers[idx] = 0.2;
        playSound('spring');
      }
    });

    // Checkpoints
    for (const cp of level.checkpoints) {
      const cpRect = { x: cp.tx * P.TILE, y: cp.ty * P.TILE - 20, w: P.TILE, h: P.TILE + 20 };
      if (P.rectsOverlap(me, cpRect)) {
        me.checkpoint = { x: cp.tx * P.TILE + 5, y: cp.ty * P.TILE + (P.TILE - P.PLAYER_H) };
      }
    }

    // Collect stars/hearts
    for (const st of level.stars) {
      if (worldState.collectedStars[st.id]) continue;
      const stRect = { x: st.tx * P.TILE + 6, y: st.ty * P.TILE + 6, w: P.TILE - 12, h: P.TILE - 12 };
      if (P.rectsOverlap(me, stRect)) {
        worldState.collectedStars[st.id] = true;
        playSound('star');
        sendNet({ type: 'collect-star', starId: st.id });
      }
    }

    // Hazards (spikes & water unless covered by active bridge)
    const rows = level.grid;
    const minC = Math.max(0, Math.floor((me.x + 4) / P.TILE));
    const maxC = Math.min(rows[0].length - 1, Math.floor((me.x + me.w - 4) / P.TILE));
    const minR = Math.max(0, Math.floor((me.y + 4) / P.TILE));
    const maxR = Math.min(rows.length - 1, Math.floor((me.y + me.h - 2) / P.TILE));

    let hitHazard = false;
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const ch = rows[r][c];
        if (ch === '^' || ch === '~') {
          const coveredByBridge = level.bridges.some((br) =>
            r === br.ty &&
            c >= br.tx &&
            c < br.tx + br.wTiles &&
            isTriggerActive(br.triggerId, br.dualTriggerId)
          );
          if (!coveredByBridge) {
            hitHazard = true;
          }
        }
      }
    }
    if (hitHazard || me.y > levelH + 40) {
      respawnAtCheckpoint();
    }

    // Goal check
    const goalRect = {
      x: level.goal.tx * P.TILE - 8,
      y: level.goal.ty * P.TILE - 20,
      w: P.TILE + 16,
      h: P.TILE + 20
    };
    me.atGoal = P.rectsOverlap(me, goalRect);

    // Update HUD stars
    const totalStars = level.stars.length;
    const gotStars = level.stars.filter((s) => worldState.collectedStars[s.id]).length;
    hudStars.textContent = `Corazones: ${gotStars}/${totalStars}`;

    // Camera follow
    const targetCamX = Math.max(0, Math.min(levelW - canvas.width, me.x - canvas.width * 0.4));
    camX += (targetCamX - camX) * 0.14;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Parallax Background
    S.drawBackground(ctx, canvas.width, canvas.height, camX, level.theme, elapsedTime);

    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    // Grid tiles
    const rows = level.grid;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch !== '.') {
          S.drawTile(ctx, ch, c * P.TILE, r * P.TILE, P.TILE, level.theme, elapsedTime);
        }
      }
    }

    // Checkpoints (little cute flag)
    for (const cp of level.checkpoints) {
      const active = me.checkpoint.x === cp.tx * P.TILE + 5;
      ctx.fillStyle = '#8d5b4c';
      ctx.fillRect(cp.tx * P.TILE + 18, cp.ty * P.TILE + 4, 4, 36);
      ctx.fillStyle = active ? '#72efdd' : '#ffb3c6';
      ctx.beginPath();
      ctx.moveTo(cp.tx * P.TILE + 22, cp.ty * P.TILE + 6);
      ctx.lineTo(cp.tx * P.TILE + 38, cp.ty * P.TILE + 13);
      ctx.lineTo(cp.tx * P.TILE + 22, cp.ty * P.TILE + 20);
      ctx.closePath();
      ctx.fill();
    }

    // Bridges
    for (const br of level.bridges) {
      S.drawBridge(
        ctx,
        br.tx * P.TILE,
        br.ty * P.TILE,
        br.wTiles * P.TILE,
        14,
        br.color,
        isTriggerActive(br.triggerId, br.dualTriggerId)
      );
    }

    // Gates
    for (const g of level.gates) {
      S.drawGate(
        ctx,
        g.tx * P.TILE,
        g.ty * P.TILE,
        P.TILE,
        g.hTiles * P.TILE,
        g.color,
        isTriggerActive(g.triggerId, g.dualTriggerId)
      );
    }

    // Plates
    for (const pl of level.plates) {
      S.drawPlate(ctx, pl.tx * P.TILE, pl.ty * P.TILE, P.TILE, pl.color, isPlatePressed(pl));
    }

    // Levers
    const nearLever = getNearbyLever();
    for (const lv of level.levers) {
      S.drawLever(
        ctx,
        lv.tx * P.TILE,
        lv.ty * P.TILE,
        P.TILE,
        lv.color,
        Boolean(worldState.levers[lv.id]),
        nearLever && nearLever.id === lv.id
      );
    }

    // Springs
    level.springs.forEach((sp, idx) => {
      S.drawSpring(ctx, sp.tx * P.TILE, sp.ty * P.TILE, P.TILE, springTimers[idx] || 0);
    });

    // Moving platforms
    for (const mp of movingPlatStates) {
      S.drawMovingPlatform(ctx, mp.x, mp.y, mp.wTiles * P.TILE, level.theme);
    }

    // Glowing signs
    const nearSign = getNearbySign();
    for (const s of level.signs) {
      S.drawGlowingSign(
        ctx,
        s.tx * P.TILE,
        s.ty * P.TILE,
        P.TILE,
        nearSign && nearSign.id === s.id,
        elapsedTime
      );
    }

    // Question Doors
    const nearDoor = getNearbyDoor();
    for (const d of level.questionDoors) {
      S.drawQuestionDoor(
        ctx,
        d.tx * P.TILE,
        d.ty * P.TILE,
        P.TILE,
        d.hTiles * P.TILE,
        Boolean(worldState.unlockedDoors[d.id]),
        nearDoor && nearDoor.id === d.id,
        elapsedTime
      );
    }

    // Stars/Hearts
    for (const st of level.stars) {
      if (!worldState.collectedStars[st.id]) {
        S.drawStar(ctx, st.tx * P.TILE, st.ty * P.TILE, P.TILE, elapsedTime);
      }
    }

    // Goal Arch
    const countAtGoal = (me.atGoal ? 1 : 0) + (partner.atGoal ? 1 : 0);
    S.drawGoal(ctx, level.goal.tx * P.TILE, level.goal.ty * P.TILE, P.TILE, countAtGoal, elapsedTime);

    // Draw Partner Cat & My Cat
    S.drawCat(ctx, partner, elapsedTime);
    S.drawCat(ctx, me, elapsedTime);

    ctx.restore();
  }
})();
