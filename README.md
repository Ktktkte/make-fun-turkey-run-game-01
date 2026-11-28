# make-fun-turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Ktktkte/make-fun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Ktktkte/make-fun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey's Great Escape — a 2D canvas turkey escape game. You are a turkey on
Thanksgiving morning, escaping becoming dinner: outrun the farmer from the
farmyard through the barn to the kitchen, jump fences and hay bales, dodge
falling carving knives and the oven, grab corn, hide in bushes, and reach the
forest gate at 1200 m to escape.

v2 adds a double jump, a dash (SHIFT / X), crows to duck under, pumpkins,
golden corn, a feather shield that blocks one hit, a corn combo multiplier,
and particles — the full list is in BRIEF.md.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests: the game
is plain static files under `game/` (index.html + ES modules).

Controls: SPACE / click — jump (twice = double jump) · SHIFT / X — dash ·
↓ — duck under crows · H — hide in a bush · M — mute · P — pause · R — restart.

## How it is built

- `main.ts` — the program/v1 entrypoint: copies `game/` + `screenshots/` to
  the output dir and writes `dossier.json` with the vendored make.fun library.
- `game/src/config.js` — every tuning number in one place.
- `game/src/random.js` — seeded RNG, so the world and the screenshots are
  reproducible.
- `game/src/input.js` — keyboard, mouse and touch controls.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/turkey.js` — the player turkey: physics and states.
- `game/src/farmer.js` — the farmer: he chases, searches, and corners.
- `game/src/world.js` — obstacles, corn, bushes and falling knives.
- `game/src/render.js` — all canvas art: turkey, farmer, farm, kitchen, HUD.
- `game/src/main.js` — state machine, fixed-step simulation, screenshot
  states (`?shot=start|play|kitchen|end`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=md2m7pb0&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
