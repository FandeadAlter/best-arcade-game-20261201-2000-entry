// VOID HARVEST — the game loop and its states: title, playing, paused, game over.
// A staged ?shot= scene freezes its frame for screenshots; everything else runs
// live at the display's refresh rate with a clamped delta.
import { CONFIG as C } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { buildShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = C.width;
canvas.height = C.height;

const audio = createAudio();
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);

let state = 'title';
let frozen = false;
let world;
let sim;

function newRun() {
  const built = createWorld();
  world = built.world;
  sim = built;
  state = 'playing';
}

const shot = params.get('shot');
if (shot) {
  const scene = buildShotScene(shot, Number(params.get('seed') || 1));
  if (scene) {
    world = scene.world;
    state = scene.state;
    frozen = scene.frozen;
    sim = null;
  }
}
if (!world) {
  // A fresh load shows the title screen over a quiet sky.
  const built = createWorld();
  world = built.world;
  sim = built;
  state = 'title';
}

let last = performance.now();
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;

  if (!frozen) {
    if (input.wasPressed('Enter') && state === 'title') {
      audio.unlock();
      newRun();
    } else if (input.wasPressed('KeyR') && state === 'gameover') {
      audio.unlock();
      newRun();
    } else if (input.wasPressed('KeyP') && (state === 'playing' || state === 'paused')) {
      state = state === 'playing' ? 'paused' : 'playing';
    } else if (input.wasPressed('KeyM')) {
      audio.toggleMute();
    }
    if (state === 'title' && input.takeClick()) {
      audio.unlock();
      newRun();
    }
    if (state === 'playing' && sim) {
      const result = sim.update(dt, input, audio);
      if (result === 'gameover') {
        state = 'gameover';
        audio.gameOver();
      }
    }
  }

  render(ctx, world, state, elapsed);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
