// The lantern moth: the player. Glides with velocity, flaps its wings, and
// glows — the light it carries is what the garden's spores are drawn to.
export class Moth {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.flap = 0; // wing-flap phase, advances with speed
    this.facing = 1; // 1 = right, -1 = left
    this.invulnerableUntil = 0; // ms timestamp; brief grace after a hit
    this.trail = []; // recent positions, for the glowing flight trail
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.flap = 0;
    this.invulnerableUntil = 0;
    this.trail = [];
  }

  isInvulnerable(nowMs) {
    return nowMs < this.invulnerableUntil;
  }

  // Move toward the key direction, or chase the mouse when it is the last
  // thing that moved. Answers in the same frame the input arrives.
  update(dt, input, bounds, nowMs) {
    const SPEED = 420; // logical pixels per second
    const dir = input.keyDirection();
    if (dir.x !== 0 || dir.y !== 0) {
      this.vx = dir.x * SPEED;
      this.vy = dir.y * SPEED;
      if (dir.x !== 0) this.facing = dir.x > 0 ? 1 : -1;
    } else if (input.mouseActive && input.mouseX !== null) {
      const scaleX = bounds.width / bounds.cssWidth;
      const scaleY = bounds.height / bounds.cssHeight;
      const tx = input.mouseX * scaleX;
      const ty = input.mouseY * scaleY;
      const dx = tx - this.x;
      const dy = ty - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const speed = Math.min(SPEED, dist * 9);
        this.vx = (dx / dist) * speed;
        this.vy = (dy / dist) * speed;
        if (Math.abs(dx) > 4) this.facing = dx > 0 ? 1 : -1;
      } else {
        this.vx = 0;
        this.vy = 0;
      }
    } else {
      this.vx = 0;
      this.vy = 0;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y));

    const speed = Math.hypot(this.vx, this.vy);
    this.flap += dt * (4 + speed / 55);
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 14) this.trail.shift();
  }

  draw(ctx, nowMs) {
    // Flight trail: fading amber dots behind the moth.
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const alpha = (i / this.trail.length) * 0.35;
      ctx.fillStyle = `rgba(255, 190, 90, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + i * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    const blink = this.isInvulnerable(nowMs) && Math.floor(nowMs / 90) % 2 === 0;
    if (blink) return; // blink while invulnerable so the grace period reads clearly

    const flapAngle = Math.sin(this.flap) * 0.85;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);

    // Lantern glow around the moth.
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 58);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();

    // Wings: two pale-amber ellipses that flap.
    ctx.fillStyle = '#ffe9b0';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * flapAngle * 0.55 - side * 0.25);
      ctx.beginPath();
      ctx.ellipse(side * 10, -8, 15, 9, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(side * 9, 7, 11, 7, -side * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body: dark thorax with a warm lantern belly.
    ctx.fillStyle = '#3a2b1e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(0, 6, 5, 0, Math.PI * 2);
    ctx.fill();

    // Antennae with glowing tips.
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 1.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 3, -12);
      ctx.quadraticCurveTo(side * 9, -20, side * 12, -24);
      ctx.stroke();
      ctx.fillStyle = '#ffd678';
      ctx.beginPath();
      ctx.arc(side * 12, -24, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
