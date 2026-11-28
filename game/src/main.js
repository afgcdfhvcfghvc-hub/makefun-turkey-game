// Giblet's Great Escape — game loop, state machine and scoring.
// One job: own the run (title → playing → caught/escaped → restart) and
// wire input, physics, collisions and rendering together.

import {
  VIEW_W, VIEW_H, GROUND_Y, GRAVITY, JUMP_V, DOUBLE_JUMP_V,
  GAP_START, GAP_HIT_LOSS, GAP_STUMBLE_LOSS, GAP_DECAY_PER_S,
  LIVES_START, WIN_DISTANCE_M, SCORE, difficultyAt, PX_PER_M,
} from './config.js';
import { createInput } from './input.js';
import { sfx, ensureAudio, toggleMute } from './audio.js';
import { createTurkey, createFarmer } from './critters.js';
import {
  createWorld, updateWorld, checkCollisions, applyPickup, burst, dust, stageAt,
} from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 20261128);

function loadBest() {
  try { return Number(window.localStorage.getItem('giblet-best') || 0) || 0; }
  catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem('giblet-best', String(v)); } catch { /* ignore */ }
}

const game = {
  state: 'title',
  time: 0,
  world: createWorld(seed),
  turkey: createTurkey(),
  farmer: createFarmer(),
  lives: LIVES_START,
  gap: GAP_START,
  boostTimer: 0,
  stageBanner: 0,
  cornEaten: 0,
  best: loadBest(),
  escaped: false,
  shotFrozen: false,
  lastStage: stageAt(0).name,
  slowHeld: false,
  fastHeld: false,
  dustTimer: 0,
};

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  game.world = createWorld((seed + Date.now() % 100000) >>> 0);
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.lives = LIVES_START;
  game.gap = GAP_START;
  game.boostTimer = 0;
  game.stageBanner = 0;
  game.cornEaten = 0;
  game.escaped = false;
  game.state = 'playing';
  game.lastStage = stageAt(0).name;
  ensureAudio();
  sfx.click();
  setStatus('Running! Jump the fences, eat the corn, outrun the farmer.');
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  game.escaped = escaped;
  if (escaped) {
    game.world.score += SCORE.escapeBonus;
    sfx.escaped();
    setStatus(`Escaped! Final score ${Math.floor(game.world.score)}.`);
  } else {
    sfx.caught();
    setStatus(`Caught! Final score ${Math.floor(game.world.score)}. Press R to run again.`);
  }
  if (game.world.score > game.best) {
    game.best = Math.floor(game.world.score);
    saveBest(game.best);
  }
}

function doJump() {
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
    startRun();
    return;
  }
  const t = game.turkey;
  if (t.y >= GROUND_Y - 1) {
    t.vy = -JUMP_V;
    t.jumps = 1;
    t.squash = 1;
    sfx.jump();
  } else if (t.jumps < 2) {
    t.vy = -DOUBLE_JUMP_V;
    t.jumps = 2;
    t.squash = 1;
    sfx.doubleJump();
    burst(game.world, t.x, t.y + 10, '#fff', 6, 90, 100);
  }
}

function onHit(kind, x, y) {
  const t = game.turkey;
  if (t.invuln > 0) return;
  if (t.shield) {
    t.shield = false;
    t.invuln = 1.0;
    game.gap = Math.max(0, game.gap - 6);
    burst(game.world, x, y, '#ffd23f', 16, 220, 300);
    sfx.feather();
    return;
  }
  game.lives -= 1;
  game.gap = Math.max(0, game.gap - GAP_HIT_LOSS);
  t.invuln = 1.4;
  t.squash = -1;
  burst(game.world, t.x, t.y - 40, '#fff', 18, 240, 400);
  burst(game.world, t.x, t.y - 40, '#d93a2b', 8, 160, 300);
  sfx.hit();
  if (kind === 'dog') sfx.bark();
  if (game.lives <= 0 || game.gap <= 0) endRun(false);
}

function onStumble() {
  game.gap = Math.max(0, game.gap - GAP_STUMBLE_LOSS);
  burst(game.world, game.turkey.x, GROUND_Y, '#6b4a2a', 12, 140, 400);
  if (game.gap <= 0) endRun(false);
}

