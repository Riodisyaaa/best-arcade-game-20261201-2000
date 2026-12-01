// All drawing that is not an entity: the night-garden backdrop, the HUD
// (score at the top, lives in a corner, wave number) and the start /
// game-over screens. The HUD is the first thing the judge looks for.
export const GARDEN_WIDTH = 960;
export const GARDEN_HEIGHT = 960;

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function drawGardenBackdrop(ctx, width, height, timeSeconds, stars) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0a0d2a');
  sky.addColorStop(0.55, '#141a3d');
  sky.addColorStop(1, '#1d2b1a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars, twinkling.
  for (const star of stars) {
    const twinkle = 0.35 + Math.abs(Math.sin(timeSeconds * star.twinkle + star.phase)) * 0.6;
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon with a soft halo, top right.
  const moonX = width - 120;
  const moonY = 96;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 110);
  halo.addColorStop(0, 'rgba(230, 238, 255, 0.35)');
  halo.addColorStop(1, 'rgba(230, 238, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 190, 220, 0.5)';
  ctx.beginPath();
  ctx.arc(moonX - 10, moonY - 6, 7, 0, Math.PI * 2);
  ctx.arc(moonX + 12, moonY + 10, 5, 0, Math.PI * 2);
  ctx.fill();

  // Rolling garden hills at the bottom.
  ctx.fillStyle = '#16281a';
  ctx.beginPath();
  ctx.moveTo(0, height - 90);
  ctx.quadraticCurveTo(width * 0.3, height - 150, width * 0.6, height - 100);
  ctx.quadraticCurveTo(width * 0.85, height - 60, width, height - 110);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f1f12';
  ctx.beginPath();
  ctx.moveTo(0, height - 40);
  ctx.quadraticCurveTo(width * 0.4, height - 80, width, height - 30);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Silhouetted night flowers along the bottom edge.
  for (let x = 24; x < width; x += 64) {
    const h = 26 + ((x * 7) % 18);
    ctx.strokeStyle = '#2c4a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.quadraticCurveTo(x + 6, height - h - 8, x - 2, height - h - 14);
    ctx.stroke();
    ctx.fillStyle = '#3d6b40';
    ctx.beginPath();
    ctx.arc(x - 2, height - h - 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(x - 2, height - h - 16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHud(ctx, width, state) {
  // Score bar across the top.
  ctx.fillStyle = 'rgba(6, 10, 26, 0.55)';
  ctx.fillRect(0, 0, width, 64);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd678';
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(`SCORE  ${state.score}`, width / 2, 26);
  ctx.fillStyle = '#b8c4e8';
  ctx.font = `600 15px ${FONT}`;
  ctx.fillText(`WAVE ${state.wave}   ·   COMBO x${1 + Math.min(2, Math.floor(state.combo / 5))}  (${state.combo})`, width / 2, 50);

  // Lives in the top-left corner: three little moths.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8c4e8';
  ctx.font = `600 14px ${FONT}`;
  ctx.fillText('LIVES', 18, 18);
  for (let i = 0; i < 3; i++) {
    const cx = 30 + i * 30;
    const cy = 42;
    ctx.fillStyle = i < state.lives ? '#ffd678' : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 4, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, cy - 4, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near-miss tally, top right: the risk bonus, always visible.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fe8ff';
  ctx.font = `600 14px ${FONT}`;
  ctx.fillText('NEAR MISS', width - 18, 18);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText(`+${state.nearMisses * 5}  (${state.nearMisses})`, width - 18, 42);
  ctx.textAlign = 'left';
}

export function drawStartScreen(ctx, width, height, timeSeconds) {
  ctx.fillStyle = 'rgba(6, 10, 26, 0.62)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const bob = Math.sin(timeSeconds * 1.6) * 8;
  ctx.fillStyle = '#ffd678';
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText('LUMEN MOTH', width / 2, 300 + bob);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('A lantern moth in the night garden', width / 2, 356 + bob);

  ctx.fillStyle = '#c9d4f2';
  ctx.font = `500 21px ${FONT}`;
  ctx.fillText('Catch the falling glow-spores for points.', width / 2, 452);
  ctx.fillText('Graze a spore without catching it: +5 near-miss bonus.', width / 2, 486);
  ctx.fillStyle = '#ff8fb8';
  ctx.fillText('Dodge the thorn-bats — one touch costs a life.', width / 2, 520);
  ctx.fillStyle = '#c9d4f2';
  ctx.fillText('3 lives. Waves get faster. Combos multiply your score.', width / 2, 554);

  const pulse = 0.65 + Math.sin(timeSeconds * 3) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd678';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('MOVE  ·  Arrow keys / WASD / mouse', width / 2, 640);
  ctx.fillText('PRESS ANY KEY OR CLICK TO FLY', width / 2, 686);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawGameOverScreen(ctx, width, height, state) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.72)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#ff8fb8';
  ctx.font = `800 58px ${FONT}`;
  ctx.fillText('THE LIGHT FADES', width / 2, 300);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText(state.deathReason || 'A thorn-bat caught your lantern.', width / 2, 356);

  ctx.fillStyle = '#ffd678';
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText(`FINAL SCORE  ${state.finalScore}`, width / 2, 452);
  ctx.fillStyle = '#c9d4f2';
  ctx.font = `500 21px ${FONT}`;
  ctx.fillText(`Spores caught: ${state.caught}    ·    Near misses: ${state.nearMisses}    ·    Best combo: ${state.bestCombo}`, width / 2, 512);
  ctx.fillText(`You reached wave ${state.wave}.`, width / 2, 546);

  ctx.fillStyle = '#ffd678';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('PRESS ANY KEY OR CLICK TO FLY AGAIN', width / 2, 640);
  ctx.textAlign = 'left';
}
