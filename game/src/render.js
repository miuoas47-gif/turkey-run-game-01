// Every pixel of Gobble Dash: the autumn farm, the barn, the kitchen, Tilly
// the turkey, Farmer Bram, Biscuit the dog, the HUD and all three screens.
// All art is drawn from code — no image files, nothing fetched.
import { FARMER, GROUND_Y, RUN, SCREENS, TURKEY, VIEW } from './config.js';

const BUTTONS = [
  { id: 'jump', label: 'JUMP', x: 838, y: 452, r: 40 },
  { id: 'dash', label: 'DASH', x: 742, y: 486, r: 30 },
  { id: 'hide', label: 'HIDE', x: 916, y: 486, r: 26 },
];

export function getButtons() {
  return BUTTONS;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, zone, distance) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, zone.skyTop);
  gradient.addColorStop(1, zone.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830, 84, 34, 34);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 830, 84, 52, 52);
  // Drifting clouds, placed by distance so they parallax.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 317 - distance * 0.12) % 1100 + 1100) % 1100 - 70;
    const cy = 52 + i * 34;
    ellipse(ctx, cx, cy, 44, 15);
    ellipse(ctx, cx + 30, cy + 5, 32, 12);
    ellipse(ctx, cx - 32, cy + 6, 28, 11);
  }
}

function drawHills(ctx, zone, distance) {
  ctx.fillStyle = zone.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + distance * 0.25) * 0.008) * 26);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = zone.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + distance * 0.5) * 0.011 + 2) * 18);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmhouse(ctx, distance) {
  const x = 620 - ((distance * 12) % 1400);
  if (x < -160 || x > VIEW.width + 40) return;
  ctx.fillStyle = '#a34d2d';
  ctx.fillRect(x, GROUND_Y - 130, 130, 130);
  ctx.fillStyle = '#7c3a22';
  ctx.beginPath();
  ctx.moveTo(x - 12, GROUND_Y - 128);
  ctx.lineTo(x + 65, GROUND_Y - 178);
  ctx.lineTo(x + 142, GROUND_Y - 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 22, GROUND_Y - 96, 26, 30);
  ctx.fillRect(x + 82, GROUND_Y - 96, 26, 30);
  ctx.fillStyle = '#5d2c17';
  ctx.fillRect(x + 55, GROUND_Y - 62, 24, 62);
}

function drawKitchenWall(ctx, zone) {
  ctx.fillStyle = '#f3d9b0';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.fillStyle = '#e8c491';
  for (let y = 0; y < GROUND_Y; y += 46) ctx.fillRect(0, y, VIEW.width, 2);
  for (let x = 0; x < VIEW.width; x += 64) ctx.fillRect(x, 0, 2, GROUND_Y);
  // A window onto the farm the turkey is escaping from.
  ctx.fillStyle = '#8ec6e8';
  ctx.fillRect(64, 56, 170, 120);
  ctx.fillStyle = '#7fae4a';
  ctx.fillRect(64, 140, 170, 36);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(60, 52, 178, 8);
  ctx.fillRect(60, 172, 178, 8);
  ctx.fillRect(60, 52, 8, 128);
  ctx.fillRect(230, 52, 8, 128);
  ctx.fillRect(144, 52, 6, 128);
  // Hanging pots and a clock.
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(420, 0);
  ctx.lineTo(420, 52);
  ctx.moveTo(500, 0);
  ctx.lineTo(500, 56);
  ctx.stroke();
  ctx.fillStyle = '#4a4a52';
  ellipse(ctx, 420, 70, 26, 20);
  ellipse(ctx, 500, 72, 22, 17);
  ctx.fillStyle = '#6d6d78';
  ellipse(ctx, 420, 56, 20, 6);
  ellipse(ctx, 500, 60, 17, 5);
  ctx.fillStyle = '#fff8e6';
  ellipse(ctx, 880, 70, 30, 30);
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(878, 46, 3, 22);
  ctx.fillRect(880, 68, 18, 3);
  // Chef Marge, guarding the kitchen door with her rolling pin.
  ctx.fillStyle = '#f0c297';
  ellipse(ctx, 700, 330, 22, 22);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 700, 306, 24, 12);
  ctx.fillRect(688, 288, 24, 12);
  ctx.fillStyle = '#e8e8e8';
  roundRect(ctx, 676, 350, 48, 102, 10);
  ctx.fill();
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(684, 356, 32, 60);
  ctx.strokeStyle = '#c89a6a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(724, 380);
  ctx.lineTo(748, 350);
  ctx.stroke();
}

