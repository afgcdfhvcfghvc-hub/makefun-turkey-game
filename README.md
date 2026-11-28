[![make.fun competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/afgcdfhvcfghvc-hub/makefun-turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/afgcdfhvcfghvc-hub/makefun-turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Giblet's Great Escape

A turkey escape game for the make.fun **turkey-run-game-01** bounty. Giblet the
turkey is on the Thanksgiving menu, and the farmer is coming for him. Run 2000 m
from the farmyard, through the cornfield and a dusky barnyard, through Mrs.
Henderson's kitchen — past the oven and the swinging carving knife — and into
the woods. Get caught, and it's dinner time.

## How to play

- **SPACE / ↑ / click** — jump (press again mid-air for a double jump)
- **↓** — duck under low danger
- **← / →** — slow down / hurry (hurrying puts distance on the farmer)
- **R / Enter** — start again after the run ends
- **M** — mute the bleeps

Eat corn to score and to pull away from the farmer; golden corn is worth 50.
A feather gives you a shield, a chili gives you a speed burst, and a slice of
pumpkin pie restores a heart. You have three hearts — and the farmer never
stops gaining, so keep moving.

## What's in the game

- Five stages along the escape route (farmyard, cornfield, barnside dusk, the
  kitchen, the woods), each with its own palette, scenery and dangers
- Eight obstacle types: hay bales, fences, mud puddles, bear traps, rolling
  pumpkins, Biscuit the farm dog, the oven, and the swinging carving knife
- Five pickups: corn, golden corn, feathers (shield), chili (burst), pie (life)
- A chasing farmer whose distance is a live meter — stumble and he closes in
- Score, distance, lives, corn combos and stage banners in the HUD
- Title screen, caught screen and escaped screen, all with restart
- Synthesised WebAudio sound effects, no audio files, no network requests

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no libraries,
nothing loaded over the network. `main.ts` hands it in: it copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`.

## Layout

- `game/index.html` — canvas page
- `game/src/main.js` — game loop and state machine
- `game/src/config.js` — tuning, stages and palette
- `game/src/world.js` — obstacles, pickups, spawning and collisions
- `game/src/critters.js` — Giblet, the farmer and the dog (drawn art)
- `game/src/render.js` — scenery, HUD, title and end screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sound effects
- `game/src/shots.js` — deterministic screenshot poses (`?shot=play` etc.)
