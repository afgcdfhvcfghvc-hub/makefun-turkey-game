// Giblet's Great Escape — screenshot scenes (?shot=start|play|kitchen|end).
// One job: pose one frozen, dense, readable frame of the game's own code.
// The game loop renders the posed state without advancing it, so a headless
// browser capture is a real render of the game, not a mock-up.

import { GROUND_Y, PX_PER_M, WIN_DISTANCE_M } from './config.js';
import { stageAt, burst } from './world.js';

function poseObstacle(world, kind, x) {
  const dims = {
    hay: { w: 78, h: 58 }, fence: { w: 34, h: 74 }, puddle: { w: 110, h: 16 },
    trap: { w: 64, h: 26 }, pumpkin: { w: 52, h: 52 }, dog: { w: 74, h: 52 },
    oven: { w: 120, h: 130 }, knife: { w: 26, h: 120 },
  }[kind];
  world.obstacles.push({
    kind, x, y: GROUND_Y - dims.h, w: dims.w, h: dims.h,
    phase: 0.9, passed: false, vx: 0,
  });
}

function posePickup(world, kind, x, dy) {
  world.pickups.push({ kind, x, y: GROUND_Y - dy, taken: false, phase: 0.4 });
}

function setDistance(game, m) {
  game.world.distanceM = m;
  game.world.distancePx = m * PX_PER_M;
}

export function applyShot(game, name) {
  const { world, turkey } = game;
  game.shotFrozen = true;
  game.time = 3.7; // fixed clock: clouds, bobbing and flicker hold still
  world.obstacles = [];
  world.pickups = [];
  world.particles = [];
  turkey.invuln = 0;

  if (name === 'start') {
    game.state = 'title';
    setDistance(game, 0);
    world.score = 0;
    game.best = 0;
    game.gap = 62;
    game.lives = 3;
    // Turkey on the right, clear of the title text; farmer at the left edge.
    turkey.x = 1060; turkey.y = GROUND_Y; turkey.ducking = false;
    // A lively farmyard behind the title card.
    poseObstacle(world, 'hay', 980);
    poseObstacle(world, 'fence', 1120);
    posePickup(world, 'corn', 700, 60);
    posePickup(world, 'corn', 760, 110);
    posePickup(world, 'corn', 820, 60);
    posePickup(world, 'goldenCorn', 900, 160);
    return true;
  }

  if (name === 'play') {
    game.state = 'playing';
    setDistance(game, 312);
    world.score = 1240;
    world.cornStreak = 5;
    world.comboTimer = 2;
    game.gap = 26; // the farmer is right on Giblet's tail
    game.lives = 3;
    // Turkey mid-jump over a hay bale, dog ahead, corn arc above.
    turkey.x = 300; turkey.y = GROUND_Y - 150; turkey.squash = 1;
    poseObstacle(world, 'hay', 420);
    poseObstacle(world, 'dog', 640);
    poseObstacle(world, 'fence', 900);
    poseObstacle(world, 'pumpkin', 1080);
    // Corn stack over the hay bale (eaten mid-jump) + ground corn.
    posePickup(world, 'corn', 420, 150);
    posePickup(world, 'corn', 420, 210);
    posePickup(world, 'corn', 290, 60);
    posePickup(world, 'corn', 550, 60);
    posePickup(world, 'goldenCorn', 760, 170);
    posePickup(world, 'corn', 980, 60);
    burst(world, 300, GROUND_Y - 40, '#d9c9a8', 10, 120, 200);
    burst(world, 460, GROUND_Y - 180, '#ffd23f', 8, 90, 120);
    return true;
  }

  if (name === 'kitchen') {
    game.state = 'playing';
    setDistance(game, 1560);
    world.score = 4860;
    world.cornStreak = 0;
    game.gap = 44;
    game.lives = 2;
    turkey.x = 300; turkey.y = GROUND_Y - 110; turkey.squash = 1;
    turkey.shield = true;
    poseObstacle(world, 'knife', 480);
    poseObstacle(world, 'oven', 700);
    poseObstacle(world, 'trap', 950);
    poseObstacle(world, 'hay', 1150);
    posePickup(world, 'chili', 600, 170);
    posePickup(world, 'corn', 880, 120);
    posePickup(world, 'goldenCorn', 1020, 170);
    burst(world, 700, GROUND_Y - 140, '#ff7a2a', 12, 110, 160);
    return true;
  }

  if (name === 'end') {
    game.state = 'escaped';
    game.escaped = true;
    setDistance(game, WIN_DISTANCE_M);
    world.score = 7420;
    game.best = 7420;
    game.gap = 88;
    game.lives = 2;
    game.cornEaten = 47;
    turkey.x = 300; turkey.y = GROUND_Y; turkey.ducking = false;
    // Fireworks over the woods: big, bright bursts that survive the shrink.
    const fireworks = (x, y, color) => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const v = 120 + (i % 5) * 40;
        // Frozen frame: place each spark already spread along its flight,
        // so the ring reads even though time never advances.
        world.particles.push({
          x: x + Math.cos(a) * v * 0.45, y: y + Math.sin(a) * v * 0.45,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          life: 0.9, maxLife: 1, color, size: 7 + (i % 4) * 2, grav: 60,
        });
      }
    };
    fireworks(420, 200, '#ffd23f');
    fireworks(820, 160, '#ff6b5e');
    fireworks(1080, 240, '#7ddb6b');
    fireworks(640, 300, '#ffffff');
    poseObstacle(world, 'hay', 980);
    posePickup(world, 'corn', 700, 60);
    posePickup(world, 'goldenCorn', 880, 150);
    return true;
  }

  return false;
}

export function shotNames() { return ['start', 'play', 'kitchen', 'end']; }
export { stageAt };