function drawGround(ctx, zone) {
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = zone.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 173 + 40) % 1000) - 20;
    ctx.fillRect(x, GROUND_Y + 26 + (i % 3) * 18, 60, 4);
  }
}

function drawHaystack(ctx, x, y, width, height) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.quadraticCurveTo(x + width / 2, y - height * 0.7, x + width, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (width * i) / 4, y + height - 8);
    ctx.quadraticCurveTo(x + (width * i) / 4 + 6, y + height * 0.35, x + (width * i) / 4, y + 6);
    ctx.stroke();
  }
}

function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y + 8, w, 8);
  ctx.fillRect(x, y + h - 16, w, 8);
  ctx.fillRect(x + 4, y, 8, h);
  ctx.fillRect(x + w - 12, y, 8, h);
  ctx.fillStyle = '#a9712f';
  ctx.fillRect(x + 4, y - 4, 8, 8);
  ctx.fillRect(x + w - 12, y - 4, 8, 8);
}

function drawBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#e0aa58';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 3;
  ellipse(ctx, x + w / 2, y + h / 2, w / 4, h / 4);
  ctx.stroke();
}

function drawPumpkin(ctx, x, y, w, h) {
  ctx.fillStyle = '#e07b2a';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.fillStyle = '#c85f16';
  ellipse(ctx, x + w / 2 - 12, y + h / 2, 6, h / 2 - 4);
  ellipse(ctx, x + w / 2 + 12, y + h / 2, 6, h / 2 - 4);
  ctx.strokeStyle = '#5d7a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4);
  ctx.quadraticCurveTo(x + w / 2 + 8, y - 8, x + w / 2 + 16, y - 6);
  ctx.stroke();
}

function drawPot(ctx, x, y, w, h) {
  ctx.fillStyle = '#4a4a52';
  roundRect(ctx, x, y + 8, w, h - 8, 8);
  ctx.fill();
  ctx.fillStyle = '#6d6d78';
  ctx.fillRect(x - 4, y, w + 8, 12);
  ctx.fillStyle = '#d8f0ff';
  ellipse(ctx, x + w / 2, y + 8, w / 3, 5);
}

function drawRollingPin(ctx, x, y, w, h) {
  ctx.fillStyle = '#c89a6a';
  roundRect(ctx, x + 8, y, w - 16, h, h / 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y + 4, 10, h - 8);
  ctx.fillRect(x + w - 10, y + 4, 10, h - 8);
}

function drawOven(ctx, x, y, w, h) {
  ctx.fillStyle = '#3f3a45';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#6d6d78';
  ctx.fillRect(x + 6, y + 6, w - 12, 22);
  ctx.fillStyle = '#ff9d2e';
  ctx.fillRect(x + 14, y + 40, w - 28, 34);
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(x + 14, y + 40, w - 28, 6);
  ctx.fillStyle = '#ff6b1a';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 74);
  ctx.quadraticCurveTo(x + 34, y + 48, x + 44, y + 74);
  ctx.quadraticCurveTo(x + 56, y + 52, x + 66, y + 74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2833';
  ctx.fillRect(x + 10, y + 84, w - 20, 6);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#ff5a3c';
    ellipse(ctx, x + 26 + i * 22, y + 92, 6, 6);
  }
}

function drawKnife(ctx, x, y, w, h) {
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h);
  ctx.lineTo(x, y + h * 0.3);
  ctx.lineTo(x + w, y + h * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b2d16';
  ctx.fillRect(x + 4, y, w - 8, h * 0.3);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(x + w / 2 - 1, y + h * 0.35, 2, h * 0.5);
}

function drawCorn(ctx, x, y) {
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.moveTo(x + 15, y + 34);
  ctx.quadraticCurveTo(x - 2, y + 18, x + 6, y + 2);
  ctx.lineTo(x + 24, y + 2);
  ctx.quadraticCurveTo(x + 32, y + 18, x + 15, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, x + 15, y + 16, 9, 13);
  ctx.fillStyle = '#e8b93a';
  for (let r = 0; r < 3; r += 1) ctx.fillRect(x + 8, y + 8 + r * 7, 14, 2);
}

function drawFeather(ctx, x, y) {
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(x + 17, y + 15, 8, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8962e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 2);
  ctx.lineTo(x + 17, y + 28);
  ctx.stroke();
}

