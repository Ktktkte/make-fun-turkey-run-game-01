// The game itself: state machine, fixed-step simulation, the animation loop,
// and the deterministic screenshot states (?shot=start|play|kitchen|end).
import { ESCAPE_DISTANCE, GROUND_Y, METRES_PER_PX, SCORE, SHOT_SEED, STAGES, VIEW } from './config.js';
import { makeRandom } from './random.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeTurkey } from './turkey.js';
import { makeFarmer } from './farmer.js';
import { makeWorld } from './world.js';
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
  game.speed = stage.speed;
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
  const events = game.world.update(dt, game.distance, game.speed, game.turkey);
  const runningClean = game.turkey.onGround && !events.inMud && game.turkey.stunTimer <= 0;
  const farmerEvent = game.farmer.update(dt, game.turkey, runningClean, events.inMud, game.stageIndex);
  if (farmerEvent === 'search') {
    game.toast = 'The farmer stops to look around…';
    game.toastTimer = 1.4;
  }
  if (events.corn > 0) {
    game.score += SCORE.corn * events.corn;
    game.farmer.onCorn();
    if (audio) audio.corn();
  }
  if (game.toastTimer > 0) {
    game.toastTimer -= dt;
    if (game.toastTimer <= 0) game.toast = '';
  }
  if (game.flash > 0) game.flash -= dt;
  if (events.hit && game.turkey.stunTimer <= 0) {
    game.lives -= 1;
    game.turkey.hit();
    game.farmer.onHit();
    game.flash = 0.35;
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
  if (farmerEvent === 'caught' && game.turkey.stunTimer <= 0) {
    game.lives -= 1;
    game.turkey.hit();
    game.flash = 0.35;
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
    // Frame the shot: the farmer close behind, a fence ahead, corn to grab.
    game.farmer.gap = 6;
    game.world.items.push({ kind: 'fence', x: 640, y: GROUND_Y - 64, w: 26, h: 64 });
    game.world.items.push({ kind: 'corn', x: 430, y: GROUND_Y - 120, w: 30, h: 30 });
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
    // Frame the shot: the farmer close behind, the oven ahead, a knife falling.
    game.farmer.gap = 6;
    game.world.items.push({ kind: 'oven', x: 700, y: GROUND_Y - 96, w: 92, h: 96 });
    game.world.items.push({ kind: 'knife', x: 430, y: 130, w: 16, h: 64, vy: 420 });
  } else {
    // end: the escaped screen.
    startRun(game);
    game.score = 2480;
    game.distance = ESCAPE_DISTANCE;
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
