// Every pixel of the game, drawn in code: the turkey, the farmer, the farm,
// the kitchen, the HUD and the screens. No image files, no borrowed art.
import { DASH, GROUND_Y, STAGES, VIEW } from './config.js';

const PALETTE = {
  skyTop: ['#ffd9a0', '#ffe3b3', '#f7c98a'],
  skyBottom: ['#fff3d6', '#fdf0cd', '#ffe9c4'],
  hill: ['#c98f4e', '#b98a4a', '#8a6b4f'],
  ground: ['#a5713d', '#96703a', '#6e5233'],
  grass: ['#7da05c', '#6b8f4f', '#5d7d45'],
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stageIndex, scrollX) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, PALETTE.skyTop[stageIndex]);
  grad.addColorStop(1, PALETTE.skyBottom[stageIndex]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(820, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 223, 107, 0.25)';
  ctx.beginPath();
  ctx.arc(820, 84, 52, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds, parallaxed by the scroll.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 - scrollX * 0.2) % 1100 + 1100) % 1100 - 60;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills and the barn silhouette.
  ctx.fillStyle = PALETTE.hill[stageIndex];
  ctx.beginPath();
  ctx.moveTo(0, 400);
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.lineTo(x, 392 + Math.sin((x + scrollX * 0.3) / 180) * 12);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  if (stageIndex === 0) {
    const bx = 700 - ((scrollX * 0.4) % 1200);
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(bx, 330, 120, 70);
    ctx.fillStyle = '#7c2d22';
    ctx.beginPath();
    ctx.moveTo(bx - 8, 332);
    ctx.lineTo(bx + 60, 296);
    ctx.lineTo(bx + 128, 332);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(bx + 48, 356, 24, 44);
  }
}

function drawGround(ctx, stageIndex, scrollX) {
  ctx.fillStyle = PALETTE.ground[stageIndex];
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = PALETTE.grass[stageIndex];
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Dirt speckles scrolling past.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 - scrollX) % 1000 + 1000) % 1000 - 20;
    ctx.fillRect(x, GROUND_Y + 22 + (i % 5) * 12, 8, 4);
  }
  // Speed lines when the run is fast.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 120 + i * 70;
    const x = ((i * 311 - scrollX * 2.2) % 1100 + 1100) % 1100 - 80;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 46, y);
    ctx.stroke();
  }
}

