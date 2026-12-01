// Thorn-bats: the threat. They sweep in from the garden's edges on readable
// arcs — high contrast against the night so the eye finds the nearest one.
import { randomRange } from './rng.js';

export class BatSwarm {
  constructor(rng) {
    this.rng = rng;
    this.bats = [];
  }

  reset() {
    this.bats = [];
  }

  spawn(width, height, speed, count) {
    for (let i = 0; i < count; i++) {
      const fromLeft = this.rng() < 0.5;
      const y = randomRange(this.rng, 60, height * 0.7);
      this.bats.push({
        x: fromLeft ? -30 : width + 30,
        y,
        baseY: y,
        vx: (fromLeft ? 1 : -1) * speed * randomRange(this.rng, 0.85, 1.2),
        waveAmp: randomRange(this.rng, 20, 70),
        waveFreq: randomRange(this.rng, 1.2, 2.6),
        phase: this.rng() * Math.PI * 2,
        flap: this.rng() * Math.PI * 2,
        radius: 15,
        age: 0,
      });
    }
  }

  // Returns true when a bat touches the moth this frame.
  update(dt, moth, width, height, nowMs) {
    let hit = false;
    const alive = [];
    for (const bat of this.bats) {
      bat.age += dt;
      bat.x += bat.vx * dt;
      bat.y = bat.baseY + Math.sin(bat.phase + bat.age * bat.waveFreq) * bat.waveAmp;
      bat.flap += dt * 14;
      const dist = Math.hypot(bat.x - moth.x, bat.y - moth.y);
      if (dist < bat.radius + moth.radius - 4) {
        hit = true;
      }
      if (bat.x > -60 && bat.x < width + 60) alive.push(bat);
    }
    this.bats = alive;
    return hit;
  }

  draw(ctx) {
    for (const bat of this.bats) {
      const flap = Math.sin(bat.flap) * 0.9;
      ctx.save();
      ctx.translate(bat.x, bat.y);
      ctx.scale(bat.vx > 0 ? 1 : -1, 1);

      // Warning glow: magenta, the garden's danger colour.
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
      glow.addColorStop(0, 'rgba(255, 60, 140, 0.4)');
      glow.addColorStop(1, 'rgba(255, 60, 140, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      // Thorn wings.
      ctx.fillStyle = '#4a1030';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * flap * 0.5);
        ctx.beginPath();
        ctx.moveTo(side * 4, 0);
        ctx.lineTo(side * 26, -14);
        ctx.lineTo(side * 18, 2);
        ctx.lineTo(side * 26, 12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Body and thorn spikes.
      ctx.fillStyle = '#2b0a1e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff3c8c';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 5, -6);
        ctx.lineTo(side * 11, -9);
        ctx.lineTo(side * 5, -2);
        ctx.closePath();
        ctx.fill();
      }

      // Eyes: two hot dots, always facing the moth's side.
      ctx.fillStyle = '#ff5c5c';
      ctx.beginPath();
      ctx.arc(3, -4, 2, 0, Math.PI * 2);
      ctx.arc(7, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
