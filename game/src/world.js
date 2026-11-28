// Giblet's Great Escape — the world: obstacles, pickups, spawning, collisions.
// One job: everything the turkey runs through, and what happens when it hits it.

import {
  GROUND_Y, PX_PER_M, SCORE, difficultyAt, STAGES,
} from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stageAt(distanceM) {
  let s = STAGES[0];
  for (const st of STAGES) if (distanceM >= st.from) s = st;
  return s;
}

export function createWorld(seed) {
  return {
    rand: mulberry32(seed),
    seed,
    obstacles: [], // {kind,x,y,w,h,phase,passed,vx}
    pickups: [],   // {kind,x,y,taken,phase}
    particles: [], // {x,y,vx,vy,life,maxLife,color,size,grav}
    nextSpawnX: 1400, // first pattern arrives ~4 s in: a fair breather
    distanceM: 0,
    distancePx: 0,
    score: 0,
    cornStreak: 0,
    comboTimer: 0,
  };
}

function spawnPattern(world, x, diff) {
  const r = world.rand;
  const roll = r();
  const gap = diff.spawnGapMin + r() * (diff.spawnGapMax - diff.spawnGapMin);
  // x is a screen position; nextSpawnX stays in world space (distancePx).
  world.nextSpawnX += gap + 260;

  const addObstacle = (kind, dx, extra = {}) => {
    const dims = {
      hay: { w: 78, h: 58 }, fence: { w: 34, h: 74 }, puddle: { w: 110, h: 16 },
      trap: { w: 64, h: 26 }, pumpkin: { w: 52, h: 52 }, dog: { w: 74, h: 52 },
      oven: { w: 120, h: 130 }, knife: { w: 26, h: 120 },
    }[kind];
    world.obstacles.push({
      kind, x: x + dx, y: GROUND_Y - dims.h, w: dims.w, h: dims.h,
      phase: r() * Math.PI * 2, passed: false, vx: kind === 'pumpkin' ? -40 : 0, ...extra,
    });
  };
  const addPickup = (kind, dx, dy) => {
    world.pickups.push({ kind, x: x + dx, y: GROUND_Y - dy, taken: false, phase: r() * Math.PI * 2 });
  };

  if (roll < 0.34) {
    // Single hurdle + a corn stack to eat on the way over it.
    const kind = r() < 0.5 ? 'hay' : 'fence';
    addObstacle(kind, 0);
    addPickup('corn', 0, 150); addPickup('corn', 0, 210);
    addPickup('corn', -130, 60); addPickup('corn', 130, 60);
  } else if (roll < 0.50) {
    // Double hurdle: two close jumps.
    addObstacle('hay', 0);
    addObstacle(r() < 0.5 ? 'fence' : 'hay', 190);
    addPickup('corn', 0, 150); addPickup('corn', 190, 150);
    addPickup('corn', 95, 60);
  } else if (roll < 0.62) {
    // Mud puddle: jump it and eat the stack, or run through and stumble.
    addObstacle('puddle', 0);
    addPickup('corn', 0, 150); addPickup('corn', 0, 210);
    addPickup('corn', 150, 60); addPickup('corn', 210, 60);
  } else if (roll < 0.72 && diff.trapChance > r()) {
    addObstacle('trap', 0);
    addPickup('goldenCorn', 0, 150);
  } else if (roll < 0.82 && diff.dogChance > r()) {
    addObstacle('dog', 0);
    addPickup('feather', -90, 140);
  } else if (roll < 0.90) {
    // Rolling pumpkin from the right, corn trail behind it.
    addObstacle('pumpkin', 0);
    addPickup('corn', 120, 60); addPickup('corn', 180, 60);
  } else if (diff.knifeChance > 0 && r() < 0.8) {
    // Kitchen: swinging carving knife, then the oven.
    addObstacle('knife', 0);
    addObstacle('oven', 240);
    addPickup('chili', 120, 170);
  } else {
    // Rest stop: a feast of corn and maybe a pie.
    addPickup('corn', -60, 60); addPickup('corn', 0, 60); addPickup('corn', 60, 60);
    addPickup('corn', 30, 150);
    if (r() < 0.3) addPickup('pie', 0, 170);
    if (r() < 0.4) addPickup('chili', 140, 170);
    if (r() < 0.35) addPickup('feather', -140, 150);
  }
}

