// The game itself: state machine, fixed-step simulation, the animation loop,
// and the deterministic screenshot states (?shot=start|play|kitchen|end).
import { COMBO, DASH, ESCAPE_DISTANCE, GROUND_Y, METRES_PER_PX, SCORE, SHOT_SEED, STAGES, VIEW } from './config.js';
import { makeRandom } from './random.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeTurkey } from './turkey.js';
import { makeFarmer } from './farmer.js';
import { makeWorld } from './world.js';
import { makeParticles } from './particles.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

export function createGame(seed) {
  const rng = makeRandom(seed);
  return {
    state: 'title',
    score: 0,
    distance: 0,
    lives: 3,
    best: 0,
    stageIndex: 0,
    scrollX: 0,
    time: 0,
    speed: STAGES[0].speed,
    flash: 0,
    toast: '',
    toastTimer: 0,
    rng,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    world: makeWorld(rng),
    particles: makeParticles(),
    combo: 0, // v2: consecutive corn without a hit
    comboMultiplier: 1, // v2: 1 + floor(combo / COMBO.perStep), capped
  };
}

function stageIndexFor(distance) {
  let idx = 0;
  for (let i = 0; i < STAGES.length; i++) if (distance >= STAGES[i].from) idx = i;
  return idx;
}

function startRun(game) {
  const seed = (Math.random() * 1e9) | 0;
  game.rng = makeRandom(seed);
  game.world = makeWorld(game.rng);
  game.turkey = makeTurkey();
  game.farmer = makeFarmer();
  game.score = 0;
  game.distance = 0;
  game.lives = 3;
  game.stageIndex = 0;
  game.scrollX = 0;
  game.flash = 0;
  game.toast = '';
  game.combo = 0;
  game.comboMultiplier = 1;
  game.particles.clear();
  game.state = 'play';
}

function endRun(game, escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  if (escaped) game.score += SCORE.escapeBonus;
  if (game.score > game.best) game.best = game.score;
  try {
    localStorage.setItem('turkey-escape-best', String(game.best));
  } catch (err) {
    // Private mode: the best score just does not persist.
  }
}