function drawPie(ctx, x, y) {
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.moveTo(x, y + 22);
  ctx.lineTo(x + 36, y + 22);
  ctx.lineTo(x + 30, y + 6);
  ctx.lineTo(x + 6, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c85f16';
  ellipse(ctx, x + 18, y + 8, 12, 5);
  ctx.fillStyle = '#fff8e6';
  ellipse(ctx, x + 18, y + 4, 6, 3);
}

function drawAcorn(ctx, x, y) {
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(x + 13, y + 8, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c89a6a';
  ellipse(ctx, x + 13, y + 18, 9, 10);
}

function drawTurkey(ctx, x, y, runPhase, sliding, hidden, shield) {
  ctx.save();
  ctx.translate(x, y);
  if (sliding) ctx.scale(1.25, 0.72);
  const legSwing = Math.sin(runPhase) * 7;
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 34);
  ctx.lineTo(-6 + legSwing, 50);
  ctx.moveTo(8, 34);
  ctx.lineTo(8 - legSwing, 50);
  ctx.stroke();
  // Tail fan.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, 8);
    ctx.rotate(i * 0.42);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a9712f';
    ellipse(ctx, -16, 0, 7, 20);
    ctx.fillStyle = '#e8a13a';
    ellipse(ctx, -16, -12, 3, 6);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 4, 12, 24, 22);
  ctx.fillStyle = '#a9712f';
  ellipse(ctx, 4, 16, 18, 16);
  // Wing.
  ctx.fillStyle = '#6d4423';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(20, -16, 10, 22);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 28, -18, 11, 10);
  // Beak, wattle, eye.
  ctx.fillStyle = '#e07b2a';
  ctx.beginPath();
  ctx.moveTo(36, -20);
  ctx.lineTo(48, -15);
  ctx.lineTo(36, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ellipse(ctx, 34, -8, 4, 6);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 30, -22, 3.4, 3.4);
  ctx.fillStyle = '#222';
  ellipse(ctx, 31, -22, 1.8, 1.8);
  // Shield shimmer.
  if (shield) {
    ctx.strokeStyle = 'rgba(255, 217, 77, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, 8, 40, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  if (hidden) {
    ctx.fillStyle = '#222';
    ellipse(ctx, x + 34, y + 6, 2.5, 2.5);
    ellipse(ctx, x + 42, y + 6, 2.5, 2.5);
  }
}

function drawFarmer(ctx, x, y, runPhase, spotted) {
  ctx.save();
  ctx.translate(x, y);
  const legSwing = Math.sin(runPhase * 1.15) * 9;
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, 58);
  ctx.lineTo(-4 + legSwing, 90);
  ctx.moveTo(10, 58);
  ctx.lineTo(10 - legSwing, 90);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-12, 26, 34, 36);
  ctx.fillStyle = '#d92b2b';
  ctx.fillRect(-14, 18, 38, 16);
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-8, 18, 6, 12);
  ctx.fillRect(16, 18, 6, 12);
  // Head, beard, hat.
  ctx.fillStyle = '#f0c297';
  ellipse(ctx, 6, 6, 13, 12);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 6, 14, 11, 6);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-8, -8, 28, 6);
  ctx.fillRect(-2, -22, 16, 16);
  // Pitchfork, held high.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 60);
  ctx.lineTo(34, -14);
  ctx.stroke();
  ctx.strokeStyle = '#c0c8d0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(34 + i * 6, -14);
    ctx.lineTo(34 + i * 6, -26);
    ctx.stroke();
  }
  if (spotted) {
    ctx.fillStyle = '#d92b2b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 6, -34);
  }
  ctx.restore();
}

