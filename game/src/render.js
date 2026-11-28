// Giblet's Great Escape — everything drawn: farm, kitchen, HUD and screens.
// One job: turn game state into a picture that reads at a glance.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, WIN_DISTANCE_M } from './config.js';
import { drawTurkey, drawFarmer, drawDog } from './critters.js';
import { stageAt } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);
  // Sun / moon
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1080, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.arc(1080, 110, 62, 0, Math.PI * 2);
  ctx.fill();
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 + time * 12) % (VIEW_W + 240)) - 120;
    const cy = 70 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, stage, scroll, parallax, color, baseY, amp) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + scroll * parallax;
    const y = baseY + Math.sin(wx * 0.006) * amp + Math.sin(wx * 0.013 + 2) * amp * 0.5;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawDressing(ctx, stage, scroll, distanceM, time) {
  const name = stage.name;
  if (name === 'FARMYARD' || name === 'BARNSIDE DUSK') {
    // Red barn, paralla 0.7
    const bx = 900 - (scroll * 0.7 % 1600);
    ctx.save();
    ctx.translate(bx, GROUND_Y);
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(-110, -170, 220, 170);
    ctx.fillStyle = '#7d2a1d';
    ctx.beginPath();
    ctx.moveTo(-130, -170); ctx.lineTo(0, -240); ctx.lineTo(130, -170);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(-34, -90, 68, 90);
    ctx.strokeStyle = '#7d2a1d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, -45); ctx.lineTo(34, -45);
    ctx.moveTo(0, -90); ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(0, -200); ctx.lineTo(14, -178); ctx.lineTo(-14, -178);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Fence posts along the ground
    ctx.fillStyle = '#8a6a3a';
    for (let x = 0; x < VIEW_W; x += 90) {
      const fx = x - (scroll * 0.85 % 90);
      ctx.fillRect(fx, GROUND_Y - 34, 8, 34);
    }
    ctx.fillRect(0, GROUND_Y - 30, VIEW_W, 5);
    ctx.fillRect(0, GROUND_Y - 16, VIEW_W, 5);
  } else if (name === 'CORNFIELD') {
    // Corn stalks
    for (let x = 0; x < VIEW_W; x += 46) {
      const cx = x - (scroll * 0.85 % 46);
      const sway = Math.sin(time * 2 + cx * 0.05) * 4;
      ctx.strokeStyle = '#3f7a2a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y);
      ctx.quadraticCurveTo(cx + sway, GROUND_Y - 90, cx + sway * 2, GROUND_Y - 150);
      ctx.stroke();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(cx + sway * 2 + 8, GROUND_Y - 110, 9, 16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'THE KITCHEN') {
    // Kitchen window + checkered floor line + hanging pots (below the HUD bar).
    ctx.fillStyle = 'rgba(20,12,28,0.55)';
    ctx.fillRect(0, 76, VIEW_W, 90);
    ctx.fillStyle = '#ffd27d';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MRS. HENDERSON’S KITCHEN — THE OVEN IS HOT!', VIEW_W - 36, 132);
    ctx.fillStyle = '#c9a86a';
    for (let i = 0; i < 6; i++) {
      const px = 90 + i * 200 - (scroll * 0.3 % 200);
      ctx.beginPath();
      ctx.arc(px, 168, 26, 0, Math.PI);
      ctx.fill();
    }
  } else {
    // The woods: pine trees
    for (let x = 0; x < VIEW_W; x += 130) {
      const tx = x - (scroll * 0.8 % 130);
      ctx.fillStyle = '#2e5d33';
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 150);
      ctx.lineTo(tx - 34, GROUND_Y - 60);
      ctx.lineTo(tx + 34, GROUND_Y - 60);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 190);
      ctx.lineTo(tx - 26, GROUND_Y - 120);
      ctx.lineTo(tx + 26, GROUND_Y - 120);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(tx - 5, GROUND_Y - 62, 10, 62);
    }
  }
}

function drawGround(ctx, stage, scroll) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  // Tufts of grass / stones scrolling by
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let x = 0; x < VIEW_W; x += 70) {
    const gx = x - (scroll % 70);
    ctx.fillRect(gx, GROUND_Y + 34, 26, 5);
    ctx.fillRect(gx + 40, GROUND_Y + 66, 18, 5);
  }
}

