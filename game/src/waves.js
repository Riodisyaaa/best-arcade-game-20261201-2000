// Waves: the escalation ladder. Each wave raises fall speed, spore count and
// bat count and speed in small readable steps, so the garden gets busier
// without ever changing the rules.
export const WAVE_LENGTH_SECONDS = 18;

export function waveConfig(wave) {
  const step = wave - 1;
  return {
    wave,
    sporeFallSpeed: 95 + step * 16,
    sporesPerSpawn: 2 + Math.min(4, Math.floor(step / 2)),
    spawnIntervalSeconds: Math.max(0.55, 1.15 - step * 0.08),
    batSpeed: 120 + step * 18,
    batsPerSpawn: wave >= 2 ? 1 + Math.min(3, Math.floor((step - 1) / 2)) : 0,
    batIntervalSeconds: Math.max(2.2, 4.5 - step * 0.35),
  };
}

// Wave number from elapsed play time.
export function waveForElapsed(elapsedSeconds) {
  return 1 + Math.floor(elapsedSeconds / WAVE_LENGTH_SECONDS);
}