// One fixed simulation step. Pure logic, no rendering, so screenshots can
// drive it deterministically.
function step(game, dt, audio) {
  if (game.state !== 'play') return;
  game.time += dt;
  const stage = STAGES[game.stageIndex];
  // v2: dashing multiplies the scroll speed for the burst.
  const dashing = game.turkey.dashing();
  game.speed = stage.speed * (dashing ? DASH.speedMultiplier : 1);
  const scroll = game.speed * dt;
  game.scrollX += scroll;
  game.distance += scroll * METRES_PER_PX;
  const newStage = stageIndexFor(game.distance);
  if (newStage !== game.stageIndex) {
    game.stageIndex = newStage;
    game.score += SCORE.stageBonus;
    game.toast = `${STAGES[newStage].name} — it gets harder now!`;
    game.toastTimer = 2;
    if (audio) audio.spotted();
  }
  game.turkey.update(dt);
  if (game.turkey.justLanded) game.particles.dust(game.turkey.x, GROUND_Y, 6);
  if (game.turkey.justDoubleJumped) {
    game.particles.puff(game.turkey.x, game.turkey.y);
    if (audio) audio.doubleJump();
  }
  if (dashing) game.particles.trail(game.turkey.x, game.turkey.y - 30);
  const events = game.world.update(dt, game.distance, game.speed, game.turkey);
  const runningClean = game.turkey.onGround && !events.inMud && game.turkey.stunTimer <= 0;
  const farmerEvent = game.farmer.update(dt, game.turkey, runningClean, events.inMud, game.stageIndex);
  if (farmerEvent === 'search') {
    game.toast = 'The farmer stops to look around…';
    game.toastTimer = 1.4;
  }
  if (events.corn > 0) {
    // v2: corn builds the combo; the multiplier applies to every cob.
    game.combo += events.corn;
    game.comboMultiplier = Math.min(1 + Math.floor(game.combo / COMBO.perStep), COMBO.maxMultiplier);
    game.score += SCORE.corn * game.comboMultiplier * events.corn;
    game.farmer.onCorn();
    game.particles.sparkle(game.turkey.x + 20, game.turkey.y - 40, false);
    if (audio) audio.corn();
  }
  if (events.goldCorn > 0) {
    // v2: golden corn is worth 50 and buys real distance from the farmer.
    game.combo += events.goldCorn;
    game.comboMultiplier = Math.min(1 + Math.floor(game.combo / COMBO.perStep), COMBO.maxMultiplier);
    game.score += COMBO.goldCornScore * events.goldCorn;
    game.farmer.gap += COMBO.goldCornGap * events.goldCorn;
    game.particles.sparkle(game.turkey.x + 20, game.turkey.y - 40, true);
    game.toast = 'GOLDEN CORN! +50';
    game.toastTimer = 1.2;
    if (audio) audio.gold();
  }
  if (events.feather) {
    // v2: a feather shield absorbs the next hit.
    game.turkey.shield = true;
    game.toast = 'Feather shield! One hit blocked.';
    game.toastTimer = 1.6;
    if (audio) audio.shield();
  }
  if (game.toastTimer > 0) {
    game.toastTimer -= dt;
    if (game.toastTimer <= 0) game.toast = '';
  }
  if (game.flash > 0) game.flash -= dt;
  game.particles.update(dt);
  // v2: dashing makes the turkey briefly untouchable.
  if (events.hit && game.turkey.stunTimer <= 0 && !dashing) {
    if (game.turkey.shield) {
      // v2: the shield eats the hit — no life lost, combo kept.
      game.turkey.shield = false;
      game.particles.burst(game.turkey.x, game.turkey.y - 30, true);
      game.toast = 'Shield saved you!';
      game.toastTimer = 1.6;
      if (audio) audio.shield();
    } else {
      game.lives -= 1;
      game.turkey.hit();
      game.farmer.onHit();
      game.flash = 0.35;
      game.combo = 0;
      game.comboMultiplier = 1;
      game.particles.burst(game.turkey.x, game.turkey.y - 30, false);
      if (audio) audio.hit();
      if (game.lives <= 0) {
        if (audio) audio.caught();
        endRun(game, false);
        return;
      }
      game.farmer.onEscapeAttempt();
      game.toast = `Ouch! A ${events.hit} — ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left`;
      game.toastTimer = 1.6;
    }
  }
  if (farmerEvent === 'caught' && game.turkey.stunTimer <= 0 && !dashing) {
    if (game.turkey.shield) {
      game.turkey.shield = false;
      game.farmer.onEscapeAttempt();
      game.particles.burst(game.turkey.x, game.turkey.y - 30, true);
      game.toast = 'Shield saved you!';
      game.toastTimer = 1.6;
      if (audio) audio.shield();
    } else {
      game.lives -= 1;
      game.turkey.hit();
      game.flash = 0.35;
      game.combo = 0;
      game.comboMultiplier = 1;
      game.particles.burst(game.turkey.x, game.turkey.y - 30, false);
      if (audio) audio.hit();
      if (game.lives <= 0) {
        if (audio) audio.caught();
        endRun(game, false);
        return;
      }
      game.farmer.onEscapeAttempt();
      game.toast = 'The farmer nearly grabbed you!';
      game.toastTimer = 1.6;
    }
  }
  if (game.distance >= ESCAPE_DISTANCE) {
    if (audio) audio.escaped();
    endRun(game, true);
  }
}

function handleAction(game, audio, name) {
  audio.unlock();
  if (name === 'mute') {
    const muted = audio.toggleMute();
    game.toast = muted ? 'Sound off' : 'Sound on';
    game.toastTimer = 1;
    return;
  }
  if (game.state === 'title' && (name === 'jump' || name === 'confirm')) {
    startRun(game);
    return;
  }
  if ((game.state === 'caught' || game.state === 'escaped') && (name === 'restart' || name === 'jump' || name === 'confirm')) {
    startRun(game);
    return;
  }
  if (name === 'restart' && game.state !== 'title') {
    startRun(game);
    return;
  }
  if (name === 'pause' && (game.state === 'play' || game.state === 'paused')) {
    game.state = game.state === 'play' ? 'paused' : 'play';
    return;
  }
  if (game.state !== 'play') return;
  if (name === 'jump') {
    if (game.turkey.jump() && audio) audio.jump();
  }
  // v2: Shift / X dashes — a burst with brief invulnerability.
  if (name === 'dash') {
    if (game.turkey.dash()) {
      game.farmer.gap += DASH.gapGain;
      if (audio) audio.dash();
    }
  }
  if (name === 'duck-start') game.turkey.duck(true);
  if (name === 'duck-end') game.turkey.duck(false);
  if (name === 'hide') {
    const bush = game.world.items.find((it) => it.kind === 'bush' && it.x < game.turkey.x + game.turkey.width && it.x + it.w > game.turkey.x);
    if (bush && game.turkey.hide(bush)) {
      game.toast = 'Hidden! The farmer runs past…';
      game.toastTimer = 1.8;
    }
  }
}

