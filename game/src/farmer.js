// The farmer: he chases, he searches, and in the kitchen he corners.
// He never teleports — the gap in metres is the whole chase, and every
// decision the player makes moves it one way or the other.
import { FARMER } from './config.js';

export function makeFarmer() {
  return {
    gap: FARMER.startGap, // metres behind the turkey
    searching: false,
    searchTimer: 0,
    sinceSearch: 0,
    cornered: false, // kitchen stage: he runs faster

    reset() {
      this.gap = FARMER.startGap;
      this.searching = false;
      this.searchTimer = 0;
      this.sinceSearch = 0;
      this.cornered = false;
    },
    // Returns 'caught' when the gap closes all the way.
    update(dt, turkey, runningClean, inMud, stageIndex) {
      this.cornered = stageIndex >= 2;
      if (this.searching) {
        this.searchTimer -= dt;
        if (this.searchTimer <= 0) this.searching = false;
        return null;
      }
      this.sinceSearch += dt;
      if (this.sinceSearch >= FARMER.searchEvery) {
        this.sinceSearch = 0;
        this.searching = true;
        this.searchTimer = FARMER.searchTime;
        return 'search';
      }
      if (turkey.hiding) {
        this.gap += dt * 2.5; // hiding buys real distance
        return null;
      }
      let drift = 0;
      if (runningClean) drift += FARMER.cleanGain;
      if (inMud) drift -= FARMER.mudLoss;
      if (this.cornered) drift -= 0.35;
      this.gap += drift * dt;
      if (this.gap < 0) this.gap = 0;
      if (this.gap > 30) this.gap = 30;
      return this.gap <= FARMER.catchGap ? 'caught' : null;
    },
    onHit() {
      this.gap = Math.max(0, this.gap - FARMER.hitLoss);
    },
    onCorn() {
      this.gap += FARMER.cornGain;
    },
    onEscapeAttempt() {
      this.gap = 8; // a stun lets the farmer fall back, never vanish
    },
  };
}
