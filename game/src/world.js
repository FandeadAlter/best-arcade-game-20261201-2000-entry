// VOID HARVEST — the world: falling things, waves, scoring, lives, the pulse.
// The ship lives in a band under the HUD; starspores drift down to be caught,
// void shards drift down to be dodged or shattered, and every 15 spores caught
// the wave rises and the sky gets busier and faster.
import { CONFIG as C } from './config.js';

// A tiny seeded random generator, so a staged screenshot scene can be rebuilt
// exactly while real play stays unpredictable.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createWorld(rng) {
  const random = rng || Math.random;

  const world = {
    score: 0,
    lives: C.startLives,
    wave: 1,
    combo: 1,
    bestCombo: 1,
    caught: 0,        // spores caught this wave
    totalCaught: 0,
    shardsShattered: 0,
    time: 0,
    spawnTimer: 0.6,
    pulseTimer: 0,    // seconds until the pulse is ready again
    pulseFlash: 0,    // seconds the shockwave ring stays visible
    pulseAt: null,
    ship: { x: C.width / 2, y: C.floorY - 40, vx: 0, vy: 0 },
    items: [],        // { kind: 'spore'|'shard'|'heart'|'comet', x, y, vy, sway, phase, r, spin }
    particles: [],    // { x, y, vx, vy, life, maxLife, color, size }
    stars: [],        // background starfield { x, y, z, tw }
    floating: [],     // score popups { x, y, text, life, color }
  };

  for (let i = 0; i < 90; i++) {
    world.stars.push({
      x: random() * C.width,
      y: random() * C.height,
      z: 0.3 + random() * 0.7,
      tw: random() * Math.PI * 2,
    });
  }

  function spawnItem() {
    const roll = random();
    const shardChance = Math.min(0.55, C.shardChanceBase + (world.wave - 1) * C.shardChancePerWave);
    let kind = 'spore';
    if (roll < C.heartChance) kind = 'heart';
    else if (roll < C.heartChance + C.cometChance) kind = 'comet';
    else if (roll < C.heartChance + C.cometChance + shardChance) kind = 'shard';
    const speed = (C.fallBase + (world.wave - 1) * C.fallPerWave) * (0.85 + random() * 0.5);
    world.items.push({
      kind,
      x: 30 + random() * (C.width - 60),
      y: -24,
      vy: kind === 'comet' ? speed * 1.7 : speed,
      sway: 20 + random() * 40,
      phase: random() * Math.PI * 2,
      r: kind === 'shard' ? 16 : kind === 'heart' ? 13 : 12,
      spin: (random() - 0.5) * 2,
    });
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2;
      const v = speed * (0.4 + random() * 0.8);
      world.particles.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
        life: 0.5 + random() * 0.4, maxLife: 0.9,
        color, size: 2 + random() * 3,
      });
    }
  }

  function popup(x, y, text, color) {
    world.floating.push({ x, y, text, life: 1, color });
  }

  function gainScore(base, x, y) {
    const points = base * world.combo;
    world.score += points;
    popup(x, y, `+${points}`, '#ffd75e');
  }

  function firePulse() {
    if (world.pulseTimer > 0) return false;
    world.pulseTimer = C.pulseCooldown;
    world.pulseFlash = 0.45;
    world.pulseAt = { x: world.ship.x, y: world.ship.y };
    let shattered = 0;
    world.items = world.items.filter((item) => {
      const dx = item.x - world.ship.x;
      const dy = item.y - world.ship.y;
      if (item.kind === 'shard' && dx * dx + dy * dy < C.pulseRadius * C.pulseRadius) {
        burst(item.x, item.y, '#ff5d7a', 10, 160);
        shattered++;
        return false;
      }
      return true;
    });
    world.shardsShattered += shattered;
    if (shattered > 0) gainScore(5 * shattered, world.ship.x, world.ship.y - 40);
    return true;
  }

  // Move the ship: keyboard steers, the mouse drags it toward the pointer.
  function moveShip(dt, input) {
    const ship = world.ship;
    let ax = 0;
    let ay = 0;
    if (input.keys.has('left')) ax -= 1;
    if (input.keys.has('right')) ax += 1;
    if (input.keys.has('up')) ay -= 1;
    if (input.keys.has('down')) ay += 1;
    if (ax !== 0 || ay !== 0) {
      const len = Math.hypot(ax, ay);
      ship.x += (ax / len) * C.shipSpeed * dt;
      ship.y += (ay / len) * C.shipSpeed * dt;
      input.pointer.active = false; // keys take over from the mouse
    } else if (input.pointer.active && input.pointer.x !== null) {
      const dx = input.pointer.x - ship.x;
      const dy = input.pointer.y - ship.y;
      ship.x += dx * Math.min(1, C.shipEase * dt);
      ship.y += dy * Math.min(1, C.shipEase * dt);
    }
    ship.x = Math.max(C.shipRadius, Math.min(C.width - C.shipRadius, ship.x));
    ship.y = Math.max(C.ceilingY, Math.min(C.floorY, ship.y));
  }

  // One simulation step. Returns 'gameover' when the last life is lost.
  function update(dt, input, audio) {
    world.time += dt;
    if (world.pulseTimer > 0) world.pulseTimer -= dt;
    if (world.pulseFlash > 0) world.pulseFlash -= dt;

    moveShip(dt, input);
    if (input.keys.has('pulse') || input.takeClick()) {
      if (firePulse()) audio.pulse();
    }

    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnItem();
      const interval = Math.max(C.spawnMin, C.spawnBase - (world.wave - 1) * 0.06);
      world.spawnTimer = interval * (0.7 + random() * 0.6);
    }

    const ship = world.ship;
    const kept = [];
    for (const item of world.items) {
      item.y += item.vy * dt;
      item.x += Math.sin(world.time * 1.6 + item.phase) * item.sway * dt;
      item.spin += dt;
      const dx = item.x - ship.x;
      const dy = item.y - ship.y;
      const hit = dx * dx + dy * dy < (item.r + C.shipRadius - 4) * (item.r + C.shipRadius - 4);
      if (hit) {
        if (item.kind === 'spore') {
          gainScore(C.sporeValue, item.x, item.y);
          burst(item.x, item.y, '#ffd75e', 12, 140);
          audio.collect(world.combo);
          world.combo = Math.min(C.comboMax, world.combo + 1);
          world.bestCombo = Math.max(world.bestCombo, world.combo);
          world.caught++;
          world.totalCaught++;
          if (world.caught >= C.sporesPerWave) {
            world.caught = 0;
            world.wave++;
            audio.waveUp();
            popup(C.width / 2, C.height / 2 - 40, `WAVE ${world.wave}`, '#7ee7ff');
          }
        } else if (item.kind === 'comet') {
          gainScore(C.cometValue, item.x, item.y);
          burst(item.x, item.y, '#7ee7ff', 16, 180);
          audio.comet();
        } else if (item.kind === 'heart') {
          world.lives = Math.min(C.maxLives, world.lives + 1);
          popup(item.x, item.y, '+1 LIFE', '#ff8fb0');
          burst(item.x, item.y, '#ff8fb0', 14, 150);
          audio.heart();
        } else {
          world.lives--;
          world.combo = 1;
          burst(item.x, item.y, '#ff5d7a', 18, 200);
          audio.hit();
          popup(ship.x, ship.y - 44, 'HIT!', '#ff5d7a');
          if (world.lives <= 0) return 'gameover';
        }
        continue; // caught items leave the sky
      }
      if (item.y > C.height + 30) {
        if (item.kind === 'spore') {
          world.combo = 1; // a dropped spore breaks the combo
          audio.drop();
        }
        continue; // fallen items leave the sky
      }
      kept.push(item);
    }
    world.items = kept;

    for (const p of world.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt;
    }
    world.particles = world.particles.filter((p) => p.life > 0);
    for (const f of world.floating) {
      f.y -= 34 * dt;
      f.life -= dt * 0.9;
    }
    world.floating = world.floating.filter((f) => f.life > 0);
    return 'playing';
  }

  return { world, update, firePulse, burst, popup, spawnItem };
}