function drawDog(ctx, x, y, leaping) {
  ctx.save();
  ctx.translate(x, y);
  if (leaping) ctx.rotate(-0.25);
  ctx.fillStyle = '#b5651d';
  ellipse(ctx, 30, 26, 30, 16);
  ellipse(ctx, 58, 10, 13, 12);
  ctx.fillStyle = '#8a4a12';
  ctx.beginPath();
  ctx.moveTo(66, 2);
  ctx.lineTo(72, -10);
  ctx.lineTo(76, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c297';
  ellipse(ctx, 68, 14, 6, 5);
  ctx.fillStyle = '#222';
  ellipse(ctx, 60, 8, 2, 2);
  ctx.strokeStyle = '#b5651d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(6, 26);
  ctx.lineTo(-6, 12 + Math.sin(y) * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, 38);
  ctx.lineTo(8, 46);
  ctx.moveTo(46, 38);
  ctx.lineTo(52, 46);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles.items) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    if (p.kind === 'leaf') {
      ellipse(ctx, 0, 0, p.size, p.size * 0.55);
    } else if (p.kind === 'feather') {
      ellipse(ctx, 0, 0, p.size, p.size * 0.4);
    } else {
      ellipse(ctx, 0, 0, p.size * 0.6, p.size * 0.6);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 24, 12, 0.72)';
  roundRect(ctx, 12, 10, 560, 76, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 26, 36);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`${Math.floor(state.distance)} m  ·  ${state.zone.name}`, 26, 58);
  if (best > 0) {
    ctx.fillStyle = 'rgba(255,248,230,0.9)';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`BEST ${best}`, 26, 78);
  }
  // Lives as hearts.
  for (let i = 0; i < RUN.maxLives; i += 1) {
    ctx.fillStyle = i < state.lives ? '#e8452a' : 'rgba(255,255,255,0.25)';
    const hx = 470 + i * 30;
    ctx.beginPath();
    ctx.arc(hx, 30, 9, 0, Math.PI * 2);
    ctx.arc(hx + 12, 30, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 7, 32);
    ctx.lineTo(hx + 18, 32);
    ctx.lineTo(hx + 5, 48);
    ctx.closePath();
    ctx.fill();
  }
  // Combo badge.
  if (state.combo > 1) {
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, 590, 10, 92, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#5d2c17';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`COMBO x${state.combo}`, 600, 33);
  }
  // Farmer proximity meter.
  ctx.fillStyle = 'rgba(43, 24, 12, 0.72)';
  roundRect(ctx, 700, 10, 248, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(state.spotted ? 'FARMER BRAM IS ON YOU!' : 'FARMER BRAM', 712, 28);
  const gapRatio = Math.max(0, Math.min(1, state.farmerGap / (FARMER.startGap + 20)));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 712, 36, 224, 12, 6);
  ctx.fill();
  ctx.fillStyle = state.spotted ? '#e8452a' : '#7fae4a';
  roundRect(ctx, 712, 36, 224 * gapRatio, 12, 6);
  ctx.fill();
  // Power-up icons.
  let iconX = 700;
  ctx.font = 'bold 15px sans-serif';
  if (state.shield) {
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('🛡 SHIELD', iconX, 88);
    iconX += 96;
  }
  if (state.pieTimer > 0) {
    ctx.fillStyle = '#ff9d2e';
    ctx.fillText(`PIE RUSH ${Math.ceil(state.pieTimer)}s`, iconX, 88);
  }
  // Zone banner.
  if (state.zoneBanner > 0) {
    ctx.globalAlpha = Math.min(1, state.zoneBanner);
    ctx.fillStyle = 'rgba(43, 24, 12, 0.8)';
    roundRect(ctx, 300, 110, 360, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.zone.name, 480, 144);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  // Dash cooldown + on-screen buttons.
  if (state.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(43, 24, 12, 0.6)';
    roundRect(ctx, 742, 452, 60, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, 742, 452, 60 * (1 - state.dashCooldown / TURKEY.dashCooldown), 10, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawButtons(ctx) {
  for (const button of BUTTONS) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(43, 24, 12, 0.65)';
    ctx.beginPath();
    ctx.arc(button.x, button.y, button.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff8e6';
    ctx.font = `bold ${button.r > 30 ? 15 : 12}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x, button.y + 4);
    ctx.restore();
  }
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 24, 12, 0.82)';
  roundRect(ctx, 180, 74, 600, 392, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 180, 74, 600, 392, 18);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 480, 136);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 480, 178 + i * 34));
  ctx.restore();
}

export function render(ctx, world, particles, screen, best, runPhase, time) {
  const state = world.state;
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 18);
  }
  if (state.zone.id === 'kitchen') {
    drawKitchenWall(ctx, state.zone);
  } else {
    drawSky(ctx, state.zone, state.distance * 12);
    drawHills(ctx, state.zone, state.distance * 12);
    drawFarmhouse(ctx, state.distance * 12);
  }
  drawGround(ctx, state.zone);
  drawParticles(ctx, particles);
  for (const hay of state.haystacks) drawHaystack(ctx, hay.x, GROUND_Y - hay.height, hay.width, hay.height);
  for (const ob of state.obstacles) {
    if (ob.kind === 'fence') drawFence(ctx, ob.x, ob.y, ob.width, ob.height);
    else if (ob.kind === 'bale') drawBale(ctx, ob.x, ob.y, ob.width, ob.height);
    else if (ob.kind === 'pumpkin') drawPumpkin(ctx, ob.x, ob.y, ob.width, ob.height);
    else if (ob.kind === 'pot') drawPot(ctx, ob.x, ob.y, ob.width, ob.height);
    else if (ob.kind === 'rollingPin') drawRollingPin(ctx, ob.x, ob.y, ob.width, ob.height);
    else if (ob.kind === 'oven') drawOven(ctx, ob.x, ob.y, ob.width, ob.height);
  }
  for (const knife of state.knives) drawKnife(ctx, knife.x, knife.y, knife.width, knife.height);
  for (const item of state.pickups) {
    if (item.kind === 'corn') drawCorn(ctx, item.x, item.y);
    else if (item.kind === 'feather') drawFeather(ctx, item.x, item.y);
    else if (item.kind === 'pie') drawPie(ctx, item.x, item.y);
    else if (item.kind === 'acorn') drawAcorn(ctx, item.x, item.y);
  }
  // The turkey, hidden inside a haystack when hiding.
  const hidden = state.hidden > 0;
  const turkeyY = hidden ? GROUND_Y - 46 : state.playerY;
  const farmerX = TURKEY.x - state.farmerGap;
  if (state.dog.active) drawDog(ctx, state.dog.x, state.dog.y, state.dog.leaping);
  drawFarmer(ctx, farmerX, GROUND_Y - FARMER.height, time * 11, state.spotted);
  if (state.invulnerable <= 0 || Math.floor(time * 12) % 2 === 0) {
    drawTurkey(ctx, TURKEY.x, turkeyY, time * 11, state.sliding > 0, hidden, state.shield);
  }
  if (screen === SCREENS.PLAY || screen === SCREENS.PAUSED) {
    drawHud(ctx, state, best);
    if (screen === SCREENS.PLAY) drawButtons(ctx);
  }
  if (screen === SCREENS.PAUSED) {
    panel(ctx, 'PAUSED', ['Take a breath. The farmer waits for no turkey.', '', 'Press P or click to keep running.'], '#ffd94d');
  }
  if (screen === SCREENS.TITLE) {
    ctx.fillStyle = 'rgba(43, 24, 12, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawTurkey(ctx, 150, 330, 1.2, false, false, false);
    drawFarmer(ctx, 700, GROUND_Y - FARMER.height, 2.4, false);
    ctx.fillStyle = 'rgba(43, 24, 12, 0.62)';
    roundRect(ctx, 100, 84, 760, 396, 18);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', 480, 130);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('The Great Turkey Escape', 480, 168);
    ctx.fillStyle = '#fff8e6';
    ctx.font = '19px sans-serif';
    ctx.fillText('Thanksgiving is coming. Farmer Bram wants you for dinner.', 480, 214);
    ctx.fillText('Run 2,000 m from the farmyard, through the barn,', 480, 244);
    ctx.fillText('past the oven — and out the kitchen door.', 480, 272);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)    ↓ — slide', 480, 318);
    ctx.fillText('SHIFT — dash    ↓ on a haystack — hide    P — pause    M — mute', 480, 346);
    ctx.fillStyle = '#fff8e6';
    ctx.font = '17px sans-serif';
    ctx.fillText('Corn builds your combo · Golden feather shields you · Pie makes you fast', 480, 382);
    ctx.fillText('Beware the carving knives, the oven, and Biscuit the dog.', 480, 408);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText(best > 0 ? `Best score: ${best} — press SPACE to run!` : 'Press SPACE or click to run!', 480, 452);
    ctx.textAlign = 'left';
  }
  if (screen === SCREENS.OVER) {
    panel(ctx, 'CAUGHT!', [
      'Farmer Bram got you. Dinner is served...',
      '',
      `Score ${Math.floor(state.score)}  ·  Distance ${Math.floor(state.distance)} m`,
      `Corn ${state.corn}  ·  Best combo x${state.bestCombo}  ·  Dodges ${state.dodges}`,
      '',
      'Press R or click to run again.',
    ], '#e8452a');
  }
  if (screen === SCREENS.ESCAPED) {
    panel(ctx, 'ESCAPED!', [
      'You did it! Out the kitchen door and into the woods,',
      'free for another Thanksgiving.',
      '',
      `Score ${Math.floor(state.score)}  ·  Distance ${Math.floor(state.distance)} m`,
      `Corn ${state.corn}  ·  Best combo x${state.bestCombo}  ·  Dodges ${state.dodges}`,
      '',
      'Press R or click to run again.',
    ], '#7fae4a');
  }
  // Damage flash.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(217, 43, 43, ${Math.min(0.35, state.flash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  ctx.restore();
}
