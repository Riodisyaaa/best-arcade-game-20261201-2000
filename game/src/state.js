// Game state: the score, lives, combo and the start / playing / over flow.
// One rule, learned in ten seconds: catch the light, dodge the thorns.
export const STARTING_LIVES = 3;
export const NEAR_MISS_POINTS = 5;

export class GameState {
  constructor() {
    this.mode = 'start'; // 'start' | 'playing' | 'over'
    this.score = 0;
    this.lives = STARTING_LIVES;
    this.wave = 1;
    this.combo = 0; // consecutive catches without a miss or a hit
    this.bestCombo = 0;
    this.caught = 0;
    this.nearMisses = 0;
    this.elapsed = 0; // seconds of play in the current run
    this.deathReason = '';
    this.finalScore = 0;
  }

  reset() {
    this.mode = 'playing';
    this.score = 0;
    this.lives = STARTING_LIVES;
    this.wave = 1;
    this.combo = 0;
    this.bestCombo = 0;
    this.caught = 0;
    this.nearMisses = 0;
    this.elapsed = 0;
    this.deathReason = '';
    this.finalScore = 0;
  }

  // A caught spore: base value times a combo multiplier (up to x3).
  addCatch(value) {
    this.caught++;
    this.combo++;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    const multiplier = 1 + Math.min(2, Math.floor(this.combo / 5));
    const points = value * multiplier;
    this.score += points;
    return { points, multiplier };
  }

  addNearMiss() {
    this.nearMisses++;
    this.score += NEAR_MISS_POINTS;
  }

  // A bat hit: lose a life, break the combo, and say exactly why.
  loseLife(reason) {
    this.lives--;
    this.combo = 0;
    this.deathReason = reason;
    if (this.lives <= 0) {
      this.mode = 'over';
      this.finalScore = this.score;
    }
    return this.mode === 'over';
  }
}
