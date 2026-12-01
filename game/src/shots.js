// Deterministic scene setup for screenshots: ?shot=start|play|over&seed=N
// puts the game into a fixed, reproducible state so every render of the
// same URL looks the same. Normal play ignores these parameters.
export function sceneFromUrl(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
  return { shot, seed };
}

// Arrange one of the three showcase scenes on a fresh game object.
// `game` is the object main.js builds (state, moth, spores, bats, ...).
export function arrangeScene(game, scene) {
  const { shot, seed } = scene;
  if (shot === 'start') {
    game.state.mode = 'start';
    game.moth.reset(game.width / 2, game.height * 0.62);
    return;
  }
  if (shot === 'play') {
    game.state.reset();
    game.state.score = 1240;
    game.state.combo = 7;
    game.state.bestCombo = 7;
    game.state.caught = 96;
    game.state.nearMisses = 11;
    game.state.wave = 3;
    game.state.elapsed = 41;
    game.moth.reset(game.width / 2, game.height * 0.58);
    game.moth.flap = 1.2;
    game.spores.reset();
    game.bats.reset();
    // A fixed, lively mid-game tableau: spores raining, bats crossing.
    const rng = game.freshRng(seed);
    game.spores.rng = rng;
    for (let i = 0; i < 9; i++) {
      game.spores.spores.push({
        x: 90 + rng() * (game.width - 180),
        y: 120 + rng() * 420,
        swayPhase: rng() * Math.PI * 2,
        swaySpeed: 1.2,
        swayAmp: 28,
        fallSpeed: 130,
        radius: rng() < 0.15 ? 11 : 8,
        value: 10,
        hue: rng() < 0.15 ? 300 : 52,
        countedNearMiss: false,
        bob: rng() * Math.PI * 2,
      });
    }
    game.bats.rng = rng;
    game.bats.bats.push(
      { x: 180, y: 300, baseY: 300, vx: 170, waveAmp: 46, waveFreq: 1.8, phase: 0.4, flap: 0.7, radius: 15, age: 1.1 },
      { x: 780, y: 430, baseY: 430, vx: -190, waveAmp: 60, waveFreq: 2.2, phase: 1.9, flap: 2.4, radius: 15, age: 0.6 },
      { x: 560, y: 180, baseY: 180, vx: 150, waveAmp: 34, waveFreq: 1.5, phase: 3.1, flap: 1.5, radius: 15, age: 2.0 },
    );
    game.particles.burst(game.width / 2 + 60, game.height * 0.58 - 40, '#ffd678', 10, 120);
    return;
  }
  if (shot === 'over') {
    game.state.reset();
    game.state.mode = 'over';
    game.state.score = 1875;
    game.state.finalScore = 1875;
    game.state.caught = 141;
    game.state.nearMisses = 18;
    game.state.bestCombo = 12;
    game.state.wave = 4;
    game.state.deathReason = 'A thorn-bat caught your lantern on wave 4.';
    game.moth.reset(game.width / 2, game.height * 0.62);
    game.spores.reset();
    game.bats.reset();
    return;
  }
}
