// Giblet's Great Escape — the critters: Giblet the turkey, the farmer, and his dog.
// One job: each animal's shape, squash-and-stretch and motion. All art is drawn code.

import { GROUND_Y, PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- Giblet the turkey -------------------------------------------------------
export function createTurkey() {
  return {
    x: 300, y: GROUND_Y, vy: 0, jumps: 0, ducking: false,
    runPhase: 0, squash: 0, invuln: 0, shield: false, dead: false,
    width: 64, height: 74,
  };
}

export function drawTurkey(ctx, t, time) {
  const bob = Math.sin(t.runPhase) * 3;
  const squish = t.squash; // 1 = stretched in air, -1 = squashed on land
  const sx = 1 + squish * 0.12;
  const sy = 1 - squish * 0.12;
  const duck = t.ducking ? 0.72 : 1;
  const blink = Math.sin(time * 0.9) > -0.995;
  ctx.save();
  ctx.translate(t.x, t.y + bob * 0.3);
  ctx.scale(sx, sy * duck);
  if (t.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  // Fanned tail feathers
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(i * 0.42 - 0.1);
    ctx.fillStyle = PALETTE.turkeyTail[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath();
    ctx.ellipse(0, -48, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -34, 30, 32);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, 8, -26, 18, 20);
  // Wing
  const wingFlap = t.y < GROUND_Y ? -14 : Math.sin(t.runPhase * 2) * 5;
  ctx.fillStyle = PALETTE.turkeyFeather;
  ctx.save();
  ctx.translate(-6, -34);
  ctx.rotate(wingFlap * 0.02);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck + head
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.fillRect(14, -72, 12, 30);
  circle(ctx, 22, -76, 13);
  // Snood + wattle
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(30, -66, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24, -62, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(32, -80);
  ctx.lineTo(46, -75);
  ctx.lineTo(32, -70);
  ctx.closePath();
  ctx.fill();
  // Eye
  if (blink) {
    ctx.fillStyle = '#1d1d1d';
    circle(ctx, 26, -79, 3);
    ctx.fillStyle = '#fff';
    circle(ctx, 27, -80, 1.2);
  }
  // Legs (running)
  const legSwing = t.y < GROUND_Y ? 0.5 : Math.sin(t.runPhase) * 0.6;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-6 + Math.sin(legSwing) * 12, 0);
  ctx.moveTo(8, -6);
  ctx.lineTo(8 + Math.sin(legSwing + Math.PI) * 12, 0);
  ctx.stroke();
  // Golden feather shield ring
  if (t.shield) {
    ctx.strokeStyle = 'rgba(255, 210, 63, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -38, 52 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// --- The farmer --------------------------------------------------------------
export function createFarmer() {
  return { x: 60, y: GROUND_Y, runPhase: 0, grab: 0, speed: 0 };
}

export function drawFarmer(ctx, f, time, gap) {
  // gap 0..100: the farmer is drawn near the turkey when the gap is small.
  const panic = gap < 30;
  ctx.save();
  ctx.translate(f.x, f.y);
  const run = Math.sin(f.runPhase * 2);
  // Legs
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -52); ctx.lineTo(run * 14, 0);
  ctx.moveTo(0, -52); ctx.lineTo(-run * 14, 0);
  ctx.stroke();
  // Body (overalls + shirt)
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -96, 32, 46);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -72, 28, 26);
  // Arms: reaching forward when close, pumping when far
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (panic) {
    ctx.moveTo(8, -88); ctx.lineTo(38, -78);
    ctx.moveTo(-8, -88); ctx.lineTo(30, -96);
  } else {
    ctx.moveTo(10, -88); ctx.lineTo(10 + run * 10, -62);
    ctx.moveTo(-10, -88); ctx.lineTo(-10 - run * 10, -62);
  }
  ctx.stroke();
  // Head + straw hat
  ctx.fillStyle = PALETTE.farmerSkin;
  circle(ctx, 0, -106, 14);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -116, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -120, 13, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Moustache + angry brows
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-8, -100, 16, 4);
  ctx.fillRect(-9, -114, 7, 3);
  ctx.fillRect(2, -114, 7, 3);
  // Pitchfork in the back hand
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -60); ctx.lineTo(-30, -128);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, -128); ctx.lineTo(-36, -142);
  ctx.moveTo(-30, -128); ctx.lineTo(-30, -144);
  ctx.moveTo(-30, -128); ctx.lineTo(-24, -142);
  ctx.stroke();
  ctx.restore();
}

// --- Biscuit the farm dog ----------------------------------------------------
export function drawDog(ctx, x, y, phase, time) {
  ctx.save();
  ctx.translate(x, y);
  const run = Math.sin(phase * 2.4);
  ctx.fillStyle = PALETTE.dogBody;
  // Legs
  ctx.strokeStyle = PALETTE.dogBody;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-14, -12); ctx.lineTo(-14 + run * 10, 0);
  ctx.moveTo(14, -12); ctx.lineTo(14 - run * 10, 0);
  ctx.stroke();
  // Body
  ellipse(ctx, 0, -22, 26, 13);
  // Head
  circle(ctx, 28, -32, 11);
  // Snout + ear
  ctx.fillStyle = PALETTE.dogEar;
  ctx.beginPath();
  ctx.ellipse(24, -42, 5, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.dogBody;
  ctx.beginPath();
  ctx.ellipse(38, -30, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail wagging
  ctx.strokeStyle = PALETTE.dogBody;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, -26);
  ctx.quadraticCurveTo(-38, -34 + Math.sin(time * 10) * 6, -40, -44 + Math.sin(time * 10) * 6);
  ctx.stroke();
  // Eye
  ctx.fillStyle = '#1d1d1d';
  circle(ctx, 30, -34, 2);
  ctx.restore();
}
