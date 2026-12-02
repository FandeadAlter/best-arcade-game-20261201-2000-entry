// VOID HARVEST — everything drawn: the starfield, the ship, the falling things,
// the particles, and the HUD (score across the top, lives in a corner, the wave
// number, the pulse meter) plus the title, pause and game-over screens.
import { CONFIG as C } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, C.height);
  g.addColorStop(0, '#0a0e2a');
  g.addColorStop(0.6, '#131a3d');
  g.addColorStop(1, '#1d1445');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, C.width, C.height);

  // A slow nebula wash, two soft radial glows.
  const neb = ctx.createRadialGradient(C.width * 0.8, C.height * 0.2, 10, C.width * 0.8, C.height * 0.2, 320);
  neb.addColorStop(0, 'rgba(126, 231, 255, 0.10)');
  neb.addColorStop(1, 'rgba(126, 231, 255, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, C.width, C.height);
  const neb2 = ctx.createRadialGradient(C.width * 0.15, C.height * 0.75, 10, C.width * 0.15, C.height * 0.75, 300);
  neb2.addColorStop(0, 'rgba(255, 93, 122, 0.08)');
  neb2.addColorStop(1, 'rgba(255, 93, 122, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, C.width, C.height);

  for (const s of world.stars) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.tw));
    ctx.globalAlpha = twinkle * s.z;
    ctx.fillStyle = '#cfe8ff';
    ctx.fillRect(s.x, s.y, s.z < 0.6 ? 1.5 : 2.5, s.z < 0.6 ? 1.5 : 2.5);
  }
  ctx.globalAlpha = 1;

  // The harvest floor: a glowing strip the spores must not reach.
  ctx.fillStyle = 'rgba(255, 215, 94, 0.12)';
  ctx.fillRect(0, C.floorY + 6, C.width, 3);
}

function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  const bob = Math.sin(t * 3) * 2;
  ctx.translate(0, bob);
  // Engine glow.
  ctx.fillStyle = 'rgba(126, 231, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 7, 10 + Math.sin(t * 20) * 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hull: a swept pod with a scoop mouth on top.
  ctx.fillStyle = '#2de1c2';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(16, 6);
  ctx.lineTo(24, 14);
  ctx.lineTo(10, 16);
  ctx.lineTo(-10, 16);
  ctx.lineTo(-24, 14);
  ctx.lineTo(-16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f7a6a';
  ctx.beginPath();
  ctx.moveTo(-13, 8);
  ctx.lineTo(13, 8);
  ctx.lineTo(9, 16);
  ctx.lineTo(-9, 16);
  ctx.closePath();
  ctx.fill();
  // Cockpit.
  ctx.fillStyle = '#e8fbff';
  ctx.beginPath();
  ctx.arc(0, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawItem(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.kind === 'spore') {
    ctx.rotate(Math.sin(item.spin) * 0.3);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    glow.addColorStop(0, 'rgba(255, 215, 94, 0.9)');
    glow.addColorStop(1, 'rgba(255, 215, 94, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd75e';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(-3, -3, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'shard') {
    ctx.rotate(item.spin);
    ctx.fillStyle = '#ff5d7a';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(-11, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === 'heart') {
    ctx.fillStyle = '#ff8fb0';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-14, -2, -9, -13, 0, -5);
    ctx.bezierCurveTo(9, -13, 14, -2, 0, 10);
    ctx.fill();
  } else { // comet
    ctx.fillStyle = '#7ee7ff';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(126, 231, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(-4, 8);
    ctx.lineTo(-26, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  // Score, centred across the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), C.width / 2, 42);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('S C O R E', C.width / 2, 62);

  // Lives, counted as ship icons in the top-left corner.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('LIVES', 20, 24);
  for (let i = 0; i < world.lives; i++) {
    const x = 28 + i * 30;
    const y = 44;
    ctx.fillStyle = '#2de1c2';
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x + 8, y + 4);
    ctx.lineTo(x + 12, y + 8);
    ctx.lineTo(x + 5, y + 9);
    ctx.lineTo(x - 5, y + 9);
    ctx.lineTo(x - 12, y + 8);
    ctx.lineTo(x - 8, y + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Wave number, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7ee7ff';
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, C.width - 20, 40);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${world.caught}/${C.sporesPerWave} SPORES TO NEXT WAVE`, C.width - 20, 60);

  // Combo, under the score when it is above x1.
  if (world.combo > 1) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9ecf';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, C.width / 2, 88);
  }

  // Pulse cooldown, a bar along the bottom.
  const ready = world.pulseTimer <= 0;
  const frac = ready ? 1 : 1 - world.pulseTimer / C.pulseCooldown;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(ready ? 'PULSE READY — SPACE / CLICK' : 'PULSE RECHARGING', 20, C.height - 34);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, 20, C.height - 28, 180, 8, 4);
  ctx.fill();
  ctx.fillStyle = ready ? '#2de1c2' : '#5a7ba6';
  roundRect(ctx, 20, C.height - 28, 180 * frac, 8, 4);
  ctx.fill();
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(title, C.width / 2, C.height / 2 - 70);
  ctx.fillStyle = '#dfe9ff';
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, C.width / 2, C.height / 2 - 10 + i * 32));
}

export function render(ctx, world, state, t) {
  drawBackground(ctx, world, t);
  for (const item of world.items) drawItem(ctx, item);
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // The pulse shockwave ring.
  if (world.pulseFlash > 0 && world.pulseAt) {
    const frac = 1 - world.pulseFlash / 0.45;
    ctx.globalAlpha = 1 - frac;
    ctx.strokeStyle = '#2de1c2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(world.pulseAt.x, world.pulseAt.y, 20 + frac * C.pulseRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (state === 'playing' || state === 'paused') drawShip(ctx, world.ship, t);
  for (const f of world.floating) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  if (state === 'playing' || state === 'paused' || state === 'gameover') drawHud(ctx, world);

  if (state === 'title') {
    overlay(ctx, 'VOID HARVEST', [
      'Catch the starspores. Dodge the void shards.',
      'Arrows / WASD or mouse to fly  •  SPACE or click to pulse',
      'Every 15 spores clears a wave. A dropped spore breaks your combo.',
      '',
      'Press ENTER or click to start',
    ], '#ffd75e');
  } else if (state === 'paused') {
    overlay(ctx, 'PAUSED', ['Press P to keep harvesting', 'M toggles sound'], '#7ee7ff');
  } else if (state === 'gameover') {
    overlay(ctx, 'GAME OVER', [
      `FINAL SCORE  ${world.score}`,
      `WAVE ${world.wave}  •  ${world.totalCaught} SPORES  •  BEST COMBO x${world.bestCombo}`,
      '',
      'Press R to harvest again',
    ], '#ff5d7a');
  }
}
