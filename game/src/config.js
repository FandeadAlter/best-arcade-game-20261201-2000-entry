// VOID HARVEST — tuning constants. One place for every number the game balances on,
// so a wave or a pickup can be retuned without touching the logic.
export const CONFIG = {
  width: 960,
  height: 640,
  // The playfield the ship may roam in (top HUD band stays clear).
  floorY: 600,
  ceilingY: 110,
  // The harvester ship.
  shipSpeed: 460,          // px per second, keyboard
  shipEase: 14,            // 1/s, how fast the ship chases the mouse
  shipRadius: 22,
  // Falling things.
  sporeValue: 10,          // base points per starspore, times the combo
  cometValue: 25,
  heartValue: 0,           // a heart restores a life instead of scoring
  comboMax: 5,             // combo multiplier cap
  sporesPerWave: 15,       // spores caught to clear a wave
  maxLives: 5,
  startLives: 3,
  // The pulse shockwave (Space or click): shatters nearby shards.
  pulseRadius: 150,
  pulseCooldown: 6,        // seconds
  // Spawn pacing; waves make it faster and busier.
  spawnBase: 0.85,         // seconds between spawns on wave 1
  spawnMin: 0.28,
  fallBase: 150,           // px per second on wave 1
  fallPerWave: 16,
  shardChanceBase: 0.30,   // share of spawns that are shards
  shardChancePerWave: 0.02,
  heartChance: 0.03,
  cometChance: 0.06,
};
