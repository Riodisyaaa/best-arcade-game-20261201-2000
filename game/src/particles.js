// Short-lived sparkles: catch bursts, near-miss wisps and the death bloom.
// Pure decoration, but the game reads better when every point has a pop.
export class ParticleBurst {
  constructor() {
    this.particles = [];
  }

  reset() {
    this.particles = [];
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: 0.5 + Math.random() * 0.3,
        age: 0,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  catchBurst(x, y, violet) {
    this.burst(x, y, violet ? '#e08cff' : '#ffd678', violet ? 18 : 12, 190);
  }

  nearMissWisp(x, y) {
    this.burst(x, y, '#9fe8ff', 6, 90);
  }

  deathBloom(x, y) {
    this.burst(x, y, '#ff5c5c', 34, 260);
    this.burst(x, y, '#ffd678', 18, 160);
  }

  update(dt) {
    const alive = [];
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      if (p.age < p.life) alive.push(p);
    }
    this.particles = alive;
  }

  draw(ctx) {
    for (const p of this.particles) {
      const alpha = 1 - p.age / p.life;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
