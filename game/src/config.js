// Giblet's Great Escape — tuning, stages and palette.
// One job: every number the game balances on, in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612; // top of the ground line
export const GRAVITY = 2600;
export const JUMP_V = 980;
export const DOUBLE_JUMP_V = 860;
export const BASE_SPEED = 330; // px/s at the start of a run
export const MAX_SPEED = 620;
export const WIN_DISTANCE_M = 2000;
export const PX_PER_M = 30; // world px per metre of distance (a full run takes ~2 minutes)

// The farmer's gap: 100 = far behind and safe, 0 = caught.
export const GAP_START = 62;
export const GAP_HIT_LOSS = 16; // gap lost when an obstacle is hit
export const GAP_STUMBLE_LOSS = 7; // gap lost when tripping on a low obstacle
export const GAP_CORN_GAIN = 1.2;
export const GAP_GOLDEN_GAIN = 4;
export const GAP_DECAY_PER_S = 0.8; // the farmer never stops gaining
export const GAP_BOOST_GAIN = 10; // chili pepper burst

export const LIVES_START = 3;

// Stages along the 2000 m escape route.
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: ['#ffd98a', '#ff9e5e'], sun: '#fff3b0', hill: '#7fae4e', hillFar: '#a8c66c', ground: '#c98f4e', accent: '#e4572e' },
  { name: 'CORNFIELD', from: 450, sky: ['#ffe9a8', '#ffb347'], sun: '#fff8c9', hill: '#8fae3e', hillFar: '#b5c95e', ground: '#d9a441', accent: '#d97b29' },
  { name: 'BARNSIDE DUSK', from: 950, sky: ['#ff9e7d', '#7d5a8f'], sun: '#ffcf7d', hill: '#5d7a3a', hillFar: '#7d9a52', ground: '#8a5a34', accent: '#c94f43' },
  { name: 'THE KITCHEN', from: 1450, sky: ['#3a2b3f', '#241a2e'], sun: '#ffd27d', hill: '#4a3550', hillFar: '#5d4468', ground: '#6b4a3a', accent: '#ff6b4a' },
  { name: 'THE WOODS', from: 1950, sky: ['#bfe3ff', '#7fb069'], sun: '#fff3b0', hill: '#4e7a3a', hillFar: '#6b9a4e', ground: '#7a5a34', accent: '#2e933c' },
];

// Difficulty ramps with distance: speed, spawn gap, obstacle mix.
export function difficultyAt(distanceM) {
  const t = Math.min(1, distanceM / WIN_DISTANCE_M);
  return {
    speed: BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t,
    spawnGapMin: 300 - 110 * t,
    spawnGapMax: 560 - 190 * t,
    knifeChance: distanceM >= 1450 ? 0.22 : 0,
    dogChance: 0.10 + 0.10 * t,
    trapChance: 0.08 + 0.10 * t,
  };
}

// Score values.
export const SCORE = {
  corn: 10,
  goldenCorn: 50,
  feather: 25,
  chili: 15,
  pie: 100,
  metre: 1,
  escapeBonus: 500,
};

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyBelly: '#d9a066',
  turkeyHead: '#c96f4a',
  turkeyWattle: '#d93a2b',
  turkeyFeather: '#6b4423',
  turkeyTail: ['#b5651d', '#d97b29', '#8a5a2b', '#e8a33d'],
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3a5a8c',
  farmerHat: '#e8c33d',
  farmerSkin: '#e8b88a',
  dogBody: '#7a5230',
  dogEar: '#4a2f1a',
  corn: '#ffd23f',
  cornHusk: '#4e9a3a',
  knifeBlade: '#dfe6ea',
  ovenBody: '#3d3d4a',
  ovenGlow: '#ff7a2a',
};
