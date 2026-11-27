// Tuning constants for Turkey's Great Escape. One place for every number the
// game balances on, so a tweak never means hunting through the logic.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 460;

export const STAGES = [
  { name: 'FARMYARD', from: 0, speed: 260, knifeEvery: 9.0, spawnGap: [420, 700] },
  { name: 'BARN', from: 400, speed: 305, knifeEvery: 6.5, spawnGap: [360, 600] },
  { name: 'KITCHEN', from: 900, speed: 350, knifeEvery: 4.5, spawnGap: [300, 520] },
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
  maxLives: 3,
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