function onPickup(kind, x, y) {
  const res = applyPickup(game.world, game.turkey, kind);
  if (kind === 'corn' || kind === 'goldenCorn') {
    game.cornEaten += 1;
    burst(game.world, x, y, '#ffd23f', kind === 'goldenCorn' ? 14 : 7, 120, 150);
    if (kind === 'goldenCorn') sfx.golden(); else sfx.corn();
  } else if (kind === 'feather') {
    burst(game.world, x, y, '#fff8e6', 10, 110, 120);
    sfx.feather();
  } else if (kind === 'chili') {
    game.boostTimer = 2.5;
    burst(game.world, x, y, '#ff6b4a', 14, 180, 150);
    sfx.chili();
  } else if (kind === 'pie') {
    if (game.lives < 3) game.lives += 1;
    burst(game.world, x, y, '#e8722a', 12, 130, 150);
    sfx.golden();
  }
  game.gap = Math.min(100, game.gap + res.gap);
}

function update(dt) {
  const t = game.turkey;
  const world = game.world;

  // Speed: difficulty ramp, chili burst, fast/slow keys.
  const diff = difficultyAt(world.distanceM);
  let speed = diff.speed;
  if (game.boostTimer > 0) { speed *= 1.5; game.boostTimer -= dt; }
  if (game.fastHeld) speed *= 1.2;
  if (game.slowHeld) speed *= 0.8;
  game.speed = speed; // exposed for play-testing

  updateWorld(world, dt, speed, world.distanceM);
  world.score += dt * (speed / PX_PER_M) * SCORE.metre;

  // Turkey physics.
  t.runPhase += dt * (speed / 28);
  t.squash *= Math.pow(0.02, dt); // ease back to 0
  if (t.invuln > 0) t.invuln -= dt;
  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    if (t.vy > 500) { t.squash = -1; dust(world, t.x, GROUND_Y); }
    t.y = GROUND_Y;
    t.vy = 0;
    t.jumps = 0;
  }
  t.ducking = game.duckHeld === true;
  game.farmer.runPhase += dt * (speed / 26);

  // Running dust.
  game.dustTimer -= dt;
  if (t.y >= GROUND_Y - 1 && game.dustTimer <= 0) {
    dust(world, t.x - 20, GROUND_Y);
    game.dustTimer = 0.09;
  }

  // The farmer never stops gaining.
  game.gap -= GAP_DECAY_PER_S * dt;
  if (game.fastHeld) game.gap += 0.6 * dt;
  if (game.slowHeld) game.gap -= 0.8 * dt;
  if (game.gap <= 0) { endRun(false); return; }

  // Stage banner on change.
  const stage = stageAt(world.distanceM);
  if (stage.name !== game.lastStage) {
    game.lastStage = stage.name;
    game.stageBanner = 2.2;
    sfx.stage();
  }
  if (game.stageBanner > 0) game.stageBanner -= dt;

  // Collisions.
  for (const ev of checkCollisions(world, t)) {
    if (ev.type === 'hit') onHit(ev.kind, ev.x, ev.y);
    else if (ev.type === 'stumble') onStumble();
    else if (ev.type === 'pickup') onPickup(ev.kind, ev.x, ev.y);
    if (game.state !== 'playing') return;
  }

  // Win: reach the woods.
  if (world.distanceM >= WIN_DISTANCE_M) endRun(true);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!game.shotFrozen) {
    game.time += dt;
    if (game.state === 'playing') update(dt);
    else if (game.state === 'title') game.farmer.runPhase += dt * 6;
  }
  render(ctx, game);
  requestAnimationFrame(frame);
}

// Input wiring.
createInput(canvas, {
  onJump: () => { ensureAudio(); doJump(); },
  onConfirm: () => {
    ensureAudio();
    if (game.state !== 'playing') startRun();
  },
  onPointer: () => {
    ensureAudio();
    if (game.state === 'playing') doJump();
    else startRun();
  },
  onDuck: (held) => { game.duckHeld = held; },
  onSlow: (held) => { game.slowHeld = held; },
  onFast: (held) => { game.fastHeld = held; },
  onMute: () => { const m = toggleMute(); setStatus(m ? 'Sound off.' : 'Sound on.'); },
});

// Screenshot pose: freeze one deterministic frame of the real game.
if (shotName) {
  const ok = applyShot(game, shotName);
  if (!ok) console.warn(`unknown shot: ${shotName}`);
}

// Debug / play-test hook: the page exposes its own state for inspection.
window.__game = game;
window.__giblet = {
  state: () => game.state,
  score: () => Math.floor(game.world.score),
  distance: () => Math.floor(game.world.distanceM),
  lives: () => game.lives,
  gap: () => game.gap,
};

setStatus("Giblet's Great Escape. Press Space or click to run.");
requestAnimationFrame(frame);
