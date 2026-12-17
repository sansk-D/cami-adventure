window.GameSprites = (function () {
  // Optional custom character images (drop assets/p1.png or assets/p2.png to override)
  const customSprites = {
    gray: new Image(),
    pink: new Image()
  };
  customSprites.gray.src = './assets/p1.png';
  customSprites.pink.src = './assets/p2.png';

  const THEMES = {
    meadow: {
      skyTop: '#a8e6ff',
      skyBot: '#eaf9ff',
      hillBack: '#9be0a8',
      hillFront: '#7cd08c',
      blockTop: '#6ec973',
      blockBody: '#c68b59',
      blockDark: '#a86e40',
      water: '#5ec8f2',
      accent: '#fff59d',
      stars: false,
      petals: false
    },
    blossom: {
      skyTop: '#ffd6e8',
      skyBot: '#fff4f8',
      hillBack: '#f4b6d2',
      hillFront: '#e89ec0',
      blockTop: '#f48fb1',
      blockBody: '#b57c6a',
      blockDark: '#966150',
      water: '#7ec8f2',
      accent: '#ffccd5',
      stars: false,
      petals: true
    },
    forest: {
      skyTop: '#b7e4c7',
      skyBot: '#e9f7ef',
      hillBack: '#74c69d',
      hillFront: '#52b788',
      blockTop: '#40916c',
      blockBody: '#8d6e63',
      blockDark: '#6d4c41',
      water: '#4fc3f7',
      accent: '#d8f3dc',
      stars: false,
      petals: false
    },
    sunset: {
      skyTop: '#ff9e7d',
      skyBot: '#ffe29a',
      hillBack: '#f78fb3',
      hillFront: '#e66767',
      blockTop: '#f3a683',
      blockBody: '#d18861',
      blockDark: '#b06944',
      water: '#54a0ff',
      accent: '#fff0a5',
      stars: false,
      petals: false
    },
    clouds: {
      skyTop: '#90dbf4',
      skyBot: '#f1faff',
      hillBack: '#d8ecff',
      hillFront: '#ffffff',
      blockTop: '#ffffff',
      blockBody: '#cfe8ff',
      blockDark: '#a8d0f5',
      water: '#64b5f6',
      accent: '#ffd6e0',
      stars: false,
      petals: false
    },
    starry: {
      skyTop: '#1d2d50',
      skyBot: '#465881',
      hillBack: '#2d3e66',
      hillFront: '#384c7a',
      blockTop: '#7f8ff0',
      blockBody: '#4a548c',
      blockDark: '#363e6e',
      water: '#4ea8de',
      accent: '#ffe66d',
      stars: true,
      petals: false
    },
    candy: {
      skyTop: '#ffc8dd',
      skyBot: '#fff0f6',
      hillBack: '#ffafcc',
      hillFront: '#f284b6',
      blockTop: '#ff85a1',
      blockBody: '#f4d3b8',
      blockDark: '#e2b693',
      water: '#72efdd',
      accent: '#fff3b0',
      stars: false,
      petals: true
    },
    night: {
      skyTop: '#1b1b3a',
      skyBot: '#3a3a6a',
      hillBack: '#2b2b52',
      hillFront: '#3d3d70',
      blockTop: '#6c63ff',
      blockBody: '#454372',
      blockDark: '#302e54',
      water: '#48bfe3',
      accent: '#c8ffbe',
      stars: true,
      petals: false
    },
    tower: {
      skyTop: '#a2d2ff',
      skyBot: '#fde2e4',
      hillBack: '#cdb4db',
      hillFront: '#b89ec9',
      blockTop: '#bde0fe',
      blockBody: '#9d8189',
      blockDark: '#7d626a',
      water: '#64dfdf',
      accent: '#fff1e6',
      stars: false,
      petals: false
    },
    garden: {
      skyTop: '#ffcad4',
      skyBot: '#fefae0',
      hillBack: '#b5e48c',
      hillFront: '#99d98c',
      blockTop: '#76c893',
      blockBody: '#d4a373',
      blockDark: '#b58456',
      water: '#48cae4',
      accent: '#ffd166',
      stars: false,
      petals: true
    }
  };

  const COLOR_MAP = {
    pink: { main: '#ff6b9d', light: '#ffb3cc', dark: '#d9487b' },
    blue: { main: '#4ea8de', light: '#a9def9', dark: '#2d7fb3' },
    gold: { main: '#ffb703', light: '#ffe082', dark: '#d99200' }
  };

  function drawBackground(ctx, width, height, camX, themeName, time) {
    const t = THEMES[themeName] || THEMES.meadow;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, t.skyTop);
    grad.addColorStop(1, t.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Sun or Moon
    ctx.save();
    if (t.stars) {
      ctx.fillStyle = '#fff6b3';
      ctx.beginPath();
      ctx.arc(width - 110, 80, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t.skyTop;
      ctx.beginPath();
      ctx.arc(width - 98, 72, 24, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      for (let i = 0; i < 35; i++) {
        const sx = ((i * 173) % width);
        const sy = ((i * 97) % (height * 0.65));
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i));
        ctx.fillStyle = `rgba(255, 250, 200, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 2) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(255, 244, 179, 0.85)';
      ctx.beginPath();
      ctx.arc(width - 100, 75, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 244, 179, 0.25)';
      ctx.beginPath();
      ctx.arc(width - 100, 75, 48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Fluffy clouds (parallax)
    ctx.save();
    ctx.fillStyle = t.stars ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.78)';
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 230 - camX * 0.15 + time * 8) % (width + 220)) - 110;
      const cy = 55 + (i % 3) * 42;
      drawCloud(ctx, cx, cy, 0.85 + (i % 2) * 0.25);
    }
    ctx.restore();

    // Back hills (parallax 0.25)
    ctx.fillStyle = t.hillBack;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 40; x += 20) {
      const wx = x + camX * 0.25;
      const y = height - 110 - Math.sin(wx * 0.004) * 38 - Math.cos(wx * 0.009) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Front hills (parallax 0.45)
    ctx.fillStyle = t.hillFront;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 40; x += 20) {
      const wx = x + camX * 0.45;
      const y = height - 65 - Math.sin(wx * 0.006 + 1.5) * 26 - Math.cos(wx * 0.011) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Drifting blossom petals
    if (t.petals) {
      ctx.fillStyle = 'rgba(255, 183, 213, 0.75)';
      for (let i = 0; i < 16; i++) {
        const px = ((i * 137 + time * (18 + (i % 4) * 6)) % (width + 40)) - 20;
        const py = ((i * 89 + time * (22 + (i % 3) * 8)) % height);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time + i);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawCloud(ctx, x, y, scale) {
    ctx.beginPath();
    ctx.arc(x, y, 22 * scale, 0, Math.PI * 2);
    ctx.arc(x + 22 * scale, y - 8 * scale, 26 * scale, 0, Math.PI * 2);
    ctx.arc(x + 48 * scale, y, 20 * scale, 0, Math.PI * 2);
    ctx.arc(x + 24 * scale, y + 6 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTile(ctx, ch, x, y, size, themeName, time) {
    const t = THEMES[themeName] || THEMES.meadow;
    if (ch === '#') {
      ctx.fillStyle = t.blockBody;
      ctx.fillRect(x, y, size, size);
      // subtle brick/soil detail
      ctx.fillStyle = t.blockDark;
      ctx.fillRect(x + 4, y + 18, 10, 5);
      ctx.fillRect(x + 22, y + 28, 12, 5);
      // cute top grass/icing layer
      ctx.fillStyle = t.blockTop;
      ctx.fillRect(x, y, size, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x + 2, y + 2, size - 4, 3);
    } else if (ch === '=') {
      ctx.fillStyle = t.blockDark;
      roundRect(ctx, x, y, size, 12, 5, true);
      ctx.fillStyle = t.blockTop;
      roundRect(ctx, x, y, size, 8, 4, true);
    } else if (ch === '^') {
      ctx.fillStyle = '#e63946';
      for (let i = 0; i < 2; i++) {
        const sx = x + i * (size / 2);
        ctx.beginPath();
        ctx.moveTo(sx + 2, y + size);
        ctx.lineTo(sx + size / 4, y + 12);
        ctx.lineTo(sx + size / 2 - 2, y + size);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffccd5';
        ctx.beginPath();
        ctx.moveTo(sx + size / 4, y + 12);
        ctx.lineTo(sx + size / 4 + 3, y + 24);
        ctx.lineTo(sx + size / 4 - 2, y + 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e63946';
      }
    } else if (ch === '~') {
      ctx.fillStyle = t.water;
      const wave = Math.sin(time * 4 + x * 0.08) * 3;
      ctx.fillRect(x, y + 8 + wave, size, size - 8 - wave);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(x + 4, y + 10 + wave, size - 12, 3);
    }
  }

  function drawGlowingSign(ctx, x, y, size, nearby, time) {
    const cx = x + size / 2;
    const pulse = 0.65 + 0.35 * Math.sin(time * 4);

    // Warm golden glow aura
    ctx.save();
    const grad = ctx.createRadialGradient(cx, y + 16, 4, cx, y + 16, 30 + pulse * 8);
    grad.addColorStop(0, `rgba(255, 224, 102, ${(0.55 * pulse).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, y + 16, 38, 0, Math.PI * 2);
    ctx.fill();

    // Post
    ctx.fillStyle = '#8d5b4c';
    ctx.fillRect(cx - 3, y + 22, 6, 18);

    // Signboard
    ctx.fillStyle = '#f4c983';
    ctx.strokeStyle = nearby ? '#fff3b0' : '#a46b3e';
    ctx.lineWidth = nearby ? 3 : 2;
    roundRect(ctx, cx - 16, y + 4, 32, 22, 5, true, true);

    // Text lines on sign
    ctx.fillStyle = '#8d5b4c';
    ctx.fillRect(cx - 10, y + 10, 20, 2.5);
    ctx.fillRect(cx - 10, y + 16, 14, 2.5);

    // Sparkle dots
    for (let i = 0; i < 3; i++) {
      const ang = time * 2.2 + i * 2.1;
      const sx = cx + Math.cos(ang) * 18;
      const sy = y + 14 + Math.sin(ang * 1.3) * 12;
      ctx.fillStyle = '#fff9c4';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (nearby) {
      drawPromptBadge(ctx, cx, y - 10, 'E: Leer');
    }
    ctx.restore();
  }

  function drawQuestionDoor(ctx, x, y, w, h, unlocked, nearby, time) {
    ctx.save();
    if (unlocked) {
      // Open arch outline
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      roundRect(ctx, x + 4, y + 4, w - 8, h - 4, 12, true);
      ctx.strokeStyle = '#9be0a8';
      ctx.lineWidth = 3;
      roundRect(ctx, x + 4, y + 4, w - 8, h - 4, 12, false, true);
      ctx.restore();
      return;
    }

    // Closed locked door
    ctx.fillStyle = '#7f5539';
    roundRect(ctx, x + 2, y, w - 4, h, 10, true);
    ctx.fillStyle = '#b08968';
    roundRect(ctx, x + 6, y + 6, w - 12, h - 10, 7, true);

    // Question lock badge
    const pulse = 1 + 0.06 * Math.sin(time * 5);
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9c6644';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5c3a21';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 1);
    ctx.restore();

    if (nearby && !unlocked) {
      drawPromptBadge(ctx, x + w / 2, y - 10, 'E: Responder');
    }
  }

  function drawPlate(ctx, x, y, size, colorName, pressed) {
    const c = COLOR_MAP[colorName] || COLOR_MAP.pink;
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(x + 4, y + size - 6, size - 8, 6);
    ctx.fillStyle = pressed ? c.light : c.main;
    const h = pressed ? 4 : 9;
    roundRect(ctx, x + 6, y + size - 6 - h, size - 12, h, 3, true);
  }

  function drawLever(ctx, x, y, size, colorName, active, nearby) {
    const c = COLOR_MAP[colorName] || COLOR_MAP.blue;
    const cx = x + size / 2;
    const baseY = y + size;
    ctx.fillStyle = '#6c757d';
    roundRect(ctx, cx - 12, baseY - 8, 24, 8, 3, true);

    ctx.save();
    ctx.translate(cx, baseY - 6);
    ctx.rotate(active ? 0.55 : -0.55);
    ctx.fillStyle = '#495057';
    ctx.fillRect(-3, -24, 6, 24);
    ctx.fillStyle = active ? c.light : c.main;
    ctx.beginPath();
    ctx.arc(0, -25, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (nearby) {
      drawPromptBadge(ctx, cx, y - 6, 'E: Palanca');
    }
  }

  function drawBridge(ctx, x, y, w, h, colorName, active) {
    const c = COLOR_MAP[colorName] || COLOR_MAP.pink;
    ctx.save();
    if (active) {
      ctx.fillStyle = c.main;
      roundRect(ctx, x, y, w, 14, 5, true);
      ctx.fillStyle = c.light;
      ctx.fillRect(x + 4, y + 3, w - 8, 4);
    } else {
      ctx.strokeStyle = c.main;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(x + 2, y + 2, w - 4, 10);
    }
    ctx.restore();
  }

  function drawGate(ctx, x, y, w, h, colorName, open) {
    const c = COLOR_MAP[colorName] || COLOR_MAP.gold;
    ctx.save();
    if (open) {
      ctx.strokeStyle = c.light;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(x + 12, y + 2, w - 24, h - 4);
    } else {
      ctx.fillStyle = c.dark;
      roundRect(ctx, x + 10, y, w - 20, h, 6, true);
      ctx.fillStyle = c.main;
      for (let py = y + 8; py < y + h - 8; py += 16) {
        ctx.fillRect(x + 13, py, w - 26, 8);
      }
    }
    ctx.restore();
  }

  function drawSpring(ctx, x, y, size, bounceTimer) {
    const squish = bounceTimer > 0 ? 6 : 0;
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x + 10, y + size - 10 + squish, size - 20, 10 - squish);
    ctx.fillStyle = '#ff6b9d';
    roundRect(ctx, x + 4, y + size - 18 + squish, size - 8, 10, 5, true);
    ctx.fillStyle = '#ffc2d6';
    ctx.fillRect(x + 8, y + size - 16 + squish, size - 16, 3);
  }

  function drawMovingPlatform(ctx, x, y, w, themeName) {
    const t = THEMES[themeName] || THEMES.meadow;
    ctx.fillStyle = t.blockDark;
    roundRect(ctx, x, y, w, 16, 6, true);
    ctx.fillStyle = t.blockTop;
    roundRect(ctx, x, y, w, 10, 5, true);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x + 6, y + 3, w - 12, 3);
  }

  function drawStar(ctx, x, y, size, time) {
    const cx = x + size / 2;
    const cy = y + size / 2 + Math.sin(time * 4 + x) * 4;
    ctx.save();
    ctx.translate(cx, cy);
    // Cute floating heart
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-11, -2, -10, -11, -4, -11);
    ctx.bezierCurveTo(-1, -11, 0, -8, 0, -7);
    ctx.bezierCurveTo(0, -8, 1, -11, 4, -11);
    ctx.bezierCurveTo(10, -11, 11, -2, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.arc(-4, -6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGoal(ctx, x, y, size, countAtGoal, time) {
    const cx = x + size / 2;
    const bot = y + size;
    ctx.save();
    // Glowing arch
    const glow = countAtGoal > 0 ? 0.55 : 0.25;
    ctx.fillStyle = `rgba(255, 224, 130, ${glow})`;
    ctx.beginPath();
    ctx.arc(cx, bot - 26, 30 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.fill();

    // Arch frame
    ctx.strokeStyle = '#ff9ebb';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, bot - 24, 22, Math.PI, 0);
    ctx.lineTo(cx + 22, bot);
    ctx.moveTo(cx - 22, bot - 24);
    ctx.lineTo(cx - 22, bot);
    ctx.stroke();

    // Heart at top
    ctx.fillStyle = countAtGoal === 2 ? '#ffd166' : '#ff4d6d';
    ctx.beginPath();
    ctx.arc(cx - 4, bot - 48, 5, 0, Math.PI * 2);
    ctx.arc(cx + 4, bot - 48, 5, 0, Math.PI * 2);
    ctx.moveTo(cx - 8.5, bot - 46);
    ctx.lineTo(cx, bot - 38);
    ctx.lineTo(cx + 8.5, bot - 46);
    ctx.fill();

    drawPromptBadge(ctx, cx, bot - 66, `Meta (${countAtGoal}/2)`);
    ctx.restore();
  }

  // Cute Pusheen-inspired Chubby Cat Sprite! (or custom assets/p1.png & assets/p2.png)
  function drawCat(ctx, p, time) {
    const cx = p.x + p.w / 2;
    const bot = p.y + p.h;
    const isPink = p.cat === 'pink';
    const customImg = isPink ? customSprites.pink : customSprites.gray;

    if (customImg && customImg.complete && customImg.naturalWidth > 0) {
      ctx.save();
      ctx.translate(cx, bot);
      ctx.scale(p.facing, 1);
      ctx.drawImage(customImg, -20, -40, 40, 40);
      ctx.restore();

      // Name tag & chat bubble still render below!
      if (p.name) {
        ctx.save();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(p.name).width + 10;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        roundRect(ctx, cx - tw / 2, p.y - 20, tw, 15, 6, true);
        ctx.fillStyle = '#3d3447';
        ctx.fillText(p.name, cx, p.y - 9);
        ctx.restore();
      }
      if (p.chatText && p.chatTimer > 0) {
        ctx.save();
        ctx.font = '600 12px sans-serif';
        const msg = p.chatText;
        const bw = Math.max(46, ctx.measureText(msg).width + 18);
        const bh = 26;
        const bx = cx - bw / 2;
        const by = p.y - 54;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ff8fab';
        ctx.lineWidth = 2;
        roundRect(ctx, bx, by, bw, bh, 10, true, true);
        ctx.fillStyle = '#3d3447';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg, cx, by + bh / 2 + 1);
        ctx.restore();
      }
      return;
    }

    const bodyColor = isPink ? '#ffd6e7' : '#d8d5db';
    const shadeColor = isPink ? '#f7b2cf' : '#b8b3be';
    const earInner = isPink ? '#ff8fab' : '#f4acb7';
    const stripeColor = isPink ? '#f284b6' : '#8d8794';

    // Walk bounce
    const walking = Math.abs(p.vx) > 10 && p.onGround;
    const bob = walking ? Math.abs(Math.sin(time * 14)) * 3 : Math.sin(time * 3) * 1;
    const squashX = !p.onGround ? 0.92 : 1;
    const squashY = !p.onGround ? 1.08 : 1;

    ctx.save();
    ctx.translate(cx, bot);
    ctx.scale(p.facing * squashX, squashY);

    // Tail (wagging behind)
    const tailWag = Math.sin(time * 6) * 0.25;
    ctx.save();
    ctx.translate(-12, -10 - bob);
    ctx.rotate(tailWag);
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-11, -4, -13, -12);
    ctx.stroke();
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, -3);
    ctx.lineTo(-10, -7);
    ctx.stroke();
    ctx.restore();

    // Little stubby legs
    const legSwing = walking ? Math.sin(time * 14) * 4 : 0;
    ctx.fillStyle = shadeColor;
    roundRect(ctx, -10 + legSwing, -8, 7, 8, 3, true);
    roundRect(ctx, 3 - legSwing, -8, 7, 8, 3, true);

    // Chubby Pusheen bean body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -17 - bob, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle bottom belly shadow
    ctx.fillStyle = shadeColor;
    ctx.beginPath();
    ctx.ellipse(0, -10 - bob, 13, 5, 0, 0, Math.PI);
    ctx.fill();

    // Ears
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-11, -26 - bob);
    ctx.lineTo(-13, -36 - bob);
    ctx.lineTo(-4, -30 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(4, -30 - bob);
    ctx.lineTo(12, -36 - bob);
    ctx.lineTo(12, -26 - bob);
    ctx.closePath();
    ctx.fill();

    // Pink ear insides
    ctx.fillStyle = earInner;
    ctx.beginPath();
    ctx.moveTo(-10, -28 - bob);
    ctx.lineTo(-11, -33 - bob);
    ctx.lineTo(-6, -29 - bob);
    ctx.closePath();
    ctx.fill();

    // Forehead stripes (gray cat) or cute bow (pink cat)
    if (isPink) {
      // Cute pink/red bow on ear
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(8, -32 - bob, 3.5, 0, Math.PI * 2);
      ctx.arc(13, -31 - bob, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff0f3';
      ctx.beginPath();
      ctx.arc(10.5, -31.5 - bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = stripeColor;
      roundRect(ctx, -3, -30 - bob, 2.5, 5, 1, true);
      roundRect(ctx, 1.5, -30 - bob, 2.5, 5, 1, true);
      // Cute mint scarf
      ctx.fillStyle = '#72efdd';
      roundRect(ctx, -12, -13 - bob, 24, 5, 2.5, true);
    }

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 130, 169, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-5, -18 - bob, 3, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -18 - bob, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (blink every ~4s)
    const blink = (time % 4) > 3.88;
    ctx.fillStyle = '#2b2d42';
    if (blink) {
      ctx.fillRect(-3, -22 - bob, 4, 1.5);
      ctx.fillRect(6, -22 - bob, 4, 1.5);
    } else {
      ctx.beginPath();
      ctx.arc(-1, -22 - bob, 2.1, 0, Math.PI * 2);
      ctx.arc(8, -22 - bob, 2.1, 0, Math.PI * 2);
      ctx.fill();
      // Eye shine
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-1.5, -22.7 - bob, 0.8, 0, Math.PI * 2);
      ctx.arc(7.5, -22.7 - bob, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute :3 mouth
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(1.5, -19.5 - bob, 2, 0, Math.PI);
    ctx.arc(5.5, -19.5 - bob, 2, 0, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#6c757d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, -20 - bob);
    ctx.lineTo(-14, -21 - bob);
    ctx.moveTo(-9, -18 - bob);
    ctx.lineTo(-14, -18 - bob);
    ctx.moveTo(12, -20 - bob);
    ctx.lineTo(17, -21 - bob);
    ctx.moveTo(12, -18 - bob);
    ctx.lineTo(17, -18 - bob);
    ctx.stroke();

    ctx.restore();

    // Name tag above head
    if (p.name) {
      ctx.save();
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(p.name).width + 10;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      roundRect(ctx, cx - tw / 2, p.y - 20, tw, 15, 6, true);
      ctx.fillStyle = '#3d3447';
      ctx.fillText(p.name, cx, p.y - 9);
      ctx.restore();
    }

    // Chat speech bubble above head (priority over emote)
    if (p.chatText && p.chatTimer > 0) {
      ctx.save();
      ctx.font = '600 12px sans-serif';
      const msg = p.chatText;
      const bw = Math.max(46, ctx.measureText(msg).width + 18);
      const bh = 26;
      const bx = cx - bw / 2;
      const by = p.y - 54;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ff8fab';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 10, true, true);

      // Little speech tail
      ctx.beginPath();
      ctx.moveTo(cx - 5, by + bh - 1);
      ctx.lineTo(cx, by + bh + 6);
      ctx.lineTo(cx + 5, by + bh - 1);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#ff8fab';
      ctx.beginPath();
      ctx.moveTo(cx - 5, by + bh);
      ctx.lineTo(cx, by + bh + 6);
      ctx.lineTo(cx + 5, by + bh);
      ctx.stroke();

      ctx.fillStyle = '#3d3447';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, cx, by + bh / 2 + 1);
      ctx.restore();
    } else if (p.emote && p.emoteTimer > 0) {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ff8fab';
      ctx.lineWidth = 2;
      roundRect(ctx, cx - 16, p.y - 46, 32, 22, 8, true, true);
      ctx.fillStyle = '#ff4d6d';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.emote, cx, p.y - 35);
      ctx.restore();
    }
  }

  // Cute Pusheen-style celebration illustration for level complete
  function drawCelebrationScene(ctx, width, height, levelNumber) {
    ctx.clearRect(0, 0, width, height);

    // Soft pastel backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#ffe6f0');
    grad.addColorStop(1, '#fff9e6');
    ctx.fillStyle = grad;
    roundRect(ctx, 0, 0, width, height, 14, true);

    // Soft ground hill
    ctx.fillStyle = '#d8f3dc';
    ctx.beginPath();
    ctx.ellipse(width / 2, height + 10, width * 0.65, 58, 0, Math.PI, 0);
    ctx.fill();

    // Cute rainbow arc in background for even levels, stars for odd
    if (levelNumber % 2 === 0) {
      const colors = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff'];
      colors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(width / 2, height - 25, 115 - i * 5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = '#ffd166';
      [[42, 34], [236, 38], [66, 62], [216, 68], [140, 22]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Draw big chubby gray Pusheen cat (left)
    drawBigCuteCat(ctx, 92, 126, 'gray', 1);
    // Draw big chubby pink Pusheen cat (right)
    drawBigCuteCat(ctx, 188, 126, 'pink', -1);

    // Floating hearts between them
    const drawMiniHeart = (hx, hy, sc, col) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(sc, sc);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.bezierCurveTo(-11, -2, -10, -11, -4, -11);
      ctx.bezierCurveTo(-1, -11, 0, -8, 0, -7);
      ctx.bezierCurveTo(0, -8, 1, -11, 4, -11);
      ctx.bezierCurveTo(10, -11, 11, -2, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    drawMiniHeart(140, 56, 1.35, '#ff4d6d');
    drawMiniHeart(116, 40, 0.85, '#ff8fab');
    drawMiniHeart(164, 42, 0.85, '#ff8fab');
  }

  function drawBigCuteCat(ctx, cx, botY, catType, facing) {
    const isPink = catType === 'pink';
    const body = isPink ? '#ffd6e7' : '#d8d5db';
    const shade = isPink ? '#f7b2cf' : '#b8b3be';
    const earIn = isPink ? '#ff8fab' : '#f4acb7';
    const stripe = isPink ? '#f284b6' : '#8d8794';

    ctx.save();
    ctx.translate(cx, botY);
    ctx.scale(facing, 1);

    // Tail
    ctx.strokeStyle = body;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -16);
    ctx.quadraticCurveTo(-44, -22, -46, -38);
    ctx.stroke();

    // Paws
    ctx.fillStyle = shade;
    roundRect(ctx, -20, -12, 13, 12, 6, true);
    roundRect(ctx, 7, -12, 13, 12, 6, true);

    // Chubby body
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -30, 32, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.beginPath();
    ctx.moveTo(-22, -48);
    ctx.lineTo(-26, -68);
    ctx.lineTo(-8, -55);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(8, -55);
    ctx.lineTo(24, -68);
    ctx.lineTo(24, -48);
    ctx.closePath();
    ctx.fill();

    // Ear inner
    ctx.fillStyle = earIn;
    ctx.beginPath();
    ctx.moveTo(-19, -51);
    ctx.lineTo(-22, -62);
    ctx.lineTo(-11, -54);
    ctx.closePath();
    ctx.fill();

    if (isPink) {
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(16, -60, 6, 0, Math.PI * 2);
      ctx.arc(25, -58, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff0f3';
      ctx.beginPath();
      ctx.arc(20.5, -59, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = stripe;
      roundRect(ctx, -6, -54, 4, 9, 2, true);
      roundRect(ctx, 2, -54, 4, 9, 2, true);
      // Mint scarf
      ctx.fillStyle = '#72efdd';
      roundRect(ctx, -24, -22, 48, 9, 4, true);
    }

    // Happy closed-arc eyes (^ ^)
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-4, -36, 4.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -36, 4.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 130, 169, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-11, -30, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(19, -30, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // :3 mouth
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1, -31, 3.5, 0, Math.PI);
    ctx.arc(8, -31, 3.5, 0, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#6c757d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-18, -33);
    ctx.lineTo(-28, -35);
    ctx.moveTo(-18, -29);
    ctx.lineTo(-28, -29);
    ctx.moveTo(23, -33);
    ctx.lineTo(33, -35);
    ctx.moveTo(23, -29);
    ctx.lineTo(33, -29);
    ctx.stroke();

    ctx.restore();
  }

  function drawPromptBadge(ctx, cx, y, text) {
    ctx.save();
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = 'rgba(43, 45, 66, 0.88)';
    roundRect(ctx, cx - w / 2, y - 10, w, 20, 6, true);
    ctx.fillStyle = '#fff3b0';
    ctx.fillText(text, cx, y + 4);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function drawLobbyMemeBg(ctx, width, height, time) {
    // Romantic/meme sunset-pink gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#ffd6e8');
    grad.addColorStop(0.5, '#ffe8c2');
    grad.addColorStop(1, '#cde8ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Floating hearts everywhere
    for (let i = 0; i < 24; i++) {
      const hx = ((i * 157 + time * (12 + (i % 4) * 5)) % (width + 60)) - 30;
      const hy = height - ((i * 97 + time * (24 + (i % 3) * 8)) % (height + 60)) + 30;
      const sc = 0.7 + (i % 3) * 0.45;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(sc, sc);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 77, 109, 0.35)' : 'rgba(255, 143, 171, 0.4)';
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.bezierCurveTo(-11, -2, -10, -11, -4, -11);
      ctx.bezierCurveTo(-1, -11, 0, -8, 0, -7);
      ctx.bezierCurveTo(0, -8, 1, -11, 4, -11);
      ctx.bezierCurveTo(10, -11, 11, -2, 0, 7);
      ctx.fill();
      ctx.restore();
    }

    // Left character: Chibi Goku-style meme ("te amo mi cuchurrumin")
    const gx = Math.max(120, width * 0.16);
    const gy = height * 0.66;
    const pulse = 1 + 0.06 * Math.sin(time * 5);

    ctx.save();
    ctx.translate(gx, gy);

    // Glowing Super Saiyan / pink heart aura
    const aura = ctx.createRadialGradient(0, -40, 20, 0, -40, 115 * pulse);
    aura.addColorStop(0, 'rgba(255, 224, 102, 0.75)');
    aura.addColorStop(0.55, 'rgba(255, 158, 187, 0.35)');
    aura.addColorStop(1, 'rgba(255, 158, 187, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -40, 115 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Body (Orange Gi + Blue undershirt)
    ctx.fillStyle = '#ff7b00';
    roundRect(ctx, -28, -42, 56, 56, 14, true);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-14, -42);
    ctx.lineTo(14, -42);
    ctx.lineTo(0, -24);
    ctx.closePath();
    ctx.fill();
    // Blue belt
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-28, -8, 56, 9);

    // Head
    ctx.fillStyle = '#ffd7ba';
    ctx.beginPath();
    ctx.arc(0, -68, 28, 0, Math.PI * 2);
    ctx.fill();

    // Spiky Goku hair
    ctx.fillStyle = '#1f1f29';
    ctx.beginPath();
    ctx.moveTo(-26, -72);
    ctx.lineTo(-46, -86);
    ctx.lineTo(-28, -88);
    ctx.lineTo(-42, -112);
    ctx.lineTo(-16, -98);
    ctx.lineTo(-10, -124);
    ctx.lineTo(4, -98);
    ctx.lineTo(22, -120);
    ctx.lineTo(18, -94);
    ctx.lineTo(44, -104);
    ctx.lineTo(28, -82);
    ctx.lineTo(46, -74);
    ctx.lineTo(26, -68);
    ctx.closePath();
    ctx.fill();

    // Cute confident eyes & blush
    ctx.fillStyle = '#1f1f29';
    ctx.beginPath();
    ctx.arc(-10, -68, 3.2, 0, Math.PI * 2);
    ctx.arc(10, -68, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 105, 135, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-16, -61, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(16, -61, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Big smile
    ctx.strokeStyle = '#1f1f29';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -60, 7, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Holding a big red heart
    ctx.save();
    ctx.translate(38, -28);
    ctx.scale(1.6, 1.6);
    ctx.fillStyle = '#ff2a5f';
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-11, -2, -10, -11, -4, -11);
    ctx.bezierCurveTo(-1, -11, 0, -8, 0, -7);
    ctx.bezierCurveTo(0, -8, 1, -11, 4, -11);
    ctx.bezierCurveTo(10, -11, 11, -2, 0, 7);
    ctx.fill();
    ctx.restore();

    // Meme speech bubble
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 3;
    roundRect(ctx, -95, -172, 196, 38, 14, true, true);
    ctx.fillStyle = '#2b2d42';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('te amo mi cuchurrumin', 3, -153);
    ctx.restore();

    // Right character: Cute Pusheen blushing
    const px = Math.min(width - 120, width * 0.84);
    const py = height * 0.68;
    drawBigCuteCat(ctx, px, py, 'pink', -1);

    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff7597';
    ctx.lineWidth = 3;
    roundRect(ctx, -72, -120, 144, 34, 14, true, true);
    ctx.fillStyle = '#e6497a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('yo mas <3', 0, -103);
    ctx.restore();
  }

  return {
    drawBackground,
    drawTile,
    drawGlowingSign,
    drawQuestionDoor,
    drawPlate,
    drawLever,
    drawBridge,
    drawGate,
    drawSpring,
    drawMovingPlatform,
    drawStar,
    drawGoal,
    drawCat,
    drawCelebrationScene,
    drawLobbyMemeBg
  };
})();
