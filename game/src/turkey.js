// The player turkey: its physics, its states, and what a hit costs it.
// The world scrolls; the turkey stays near its fixed screen x and only its
// height, ducking and hiding change.
import { GROUND_Y, TURKEY } from './config.js';

export function makeTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y, // feet position
    vy: 0,
    onGround: true,
    ducking: false,
    hiding: false,
    hiddenTimer: 0,
    stunTimer: 0,
    width: TURKEY.width,
    height: TURKEY.height,

    jump() {
      if (!this.onGround || this.stunTimer > 0) return false;
      this.vy = TURKEY.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      return true;
    },
    duck(on) {
      if (this.onGround) this.ducking = on;
    },
    hide(bush) {
      if (!this.onGround || !bush || this.stunTimer > 0) return false;
      this.hiding = true;
      this.hiddenTimer = 2.2;
      return true;
    },
    hit() {
      this.stunTimer = 1.2;
      this.vy = -320;
      this.onGround = false;
      this.hiding = false;
    },
    update(dt) {
      if (this.stunTimer > 0) this.stunTimer -= dt;
      if (this.hiddenTimer > 0) {
        this.hiddenTimer -= dt;
        if (this.hiddenTimer <= 0) this.hiding = false;
      }
      if (!this.onGround) {
        this.vy += TURKEY.gravity * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.onGround = true;
        }
      }
      this.height = this.ducking && this.onGround ? TURKEY.duckHeight : TURKEY.height;
    },
    top() {
      return this.y - this.height;
    },
    isAirborne() {
      return !this.onGround;
    },
  };
}