function announce(game) {
  const text =
    game.state === 'title'
      ? "Turkey's Great Escape. Press space to start."
      : game.state === 'play'
        ? `Playing. Score ${game.score}, distance ${Math.floor(game.distance)} metres, ${game.lives} lives.`
        : game.state === 'paused'
          ? 'Paused.'
          : game.state === 'caught'
            ? `Caught! Score ${game.score}. Press R to run again.`
            : `You escaped! Score ${game.score}. Press R to run again.`;
  if (statusEl.textContent !== text) statusEl.textContent = text;
}

// Deterministic screenshot states: build a game, drive it with fixed steps,
// render one frame, and stop. No animation loop runs in shot mode.
function renderShot(kind, seed) {
  const game = createGame(seed);
  const dt = 1 / 60;
  if (kind === 'start') {
    game.state = 'title';
    game.best = 1250;
  } else if (kind === 'play') {
    startRun(game);
    game.lives = 99; // a screenshot run must survive to its frame
    for (let i = 0; i < 300; i++) {
      if (i === 70 || i === 190) game.turkey.jump();
      step(game, dt, null);
      if (game.state !== 'play') break;
    }
    game.state = 'play';
    // Frame the shot: the farmer close behind, a fence ahead, corn to grab —
    // v2: the turkey mid double-jump, a crow to duck under, a pumpkin, and
    // a golden corn ahead.
    game.farmer.gap = 6;
    game.turkey.y = GROUND_Y - 120;
    game.turkey.vy = -300;
    game.turkey.onGround = false;
    game.turkey.jumpsUsed = 2;
    game.particles.puff(game.turkey.x, game.turkey.y);
    game.world.items.push({ kind: 'fence', x: 640, y: GROUND_Y - 64, w: 26, h: 64 });
    game.world.items.push({ kind: 'corn', x: 430, y: GROUND_Y - 120, w: 30, h: 30 });
    game.world.items.push({ kind: 'crow', x: 540, y: 382, w: 44, h: 22 });
    game.world.items.push({ kind: 'pumpkin', x: 760, y: GROUND_Y - 36, w: 46, h: 36 });
    game.world.items.push({ kind: 'goldcorn', x: 340, y: GROUND_Y - 120, w: 30, h: 30 });
  } else if (kind === 'kitchen') {
    startRun(game);
    game.lives = 99; // a screenshot run must survive to its frame
    let jumped = 0;
    for (let i = 0; i < 60 * 60; i++) {
      if (i % 90 === 0 && jumped < 40) {
        game.turkey.jump();
        jumped += 1;
      }
      step(game, dt, null);
      if (game.state !== 'play') break;
      if (game.distance >= 960) break;
    }
    game.state = 'play';
    game.toast = 'KITCHEN — it gets harder now!';
    // Frame the shot: the farmer close behind, the oven ahead, a knife
    // falling — v2: the turkey wears its feather shield, with golden corn
    // and a feather pickup in view.
    game.farmer.gap = 6;
    game.turkey.shield = true;
    game.world.items.push({ kind: 'oven', x: 700, y: GROUND_Y - 96, w: 92, h: 96 });
    game.world.items.push({ kind: 'knife', x: 430, y: 130, w: 16, h: 64, vy: 420 });
    game.world.items.push({ kind: 'goldcorn', x: 520, y: GROUND_Y - 120, w: 30, h: 30 });
    game.world.items.push({ kind: 'feather', x: 600, y: GROUND_Y - 150, w: 34, h: 34 });
  } else {
    // end: the escaped screen.
    startRun(game);
    game.score = 2480;
    game.distance = ESCAPE_DISTANCE;
    game.stageIndex = 2; // escaped from the kitchen, not the farmyard
    endRun(game, true);
  }
  render(ctx, game, 3.7);
  announce(game);
}

function boot() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const seed = Number(params.get('seed') || SHOT_SEED);
    renderShot(shot, seed);
    return;
  }
  const game = createGame(SHOT_SEED);
  try {
    game.best = Number(localStorage.getItem('turkey-escape-best') || 0);
  } catch (err) {
    game.best = 0;
  }
  const audio = makeAudio();
  makeInput((name) => handleAction(game, audio, name));
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(game, dt, audio);
    render(ctx, game, now / 1000);
    announce(game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