export function updateWorld(world, dt, speed, distanceM) {
  const diff = difficultyAt(distanceM);
  const dx = speed * dt;
  world.distancePx += dx;
  world.distanceM = world.distancePx / PX_PER_M;

  // Spawn ahead of the right edge. Screen x of a world point W is
  // W - distancePx + 300 (the turkey sits at screen x 300).
  const rightEdge = world.distancePx + 1100;
  while (world.nextSpawnX < rightEdge) {
    spawnPattern(world, world.nextSpawnX - world.distancePx + 300, diff);
  }

  // Move obstacles left relative to the world.
  for (const o of world.obstacles) {
    o.x -= dx + (o.vx || 0) * dt;
    if (o.kind === 'knife') o.phase += dt * 2.6;
    if (o.kind === 'pumpkin') o.phase += dt * 6;
    if (o.kind === 'dog') o.phase += dt * 7;
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -220);
  for (const p of world.pickups) p.x -= dx;
  world.pickups = world.pickups.filter((p) => p.x > -80 && !p.taken);

  // Particles.
  for (const pt of world.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += (pt.grav || 0) * dt;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);

  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.cornStreak = 0;
  }
}

export function burst(world, x, y, color, n, speed = 160, grav = 500) {
  for (let i = 0; i < n; i++) {
    const a = world.rand() * Math.PI * 2;
    const v = speed * (0.4 + world.rand() * 0.8);
    world.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.5 + world.rand() * 0.5, maxLife: 1, color,
      size: 3 + world.rand() * 5, grav,
    });
  }
}

export function dust(world, x, y) {
  world.particles.push({
    x: x + (world.rand() - 0.5) * 20, y, vx: -40 - world.rand() * 40,
    vy: -30 - world.rand() * 40, life: 0.4, maxLife: 0.4, color: '#d9c9a8',
    size: 4 + world.rand() * 4, grav: -40,
  });
}

// --- Collisions ---------------------------------------------------------------
// Returns events: {type:'hit'|'stumble'|'pickup', kind, x, y}
export function checkCollisions(world, turkey) {
  const events = [];
  const tx0 = turkey.x - 26, tx1 = turkey.x + 30;
  const ty0 = turkey.y - (turkey.ducking ? 48 : 74), ty1 = turkey.y;
  const airborne = turkey.y < GROUND_Y - 4;

  for (const o of world.obstacles) {
    if (o.passed) continue;
    // Knife blade swings: its danger box moves with the pendulum.
    let ox0 = o.x, ox1 = o.x + o.w, oy0 = o.y, oy1 = o.y + o.h;
    if (o.kind === 'knife') {
      const swing = Math.sin(o.phase) * 90;
      ox0 = o.x + swing - 8; ox1 = o.x + swing + 18;
      oy0 = o.y + 30; oy1 = o.y + o.h;
    }
    if (tx1 > ox0 + 6 && tx0 < ox1 - 6 && ty1 > oy0 + 6 && ty0 < oy1 - 4) {
      if (o.kind === 'puddle') {
        o.passed = true;
        events.push({ type: 'stumble', kind: 'puddle', x: o.x, y: GROUND_Y });
      } else {
        o.passed = true;
        events.push({ type: 'hit', kind: o.kind, x: o.x, y: o.y + o.h / 2 });
      }
    } else if (o.x + o.w < tx0 && !o.passed) {
      o.passed = true; // cleared cleanly
    }
  }

  for (const p of world.pickups) {
    if (p.taken) continue;
    const dx = p.x - turkey.x;
    // Pickup magnet centre: just above the turkey's feet, so ground corn is
    // eaten while running and high corn while jumping over an obstacle.
    const dy = p.y - (turkey.y - 20);
    if (dx * dx + dy * dy < 62 * 62) {
      p.taken = true;
      events.push({ type: 'pickup', kind: p.kind, x: p.x, y: p.y });
    }
  }
  return events;
}

export function applyPickup(world, turkey, kind) {
  if (kind === 'corn') {
    world.cornStreak += 1;
    world.comboTimer = 2.5;
    const bonus = Math.min(world.cornStreak, 8) - 1;
    world.score += SCORE.corn + bonus;
    return { gap: 1.2, score: SCORE.corn + bonus };
  }
  if (kind === 'goldenCorn') { world.score += SCORE.goldenCorn; return { gap: 4, score: SCORE.goldenCorn }; }
  if (kind === 'feather') { turkey.shield = true; world.score += SCORE.feather; return { gap: 2, score: SCORE.feather }; }
  if (kind === 'chili') { world.score += SCORE.chili; return { gap: 10, boost: true, score: SCORE.chili }; }
  if (kind === 'pie') { world.score += SCORE.pie; return { gap: 6, life: true, score: SCORE.pie }; }
  return { gap: 0, score: 0 };
}
