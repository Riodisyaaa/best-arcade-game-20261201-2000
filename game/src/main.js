// LUMEN MOTH — entry point. Owns the canvas, the fixed-step loop, the
// start / playing / over flow, and the wiring between the game's parts.
import { InputState } from './input.js';
import { SoundBank } from './audio.js';
import { Moth } from './moth.js';
import { SporeField } from './spores.js';
import { BatSwarm } from './bats.js';
import { ParticleBurst } from './particles.js';
import { GameState } from './state.js';
import { waveConfig, waveForElapsed, WAVE_LENGTH_SECONDS } from './waves.js';
import { makeRng } from './rng.js';
import {
  GARDEN_WIDTH,
  GARDEN_HEIGHT,
  drawGardenBackdrop,
  drawHud,
  drawStartScreen,
  drawGameOverScreen,
} from './render.js';
import { sceneFromUrl, arrangeScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  width: GARDEN_WIDTH,
  height: GARDEN_HEIGHT,
  state: new GameState(),
  moth: new Moth(GARDEN_WIDTH / 2, GARDEN_HEIGHT * 0.62),
  spores: new SporeField(makeRng(20261201)),
  bats: new BatSwarm(makeRng(777)),
  particles: new ParticleBurst(),
  sounds: new SoundBank(),
  input: new InputState(canvas),
  stars: [],
  freshRng(seed) {
    return makeRng(seed);
  },
};

// Static stars for the backdrop, placed once with a fixed seed.
{
  const rng = makeRng(4242);
  for (let i = 0; i < 90; i++) {
    game.stars.push({
      x: rng() * GARDEN_WIDTH,
      y: rng() * GARDEN_HEIGHT * 0.55,
      size: 0.6 + rng() * 1.6,
      twinkle: 0.6 + rng() * 2.2,
      phase: rng() * Math.PI * 2,
    });
  }
}

let sporeTimer = 0;
let batTimer = 0;
let lastWave = 1;
let timeSeconds = 0;
let lastNow = performance.now();

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// A screenshot scene (?shot=...) freezes the game in that state: no loop
// updates, just one deterministic render.
const scene = sceneFromUrl(window.location.search);
if (scene) {
  arrangeScene(game, scene);
  resizeCanvas();
  renderFrame(performance.now());
} else {
  requestAnimationFrame(frame);
}

function startRun() {
  game.state.reset();
  game.moth.reset(GARDEN_WIDTH / 2, GARDEN_HEIGHT * 0.62);
  game.spores.reset();
  game.bats.reset();
  game.particles.reset();
  sporeTimer = 0.4;
  batTimer = 3.0;
  lastWave = 1;
  game.sounds.ensureContext();
  announce('Flying! Catch glow-spores, dodge thorn-bats.');
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function frame(nowMs) {
  requestAnimationFrame(frame);
  let dt = (nowMs - lastNow) / 1000;
  lastNow = nowMs;
  if (dt > 0.05) dt = 0.05; // clamp a tab-switch hitch to one small step
  timeSeconds += dt;

  const state = game.state;
  if (state.mode === 'start' || state.mode === 'over') {
    if (game.input.consumeStartGesture()) {
      startRun();
    }
  } else if (state.mode === 'playing') {
    state.elapsed += dt;
    const wave = waveForElapsed(state.elapsed);
    if (wave !== state.wave) {
      state.wave = wave;
      lastWave = wave;
      game.sounds.playWave();
      announce(`Wave ${wave}. The garden quickens.`);
    }
    const config = waveConfig(wave);

    game.moth.update(dt, game.input, {
      width: GARDEN_WIDTH,
      height: GARDEN_HEIGHT,
      cssWidth: canvas.width,
      cssHeight: canvas.height,
    }, nowMs);

    sporeTimer -= dt;
    if (sporeTimer <= 0) {
      game.spores.spawn(GARDEN_WIDTH, config.sporeFallSpeed, config.sporesPerSpawn);
      sporeTimer = config.spawnIntervalSeconds;
    }
    batTimer -= dt;
    if (batTimer <= 0 && config.batsPerSpawn > 0) {
      game.bats.spawn(GARDEN_WIDTH, GARDEN_HEIGHT, config.batSpeed, config.batsPerSpawn);
      batTimer = config.batIntervalSeconds;
    }

    const events = game.spores.update(dt, game.moth, GARDEN_HEIGHT, nowMs);
    for (const spore of events.caught) {
      const { points, multiplier } = state.addCatch(spore.value);
      game.particles.catchBurst(spore.x, spore.y, spore.hue === 300);
      game.sounds.playCatch(state.combo);
      if (multiplier > 1) announce(`Combo x${multiplier}! +${points}`);
    }
    for (const spore of events.nearMissed) {
      state.addNearMiss();
      game.particles.nearMissWisp(spore.x, spore.y);
      game.sounds.playNearMiss();
    }

    if (!game.moth.isInvulnerable(nowMs)) {
      const hit = game.bats.update(dt, game.moth, GARDEN_WIDTH, GARDEN_HEIGHT, nowMs);
      if (hit) {
        game.particles.deathBloom(game.moth.x, game.moth.y);
        game.sounds.playHurt();
        const over = state.loseLife('A thorn-bat caught your lantern.');
        if (over) {
          game.sounds.playGameOver();
          announce(`Game over. Final score ${state.finalScore}.`);
        } else {
          game.moth.invulnerableUntil = nowMs + 1800;
          announce(`A thorn-bat hit you! ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`);
        }
      }
    } else {
      game.bats.update(dt, game.moth, GARDEN_WIDTH, GARDEN_HEIGHT, nowMs);
    }

    game.particles.update(dt);
  }

  renderFrame(nowMs);
}

function renderFrame(nowMs) {
  const scale = Math.min(canvas.width / GARDEN_WIDTH, canvas.height / GARDEN_HEIGHT);
  const offsetX = (canvas.width - GARDEN_WIDTH * scale) / 2;
  const offsetY = (canvas.height - GARDEN_HEIGHT * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a0d1f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

  drawGardenBackdrop(ctx, GARDEN_WIDTH, GARDEN_HEIGHT, timeSeconds, game.stars);
  game.spores.draw(ctx, nowMs);
  game.bats.draw(ctx);
  game.particles.draw(ctx);

  const state = game.state;
  if (state.mode === 'playing') {
    game.moth.draw(ctx, nowMs);
    drawHud(ctx, GARDEN_WIDTH, state);
  } else if (state.mode === 'start') {
    game.moth.draw(ctx, nowMs);
    drawHud(ctx, GARDEN_WIDTH, { score: 0, wave: 1, combo: 0, lives: 3, nearMisses: 0 });
    drawStartScreen(ctx, GARDEN_WIDTH, GARDEN_HEIGHT, timeSeconds);
  } else if (state.mode === 'over') {
    drawHud(ctx, GARDEN_WIDTH, { score: state.finalScore, wave: state.wave, combo: 0, lives: 0, nearMisses: state.nearMisses });
    drawGameOverScreen(ctx, GARDEN_WIDTH, GARDEN_HEIGHT, state);
  }
}