function drawObstacle(ctx, o, time) {
  ctx.save();
  if (o.kind === 'hay') {
    ctx.fillStyle = '#e8b13c';
    roundRect(ctx, o.x, o.y, o.w, o.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#b57f1e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 8, o.y + 10 + i * 12);
      ctx.lineTo(o.x + o.w - 8, o.y + 10 + i * 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#c98f1e';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.kind === 'fence') {
    ctx.fillStyle = '#9a743f';
    ctx.fillRect(o.x, o.y, 6, o.h);
    ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
    ctx.fillRect(o.x - 6, o.y + 12, o.w + 12, 9);
    ctx.fillRect(o.x - 6, o.y + 38, o.w + 12, 9);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, GROUND_Y - 4, o.w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2 - 14, GROUND_Y - 6, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUD!', o.x + o.w / 2, GROUND_Y - 18);
  } else if (o.kind === 'trap') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, GROUND_Y - 6, o.w / 2, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9c9d4';
    for (let i = 0; i < 5; i++) {
      const tx = o.x + 6 + i * 12;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 8);
      ctx.lineTo(tx + 5, GROUND_Y - 26);
      ctx.lineTo(tx + 10, GROUND_Y - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#d93a2b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TRAP', o.x + o.w / 2, GROUND_Y - 30);
  } else if (o.kind === 'pumpkin') {
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
    ctx.rotate(o.phase);
    ctx.fillStyle = '#e8722a';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b34d12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(-3, -30, 6, 10);
    ctx.restore();
  } else if (o.kind === 'dog') {
    drawDog(ctx, o.x + o.w / 2, GROUND_Y, o.phase, time);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WOOF!', o.x + o.w / 2, GROUND_Y - 84);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.fillStyle = '#22222c';
    roundRect(ctx, o.x + 14, o.y + 16, o.w - 28, 56, 6);
    ctx.fill();
    // Glowing hot window
    const flicker = 0.7 + Math.sin(time * 9) * 0.3;
    ctx.fillStyle = `rgba(255,122,42,${flicker})`;
    roundRect(ctx, o.x + 20, o.y + 22, o.w - 40, 44, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', o.x + o.w / 2, o.y + 50);
    // Knobs + legs
    ctx.fillStyle = '#c9c9d4';
    for (let i = 0; i < 3; i++) ctx.fillRect(o.x + 22 + i * 26, o.y + 84, 12, 12);
    ctx.fillStyle = '#22222c';
    ctx.fillRect(o.x + 8, o.y + o.h - 6, 10, 10);
    ctx.fillRect(o.x + o.w - 18, o.y + o.h - 6, 10, 10);
    // Heat waves
    ctx.strokeStyle = `rgba(255,122,42,${0.5 * flicker})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const hx = o.x + 24 + i * 36;
      ctx.beginPath();
      ctx.moveTo(hx, o.y - 6);
      ctx.quadraticCurveTo(hx + 8, o.y - 22, hx, o.y - 36);
      ctx.stroke();
    }
  } else if (o.kind === 'knife') {
    const swing = Math.sin(o.phase) * 90;
    const bx = o.x + swing;
    const by = o.y + o.h - 14;
    // Chain from the ceiling rail
    ctx.strokeStyle = '#8a8a96';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(o.x, 90);
    ctx.lineTo(bx, by - 100);
    ctx.stroke();
    // Big blade
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(o.phase) * 0.35);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-14, -104);
    ctx.lineTo(14, -104);
    ctx.lineTo(14, -8);
    ctx.quadraticCurveTo(0, 18, -14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa4ab';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -104); ctx.lineTo(14, -104);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-12, -136, 24, 34);
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText('THE CARVING KNIFE!', bx, by - 150);
    ctx.fillText('THE CARVING KNIFE!', bx, by - 150);
  }
  ctx.restore();
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.phase) * 5;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (p.kind === 'corn') {
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-8, 8); ctx.lineTo(-14, 22); ctx.lineTo(-2, 16);
    ctx.moveTo(8, 8); ctx.lineTo(14, 22); ctx.lineTo(2, 16);
    ctx.fill();
  } else if (p.kind === 'goldenCorn') {
    ctx.fillStyle = 'rgba(255,210,63,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', 0, 4);
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#fff8e6';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c33d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(0, 18);
    ctx.stroke();
  } else if (p.kind === 'chili') {
    ctx.fillStyle = '#d93a2b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(-2, -22, 5, 8);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ZOOM', 0, -28);
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#e8722a';
    ctx.beginPath();
    ctx.moveTo(-16, 10); ctx.lineTo(16, 10); ctx.lineTo(0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, -12, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  const { world, turkey, lives, gap, time } = game;
  const stage = stageAt(world.distanceM);
  // Top bar
  ctx.fillStyle = 'rgba(20,12,8,0.72)';
  roundRect(ctx, 16, 12, VIEW_W - 32, 64, 12);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 44);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${Math.floor(world.distanceM)} m  /  ${WIN_DISTANCE_M} m`, 330, 42);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(stage.name, 640, 42);
  // Hearts
  for (let i = 0; i < 3; i++) {
    const hx = 1060 + i * 40;
    ctx.fillStyle = i < lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx - 6, 34, 9, 0, Math.PI * 2);
    ctx.arc(hx + 6, 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 14, 36); ctx.lineTo(hx + 14, 36); ctx.lineTo(hx, 52);
    ctx.closePath();
    ctx.fill();
  }
  // Farmer gap meter
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 36, 84, 300, 16, 8);
  ctx.fill();
  const gapW = 300 * Math.max(0, gap) / 100;
  ctx.fillStyle = gap < 30 ? '#ff4d4d' : gap < 55 ? '#ffb347' : '#7ddb6b';
  roundRect(ctx, 36, 84, gapW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 4;
  ctx.strokeText(gap < 30 ? 'THE FARMER IS RIGHT BEHIND YOU!' : 'FARMER DISTANCE', 36, 118);
  ctx.fillText(gap < 30 ? 'THE FARMER IS RIGHT BEHIND YOU!' : 'FARMER DISTANCE', 36, 118);
  if (world.cornStreak >= 3) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px sans-serif';
    ctx.strokeText(`CORN COMBO x${world.cornStreak}!`, 980, 118);
    ctx.fillText(`CORN COMBO x${world.cornStreak}!`, 980, 118);
  }
  if (game.boostTimer > 0) {
    ctx.fillStyle = '#ff6b4a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHILI BURST!', VIEW_W / 2, 130);
  }
  if (game.stageBanner > 0) {
    ctx.globalAlpha = Math.min(1, game.stageBanner);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, VIEW_W / 2, 250);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(stage.name === 'THE KITCHEN' ? 'Dodge the oven and the carving knife!' : 'Keep running, Giblet!', VIEW_W / 2, 292);
    ctx.globalAlpha = 1;
  }
  void time;
}

