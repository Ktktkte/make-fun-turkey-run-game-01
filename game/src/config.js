// Tuning constants for Turkey's Great Escape. One place for every number the
// game balances on, so a tweak never means hunting through the logic.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 460;

export const STAGES = [
  { name: 'FARMYARD', from: 0, speed: 260, knifeEvery: 9.0, spawnGap: [460, 720] },
  { name: 'BARN', from: 400, speed: 305, knifeEvery: 6.5, spawnGap: [380, 620] },
  { name: 'KITCHEN', from: 900, speed: 350, knifeEvery: 4.5, spawnGap: [320, 540] },
];
export const ESCAPE_DISTANCE = 1200; // metres to the forest gate
export const METRES_PER_PX = 0.1;

export const TURKEY = {
  x: 170,
  width: 54,
  height: 62,
  duckHeight: 34,
  gravity: 2400,
  jumpVelocity: -840,
  doubleJumpVelocity: -680, // v2: second jump, weaker than the first
  maxLives: 3,
};

// v2: dash — a short burst of speed with brief invulnerability.
export const DASH = {
  duration: 0.35, // seconds of invulnerability + extra scroll speed
  cooldown: 3.0, // seconds before the next dash
  speedMultiplier: 1.6,
  gapGain: 2.0, // metres the farmer falls back after a dash
};

// v2: corn combo — consecutive corn without a hit multiplies the score.
export const COMBO = {
  perStep: 4, // every 4 corn in a row raises the multiplier by 1
  maxMultiplier: 4,
  goldCornScore: 50,
  goldCornGap: 3.0, // metres gained per golden corn
};

// v2: pickups and new hazards.
export const POWERUPS = {
  featherEvery: [300, 420], // metres between feather-shield spawns
  goldCornChance: 0.12, // chance a corn spawn is golden instead
  crowFromStage: 1, // crows appear from the Barn onward
  crowChance: 0.16, // chance per spawn tick to add a crow
  crowSpeed: 120, // extra px/s a crow flies left, on top of scroll speed
  crowY: 382, // crow band top — ducking (top 426) clears it, standing does not
  crowHeight: 22,
  knifeWarnTime: 0.85, // seconds a knife is telegraphed (v1: 0.7)
};

export const FARMER = {
  startGap: 12, // metres behind the turkey
  catchGap: 0,
  cleanGain: 0.6, // metres per second the gap opens while running clean
  mudLoss: 2.0, // metres per second the gap closes in mud
  hitLoss: 4, // metres lost on one hit
  cornGain: 1.5, // metres gained per corn cob
  searchEvery: 15, // seconds between the farmer pausing to search
  searchTime: 1.6, // seconds a search lasts
  stunTime: 1.2, // seconds the turkey is stunned after a hit
};

export const SCORE = { corn: 10, stageBonus: 150, escapeBonus: 500 };

export const SHOT_SEED = 7;
