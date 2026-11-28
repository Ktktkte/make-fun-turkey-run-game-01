// The world ahead of the turkey: obstacles, corn, bushes and falling knives,
// spawned from the seeded generator as the distance grows. Everything here is
// placed in screen coordinates and scrolls left with the run.
//
// v2 adds: pumpkins (low, wide, jump them), crows (fly at head height —
// duck under them or jump clean over them), golden corn (rare, worth 50),
// and feather pickups (a shield that absorbs one hit).
import { GROUND_Y, POWERUPS, STAGES, VIEW } from './config.js';
import { pick, range } from './random.js';

const GROUND_KINDS = ['fence', 'hay', 'mud', 'corn', 'bush', 'pumpkin'];

export function makeWorld(rng) {
  const world = {
    items: [], // {kind,x,y,w,h,vy,delay,landed,passed}
    nextSpawnAt: 60, // metres
    nextFeatherAt: 340, // v2: metres until the next feather shield
    knifeTimer: 4,
    knifeWarn: null, // {x, timer} while a knife is telegraphed

    stageIndex(distance) {
      let idx = 0;
      for (let i = 0; i < STAGES.length; i++) if (distance >= STAGES[i].from) idx = i;
      return idx;
    },

    spawn(distance) {
      const stage = STAGES[this.stageIndex(distance)];
      while (distance >= this.nextSpawnAt) {
        const kind = pick(rng, GROUND_KINDS);
        const x = VIEW.width + 60 + range(rng, 0, 120);
        if (kind === 'fence') this.items.push({ kind, x, y: GROUND_Y - 64, w: 26, h: 64 });
        if (kind === 'hay') this.items.push({ kind, x, y: GROUND_Y - 54, w: 54, h: 54 });
        if (kind === 'pumpkin') this.items.push({ kind, x, y: GROUND_Y - 36, w: 46, h: 36 });
        if (kind === 'mud') this.items.push({ kind, x, y: GROUND_Y - 10, w: 96, h: 10 });
        if (kind === 'corn') {
          // v2: a small chance this corn is golden — worth much more.
          if (rng() < POWERUPS.goldCornChance) {
            this.items.push({ kind: 'goldcorn', x, y: GROUND_Y - 120, w: 30, h: 30 });
          } else {
            this.items.push({ kind, x, y: GROUND_Y - 120, w: 30, h: 30 });
          }
        }
        if (kind === 'bush') this.items.push({ kind, x, y: GROUND_Y - 46, w: 70, h: 46 });
        // v2: crows fly in from the Barn onward, at head height.
        if (this.stageIndex(distance) >= POWERUPS.crowFromStage && rng() < POWERUPS.crowChance) {
          this.items.push({
            kind: 'crow',
            x: x + 200,
            y: POWERUPS.crowY,
            w: 44,
            h: POWERUPS.crowHeight,
          });
        }
        // The kitchen adds the oven, the one obstacle too wide to hop lightly.
        if (this.stageIndex(distance) >= 2 && rng() < 0.3) {
          this.items.push({ kind: 'oven', x: x + 130, y: GROUND_Y - 96, w: 92, h: 96 });
        }
        this.nextSpawnAt += range(rng, stage.spawnGap[0], stage.spawnGap[1]) * 0.1;
      }
      // v2: a feather shield floats in every few hundred metres.
      while (distance >= this.nextFeatherAt) {
        this.items.push({
          kind: 'feather',
          x: VIEW.width + 200,
          y: GROUND_Y - 150,
          w: 34,
          h: 34,
        });
        this.nextFeatherAt += range(rng, POWERUPS.featherEvery[0], POWERUPS.featherEvery[1]);
      }
    },

    dropKnife(turkeyX) {
      const x = turkeyX + range(rng, -30, 260);
      this.knifeWarn = { x, timer: POWERUPS.knifeWarnTime };
    },

    update(dt, distance, speed, turkey) {
      const stage = STAGES[this.stageIndex(distance)];
      this.spawn(distance);
      // Knives fall on their own timer, faster in later stages.
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0) {
        this.knifeTimer = stage.knifeEvery * range(rng, 0.8, 1.2);
        this.dropKnife(turkey.x);
      }
      if (this.knifeWarn) {
        this.knifeWarn.timer -= dt;
        if (this.knifeWarn.timer <= 0) {
          this.items.push({ kind: 'knife', x: this.knifeWarn.x, y: -50, w: 16, h: 64, vy: 0 });
          this.knifeWarn = null;
        }
      }
      const out = { hit: null, corn: 0, goldCorn: 0, feather: false, inMud: false, nearBush: null };
      const tx0 = turkey.x;
      const tx1 = turkey.x + turkey.width;
      const ty0 = turkey.top();
      const ty1 = turkey.y;
      for (const it of this.items) {
        // v2: crows fly left faster than the world scrolls.
        it.x -= (speed + (it.kind === 'crow' ? POWERUPS.crowSpeed : 0)) * dt;
        if (it.kind === 'knife') {
          it.vy += 2600 * dt;
          it.y += it.vy * dt;
          if (it.y >= GROUND_Y - it.h) {
            it.y = GROUND_Y - it.h;
            it.landed = true;
          }
        }
        // v2: crows hold their flight lane — no vertical drift.
        const overlapX = it.x < tx1 - 6 && it.x + it.w > tx0 + 6;
        const overlapY = it.y < ty1 - 4 && it.y + it.h > ty0 + 4;
        if (it.kind === 'corn' && overlapX && overlapY && !it.taken) {
          it.taken = true;
          out.corn += 1;
        } else if (it.kind === 'goldcorn' && overlapX && overlapY && !it.taken) {
          it.taken = true;
          out.goldCorn += 1;
        } else if (it.kind === 'feather' && overlapX && overlapY && !it.taken) {
          it.taken = true;
          out.feather = true;
        } else if (it.kind === 'mud' && overlapX && turkey.onGround) {
          out.inMud = true;
        } else if (it.kind === 'bush' && overlapX && turkey.onGround) {
          out.nearBush = it;
        } else if ((it.kind === 'fence' || it.kind === 'hay' || it.kind === 'oven' || it.kind === 'pumpkin') && overlapX && overlapY) {
          // Cleared only if the turkey's feet are above the obstacle's top.
          if (!(turkey.isAirborne() && ty1 <= it.y + 14)) out.hit = it.kind;
        } else if (it.kind === 'crow' && overlapX && overlapY) {
          // v2: a crow hits unless the turkey ducks under it (ducking raises
          // the turkey's top above the crow's band) or jumps clean over it.
          if (!(turkey.ducking && turkey.onGround) && !(turkey.isAirborne() && ty1 <= it.y + 4)) {
            out.hit = 'crow';
          }
        } else if (it.kind === 'knife' && overlapX && overlapY && !it.landed) {
          out.hit = 'knife';
        } else if (it.kind === 'knife' && it.landed && overlapX && overlapY) {
          out.hit = 'knife';
        }
      }
      this.items = this.items.filter((it) => it.x + it.w > -140 && !it.taken);
      return out;
    },

    reset() {
      this.items = [];
      this.nextSpawnAt = 60;
      this.nextFeatherAt = 340;
      this.knifeTimer = 4;
      this.knifeWarn = null;
    },
  };
  return world;
}
