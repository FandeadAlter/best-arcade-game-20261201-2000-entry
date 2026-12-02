// VOID HARVEST — staged scenes for the screenshots (?shot=start|play|end&seed=N).
// Each scene builds a frozen, deterministic world so a screenshot shows the game
// at its best: the title screen, a busy mid-game frame, and the game-over screen
// with its final score. Real play never uses these; they only freeze the frame.
import { CONFIG as C } from './config.js';
import { createWorld, makeRng } from './world.js';

function scatter(rng, world, count, kinds) {
  for (let i = 0; i < count; i++) {
    const kind = kinds[Math.floor(rng() * kinds.length)];
    world.items.push({
      kind,
      x: 40 + rng() * (C.width - 80),
      y: 140 + rng() * 380,
      vy: 0,
      sway: 0,
      phase: rng() * Math.PI * 2,
      r: kind === 'shard' ? 16 : kind === 'heart' ? 13 : 12,
      spin: rng() * 2,
    });
  }
}

export function buildShotScene(shot, seed) {
  const rng = makeRng(seed || 1);
  const { world } = createWorld(rng);

  if (shot === 'start') {
    return { world, state: 'title', frozen: true };
  }
  if (shot === 'play') {
    world.score = 1250;
    world.lives = 2;
    world.wave = 3;
    world.combo = 4;
    world.caught = 9;
    world.totalCaught = 39;
    world.ship.x = C.width / 2 - 60;
    world.ship.y = C.floorY - 60;
    scatter(rng, world, 14, ['spore', 'spore', 'spore', 'shard', 'shard', 'comet']);
    world.floating.push({ x: C.width / 2 - 40, y: 300, text: '+40', life: 1, color: '#ffd75e' });
    return { world, state: 'playing', frozen: true };
  }
  if (shot === 'end') {
    world.score = 2340;
    world.lives = 0;
    world.wave = 5;
    world.combo = 1;
    world.totalCaught = 71;
    world.bestCombo = 5;
    // Keep the centre text band clear so the final score stays readable.
    for (let i = 0; i < 6; i++) {
      const kind = ['spore', 'shard'][Math.floor(rng() * 2)];
      world.items.push({
        kind,
        x: 40 + rng() * (C.width - 80),
        y: rng() < 0.5 ? 140 + rng() * 90 : 480 + rng() * 80,
        vy: 0,
        sway: 0,
        phase: rng() * Math.PI * 2,
        r: kind === 'shard' ? 16 : 12,
        spin: rng() * 2,
      });
    }
    return { world, state: 'gameover', frozen: true };
  }
  return null;
}
