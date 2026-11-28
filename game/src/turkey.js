// The player turkey: its physics, its states, and what a hit costs it.
// The world scrolls; the turkey stays near its fixed screen x and only its
// height, ducking and hiding change.
//
// v2 adds three player tools: a double jump (one extra hop in the air), a
// dash (a short burst with brief invulnerability, on a cooldown), and a
// feather shield (absorbs one hit, picked up in the world).
import { DASH, GROUND_Y, TURKEY } from './config.js';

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
    jumpsUsed: 0, // v2: 0 on the ground, 1 after the first jump, 2 at most
    dashTimer: 0, // v2: > 0 while a dash is active
    dashCooldown: 0, // v2: seconds until the next dash is allowed
    shield: false, // v2: a feather shield absorbs the next hit
    justLanded: false, // v2: set for one frame when the turkey touches down
    justDoubleJumped: false, // v2: set for one frame on the second jump
    width: TURKEY.width,
    height: TURKEY.height,

    jump() {
      if (this.stunTimer > 0) return false;
      if (this.onGround) {
        this.vy = TURKEY.jumpVelocity;
        this.onGround = false;
        this.jumpsUsed = 1;
        this.ducking = false;
        return true;
      }
      // v2: one extra hop in the air, weaker than the first jump.
      if (this.jumpsUsed < 2) {
        this.vy = TURKEY.doubleJumpVelocity;
        this.jumpsUsed = 2;
        this.justDoubleJumped = true;
        return true;
      }
      return false;
    },
    // v2: dash — a burst that also makes the turkey briefly untouchable.
    dash() {
      if (this.stunTimer > 0 || this.dashCooldown > 0) return false;
      this.dashTimer = DASH.duration;
      this.dashCooldown = DASH.cooldown;
      this.hiding = false;
      return true;
    },
    dashing() {
      return this.dashTimer > 0;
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
      this.justLanded = false;
      this.justDoubleJumped = false;
      if (this.stunTimer > 0) this.stunTimer -= dt;
      if (this.dashTimer > 0) this.dashTimer -= dt;
      if (this.dashCooldown > 0) this.dashCooldown -= dt;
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
          this.jumpsUsed = 0;
          this.justLanded = true;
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