export function drawTurkey(ctx, turkey, t, running) {
  const x = turkey.x;
  const feet = turkey.y;
  const h = turkey.height;
  const ducking = turkey.ducking && turkey.onGround;
  const bob = running && turkey.onGround ? Math.sin(t * 14) * 3 : 0;
  const bodyY = feet - h / 2 + bob;
  ctx.save();
  if (turkey.stunTimer > 0 && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  if (turkey.hiding) ctx.globalAlpha = 0.55;
  // v2: the feather shield shows as a soft ring around the turkey.
  if (turkey.shield) {
    ctx.strokeStyle = 'rgba(116, 192, 252, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, bodyY, h / 2 + 12 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Tail feather fan.
  const featherColors = ['#b5651d', '#d98e32', '#8a4b12', '#e0a458', '#a85c1a'];
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.fillStyle = featherColors[i];
    ctx.save();
    ctx.translate(x - 16, bodyY - 6);
    ctx.rotate(ang + 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(x, bodyY, 26, h / 2 - 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a33';
  ctx.beginPath();
  ctx.ellipse(x + 4, bodyY + 6, 18, h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e451f';
  ctx.beginPath();
  ctx.ellipse(x - 4, bodyY + 2, 14, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  const headX = x + 20;
  const headY = bodyY - h / 2 + (ducking ? 14 : 2);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 3);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(headX + 12, headY + 10, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(headX + 4, headY - 4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs, scrambling while running.
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 4;
  const step = running && turkey.onGround ? Math.sin(t * 16) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 8, feet - 8);
  ctx.lineTo(x - 8 + step, feet);
  ctx.moveTo(x + 8, feet - 8);
  ctx.lineTo(x + 8 - step, feet);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, t) {
  const gap = farmer.gap;
  const x = 170 - 60 - gap * 8;
  if (x < -90) return; // too far back to see — the meter shows him instead
  const feet = GROUND_Y;
  const bob = Math.sin(t * 12) * 2;
  ctx.save();
  // Overalls and shirt.
  ctx.fillStyle = '#3b5bdb';
  rr(ctx, x - 14, feet - 62 + bob, 30, 62, 6);
  ctx.fill();
  ctx.fillStyle = '#e8590c';
  ctx.fillRect(x - 14, feet - 62 + bob, 30, 16);
  // Head, straw hat, beard.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x + 1, feet - 74 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(x + 1, feet - 82 + bob, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 9, feet - 96 + bob, 20, 12);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 1, feet - 62 + bob, 8, 0, Math.PI);
  ctx.fill();
  // Pitchfork, raised.
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 18, feet - 10);
  ctx.lineTo(x + 30, feet - 88 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 30 + i * 5, feet - 88 + bob);
    ctx.lineTo(x + 30 + i * 6, feet - 104 + bob);
    ctx.stroke();
  }
  // Legs mid-stride.
  ctx.strokeStyle = '#2b3a55';
  ctx.lineWidth = 5;
  const step = Math.sin(t * 12) * 9;
  ctx.beginPath();
  ctx.moveTo(x - 6, feet - 6);
  ctx.lineTo(x - 6 + step, feet);
  ctx.moveTo(x + 8, feet - 6);
  ctx.lineTo(x + 8 - step, feet);
  ctx.stroke();
  if (farmer.searching) {
    ctx.fillStyle = '#1c1c1c';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + 1, feet - 112 + bob);
  }
  ctx.restore();
}

function drawItem(ctx, it, t) {
  const { kind, x, y, w, h } = it;
  if (kind === 'fence') {
    ctx.fillStyle = '#8a6d3b';
    ctx.fillRect(x, y, 6, h);
    ctx.fillRect(x + w - 6, y, 6, h);
    ctx.fillStyle = '#a5854f';
    ctx.fillRect(x - 4, y + 8, w + 8, 9);
    ctx.fillRect(x - 4, y + 30, w + 8, 9);
  } else if (kind === 'hay') {
    ctx.fillStyle = '#e0a458';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57e2e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, w / 2 - 4, i * 0.5, i * 0.5 + 0.5);
      ctx.stroke();
    }
  } else if (kind === 'mud') {
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 12, y + h / 2 - 2, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'corn') {
    const bobY = Math.sin(t * 5 + x) * 3;
    ctx.fillStyle = '#2f9e44';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + 8 + bobY, 8, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(x + w / 2, y + h / 2 + 8 + bobY, 8, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd43b';
    rr(ctx, x + 4, y + bobY, w - 8, h - 6, 8);
    ctx.fill();
    ctx.fillStyle = '#fab005';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + 8, y + 6 + i * 8 + bobY, w - 16, 2);
    }
  } else if (kind === 'bush') {
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath();
    ctx.arc(x + 16, y + h - 12, 18, 0, Math.PI * 2);
    ctx.arc(x + 36, y + h - 20, 22, 0, Math.PI * 2);
    ctx.arc(x + 56, y + h - 12, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d9950';
    ctx.beginPath();
    ctx.arc(x + 36, y + h - 26, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'pumpkin') {
    // v2: a low, wide pumpkin — jump it like the hay, but it looks festive.
    ctx.fillStyle = '#e8590c';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b84a0b';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 6, h / 2 - 2, 0, -1.1 + i * 0.9, 0.1 + i * 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(x + w / 2 - 2, y - 6, 5, 8);
  } else if (kind === 'crow') {
    // v2: a crow at head height — duck under it or jump clean over it.
    const flap = Math.sin(t * 18 + x * 0.05) * 10;
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wings, flapping.
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 6);
    ctx.lineTo(x + 2, y - 12 - flap);
    ctx.lineTo(x + 22, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 6);
    ctx.lineTo(x + 42, y - 10 - flap);
    ctx.lineTo(x + 38, y + 8);
    ctx.closePath();
    ctx.fill();
    // Beak and eye.
    ctx.fillStyle = '#fab005';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 8);
    ctx.lineTo(x - 8, y + 12);
    ctx.lineTo(x + 2, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 8, y + 8, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'goldcorn') {
    // v2: golden corn — worth 50, and it sparkles.
    const bobY = Math.sin(t * 6 + x) * 3;
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + 8 + bobY, 10, 16, -0.4, 0, Math.PI * 2);
    ctx.ellipse(x + w / 2, y + h / 2 + 8 + bobY, 10, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fab005';
    rr(ctx, x + 2, y + bobY, w - 4, h - 6, 8);
    ctx.fill();
    ctx.fillStyle = '#fff3bf';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + 7, y + 6 + i * 8 + bobY, w - 14, 2);
    }
  } else if (kind === 'feather') {
    // v2: a feather shield pickup, floating at jump height.
    const bobY = Math.sin(t * 4 + x) * 5;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 + bobY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7f5ff';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY, 7, 15, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#74c0fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h / 2 - 12 + bobY);
    ctx.lineTo(x + w / 2, y + h / 2 + 14 + bobY);
    ctx.stroke();
  } else if (kind === 'oven') {
    ctx.fillStyle = '#868e96';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = '#495057';
    rr(ctx, x + 10, y + 14, w - 20, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 31, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#212529';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + 20 + i * 26, y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#343a40';
    rr(ctx, x + 10, y + 56, w - 20, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#f8f9fa';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + w / 2, y + 76);
  } else if (kind === 'knife') {
    const glint = Math.sin(t * 10) > 0;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(0.35);
    ctx.fillStyle = '#dee2e6';
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(7, h / 2 - 10);
    ctx.lineTo(-7, h / 2 - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(-4, h / 2 - 12, 8, 12);
    if (glint) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(4, 6);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  rr(ctx, 12, 12, VIEW.width - 24, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${game.score}`, 26, 41);
  ctx.fillText(`DIST ${Math.floor(game.distance)} m`, 210, 41);
  ctx.fillText(STAGES[game.stageIndex].name, 400, 41);
  // Lives as hearts.
  ctx.fillStyle = '#fa5252';
  for (let i = 0; i < 3; i++) {
    const hx = 560 + i * 28;
    const alive = i < game.lives;
    ctx.globalAlpha = alive ? 1 : 0.25;
    ctx.beginPath();
    ctx.arc(hx, 34, 8, 0, Math.PI * 2);
    ctx.arc(hx + 12, 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 6, 38);
    ctx.lineTo(hx + 18, 38);
    ctx.lineTo(hx + 6, 50);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Farmer proximity meter.
  const frac = 1 - game.farmer.gap / 30;
  ctx.fillStyle = '#343a40';
  rr(ctx, 660, 26, 180, 16, 8);
  ctx.fill();
  ctx.fillStyle = frac > 0.7 ? '#fa5252' : '#ffa94d';
  rr(ctx, 662, 28, Math.max(8, 176 * frac), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FARMER', 848, 39);
  // v2: combo multiplier, dash cooldown and feather shield in the HUD.
  if (game.combo >= 2) {
    ctx.fillStyle = '#ffd43b';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`COMBO x${game.comboMultiplier}`, 26, 84);
  }
  const dashFrac = game.turkey.dashCooldown > 0 ? 1 - game.turkey.dashCooldown / DASH.cooldown : 1;
  ctx.fillStyle = '#343a40';
  rr(ctx, 660, 48, 180, 8, 4);
  ctx.fill();
  ctx.fillStyle = dashFrac >= 1 ? '#69db7c' : '#ffa94d';
  rr(ctx, 662, 49, Math.max(4, 176 * dashFrac), 6, 3);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('DASH', 848, 56);
  if (game.turkey.shield) {
    // v2: a small white feather marks the active shield.
    ctx.fillStyle = '#e7f5ff';
    ctx.beginPath();
    ctx.ellipse(628, 34, 5, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (game.flash) {
    ctx.fillStyle = 'rgba(250,82,82,0.25)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawCenteredPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20,14,8,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 180, 96, 600, 330, 16);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 168);
  ctx.fillStyle = '#343a40';
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 216 + i * 34));
}

export function render(ctx, game, t) {
  const stageIndex = game.stageIndex;
  drawSky(ctx, stageIndex, game.scrollX);
  drawGround(ctx, stageIndex, game.scrollX);
  if (game.state === 'title') {
    drawTurkey(ctx, { ...game.turkey, x: 480, y: GROUND_Y, onGround: true, ducking: false, hiding: false, stunTimer: 0 }, t, false);
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TURKEY'S GREAT ESCAPE", VIEW.width / 2, 100);
    ctx.fillStyle = '#343a40';
    ctx.font = '22px sans-serif';
    ctx.fillText('Thanksgiving morning. The farmer is coming. RUN.', VIEW.width / 2, 140);
    ctx.fillStyle = '#b5651d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press SPACE to start', VIEW.width / 2, 196);
    if (game.best > 0) {
      ctx.fillStyle = '#495057';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Best score: ${game.best}`, VIEW.width / 2, 228);
    }
    ctx.fillStyle = '#343a40';
    ctx.font = '19px sans-serif';
    ctx.fillText('SPACE / click — jump (twice for a double jump)      ↓ — duck under crows', VIEW.width / 2, 288);
    ctx.fillText('SHIFT / X — dash      H — hide in a bush      Grab corn, dodge knives and the oven, reach the forest at 1200 m.', VIEW.width / 2, 320);
    return;
  }
  // Knife warning glint on the ground.
  if (game.world.knifeWarn) {
    ctx.fillStyle = 'rgba(250,82,82,0.75)';
    ctx.beginPath();
    ctx.ellipse(game.world.knifeWarn.x, GROUND_Y + 4, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fa5252';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', game.world.knifeWarn.x, GROUND_Y - 58);
  }
  for (const it of game.world.items) drawItem(ctx, it, t);
  drawFarmer(ctx, game.farmer, t);
  drawTurkey(ctx, game.turkey, t, game.state === 'play');
  if (game.particles) game.particles.draw(ctx);
  drawHud(ctx, game);
  if (game.state === 'paused') {
    drawCenteredPanel(ctx, 'PAUSED', ['Press P to keep running.', 'M — sound on/off'], '#495057');
  }
  if (game.state === 'caught') {
    drawCenteredPanel(ctx, 'CAUGHT!', [
      'The farmer got you. Thanksgiving dinner it is.',
      `Score ${game.score}  ·  Distance ${Math.floor(game.distance)} m`,
      'Press R to run again.',
    ], '#c92a2a');
  }
  if (game.state === 'escaped') {
    drawCenteredPanel(ctx, 'YOU ESCAPED!', [
      'Past the forest gate — no Thanksgiving dinner this year!',
      `Score ${game.score}  ·  Distance ${Math.floor(game.distance)} m`,
      'Press R to run again.',
    ], '#2b8a3e');
  }
  if (game.toast) {
    ctx.fillStyle = '#1c1c1c';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.toast, VIEW.width / 2, 96);
  }
}
