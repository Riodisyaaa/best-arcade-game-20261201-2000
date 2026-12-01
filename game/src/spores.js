// Glow-spores: the points. They drift down through the garden on a sway,
// and the moth catches them. A spore that slips past the moth by a whisker
// pays a near-miss bonus — the risk that makes the game worth mastering.
import { randomRange } from './rng.js';

export class SporeField {
  constructor(rng) {
    this.rng = rng;
    this.spores = [];
    this.nearMissRadius = 46; // inside this, a passing spore is a near miss
    this.catchRadius = 30; // inside this, the moth catches the spore
  }

  reset() {
    this.spores = [];
  }

  spawn(width, fallSpeed, count) {
    for (let i = 0; i < count; i++) {
      const kind = this.rng();
      this.spores.push({
        x: randomRange(this.rng, 30, width - 30),
        y: randomRange(this.rng, -60, -10),
        swayPhase: this.rng() * Math.PI * 2,
        swaySpeed: randomRange(this.rng, 0.8, 1.8),
        swayAmp: randomRange(this.rng, 14, 42),
        fallSpeed: fallSpeed * randomRange(this.rng, 0.8, 1.25),
        radius: kind < 0.12 ? 11 : 8, // rare big spore, worth more
        value: kind < 0.12 ? 25 : 10,
        hue: kind < 0.12 ? 300 : 52, // violet for big, gold for regular
        countedNearMiss: false,
        bob: this.rng() * Math.PI * 2,
      });
    }
  }

  // Advance spores, test catches and near misses, and drop spent ones.
  // Returns the events of this frame: { caught: [...], nearMissed: [...] }.
  // Returns the events of this frame: { caught: [...], nearMissed: [...] }.
  update(dt, moth, height, nowMs) {
    const caught = [];
    const nearMissed = [];
    const alive = [];
    for (const spore of this.spores) {
      spore.y += spore.fallSpeed * dt;
      spore.bob += dt * 3;
      spore.x += Math.sin(spore.swayPhase + spore.y * 0.01) * spore.swayAmp * dt * 0.6;
      const dx = spore.x - moth.x;
      const dy = spore.y - moth.y;
      const dist = Math.hypot(dx, dy);
      if (dist < this.catchRadius + spore.radius) {
        caught.push(spore);
      } else {
        if (!spore.countedNearMiss && dist < this.nearMissRadius + spore.radius && spore.y > moth.y) {
          spore.countedNearMiss = true;
          nearMissed.push(spore);
        }
        if (spore.y - spore.radius < height + 20) alive.push(spore);
      }
    }
    this.spores = alive;
    return { caught, nearMissed };
  }

  draw(ctx, nowMs) {
    for (const spore of this.spores) {
      const pulse = 0.75 + Math.sin(spore.bob) * 0.25;
      const glow = ctx.createRadialGradient(spore.x, spore.y, 1, spore.x, spore.y, spore.radius * 3.2);
      glow.addColorStop(0, `hsla(${spore.hue}, 95%, 70%, ${0.55 * pulse})`);
      glow.addColorStop(1, `hsla(${spore.hue}, 95%, 70%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(spore.x, spore.y, spore.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `hsl(${spore.hue}, 95%, ${68 + pulse * 10}%)`;
      ctx.beginPath();
      ctx.arc(spore.x, spore.y, spore.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(spore.x - spore.radius * 0.3, spore.y - spore.radius * 0.3, spore.radius * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