function drawTitle(ctx, game) {
  const { time, best } = game;
  ctx.fillStyle = 'rgba(20,12,8,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText("GIBLET'S", VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.fillText('GREAT ESCAPE', VIEW_W / 2, 280);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('One turkey. One farmer. One very hot oven.', VIEW_W / 2, 336);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText('Run 2000 m from the farmyard to the woods. Jump the fences, dodge', VIEW_W / 2, 400);
  ctx.fillText('the traps, the dog and the carving knife — and never let the farmer catch you.', VIEW_W / 2, 432);
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('▶  CLICK or press SPACE to run!', VIEW_W / 2, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / ↑ jump (twice = double jump)   ↓ duck   ← slow   → hurry   M mute', VIEW_W / 2, 548);
  ctx.fillText('Corn = points + distance from the farmer   ★ golden corn = 50   Feather = shield   Chili = burst', VIEW_W / 2, 580);
  if (best > 0) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, VIEW_W / 2, 626);
  }
}

function drawEnd(ctx, game) {
  const { world, time, escaped } = game;
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(30,8,8,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#7ddb6b';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Giblet made it to the woods — no Thanksgiving dinner today!', VIEW_W / 2, 280);
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('The farmer got you… but Giblet will run again tomorrow.', VIEW_W / 2, 280);
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`FINAL SCORE: ${Math.floor(world.score)}`, VIEW_W / 2, 360);
  ctx.fillStyle = '#fff';
  ctx.font = '26px sans-serif';
  ctx.fillText(`Distance: ${Math.floor(world.distanceM)} m   •   Corn eaten: ${game.cornEaten}`, VIEW_W / 2, 404);
  if (escaped) ctx.fillText('Escape bonus +500', VIEW_W / 2, 440);
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('Press R or CLICK to run again', VIEW_W / 2, 520);
  ctx.globalAlpha = 1;
  if (game.best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`BEST SCORE: ${game.best}`, VIEW_W / 2, 566);
  }
}

export function render(ctx, game) {
  const { world, turkey, farmer, time } = game;
  const stage = stageAt(world.distanceM);
  const scroll = world.distancePx;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, stage, time);
  drawHills(ctx, stage, scroll, 0.25, stage.hillFar, 480, 46);
  drawHills(ctx, stage, scroll, 0.5, stage.hill, 540, 60);
  drawDressing(ctx, stage, scroll, world.distanceM, time);
  drawGround(ctx, stage, scroll);

  // Farmer runs behind the turkey; his screen x follows the gap.
  const farmerX = 300 - 190 - (game.gap / 100) * 90;
  farmer.x = farmerX;
  drawFarmer(ctx, farmer, time, game.gap);

  for (const p of world.pickups) drawPickup(ctx, p, time);
  for (const o of world.obstacles) drawObstacle(ctx, o, time);

  drawTurkey(ctx, turkey, time);
  drawParticles(ctx, world.particles);

  if (game.state === 'playing' || game.state === 'caught' || game.state === 'escaped') {
    drawHud(ctx, game);
  }
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'caught' || game.state === 'escaped') drawEnd(ctx, game);
}
