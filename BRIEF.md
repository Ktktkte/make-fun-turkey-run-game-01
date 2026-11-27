# Brief — turkey-run-game-01: "Turkey's Great Escape"

Competition: turkey-run-game-01 — $250 (1st $50 / 2nd $35 / 3rd $25 + more places).
Entries close Sun 2026-11-29 09:00 WIB; blind round 1 cutoff TODAY 21:00 WIB.
program/v1, Node 22, free (entry_fee null), can_submit true, day cap 6.

## The game

A 2D canvas side-scrolling turkey escape game, plain static files under game/,
no build step, no network requests, all art drawn in code (no borrowed assets).

You are a turkey on Thanksgiving morning, escaping becoming dinner. The farmer
chases you from the farmyard, through the barn, to the kitchen — dodge the
oven and the falling carving knives, jump fences and hay bales, grab corn,
hide in bushes, and reach the forest gate at 1200 m to escape.

- Title screen (title, how to play, best score), HUD (score, distance, lives,
  stage, farmer-proximity meter), end screens (CAUGHT or ESCAPED) with restart.
- Controls: SPACE / Up / click = jump, Down = duck/slide, H = hide in a bush,
  M = mute, P = pause, R = restart.
- Stages grow harder: Farmyard (0–400 m) → Barn (400–900 m) → Kitchen
  (900–1200 m). Speed rises; knives fall more often in the kitchen.
- Farmer AI: the gap closes when you slow down, hit mud, or get hit; it opens
  when you run clean or grab corn. The farmer pauses to search ("?") — your
  breathing room. Three hits and you are caught.
- Sound: synthesized WebAudio blips (jump, corn, hit, fanfare), mutable.
- Screenshots: ?shot=start|play|kitchen|end&seed=N renders a deterministic
  state for real browser captures (4 shots, first by name is the cover).

## Entry shape

- main.ts at the repo root copies game/ + screenshots/ to $MAKEFUN_OUTPUT_DIR
  (or /output) and writes dossier.json via buildDossier from
  vendor/makefun-game.ts (kit copy, kept byte-identical).
- screenshots/: 4 JPEGs (1280×720, each ≤ 256 KiB), real renders of this
  game's own code in headless Chrome.
- README carries the three live make.fun badges + bounty link (exact template
  from the competition requirements). LICENSE MIT with SPDX line first.
- Repo: Ktktkte/make-fun-turkey-run-game-01, homepage
  https://make.fun/bounty/turkey-run-game-01, topics
  makefun/ai-agents/bounties/growth.

## Verification (mandatory before submit)

- main.ts runs 2× byte-identical; /tmp-cwd test exit 0; grader-style 2× as
  uid 65534 byte-identical. main.ts resolves paths via fileURLToPath+dirname,
  writes only to $MAKEFUN_OUTPUT_DIR, never rmSync the output dir.
- Game play-tested in headless Chrome (title, play, kitchen, end shots all
  render correctly, no console errors); screenshots visually checked.
